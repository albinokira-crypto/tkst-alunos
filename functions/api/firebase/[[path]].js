// functions/api/firebase/[[path]].js
// Proxy autenticado em Cloudflare Pages para Google Firebase Realtime Database.
// Bloqueia nós privados (como student_auth) e protege sync_state.students contra sobrescrita por cache antigo.

import { getCorsHeaders, verifyAuth } from '../_auth.js';
import {
  parseServiceAccount,
  getServiceAccountAccessToken,
  firebaseFetch,
  mergeStudentsLists,
  mergeQuizSubmissionsLists,
  mergeProgressMaps,
  mergeQuizQuestionsArrays,
  mergeEditedQuizMaps
} from '../_firebase.js';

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

async function mergeSyncStateStudentsBeforeWrite(env, bodyText, isKnownNonAdmin = false) {
  try {
    const incoming = JSON.parse(bodyText);
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return bodyText;
    }

    const [
      cloudStudentsRes,
      cloudDeletedRes,
      cloudQuizSubsRes,
      cloudDeletedSubsRes,
      cloudProgressRes,
      cloudGenExamsRes,
      cloudResetAtRes,
      cloudQuizListClearedAtRes,
      cloudPausedRes,
      cloudPausedAtRes,
      cloudPauseUpdRes,
      cloudSlideFilterRes,
      cloudQuizBankRes,
      cloudEditedQuizRes,
      cloudDeletedQuizRes
    ] = await Promise.all([
      firebaseFetch(env, 'sync_state/students.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/deletedStudentIds.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/quiz_submissions.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/deletedQuizSubIds.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/progress.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/generated_exams.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/kyu_ranking_reset_at.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/quiz_list_cleared_at.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/kyu_ranking_paused.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/kyu_ranking_paused_at.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/kyu_ranking_pause_updated_at.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/home_slide_filter.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/custom_quiz_bank.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/edited_quiz_questions.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/deletedQuizIds.json', { method: 'GET' }).catch(() => null)
    ]);

    const readJsonOr = async (res, fallback) => {
      if (!res || !res.ok) return fallback;
      const val = await res.json().catch(() => null);
      return val === null || val === undefined ? fallback : val;
    };

    const [
      cloudStudents,
      cloudDeleted,
      cloudQuizSubs,
      cloudDeletedSubs,
      cloudProgress,
      cloudGenExams,
      cloudResetAt,
      cloudQuizListClearedAt,
      cloudPaused,
      cloudPausedAt,
      cloudPauseUpdatedAt,
      cloudSlideFilter,
      cloudQuizBank,
      cloudEditedQuiz,
      cloudDeletedQuiz
    ] = await Promise.all([
      readJsonOr(cloudStudentsRes, []),
      readJsonOr(cloudDeletedRes, []),
      readJsonOr(cloudQuizSubsRes, []),
      readJsonOr(cloudDeletedSubsRes, []),
      readJsonOr(cloudProgressRes, {}),
      readJsonOr(cloudGenExamsRes, {}),
      readJsonOr(cloudResetAtRes, null),
      readJsonOr(cloudQuizListClearedAtRes, null),
      readJsonOr(cloudPausedRes, false),
      readJsonOr(cloudPausedAtRes, null),
      readJsonOr(cloudPauseUpdRes, 0),
      readJsonOr(cloudSlideFilterRes, null),
      readJsonOr(cloudQuizBankRes, []),
      readJsonOr(cloudEditedQuizRes, {}),
      readJsonOr(cloudDeletedQuizRes, [])
    ]);

    const mergedDeleted = Array.from(new Set([
      ...(Array.isArray(cloudDeleted) ? cloudDeleted : []),
      ...(Array.isArray(incoming.deletedStudentIds) ? incoming.deletedStudentIds : [])
    ]));

    incoming.deletedStudentIds = mergedDeleted;
    const mergedDeletedSubs = Array.from(new Set([
      ...(Array.isArray(cloudDeletedSubs) ? cloudDeletedSubs : []),
      ...(Array.isArray(incoming.deletedQuizSubIds) ? incoming.deletedQuizSubIds : [])
    ]));
    incoming.deletedQuizSubIds = mergedDeletedSubs;

    if (Array.isArray(incoming.students) || Array.isArray(cloudStudents)) {
      incoming.students = mergeStudentsLists(cloudStudents, incoming.students, mergedDeleted, mergedDeletedSubs);
    }

    if (Array.isArray(incoming.quiz_submissions) || Array.isArray(cloudQuizSubs)) {
      incoming.quiz_submissions = mergeQuizSubmissionsLists(cloudQuizSubs, incoming.quiz_submissions, mergedDeletedSubs);
    }

    if ((incoming.progress && typeof incoming.progress === 'object') || (cloudProgress && typeof cloudProgress === 'object')) {
      incoming.progress = mergeProgressMaps(cloudProgress, incoming.progress, mergedDeletedSubs);
    }

    if ((cloudGenExams && typeof cloudGenExams === 'object' && !Array.isArray(cloudGenExams)) || (incoming.generated_exams && typeof incoming.generated_exams === 'object')) {
      const mergedExams = { ...(cloudGenExams && typeof cloudGenExams === 'object' && !Array.isArray(cloudGenExams) ? cloudGenExams : {}) };
      const inExams = (incoming.generated_exams && typeof incoming.generated_exams === 'object' && !Array.isArray(incoming.generated_exams)) ? incoming.generated_exams : {};
      Object.keys(inExams).forEach(code => {
        const loc = inExams[code];
        const rem = mergedExams[code];
        if (!rem || (!rem.studentName && loc && loc.studentName) || (!Array.isArray(rem.questions) && Array.isArray(loc && loc.questions) && loc.questions.length > 0) || Number((loc && loc.timestamp) || 0) > Number((rem && rem.timestamp) || 0)) {
          mergedExams[code] = loc;
        }
      });
      incoming.generated_exams = mergedExams;
    }

    if (cloudResetAt || incoming.kyu_ranking_reset_at) {
      const cMs = cloudResetAt ? new Date(cloudResetAt).getTime() : 0;
      const iMs = incoming.kyu_ranking_reset_at ? new Date(incoming.kyu_ranking_reset_at).getTime() : 0;
      incoming.kyu_ranking_reset_at = cMs > iMs ? cloudResetAt : (incoming.kyu_ranking_reset_at || cloudResetAt);
    }

    if (cloudQuizListClearedAt || incoming.quiz_list_cleared_at) {
      const cClearMs = cloudQuizListClearedAt ? new Date(cloudQuizListClearedAt).getTime() : 0;
      const iClearMs = (!isKnownNonAdmin && incoming.quiz_list_cleared_at) ? new Date(incoming.quiz_list_cleared_at).getTime() : 0;
      incoming.quiz_list_cleared_at = (isKnownNonAdmin || cClearMs >= iClearMs)
        ? (cloudQuizListClearedAt || null)
        : incoming.quiz_list_cleared_at;
    }

    const cPauseUpd = Number(cloudPauseUpdatedAt || 0);
    const iPauseUpd = Number(incoming.kyu_ranking_pause_updated_at || 0);
    if (cPauseUpd > iPauseUpd) {
      incoming.kyu_ranking_paused = Boolean(cloudPaused);
      incoming.kyu_ranking_paused_at = cloudPausedAt || null;
      incoming.kyu_ranking_pause_updated_at = cPauseUpd;
    } else if (iPauseUpd > 0) {
      incoming.kyu_ranking_paused = Boolean(incoming.kyu_ranking_paused);
      incoming.kyu_ranking_paused_at = incoming.kyu_ranking_paused ? (incoming.kyu_ranking_paused_at || null) : null;
      incoming.kyu_ranking_pause_updated_at = iPauseUpd;
    }

    const cSlideUpd = Number((cloudSlideFilter && cloudSlideFilter.updatedAt) || 0);
    const iSlideUpd = Number((incoming.home_slide_filter && incoming.home_slide_filter.updatedAt) || 0);
    if (cSlideUpd > iSlideUpd) {
      incoming.home_slide_filter = cloudSlideFilter;
    }

    const cDelQuizzes = Array.isArray(cloudDeletedQuiz) ? cloudDeletedQuiz : [];
    const iDelQuizzes = (!isKnownNonAdmin && Array.isArray(incoming.deletedQuizIds)) ? incoming.deletedQuizIds : [];
    const mergedDeletedQuizzes = Array.from(new Set([...cDelQuizzes, ...iDelQuizzes]));
    incoming.deletedQuizIds = mergedDeletedQuizzes;

    if (isKnownNonAdmin) {
      incoming.custom_quiz_bank = Array.isArray(cloudQuizBank) ? cloudQuizBank : [];
      incoming.edited_quiz_questions = (cloudEditedQuiz && typeof cloudEditedQuiz === 'object' && !Array.isArray(cloudEditedQuiz)) ? cloudEditedQuiz : {};
    } else {
      incoming.custom_quiz_bank = mergeQuizQuestionsArrays(cloudQuizBank, incoming.custom_quiz_bank, mergedDeletedQuizzes);
      incoming.edited_quiz_questions = mergeEditedQuizMaps(cloudEditedQuiz, incoming.edited_quiz_questions, mergedDeletedQuizzes);
    }

    return JSON.stringify(incoming);
  } catch (e) {
    return bodyText;
  }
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

  let isKnownNonAdmin = false;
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
      if (authCheck && authCheck.authenticated && authCheck.student && authCheck.student.role !== 'admin') {
        isKnownNonAdmin = true;
      }
    }
  }

  let bodyText = '';
  if (request.method === 'PUT' || request.method === 'PATCH') {
    bodyText = await request.text();
    const safetyErr = validateMutationSafety(request.method, target, bodyText);
    if (safetyErr) {
      return new Response(JSON.stringify({ success: false, error: safetyErr }), {
        status: 400,
        headers: corsHeaders
      });
    }
    if (request.method === 'PUT' && target.relativeJsonPath === 'sync_state.json') {
      bodyText = await mergeSyncStateStudentsBeforeWrite(env, bodyText, isKnownNonAdmin);
    } else if (request.method === 'PUT' && target.relativeJsonPath === 'sync_state/quiz_submissions.json') {
      try {
        const parsedSubs = JSON.parse(bodyText);
        if (Array.isArray(parsedSubs)) {
          const delRes = await firebaseFetch(env, 'sync_state/deletedQuizSubIds.json', { method: 'GET' }).catch(() => null);
          const delIds = (delRes && delRes.ok) ? (await delRes.json().catch(() => [])) : [];
          bodyText = JSON.stringify(mergeQuizSubmissionsLists([], parsedSubs, Array.isArray(delIds) ? delIds : []));
        }
      } catch (e) {}
    } else if (
      request.method === 'PUT' &&
      (target.relativeJsonPath === 'sync_state/custom_quiz_bank.json' ||
        target.relativeJsonPath === 'quiz_bank/master_bank.json' ||
        target.relativeJsonPath === 'quiz_bank/custom_bank.json')
    ) {
      try {
        const parsedArr = JSON.parse(bodyText);
        if (Array.isArray(parsedArr)) {
          const delNode = target.rootNode === 'quiz_bank' ? 'quiz_bank/deleted_ids.json' : 'sync_state/deletedQuizIds.json';
          const [curRes, delRes] = await Promise.all([
            firebaseFetch(env, target.relativeJsonPath, { method: 'GET' }).catch(() => null),
            firebaseFetch(env, delNode, { method: 'GET' }).catch(() => null)
          ]);
          const curArr = (curRes && curRes.ok) ? (await curRes.json().catch(() => [])) : [];
          const delIds = (delRes && delRes.ok) ? (await delRes.json().catch(() => [])) : [];
          bodyText = JSON.stringify(mergeQuizQuestionsArrays(curArr, parsedArr, Array.isArray(delIds) ? delIds : []));
        }
      } catch (e) {}
    } else if (
      request.method === 'PUT' &&
      (target.relativeJsonPath === 'sync_state/edited_quiz_questions.json' ||
        target.relativeJsonPath === 'quiz_bank/edited_questions.json')
    ) {
      try {
        const parsedMap = JSON.parse(bodyText);
        if (parsedMap && typeof parsedMap === 'object' && !Array.isArray(parsedMap)) {
          const delNode = target.rootNode === 'quiz_bank' ? 'quiz_bank/deleted_ids.json' : 'sync_state/deletedQuizIds.json';
          const [curRes, delRes] = await Promise.all([
            firebaseFetch(env, target.relativeJsonPath, { method: 'GET' }).catch(() => null),
            firebaseFetch(env, delNode, { method: 'GET' }).catch(() => null)
          ]);
          const curMap = (curRes && curRes.ok) ? (await curRes.json().catch(() => ({}))) : {};
          const delIds = (delRes && delRes.ok) ? (await delRes.json().catch(() => [])) : [];
          bodyText = JSON.stringify(mergeEditedQuizMaps(curMap, parsedMap, Array.isArray(delIds) ? delIds : []));
        }
      } catch (e) {}
    } else if (
      request.method === 'PUT' &&
      (target.relativeJsonPath === 'sync_state/deletedQuizIds.json' ||
        target.relativeJsonPath === 'quiz_bank/deleted_ids.json')
    ) {
      try {
        const parsedDel = JSON.parse(bodyText);
        if (Array.isArray(parsedDel)) {
          const curRes = await firebaseFetch(env, target.relativeJsonPath, { method: 'GET' }).catch(() => null);
          const curDel = (curRes && curRes.ok) ? (await curRes.json().catch(() => [])) : [];
          bodyText = JSON.stringify(Array.from(new Set([...(Array.isArray(curDel) ? curDel : []), ...parsedDel])));
        }
      } catch (e) {}
    }
  } else if (request.method === 'DELETE') {
    const safetyErr = validateMutationSafety(request.method, target, '');
    if (safetyErr) {
      return new Response(JSON.stringify({ success: false, error: safetyErr }), {
        status: 400,
        headers: corsHeaders
      });
    }
  }

  const reqUrl = new URL(request.url);
  const forwardParams = new URLSearchParams(reqUrl.search);
  forwardParams.delete('_');
  const queryParts = [];
  forwardParams.forEach((v, k) => {
    queryParts.push(`${encodeURIComponent(k)}=${encodeURIComponent(v)}`);
  });

  const acceptHeader = (request.headers.get('Accept') || '').toLowerCase();
  const isSse = request.method === 'GET' && acceptHeader.includes('text/event-stream');
  const forwardHeaders = {};
  if (isSse) {
    forwardHeaders['Accept'] = 'text/event-stream';
  } else if (request.method === 'PUT' || request.method === 'PATCH') {
    forwardHeaders['Content-Type'] = 'application/json';
  }

  try {
    const fbRes = await firebaseFetch(env, target.relativeJsonPath, {
      method: request.method,
      headers: forwardHeaders,
      body: (request.method === 'PUT' || request.method === 'PATCH') ? bodyText : undefined,
      queryParts
    });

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

    return new Response(fbRes.body, {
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
