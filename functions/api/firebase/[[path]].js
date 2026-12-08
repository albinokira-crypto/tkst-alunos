// functions/api/firebase/[[path]].js
// Proxy autenticado em Cloudflare Pages para Google Firebase Realtime Database.
// Autentica via OAuth2 Service Account (FIREBASE_SERVICE_ACCOUNT) com Web Crypto RS256
// ou fallback via FIREBASE_DB_SECRET, permitindo fechar completamente as regras públicas do Firebase.

import { getCorsHeaders, verifyAuth } from '../_auth.js';

const DEFAULT_FIREBASE_DB_URL = 'https://tkst-alunos-default-rtdb.firebaseio.com';
const ALLOWED_ROOT_NODES = new Set([
  'sync_state',
  'quiz_bank',
  'student_roles',
  'corrected_exams',
  'corrected_exams_deleted'
]);
const ADMIN_ONLY_WRITE_NODES = new Set([
  'student_roles',
  'quiz_bank',
  'corrected_exams',
  'corrected_exams_deleted'
]);
const ALLOWED_METHODS = new Set(['GET', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);

let cachedToken = '';
let cachedTokenExpiresAt = 0;
let cachedClientEmail = '';

function base64UrlFromBytes(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlFromJson(obj) {
  return base64UrlFromBytes(new TextEncoder().encode(JSON.stringify(obj)));
}

function pemToArrayBuffer(pem) {
  const cleaned = String(pem || '')
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN PRIVATE KEY-----/g, '')
    .replace(/-----END PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function parseServiceAccount(rawValue) {
  if (!rawValue) return null;
  let parsed = null;
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    try {
      parsed = JSON.parse(trimmed);
    } catch (e) {
      // Fallback caso quebras literais dentro de valores tenham vindo sem escape
      const sanitized = trimmed.replace(/\r?\n/g, '\\n');
      parsed = JSON.parse(sanitized);
    }
  } else if (typeof rawValue === 'object') {
    parsed = rawValue;
  }
  if (!parsed || !parsed.client_email || !parsed.private_key) {
    return null;
  }
  return parsed;
}

async function getServiceAccountAccessToken(sa, forceRefresh = false) {
  const now = Date.now();
  if (
    !forceRefresh &&
    cachedToken &&
    cachedClientEmail === sa.client_email &&
    now < cachedTokenExpiresAt
  ) {
    return cachedToken;
  }

  const nowSec = Math.floor(now / 1000);
  const tokenUri = sa.token_uri || 'https://oauth2.googleapis.com/token';
  const headerB64 = base64UrlFromJson({ alg: 'RS256', typ: 'JWT' });
  const claimB64 = base64UrlFromJson({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/firebase.database',
    aud: tokenUri,
    iat: nowSec,
    exp: nowSec + 3600
  });
  const signingInput = `${headerB64}.${claimB64}`;

  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    pemToArrayBuffer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const sigBuffer = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );
  const jwt = `${signingInput}.${base64UrlFromBytes(new Uint8Array(sigBuffer))}`;

  const tokenRes = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${encodeURIComponent(jwt)}`
  });

  if (!tokenRes.ok) {
    const errBody = await tokenRes.text().catch(() => '');
    throw new Error(`Falha ao autenticar conta de serviço (${tokenRes.status}): ${errBody.slice(0, 120)}`);
  }

  const tokenJson = await tokenRes.json();
  if (!tokenJson || !tokenJson.access_token) {
    throw new Error('Token OAuth2 ausente na resposta do Google.');
  }

  const ttlMs = Math.max(60, Number(tokenJson.expires_in || 3600) - 120) * 1000;
  cachedToken = tokenJson.access_token;
  cachedClientEmail = sa.client_email;
  cachedTokenExpiresAt = Date.now() + ttlMs;
  return cachedToken;
}

function buildTargetPath(rawParamsPath) {
  const segments = Array.isArray(rawParamsPath)
    ? rawParamsPath
    : (typeof rawParamsPath === 'string' && rawParamsPath ? rawParamsPath.split('/') : []);
  const cleanSegments = segments
    .map(s => String(s || '').trim())
    .filter(Boolean);

  if (cleanSegments.length === 0) return null;
  if (cleanSegments.some(seg => seg === '.' || seg === '..' || seg.includes('..'))) return null;

  const firstClean = cleanSegments[0].replace(/\.json$/i, '');
  if (!ALLOWED_ROOT_NODES.has(firstClean)) return null;

  let joined = cleanSegments.join('/');
  if (!joined.toLowerCase().endsWith('.json')) {
    joined += '.json';
  }
  return {
    rootNode: firstClean,
    subPathCount: cleanSegments.length,
    relativeJsonPath: joined
  };
}

function validateMutationSafety(method, target, bodyText) {
  // Bloqueia destruição acidental em massa dos nós principais via DELETE na raiz do nó
  if (method === 'DELETE') {
    if (target.rootNode === 'sync_state' || target.subPathCount === 1) {
      return 'Operação DELETE em massa não permitida neste nó.';
    }
    if (target.rootNode === 'quiz_bank' && target.subPathCount < 3) {
      return 'Operação DELETE exige chave específica no quiz_bank.';
    }
    return null;
  }

  if (method === 'PUT' || method === 'PATCH') {
    let parsed;
    try {
      parsed = JSON.parse(bodyText);
    } catch (e) {
      return 'Payload JSON inválido.';
    }

    if (target.rootNode === 'student_roles') {
      if (target.subPathCount < 2 || !parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return 'Atualização de cargo exige registro individual válido.';
      }
      if (parsed.role !== 'admin' && parsed.role !== 'aluno') {
        return 'Cargo inválido informado.';
      }
    }

    if (target.rootNode === 'corrected_exams_deleted' && target.subPathCount < 2) {
      return 'Tombstone de prova corrigida exige ID específico.';
    }
  }

  return null;
}

async function resolveFirebaseAuthQuery(env, forceRefresh = false) {
  const saRaw = env && env.FIREBASE_SERVICE_ACCOUNT;
  if (saRaw) {
    const sa = parseServiceAccount(saRaw);
    if (!sa) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT configurado em formato inválido.');
    }
    const accessToken = await getServiceAccountAccessToken(sa, forceRefresh);
    return `access_token=${encodeURIComponent(accessToken)}`;
  }

  const dbSecret = (env && env.FIREBASE_DB_SECRET) ? String(env.FIREBASE_DB_SECRET).trim() : '';
  if (dbSecret) {
    return `auth=${encodeURIComponent(dbSecret)}`;
  }

  throw new Error('Credencial Firebase não configurada no Cloudflare Pages (FIREBASE_SERVICE_ACCOUNT ou FIREBASE_DB_SECRET).');
}

async function forwardToFirebase(request, env, target, bodyText, isSse, forceRefresh = false) {
  const dbBase = ((env && env.FIREBASE_DATABASE_URL) || DEFAULT_FIREBASE_DB_URL).replace(/\/+$/, '');
  const authQuery = await resolveFirebaseAuthQuery(env, forceRefresh);

  const reqUrl = new URL(request.url);
  const forwardParams = new URLSearchParams(reqUrl.search);
  forwardParams.delete('_');
  const queryParts = [];
  forwardParams.forEach((v, k) => {
    queryParts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  });
  queryParts.push(authQuery);

  const targetUrl = `${dbBase}/${target.relativeJsonPath}?${queryParts.join('&')}`;
  const reqHeaders = {};
  if (isSse) {
    reqHeaders['Accept'] = 'text/event-stream';
  } else if (request.method === 'PUT' || request.method === 'PATCH') {
    reqHeaders['Content-Type'] = 'application/json';
  }

  return fetch(targetUrl, {
    method: request.method,
    headers: reqHeaders,
    body: (request.method === 'PUT' || request.method === 'PATCH') ? bodyText : undefined
  });
}

async function resolveHealthCheck(env, corsHeaders) {
  const saRaw = env && env.FIREBASE_SERVICE_ACCOUNT;
  const dbSecret = (env && env.FIREBASE_DB_SECRET) ? String(env.FIREBASE_DB_SECRET).trim() : '';
  const mode = saRaw ? 'service_account' : (dbSecret ? 'db_secret' : 'none');
  let authOk = false;
  let detail = '';

  if (mode === 'service_account') {
    try {
      const sa = parseServiceAccount(saRaw);
      if (sa) {
        const token = await getServiceAccountAccessToken(sa, false);
        authOk = Boolean(token);
      } else {
        detail = 'Formato JSON inválido.';
      }
    } catch (err) {
      detail = err && err.message ? err.message : 'Erro OAuth2.';
    }
  } else if (mode === 'db_secret') {
    authOk = true;
  }

  return new Response(JSON.stringify({
    ok: authOk,
    mode,
    authOk,
    ...(detail ? { detail } : {})
  }), { status: authOk ? 200 : 500, headers: corsHeaders });
}

async function handleRequest(context) {
  const { request, env, params } = context;
  const corsHeaders = getCorsHeaders(env, request);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const rawPath = Array.isArray(params && params.path)
    ? params.path.map(s => String(s || '').trim()).filter(Boolean)
    : [];
  if (request.method === 'GET' && rawPath.length === 1 && rawPath[0].toLowerCase() === 'health') {
    return resolveHealthCheck(env, corsHeaders);
  }

  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response(JSON.stringify({ success: false, error: 'Método não permitido.' }), {
      status: 405,
      headers: corsHeaders
    });
  }

  const target = buildTargetPath(params && params.path);
  if (!target) {
    return new Response(JSON.stringify({ success: false, error: 'Caminho Firebase não autorizado.' }), {
      status: 403,
      headers: corsHeaders
    });
  }

  // Validação resiliente de token TKST (mantém compatibilidade com cadastros novos/sessões PWA sem token recente)
  const isWrite = request.method !== 'GET';
  if (isWrite) {
    const authHeader = request.headers.get('Authorization') || '';
    if (authHeader && authHeader !== 'Bearer' && authHeader !== 'Bearer null' && authHeader !== 'Bearer undefined') {
      const requiredRole = ADMIN_ONLY_WRITE_NODES.has(target.rootNode) ? 'admin' : null;
      const authCheck = await verifyAuth(request, env, requiredRole);
      if (!authCheck.authenticated && authCheck.error && authCheck.error.includes('Acesso negado')) {
        return new Response(JSON.stringify({ success: false, error: authCheck.error }), {
          status: 403,
          headers: corsHeaders
        });
      }
    }
  }

  let bodyText = '';
  if (request.method === 'PUT' || request.method === 'PATCH') {
    bodyText = await request.text();
  }

  if (isWrite) {
    const safetyErr = validateMutationSafety(request.method, target, bodyText);
    if (safetyErr) {
      return new Response(JSON.stringify({ success: false, error: safetyErr }), {
        status: 400,
        headers: corsHeaders
      });
    }
  }

  const acceptHeader = (request.headers.get('Accept') || '').toLowerCase();
  const isSse = request.method === 'GET' && acceptHeader.includes('text/event-stream');

  try {
    let fbRes = await forwardToFirebase(request, env, target, bodyText, isSse, false);
    if (fbRes.status === 401 && env && env.FIREBASE_SERVICE_ACCOUNT) {
      fbRes = await forwardToFirebase(request, env, target, bodyText, isSse, true);
    }

    if (isSse) {
      const sseHeaders = {
        ...corsHeaders,
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform'
      };
      return new Response(fbRes.body, {
        status: fbRes.status,
        headers: sseHeaders
      });
    }

    const resText = await fbRes.text();
    return new Response(resText, {
      status: fbRes.status,
      headers: {
        ...corsHeaders,
        'Content-Type': fbRes.headers.get('Content-Type') || 'application/json; charset=utf-8'
      }
    });
  } catch (err) {
    return new Response(JSON.stringify({
      success: false,
      error: err && err.message ? err.message : 'Erro ao conectar ao Firebase.'
    }), {
      status: 500,
      headers: corsHeaders
    });
  }
}

export async function onRequest(context) {
  return handleRequest(context);
}
