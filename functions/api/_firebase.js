// functions/api/_firebase.js
// Utilitário compartilhado para autenticação e operações seguras no Firebase Realtime Database
// via Conta de Serviço OAuth2 (FIREBASE_SERVICE_ACCOUNT) ou fallback FIREBASE_DB_SECRET.

export const DEFAULT_FIREBASE_DB_URL = 'https://tkst-alunos-default-rtdb.firebaseio.com';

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

export function parseServiceAccount(rawValue) {
  if (!rawValue) return null;
  let parsed = null;
  if (typeof rawValue === 'string') {
    const trimmed = rawValue.trim();
    try {
      parsed = JSON.parse(trimmed);
    } catch (e) {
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

export async function getServiceAccountAccessToken(sa, forceRefresh = false) {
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

export async function resolveFirebaseAuthQuery(env, forceRefresh = false) {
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

  throw new Error('Credencial Firebase não configurada no Cloudflare Pages.');
}

export async function firebaseFetch(env, relativeJsonPath, options = {}) {
  const dbBase = ((env && env.FIREBASE_DATABASE_URL) || DEFAULT_FIREBASE_DB_URL).replace(/\/+$/, '');
  const cleanPath = String(relativeJsonPath || '').replace(/^\/+/, '');
  const extraParams = Array.isArray(options.queryParts) ? [...options.queryParts] : [];

  const runOnce = async (forceRefresh) => {
    const authQuery = await resolveFirebaseAuthQuery(env, forceRefresh);
    const allQuery = [...extraParams, authQuery].join('&');
    const url = `${dbBase}/${cleanPath}?${allQuery}`;
    return fetch(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
      body: options.body
    });
  };

  let res = await runOnce(false);
  if (res.status === 401 && env && env.FIREBASE_SERVICE_ACCOUNT) {
    res = await runOnce(true);
  }
  return res;
}

function extractDeletedScoreMatcher(deletedSubIds) {
  const deletedIds = new Set();
  const tombstonesByOwner = new Map();
  (Array.isArray(deletedSubIds) ? deletedSubIds : []).forEach(rawId => {
    const id = String(rawId || '').trim();
    if (!id) return;
    deletedIds.add(id);
    const m = id.match(/^(?:quiz_(?:std|rec|scans|scanp)_(.+?)_(\d+)|legacy_(.+?)_[a-z0-9]+)_(\d{12,})$/);
    if (m) {
      const owner = (m[1] || m[3] || '').toLowerCase().trim();
      const ts = Number(m[4]);
      if (owner && !isNaN(ts)) {
        if (!tombstonesByOwner.has(owner)) tombstonesByOwner.set(owner, []);
        tombstonesByOwner.get(owner).push(ts);
      }
    }
  });
  return (item, ownerKeys) => {
    if (!item || typeof item !== 'object') return false;
    if (item.id && deletedIds.has(String(item.id).trim())) return true;
    if (!ownerKeys || tombstonesByOwner.size === 0) return false;
    const itemTime = new Date(item.date || 0).getTime();
    if (!itemTime || isNaN(itemTime)) return false;
    for (const rawKey of ownerKeys) {
      const k = String(rawKey || '').toLowerCase().trim();
      const list = k ? tombstonesByOwner.get(k) : null;
      if (list && list.some(ts => Math.abs(itemTime - ts) <= 2000)) {
        return true;
      }
    }
    return false;
  };
}

function getScoreIdPriority(id) {
  const s = String(id || '').trim();
  if (!s) return 0;
  if (s.startsWith('legacy_')) return 1;
  if (s.startsWith('quiz_rec_') || s.startsWith('quiz_std_') || s.startsWith('quiz_scans_') || s.startsWith('quiz_scanp_')) return 2;
  return 3;
}

function mergeScoresList(arrA, arrB, deletedSubIds = [], ownerKeys = []) {
  const isDeletedScore = extractDeletedScoreMatcher(deletedSubIds);
  const combined = [...(Array.isArray(arrA) ? arrA : []), ...(Array.isArray(arrB) ? arrB : [])];
  const unique = [];
  for (const item of combined) {
    if (!item || typeof item !== 'object') continue;
    if (isDeletedScore(item, ownerKeys)) continue;
    const itemTime = new Date(item.date || 0).getTime() || 0;
    const itemBelt = normalizeBeltForMerge(item.beltLevel, item.beltKyu);
    const itemScore = Number(item.score);
    const itemTotal = Number(item.total !== undefined ? item.total : 10);
    const matchIdx = unique.findIndex(u => {
      if (u.id && item.id && String(u.id) === String(item.id)) return true;
      const uTime = new Date(u.date || 0).getTime() || 0;
      const uBelt = normalizeBeltForMerge(u.beltLevel, u.beltKyu);
      const uScore = Number(u.score);
      const uTotal = Number(u.total !== undefined ? u.total : 10);
      return uBelt === itemBelt && uScore === itemScore && uTotal === itemTotal && Math.abs(uTime - itemTime) <= 60000;
    });
    if (matchIdx === -1) {
      unique.push({ ...item });
    } else if (getScoreIdPriority(item.id) > getScoreIdPriority(unique[matchIdx].id)) {
      unique[matchIdx] = { ...unique[matchIdx], id: item.id };
    }
  }
  return unique;
}

export function mergeStudentsLists(cloudStudents, incomingStudents, deletedIds, deletedSubIds = []) {
  const deletedSet = new Set((Array.isArray(deletedIds) ? deletedIds : []).map(id => String(id)));
  const byId = new Map();

  const applyRecord = (s, isIncoming) => {
    if (!s || typeof s !== 'object' || !s.id) return;
    const sid = String(s.id);
    if (deletedSet.has(sid)) return;

    const clean = { ...s };
    delete clean.password;
    delete clean.passwordHash;
    delete clean.passwordSalt;
    delete clean.phone;

    const ownerKeys = [sid, clean.username].filter(Boolean);
    const existing = byId.get(sid);
    if (!existing) {
      if (Array.isArray(clean.quizScores)) {
        clean.quizScores = mergeScoresList(clean.quizScores, [], deletedSubIds, ownerKeys);
      }
      byId.set(sid, clean);
      return;
    }

    const merged = { ...existing };
    const exUpd = Number(existing.updatedAt || 0);
    const inUpd = Number(clean.updatedAt || 0);

    if (inUpd > exUpd || (isIncoming && inUpd === exUpd && inUpd > 0)) {
      ['name', 'username', 'email', 'currentBelt', 'currentKyu', 'targetBelt', 'dojo', 'notes', 'avatar', 'startDate', 'status', 'statusUpdatedAt', 'approvedAt'].forEach(f => {
        if (clean[f] !== undefined && clean[f] !== null && clean[f] !== '') {
          merged[f] = clean[f];
        }
      });
      merged.updatedAt = inUpd;
    }

    if (merged.username === 'irons365') {
      merged.role = 'admin';
    } else {
      const exRoleTime = Number(existing.roleUpdatedAt || exUpd || 0);
      const inRoleTime = Number(clean.roleUpdatedAt || inUpd || 0);
      if (clean.role && inRoleTime > exRoleTime) {
        merged.role = clean.role === 'admin' ? 'admin' : 'aluno';
        merged.roleUpdatedAt = inRoleTime;
      }
    }

    const exAct = Number(existing.lastActive || 0);
    const inAct = Number(clean.lastActive || 0);
    if (inAct > exAct) {
      merged.lastActive = inAct;
    }

    const scores = mergeScoresList(existing.quizScores, clean.quizScores, deletedSubIds, [sid, existing.username, merged.username]);
    merged.quizScores = scores;

    byId.set(sid, merged);
  };

  (Array.isArray(cloudStudents) ? cloudStudents : []).forEach(s => applyRecord(s, false));
  (Array.isArray(incomingStudents) ? incomingStudents : []).forEach(s => applyRecord(s, true));

  return Array.from(byId.values());
}

function normalizeBeltForMerge(belt, kyu) {
  if (kyu !== undefined && kyu !== null && kyu !== '') {
    const kNum = Number(kyu);
    if (!isNaN(kNum)) {
      if (kNum <= 0) return 'dan_' + Math.abs(kNum);
      return 'kyu_' + kNum;
    }
  }
  const s = String(belt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (s.includes('branca') || s.includes('7')) return 'kyu_7';
  if (s.includes('amarela') || s.includes('6')) return 'kyu_6';
  if (s.includes('vermelha') || s.includes('5')) return 'kyu_5';
  if (s.includes('laranja') || s.includes('4')) return 'kyu_4';
  if (s.includes('verde') || s.includes('3')) return 'kyu_3';
  if (s.includes('roxa') || s.includes('2')) return 'kyu_2';
  if (s.includes('marrom') || s.includes('1')) return 'kyu_1';
  if (s.includes('shodan') || s.includes('preta')) return 'dan_0';
  return s.trim() || 'geral';
}

function compactSubmissionDetailsForCloud(sub, keepDetails) {
  if (!sub || typeof sub !== 'object') return sub;
  if (!keepDetails || !Array.isArray(sub.details) || sub.details.length === 0) {
    return (Array.isArray(sub.details) && sub.details.length > 0) ? { ...sub, details: [] } : sub;
  }
  let changed = false;
  const compactDetails = sub.details.map(det => {
    if (!det || typeof det !== 'object') return det;
    const img = typeof det.image === 'string' ? det.image : '';
    if (img && (img.startsWith('data:') || img.length >= 1000)) {
      changed = true;
      const { image, ...rest } = det;
      return rest;
    }
    return det;
  });
  return changed ? { ...sub, details: compactDetails } : sub;
}

export function mergeQuizSubmissionsLists(cloudSubs, incomingSubs, deletedSubIds) {
  const deletedSet = new Set((Array.isArray(deletedSubIds) ? deletedSubIds : []).map(id => String(id)));
  const byId = new Map();

  const addList = (arr) => {
    if (!Array.isArray(arr)) return;
    for (let idx = 0; idx < arr.length; idx++) {
      const rawItem = arr[idx];
      if (!rawItem || typeof rawItem !== 'object' || !rawItem.id) continue;
      const id = String(rawItem.id);
      if (deletedSet.has(id)) continue;
      const item = compactSubmissionDetailsForCloud(rawItem, true);
      const prev = byId.get(id);
      if (!prev) {
        byId.set(id, item);
      } else {
        const prevDetails = Array.isArray(prev.details) && prev.details.length > 0;
        const itemDetails = Array.isArray(item.details) && item.details.length > 0;
        if (!prevDetails && itemDetails) {
          byId.set(id, item);
        }
      }
    }
  };

  addList(cloudSubs);
  addList(incomingSubs);

  const sorted = Array.from(byId.values()).sort((a, b) => (new Date(a.date || 0).getTime() || 0) - (new Date(b.date || 0).getTime() || 0));
  const kept = [];
  const bucketIndex = new Map();

  const getOwnerKeys = (s) => {
    const keys = [];
    const sid = String(s.studentId || '').trim().toLowerCase();
    const suser = String(s.studentUsername || '').trim().toLowerCase();
    if (sid) keys.push(sid);
    if (suser && suser !== sid) keys.push(suser);
    return keys;
  };

  for (let idx = 0; idx < sorted.length; idx++) {
    const item = sorted[idx];
    const itemTime = new Date(item.date || 0).getTime() || 0;
    const minBucket = Math.floor(itemTime / 60000);
    const ownerKeys = getOwnerKeys(item);
    const itemBeltNorm = normalizeBeltForMerge(item.beltLevel, item.beltKyu);
    const itemScore = Number(item.score);
    const itemTotal = Number(item.total);

    let matchIdx = -1;
    for (let ok = 0; ok < ownerKeys.length && matchIdx === -1; ok++) {
      const oKey = ownerKeys[ok];
      for (let m = minBucket - 1; m <= minBucket + 1; m++) {
        const bKey = `${oKey}|${itemBeltNorm}|${itemScore}|${itemTotal}|${m}`;
        const candidates = bucketIndex.get(bKey);
        if (!candidates) continue;
        for (let ci = 0; ci < candidates.length; ci++) {
          const kIdx = candidates[ci];
          const k = kept[kIdx];
          const kTime = new Date(k.date || 0).getTime() || 0;
          if (Math.abs(itemTime - kTime) <= 60000) {
            matchIdx = kIdx;
            break;
          }
        }
        if (matchIdx !== -1) break;
      }
    }

    if (matchIdx === -1) {
      const pos = kept.length;
      kept.push(item);
      for (let ok = 0; ok < ownerKeys.length; ok++) {
        const bKey = `${ownerKeys[ok]}|${itemBeltNorm}|${itemScore}|${itemTotal}|${minBucket}`;
        const arr = bucketIndex.get(bKey);
        if (arr) arr.push(pos);
        else bucketIndex.set(bKey, [pos]);
      }
    } else {
      const existing = kept[matchIdx];
      const itemHasDetails = Array.isArray(item.details) && item.details.length > 0;
      const existingHasDetails = Array.isArray(existing.details) && existing.details.length > 0;
      const itemIsOrig = !String(item.id || '').startsWith('quiz_rec_') && !String(item.id || '').startsWith('quiz_std_');
      const existingIsOrig = !String(existing.id || '').startsWith('quiz_rec_') && !String(existing.id || '').startsWith('quiz_std_');
      if ((!existingHasDetails && itemHasDetails) || (!existingIsOrig && itemIsOrig)) {
        kept[matchIdx] = item;
      }
    }
  }

  kept.sort((a, b) => (new Date(b.date || 0).getTime() || 0) - (new Date(a.date || 0).getTime() || 0));
  return kept
    .slice(0, 1200)
    .map((item, idx) => compactSubmissionDetailsForCloud(item, idx < 200));
}

function normalizeMistakeKey(q) {
  if (!q) return '';
  if (q.k) return String(q.k).trim();
  if (q.id) return `id:${String(q.id).trim()}`;
  return `q:${String(q.question || '').trim().toLowerCase().replace(/\s+/g, ' ')}`;
}

function mergeQuizMistakesData(entryA, entryB) {
  const masteredMerged = {};
  [entryA && entryA.masteredMistakes, entryB && entryB.masteredMistakes].forEach(src => {
    if (!src || typeof src !== 'object' || Array.isArray(src)) return;
    Object.keys(src).forEach(k => {
      const ts = new Date(src[k] || 0).getTime();
      if (!ts || isNaN(ts)) return;
      const curTs = masteredMerged[k] ? new Date(masteredMerged[k]).getTime() : 0;
      if (ts > curTs) masteredMerged[k] = new Date(ts).toISOString();
    });
  });

  const mMap = new Map();
  const combined = [
    ...(Array.isArray(entryA && entryA.quizMistakes) ? entryA.quizMistakes : []),
    ...(Array.isArray(entryB && entryB.quizMistakes) ? entryB.quizMistakes : [])
  ];
  combined.forEach(item => {
    if (!item || !item.question) return;
    const key = normalizeMistakeKey(item);
    if (!key) return;
    const itemWrongAt = new Date(item.lastWrongAt || 0).getTime() || 0;
    const existing = mMap.get(key);
    if (!existing) {
      mMap.set(key, {
        k: key,
        id: item.id || '',
        question: item.question,
        options: Array.isArray(item.options) ? item.options : [],
        correctIndex: typeof item.correctIndex === 'number' ? item.correctIndex : 0,
        wrongCount: Math.max(1, Number(item.wrongCount || 1)),
        lastWrongAt: item.lastWrongAt || new Date().toISOString()
      });
    } else {
      const exWrongAt = new Date(existing.lastWrongAt || 0).getTime() || 0;
      const newer = itemWrongAt >= exWrongAt ? item : existing;
      mMap.set(key, {
        k: key,
        id: newer.id || existing.id || item.id || '',
        question: newer.question || existing.question,
        options: (Array.isArray(newer.options) && newer.options.length >= 2) ? newer.options : existing.options,
        correctIndex: typeof newer.correctIndex === 'number' ? newer.correctIndex : existing.correctIndex,
        wrongCount: Math.max(Number(existing.wrongCount || 1), Number(item.wrongCount || 1)),
        lastWrongAt: new Date(Math.max(exWrongAt, itemWrongAt) || Date.now()).toISOString()
      });
    }
  });

  const activeMistakes = Array.from(mMap.values())
    .filter(item => {
      const mTs = masteredMerged[item.k] ? new Date(masteredMerged[item.k]).getTime() : 0;
      const wTs = item.lastWrongAt ? new Date(item.lastWrongAt).getTime() : 0;
      return !mTs || wTs > mTs;
    })
    .sort((a, b) => (new Date(b.lastWrongAt || 0).getTime() || 0) - (new Date(a.lastWrongAt || 0).getTime() || 0))
    .slice(0, 60);

  const compactMastered = {};
  Object.entries(masteredMerged)
    .sort((a, b) => (new Date(b[1] || 0).getTime() || 0) - (new Date(a[1] || 0).getTime() || 0))
    .slice(0, 120)
    .forEach(([k, v]) => { compactMastered[k] = v; });

  return { quizMistakes: activeMistakes, masteredMistakes: compactMastered };
}

export function mergeProgressMaps(cloudProgress, incomingProgress, deletedSubIds = []) {
  const base = (cloudProgress && typeof cloudProgress === 'object' && !Array.isArray(cloudProgress))
    ? { ...cloudProgress }
    : {};
  Object.keys(base).forEach(uid => {
    const cEntry = base[uid];
    if (cEntry && typeof cEntry === 'object') {
      const mergedMistakes = mergeQuizMistakesData(cEntry, null);
      base[uid] = {
        ...cEntry,
        quizScores: Array.isArray(cEntry.quizScores) ? mergeScoresList(cEntry.quizScores, [], deletedSubIds, [uid]) : cEntry.quizScores,
        ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
      };
    }
  });
  if (!incomingProgress || typeof incomingProgress !== 'object' || Array.isArray(incomingProgress)) {
    return base;
  }
  Object.keys(incomingProgress).forEach(uid => {
    const inEntry = incomingProgress[uid];
    if (!inEntry || typeof inEntry !== 'object') return;
    const cEntry = base[uid];
    if (!cEntry || typeof cEntry !== 'object') {
      const mergedMistakes = mergeQuizMistakesData(inEntry, null);
      base[uid] = {
        ...inEntry,
        quizScores: mergeScoresList(inEntry.quizScores, [], deletedSubIds, [uid]),
        ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
      };
    } else {
      const mergedMistakes = mergeQuizMistakesData(cEntry, inEntry);
      base[uid] = {
        ...cEntry,
        ...inEntry,
        masteredItems: { ...(cEntry.masteredItems || {}), ...(inEntry.masteredItems || {}) },
        quizScores: mergeScoresList(cEntry.quizScores, inEntry.quizScores, deletedSubIds, [uid]),
        ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
      };
    }
  });
  return base;
}

/**
 * Mescla arrays de questões do simulado preservando sempre a versão com updatedAt mais recente,
 * impedindo perda de imagens existentes por payloads compactados e respeitando IDs excluídos.
 */
export function mergeQuizQuestionsArrays(cloudArr, incomingArr, deletedIds = []) {
  const deletedSet = new Set((Array.isArray(deletedIds) ? deletedIds : []).map(id => String(id || '').trim()).filter(Boolean));
  const byId = new Map();

  const applyList = (arr, isIncoming) => {
    const list = Array.isArray(arr) ? arr : (arr && typeof arr === 'object' ? Object.values(arr) : []);
    for (let i = 0; i < list.length; i++) {
      const q = list[i];
      if (!q || typeof q !== 'object' || !q.id || !q.question) continue;
      const qid = String(q.id).trim();
      if (deletedSet.has(qid)) continue;
      const existing = byId.get(qid);
      if (!existing) {
        byId.set(qid, { ...q, id: qid });
        continue;
      }
      const exUpd = Number(existing.updatedAt || 0);
      const inUpd = Number(q.updatedAt || 0);
      const exImg = typeof existing.image === 'string' ? existing.image : '';
      const inImg = typeof q.image === 'string' ? q.image : '';
      const pickIncoming = isIncoming ? (inUpd > exUpd || (inUpd === exUpd && inUpd > 0 && !exImg && !!inImg)) : (inUpd >= exUpd);
      if (pickIncoming) {
        const preservedImage = q._imageCleared ? '' : (inImg || exImg || '');
        byId.set(qid, { ...existing, ...q, id: qid, image: preservedImage });
      } else if (!exImg && inImg && !existing._imageCleared) {
        byId.set(qid, { ...existing, image: inImg });
      }
    }
  };

  applyList(cloudArr, false);
  applyList(incomingArr, true);
  return Array.from(byId.values());
}

/**
 * Mescla mapas de edições individuais de questões por updatedAt e preserva imagens existentes.
 */
export function mergeEditedQuizMaps(cloudMap, incomingMap, deletedIds = []) {
  const deletedSet = new Set((Array.isArray(deletedIds) ? deletedIds : []).map(id => String(id || '').trim()).filter(Boolean));
  const merged = {};

  const applyMap = (src, isIncoming) => {
    if (!src || typeof src !== 'object' || Array.isArray(src)) return;
    Object.keys(src).forEach(rawKey => {
      const q = src[rawKey];
      if (!q || typeof q !== 'object' || !q.id || !q.question) return;
      const qid = String(q.id).trim();
      if (deletedSet.has(qid)) return;
      const existing = merged[qid];
      if (!existing) {
        merged[qid] = { ...q, id: qid };
        return;
      }
      const exUpd = Number(existing.updatedAt || 0);
      const inUpd = Number(q.updatedAt || 0);
      const exImg = typeof existing.image === 'string' ? existing.image : '';
      const inImg = typeof q.image === 'string' ? q.image : '';
      if ((isIncoming && inUpd >= exUpd) || (!isIncoming && inUpd > exUpd)) {
        const preservedImage = q._imageCleared ? '' : (inImg || exImg || '');
        merged[qid] = { ...existing, ...q, id: qid, image: preservedImage };
      } else if (!exImg && inImg && !existing._imageCleared) {
        merged[qid] = { ...existing, image: inImg };
      }
    });
  };

  applyMap(cloudMap, false);
  applyMap(incomingMap, true);
  return merged;
}
