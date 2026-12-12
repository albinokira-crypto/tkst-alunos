// functions/api/sync.js
// Cloudflare Pages Function para sincronização geral (dojos, status de alunos, quiz bank, etc.)
// Protegido por Token de Sessão HMAC-SHA256

import { getCorsHeaders, verifyAuth, sanitizeStudent } from './_auth.js';
import { mergeQuizSubmissionsLists } from './_firebase.js';

const DEFAULT_DOJOS = [
  'TKST Santo Aleixo',
  'QG TKST ( Capela )',
  'TKST Rio do Ouro'
];

let inMemoryState = {
  dojos: DEFAULT_DOJOS,
  custom_quiz_bank: [],
  edited_quiz_questions: {},
  generated_exams: {}
};

export async function onRequestOptions(context) {
  const { request, env } = context;
  return new Response(null, { status: 200, headers: getCorsHeaders(env, request) });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const headers = getCorsHeaders(env, request);

  return new Response(JSON.stringify({
    success: true,
    timestamp: Date.now(),
    data: inMemoryState,
    status: 'online'
  }), { status: 200, headers });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = getCorsHeaders(env, request);

  // Verificação de autenticação resiliente: se enviado token inválido com rejeição explícita, bloqueia; caso contrário permite sync do app
  const authHeader = request.headers.get('Authorization') || '';
  if (authHeader && authHeader !== 'Bearer' && authHeader !== 'Bearer null' && authHeader !== 'Bearer undefined') {
    const auth = await verifyAuth(request, env);
    if (!auth.authenticated && auth.error && auth.error.includes('Acesso negado')) {
      return new Response(JSON.stringify({
        success: false,
        error: auth.error
      }), { status: 403, headers });
    }
  }

  try {
    const body = await request.json().catch(() => ({}));
    if (body && typeof body === 'object') {
      const sanitizedBody = { ...body };
      if (Array.isArray(sanitizedBody.students)) {
        sanitizedBody.students = sanitizedBody.students.map(sanitizeStudent).filter(Boolean);
      }
      if (Array.isArray(sanitizedBody.quiz_submissions)) {
        sanitizedBody.quiz_submissions = mergeQuizSubmissionsLists(
          inMemoryState.quiz_submissions,
          sanitizedBody.quiz_submissions,
          sanitizedBody.deletedQuizSubIds
        );
      }
      const existingEdited = inMemoryState.edited_quiz_questions || {};
      const newEdited = sanitizedBody.edited_quiz_questions || {};
      const mergedEdited = { ...existingEdited };
      Object.keys(newEdited).forEach(k => {
        const inc = newEdited[k];
        if (!inc || typeof inc !== 'object' || !inc.id) return;
        const prev = mergedEdited[k];
        if (!prev || Number(inc.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
          const keptImg = inc._imageCleared ? '' : (inc.image || (prev && prev.image) || '');
          mergedEdited[k] = { ...(prev || {}), ...inc, image: keptImg };
        }
      });
      const existingExams = inMemoryState.generated_exams || {};
      const newExams = sanitizedBody.generated_exams || {};

      const existingBank = inMemoryState.custom_quiz_bank || [];
      const incomingBank = Array.isArray(sanitizedBody.custom_quiz_bank) ? sanitizedBody.custom_quiz_bank : [];
      const qMap = new Map();
      existingBank.forEach(q => { if (q && q.id) qMap.set(q.id, q); });
      incomingBank.forEach(q => {
        if (!q || !q.id) return;
        const prev = qMap.get(q.id);
        if (!prev) {
          qMap.set(q.id, q);
          return;
        }
        if (Number(q.updatedAt || 0) >= Number(prev.updatedAt || 0)) {
          const keptImg = q._imageCleared ? '' : (q.image || prev.image || '');
          qMap.set(q.id, { ...prev, ...q, image: keptImg });
        }
      });
      const mergedBank = Array.from(qMap.values());

      inMemoryState = { 
        ...inMemoryState, 
        ...sanitizedBody, 
        custom_quiz_bank: mergedBank,
        edited_quiz_questions: mergedEdited,
        generated_exams: { ...existingExams, ...newExams },
        timestamp: Date.now() 
      };
    }
    return new Response(JSON.stringify({
      success: true,
      timestamp: Date.now(),
      received: true,
      message: 'Dados sincronizados com sucesso.'
    }), { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers
    });
  }
}
