// functions/api/student-register.js
// Endpoint dedicado para auto-cadastro de novos alunos e atualização segura de senha de aluno.
// Salva perfil no Firebase (merge seguro sem apagar existentes), credencial PBKDF2 em nó privado student_auth
// e persiste no GitHub caso GITHUB_TOKEN esteja configurado, emitindo token de sessão de 90 dias.

import { getCorsHeaders, createToken, verifyAuth, sanitizeStudent } from './_auth.js';
import { firebaseFetch, mergeStudentsLists } from './_firebase.js';

const REPO = 'albinokira-crypto/tkst-alunos';
const FILE_PATH = 'assets/data/students.json';
const BRANCH = 'main';

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64Utf8(b64) {
  const binary = atob(b64.replace(/[\r\n\s]/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function commitStudentToGithub(env, studentWithHash, deletedIds) {
  const ghToken = (env && (env.GITHUB_TOKEN || env.GH_TOKEN)) || '';
  if (!ghToken || !studentWithHash || !studentWithHash.id) return false;

  try {
    const getRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}?ref=${BRANCH}`, {
      headers: {
        'Authorization': `token ${ghToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'TKST-Cloudflare-Register/1.0'
      }
    });
    if (!getRes.ok) return false;

    const currentFile = await getRes.json();
    const currentData = JSON.parse(fromBase64Utf8(currentFile.content));
    const mergedDeleted = Array.from(new Set([
      ...(Array.isArray(currentData.deletedStudentIds) ? currentData.deletedStudentIds : []),
      ...(Array.isArray(deletedIds) ? deletedIds : [])
    ]));

    const studentMap = new Map();
    (Array.isArray(currentData.students) ? currentData.students : []).forEach(s => {
      if (s && s.id && !mergedDeleted.includes(s.id)) studentMap.set(s.id, s);
    });
    const existing = studentMap.get(studentWithHash.id) || {};
    studentMap.set(studentWithHash.id, { ...existing, ...studentWithHash });

    const payloadStr = JSON.stringify({
      students: Array.from(studentMap.values()),
      deletedStudentIds: mergedDeleted,
      updatedAt: new Date().toISOString()
    }, null, 2);

    const putRes = await fetch(`https://api.github.com/repos/${REPO}/contents/${FILE_PATH}`, {
      method: 'PUT',
      headers: {
        'Authorization': `token ${ghToken}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json',
        'User-Agent': 'TKST-Cloudflare-Register/1.0'
      },
      body: JSON.stringify({
        message: `chore(sync): cadastro de aluno ${studentWithHash.username || studentWithHash.id} [skip ci]`,
        content: toBase64Utf8(payloadStr),
        sha: currentFile.sha,
        branch: BRANCH
      })
    });
    return putRes.ok;
  } catch (e) {
    return false;
  }
}

export async function onRequestOptions(context) {
  const { request, env } = context;
  return new Response(null, { status: 200, headers: getCorsHeaders(env, request) });
}

export async function onRequestPost(context) {
  const { request, env } = context;
  const headers = getCorsHeaders(env, request);

  try {
    const body = await request.json().catch(() => ({}));
    const action = ['recover', 'change_own_password', 'master_set_password'].includes(body.action)
      ? body.action
      : 'register';
    const passwordHash = typeof body.passwordHash === 'string' ? body.passwordHash.trim() : '';
    const passwordSalt = typeof body.passwordSalt === 'string' ? body.passwordSalt.trim() : '';

    const loadStudentFromCloudOrAssets = async (studentId) => {
      const [cloudStudentsRes, roleRes] = await Promise.all([
        firebaseFetch(env, 'sync_state/students.json', { method: 'GET' }).catch(() => null),
        firebaseFetch(env, `student_roles/${encodeURIComponent(studentId)}.json`, { method: 'GET' }).catch(() => null)
      ]);
      const cloudStudents = (cloudStudentsRes && cloudStudentsRes.ok) ? await cloudStudentsRes.json().catch(() => []) : [];
      const roleRec = (roleRes && roleRes.ok) ? await roleRes.json().catch(() => null) : null;
      let target = (Array.isArray(cloudStudents) ? cloudStudents : []).find(s => s && s.id === studentId);

      if (!target && env && env.ASSETS) {
        try {
          const assetRes = await env.ASSETS.fetch(new URL('/assets/data/students.json', request.url));
          if (assetRes.ok) {
            const assetJson = await assetRes.json();
            target = (Array.isArray(assetJson && assetJson.students) ? assetJson.students : []).find(s => s && s.id === studentId);
          }
        } catch (e) {}
      }
      return { target, roleRec };
    };

    const persistPasswordInAuthAndGithub = async (studentId, target, usernameHint, updatedBy) => {
      const now = Date.now();
      const authRes = await firebaseFetch(env, `student_auth/${encodeURIComponent(studentId)}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passwordHash,
          passwordSalt,
          username: usernameHint || (target && target.username) || '',
          updatedAt: now,
          updatedBy
        })
      });
      if (!authRes.ok) {
        throw new Error('Falha ao gravar credencial no servidor.');
      }
      if (target) {
        await commitStudentToGithub(env, { ...target, passwordHash, passwordSalt, updatedAt: now }, []);
      }
    };

    if (action === 'master_set_password') {
      const auth = await verifyAuth(request, env, 'admin');
      const isStrictMaster = auth.authenticated && auth.user && (
        String(auth.user.username || '').toLowerCase() === 'irons365' ||
        auth.user.sub === 'admin_irons365'
      );
      if (!isStrictMaster) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Sessão Master expirada ou sem permissão. Faça login novamente com a conta Master (irons365).'
        }), { status: 403, headers });
      }

      const studentId = String(body.studentId || '').trim();
      if (!studentId || !passwordHash || !passwordSalt) {
        return new Response(JSON.stringify({ success: false, error: 'Dados incompletos para definir a senha.' }), {
          status: 400,
          headers
        });
      }

      const { target } = await loadStudentFromCloudOrAssets(studentId);
      if (!target) {
        return new Response(JSON.stringify({ success: false, error: 'Cadastro não encontrado no servidor.' }), {
          status: 404,
          headers
        });
      }

      await persistPasswordInAuthAndGithub(studentId, target, body.username || target.username, 'master');
      return new Response(JSON.stringify({ success: true, message: 'Senha atualizada no servidor.' }), {
        status: 200,
        headers
      });
    }

    if (action === 'change_own_password') {
      const auth = await verifyAuth(request, env);
      if (!auth.authenticated || !auth.user) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Sessão expirada. Faça login novamente para alterar sua senha.'
        }), { status: 401, headers });
      }

      const studentId = String(body.studentId || auth.user.sub || '').trim();
      if (!studentId || !passwordHash || !passwordSalt) {
        return new Response(JSON.stringify({ success: false, error: 'Dados incompletos para troca de senha.' }), {
          status: 400,
          headers
        });
      }

      const isSameAccount = auth.user.sub === studentId ||
        String(auth.user.username || '').toLowerCase() === String(body.username || '').trim().toLowerCase();
      if (!isSameAccount) {
        return new Response(JSON.stringify({ success: false, error: 'Acesso negado para alterar outro cadastro.' }), {
          status: 403,
          headers
        });
      }

      const { target } = await loadStudentFromCloudOrAssets(studentId);
      await persistPasswordInAuthAndGithub(studentId, target, body.username || auth.user.username, 'self');
      return new Response(JSON.stringify({ success: true, message: 'Senha atualizada com sucesso.' }), {
        status: 200,
        headers
      });
    }

    if (action === 'recover') {
      const studentId = String(body.studentId || '').trim();
      const username = String(body.username || '').trim().toLowerCase();
      if (!studentId || !passwordHash || !passwordSalt) {
        return new Response(JSON.stringify({ success: false, error: 'Dados incompletos para redefinição.' }), {
          status: 400,
          headers
        });
      }
      if (username === 'irons365' || studentId === 'admin_irons365') {
        return new Response(JSON.stringify({ success: false, error: 'Operação não permitida para conta Master.' }), {
          status: 403,
          headers
        });
      }

      const { target, roleRec } = await loadStudentFromCloudOrAssets(studentId);
      const isTargetAdmin = (roleRec && roleRec.role === 'admin') || (target && target.role === 'admin');
      if (isTargetAdmin) {
        return new Response(JSON.stringify({ success: false, error: 'Contas administrativas devem ser redefinidas pelo Login Master.' }), {
          status: 403,
          headers
        });
      }

      await persistPasswordInAuthAndGithub(studentId, target, username, 'recover');
      return new Response(JSON.stringify({ success: true }), { status: 200, headers });
    }

    const rawStudent = body.student;
    if (!rawStudent || !rawStudent.id || !rawStudent.username || !rawStudent.name) {
      return new Response(JSON.stringify({ success: false, error: 'Dados obrigatórios do aluno ausentes.' }), {
        status: 400,
        headers
      });
    }

    const cleanUsername = String(rawStudent.username).trim().toLowerCase();
    if (cleanUsername === 'irons365') {
      return new Response(JSON.stringify({ success: false, error: 'Nick reservado.' }), {
        status: 403,
        headers
      });
    }

    const safeStudent = sanitizeStudent({
      ...rawStudent,
      username: cleanUsername,
      role: 'aluno',
      status: 'approved',
      updatedAt: Number(rawStudent.updatedAt || Date.now()),
      statusUpdatedAt: Number(rawStudent.statusUpdatedAt || Date.now())
    });

    const [cloudStudentsRes, cloudDeletedRes] = await Promise.all([
      firebaseFetch(env, 'sync_state/students.json', { method: 'GET' }).catch(() => null),
      firebaseFetch(env, 'sync_state/deletedStudentIds.json', { method: 'GET' }).catch(() => null)
    ]);

    const cloudStudents = (cloudStudentsRes && cloudStudentsRes.ok) ? await cloudStudentsRes.json().catch(() => []) : [];
    const cloudDeleted = (cloudDeletedRes && cloudDeletedRes.ok) ? await cloudDeletedRes.json().catch(() => []) : [];
    const mergedStudents = mergeStudentsLists(cloudStudents, [safeStudent], cloudDeleted);

    await Promise.all([
      firebaseFetch(env, 'sync_state/students.json', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mergedStudents)
      }),
      passwordHash && passwordSalt
        ? firebaseFetch(env, `student_auth/${encodeURIComponent(safeStudent.id)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              passwordHash,
              passwordSalt,
              username: cleanUsername,
              updatedAt: Date.now()
            })
          })
        : Promise.resolve(),
      commitStudentToGithub(
        env,
        {
          ...safeStudent,
          ...(passwordHash && passwordSalt ? { passwordHash, passwordSalt } : {})
        },
        cloudDeleted
      )
    ]);

    const secret = (env && env.SESSION_SECRET) || 'tkst_session_secret_2026_default';
    const token = await createToken({
      sub: safeStudent.id,
      username: safeStudent.username,
      name: safeStudent.name,
      role: 'aluno',
      currentBelt: safeStudent.currentBelt,
      dojo: safeStudent.dojo,
      exp: Math.floor(Date.now() / 1000) + (90 * 24 * 60 * 60)
    }, secret);

    return new Response(JSON.stringify({
      success: true,
      token,
      user: safeStudent
    }), { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({
      success: false,
      error: err && err.message ? err.message : 'Erro ao registrar aluno.'
    }), { status: 500, headers });
  }
}
