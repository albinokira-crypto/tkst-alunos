/**
 * TKST Alunos - Master Authentication & Student State Manager
 * Fully automated background cloud sync (PC <-> Mobile <-> All devices in real time)
 */

(function() {
  const STORAGE_KEY_USER = 'tkst_current_user';
  const STORAGE_KEY_STUDENTS = 'tkst_all_students';
  const STORAGE_KEY_PROGRESS = 'tkst_student_progress';
  const STORAGE_KEY_DOJOS = 'tkst_all_dojos';
  const STORAGE_KEY_DELETED_DOJOS = 'tkst_deleted_dojos';
  const STORAGE_KEY_VIDEOS = 'tkst_custom_kata_videos';
  const STORAGE_KEY_KUMITE_VIDEOS = 'tkst_custom_kumite_videos';
  const STORAGE_KEY_DELETED = 'tkst_deleted_student_ids';
  const STORAGE_KEY_QUIZ_SUBMISSIONS = 'tkst_quiz_submissions';
  const STORAGE_KEY_QUIZ_BANK = 'tkst_custom_quiz_bank';
  const STORAGE_KEY_DELETED_QUIZZES = 'tkst_deleted_quiz_ids';
  const STORAGE_KEY_DELETED_QUIZ_SUBS = 'tkst_deleted_quiz_sub_ids';
  const STORAGE_KEY_GLOSSARY = 'tkst_custom_glossary';
  const STORAGE_KEY_DELETED_GLOSSARY = 'tkst_deleted_glossary_terms';
  const STORAGE_KEY_MEDIA = 'tkst_custom_media';
  const STORAGE_KEY_DELETED_MEDIA = 'tkst_deleted_media_ids';
  const STORAGE_KEY_ALBUMS = 'tkst_custom_albums';
  const STORAGE_KEY_DELETED_ALBUMS = 'tkst_deleted_album_ids';
  const STORAGE_KEY_SUBALBUMS = 'tkst_custom_subalbums';
  const STORAGE_KEY_DELETED_SUBALBUMS = 'tkst_deleted_subalbums';
  const STORAGE_KEY_HOME_SLIDE_FILTER = 'tkst_home_slide_filter_v1';
  const STORAGE_KEY_CURRICULUM = 'tkst_custom_curriculum';
  const STORAGE_KEY_CORRECTED_EXAMS = 'tkst_corrected_exams_v1';
  const STORAGE_KEY_DELETED_CORRECTED = 'tkst_deleted_corrected_exam_ids';
  const STORAGE_KEY_ROLES = 'tkst_student_roles_v1';
  const STORAGE_KEY_PENDING_QUIZ_SUBS = 'tkst_pending_quiz_submissions_v1';
  const STORAGE_KEY_PENDING_EXAM_CORRECTIONS = 'tkst_pending_exam_corrections_v1';
  const STORAGE_KEY_OFFLINE_EXAM_MODE = 'tkst_offline_exam_mode_v1';
  const STORAGE_KEY_MISTAKES_PREFIX = 'tkst_quiz_mistakes_v1_';
  const CORRECTED_EXAMS_MIN_TS = new Date('2026-11-27T21:23:00.000Z').getTime();
  const AUTH_VERSION_KEY = 'tkst_auth_v3_nick';
  const DEFAULT_FIREBASE_URL = '/api/firebase';
  const LEGACY_FIREBASE_URL = 'https://tkst-alunos-default-rtdb.firebaseio.com';
  const STORAGE_KEY_FIREBASE = 'tkst_custom_firebase_url';

  function getEffectiveFirebaseUrl() {
    try {
      const custom = localStorage.getItem(STORAGE_KEY_FIREBASE);
      if (custom && custom.trim()) {
        const clean = custom.trim().replace(/\/+$/, '');
        if (clean !== LEGACY_FIREBASE_URL) {
          return clean;
        }
      }
    } catch(e) {}
    if (typeof window !== 'undefined' && window.location && /^https?:/i.test(window.location.protocol)) {
      return DEFAULT_FIREBASE_URL;
    }
    return LEGACY_FIREBASE_URL;
  }

  function applyStudentRolesMap(rolesObj) {
    try {
      let localRoles = {};
      try { localRoles = JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}') || {}; } catch(e) { localRoles = {}; }
      let rolesStoreChanged = false;
      if (rolesObj && typeof rolesObj === 'object') {
        Object.keys(rolesObj).forEach(sid => {
          const rec = rolesObj[sid];
          if (!rec || !rec.role) return;
          const inTime = Number(rec.roleUpdatedAt || 0);
          const cur = localRoles[sid];
          const curTime = cur ? Number(cur.roleUpdatedAt || 0) : -1;
          if (!cur || inTime >= curTime) {
            const normalized = rec.role === 'admin' ? 'admin' : 'aluno';
            if (!cur || cur.role !== normalized || curTime !== inTime) {
              localRoles[sid] = {
                role: normalized,
                roleUpdatedAt: inTime,
                username: rec.username || (cur && cur.username) || ''
              };
              rolesStoreChanged = true;
            }
          }
        });
      }
      if (rolesStoreChanged) {
        safeLocalStorageSet(STORAGE_KEY_ROLES, JSON.stringify(localRoles));
      }

      let students = [];
      try { students = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]') || []; } catch(e) { students = []; }
      let studentsChanged = false;
      if (Array.isArray(students) && Object.keys(localRoles).length > 0) {
        students.forEach(s => {
          if (!s || !s.id || s.username === 'irons365') return;
          const rec = localRoles[s.id];
          if (!rec || !rec.role) return;
          const sRoleTime = Number(s.roleUpdatedAt || s.updatedAt || 0);
          const recTime = Number(rec.roleUpdatedAt || 0);
          if (recTime >= sRoleTime && (s.role !== rec.role || Number(s.roleUpdatedAt || 0) !== recTime)) {
            s.role = rec.role === 'admin' ? 'admin' : 'aluno';
            s.roleUpdatedAt = recTime;
            studentsChanged = true;
          }
        });
      }
      if (studentsChanged) {
        localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
        if (window.TKST_AUTH) {
          window.TKST_AUTH._cachedStudents = null;
          window.TKST_AUTH._cachedStudentsRaw = null;
        }
        const curUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null');
        if (curUser && curUser.username !== 'irons365') {
          const match = students.find(st => st && (st.id === curUser.id || (st.username && st.username.toLowerCase() === (curUser.username || '').toLowerCase())));
          if (match && match.role && match.role !== curUser.role) {
            curUser.role = match.role;
            if (match.roleUpdatedAt) curUser.roleUpdatedAt = match.roleUpdatedAt;
            localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(curUser));
            window.dispatchEvent(new CustomEvent('tkst_user_changed', { detail: curUser }));
          }
        }
        window.dispatchEvent(new CustomEvent('tkst_cloud_synced', { detail: { type: 'roles_pull', time: new Date() } }));
      }
      return studentsChanged;
    } catch(e) {
      return false;
    }
  }

  function pushStudentRoleToFirebase(studentId, role, roleUpdatedAt, username) {
    if (!studentId || !role) return;
    const normRole = role === 'admin' ? 'admin' : 'aluno';
    const ts = Number(roleUpdatedAt || Date.now());
    try {
      const localRoles = JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}') || {};
      localRoles[studentId] = { role: normRole, roleUpdatedAt: ts, username: username || '' };
      safeLocalStorageSet(STORAGE_KEY_ROLES, JSON.stringify(localRoles));
    } catch(e) {}

    const fbUrl = getEffectiveFirebaseUrl();
    if (fbUrl) {
      fetch(`${fbUrl}/student_roles/${encodeURIComponent(studentId)}.json`, {
        method: 'PUT',
        headers: getClientAuthHeaders(),
        body: JSON.stringify({ role: normRole, roleUpdatedAt: ts, username: username || '' })
      }).catch(() => {});
    }
  }

  async function pullStudentRolesFromFirebase() {
    try {
      const fbUrl = getEffectiveFirebaseUrl();
      if (!fbUrl) return false;
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(`${fbUrl}/student_roles.json?_=${Date.now()}`, { cache: 'no-store', signal: ctrl.signal });
      clearTimeout(tid);
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data === 'object') {
          return applyStudentRolesMap(data);
        }
      }
    } catch(e) {}
    return false;
  }

  const SYNC_TOPIC = 'tkst_karate_sync_v3_live';
  const SYNC_URL = 'https://ntfy.sh/' + SYNC_TOPIC;
  const CLIENT_SENDER_ID = 'tkst_client_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
  let isSyncing = false;
  let syncPending = false;

  // Gravação segura no LocalStorage com tratamento e limpeza de QuotaExceededError
  function safeLocalStorageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (err) {
      console.warn('LocalStorage write notice for', key, err);
      try {
        // 1. Reduz quiz submissions no cache local para liberar espaço imediato
        const rawSubs = localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS);
        if (rawSubs) {
          try {
            let subs = JSON.parse(rawSubs);
            if (Array.isArray(subs) && subs.length > 25) {
              localStorage.setItem(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(subs.slice(0, 25)));
            }
          } catch(e) {}
        }

        // 2. Se for o dicionário, armazena somente os termos customizados/editados (delta)
        if (key === STORAGE_KEY_GLOSSARY) {
          try {
            const parsed = typeof value === 'string' ? JSON.parse(value) : value;
            const delta = {};
            ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'].forEach(c => {
              if (Array.isArray(parsed[c])) {
                const editedOnly = parsed[c].filter(t => t && (t._edited || t._custom));
                if (editedOnly.length > 0) delta[c] = editedOnly;
              }
            });
            localStorage.setItem(key, JSON.stringify(delta));
            return true;
          } catch(e) {}
        }

        // 3. Tenta gravar novamente após limpeza
        localStorage.setItem(key, value);
        return true;
      } catch (innerErr) {
        console.warn('LocalStorage quota limit reached; proceeding in-memory and server sync:', innerErr);
        return false;
      }
    }
  }

  // Remove imagens duplicadas das questões padrão e do cofre (já empacotadas no código estático)
  // para poupar até 95% do armazenamento no localStorage e prevenir QuotaExceededError em celulares
  function stripDefaultImages(bank) {
    if (!Array.isArray(bank)) return [];
    const defaults = [
      ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
      ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
    ];
    const defMap = new Map();
    const defTextMap = new Map();
    defaults.forEach(dq => {
      if (dq && dq.id && dq.image) defMap.set(dq.id, dq.image);
      if (dq && dq.question && dq.image) {
        const norm = dq.question.trim().toLowerCase();
        if (!defTextMap.has(norm)) defTextMap.set(norm, dq.image);
      }
    });

    return bank.map(q => {
      if (!q) return null;
      const refImg = (q.id && defMap.get(q.id)) || (q.question && defTextMap.get(q.question.trim().toLowerCase()));
      if (refImg && q.image && refImg === q.image) {
        const { image, ...rest } = q;
        return { ...rest, image: '' };
      }
      return q;
    }).filter(Boolean);
  }

  // Restaura as imagens em base64 das questões padrão quando lidas do localStorage ou da nuvem
  function restoreDefaultImages(bank) {
    if (!Array.isArray(bank)) return [];
    const defaults = [
      ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
      ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
    ];
    const defMap = new Map();
    const defTextMap = new Map();
    defaults.forEach(dq => {
      if (dq && dq.id && dq.image) defMap.set(dq.id, dq.image);
      if (dq && dq.question && dq.image) {
        const norm = dq.question.trim().toLowerCase();
        if (!defTextMap.has(norm)) defTextMap.set(norm, dq.image);
      }
    });

    return bank.map(q => {
      if (!q) return null;
      if (!q.image || q.image === '') {
        const img = (q.id && defMap.get(q.id)) || (q.question && defTextMap.get(q.question.trim().toLowerCase()));
        if (img) {
          return { ...q, image: img };
        }
      }
      return q;
    }).filter(Boolean);
  }

  // Gravação ultra-segura do Quiz Bank com isolamento de quota para iOS/Android
  function safeSaveQuizBank(bank) {
    if (!Array.isArray(bank)) return false;
    const cleanBank = stripDefaultImages(bank);
    const jsonStr = JSON.stringify(cleanBank);
    try {
      localStorage.setItem(STORAGE_KEY_QUIZ_BANK, jsonStr);
      try { localStorage.setItem('tkst_quiz_vault_permanent', jsonStr); } catch(e) {}
      return true;
    } catch(err) {
      console.warn('safeSaveQuizBank quota exceeded, stripping backup history and saving delta...', err);
      try {
        localStorage.removeItem('tkst_quiz_backup_history');
        const customDelta = cleanBank.filter(q => q && q.id && (q._edited || q._custom));
        localStorage.setItem(STORAGE_KEY_QUIZ_BANK, JSON.stringify(customDelta));
        try { localStorage.setItem('tkst_quiz_vault_permanent', JSON.stringify(customDelta)); } catch(e) {}
        return true;
      } catch(innerErr) {
        console.warn('safeSaveQuizBank inner write failed, keeping in memory:', innerErr);
        return false;
      }
    }
  }

  // Load custom quiz bank on initialization if present (com cofre permanente e histórico de proteção)
  try {
    // Limpa histórico de backup inflado se existir para liberar espaço no localStorage
    try {
      const histRaw = localStorage.getItem('tkst_quiz_backup_history');
      if (histRaw && histRaw.length > 200000) {
        localStorage.removeItem('tkst_quiz_backup_history');
      }
    } catch(e) {}

    const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
    let savedBank = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK));

    // Auto-recupera do cofre permanente se savedBank estiver vazio
    if (!Array.isArray(savedBank) || savedBank.length === 0) {
      try {
        const vault = JSON.parse(localStorage.getItem('tkst_quiz_vault_permanent')) || [];
        if (Array.isArray(vault) && vault.length > 0) {
          savedBank = vault;
        }
      } catch(e) {}
    }

    if (Array.isArray(savedBank) && savedBank.length > 0) {
      savedBank = restoreDefaultImages(savedBank);
    }

    const defaultList = [
      ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
      ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
    ].filter(q => q && q.id && !deletedIds.includes(q.id));
    const bankMap = new Map();

    if (Array.isArray(savedBank) && savedBank.length > 0) {
      // Quando existe um banco curado salvo (ex: 182 questões do celular), ele é a autoridade!
      // Registra quaisquer questões padrão ausentes em deletedIds para nunca ressuscitarem
      const savedIds = new Set(savedBank.map(q => q && q.id).filter(Boolean));
      let addedDel = false;
      defaultList.forEach(dq => {
        if (!savedIds.has(dq.id) && !deletedIds.includes(dq.id)) {
          deletedIds.push(dq.id);
          addedDel = true;
        }
      });
      if (addedDel) {
        try { localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deletedIds)); } catch(e) {}
      }

      savedBank.forEach(q => {
        if (q && q.id && !deletedIds.includes(q.id)) {
          bankMap.set(q.id, q);
        }
      });
    } else {
      defaultList.forEach(q => bankMap.set(q.id, { ...q }));
    }

    // Sobrepõe prioritariamente o cofre dedicado de edições locais do usuário
    try {
      const editedStored = localStorage.getItem('tkst_edited_quiz_questions');
      if (editedStored) {
        const editedMap = JSON.parse(editedStored);
        if (editedMap && typeof editedMap === 'object') {
          Object.keys(editedMap).forEach(qId => {
            const eq = editedMap[qId];
            if (eq && eq.id && eq.question && !deletedIds.includes(eq.id)) {
              const vaultQ = bankMap.get(eq.id);
              bankMap.set(eq.id, { ...(vaultQ || {}), ...eq, image: eq.image || (vaultQ && vaultQ.image) || '' });
            }
          });
        }
      }
    } catch(e) {}

    const merged = Array.from(bankMap.values());
    window.TKST_QUIZ_BANK = merged;
    window.TKST_QUIZ = merged;

    safeSaveQuizBank(merged);
  } catch(e) {}

  const OFFICIAL_DOJOS = [
    'TKST Santo Aleixo',
    'QG TKST ( Capela )',
    'TKST Rio do Ouro'
  ];
  const DEFAULT_DOJOS = OFFICIAL_DOJOS;

  // =========================================================================
  // AUTOMATIC REAL-TIME CLOUD SYNC ENGINE (PC <-> MOBILE IN REAL TIME)
  // =========================================================================
  async function parseNtfyItem(item) {
    if (!item) return null;
    if (item.message && typeof item.message === 'string') {
      try {
        const parsed = JSON.parse(item.message);
        if (parsed && typeof parsed === 'object') return parsed;
      } catch(e) {}
    }
    if (item.attachment && item.attachment.url) {
      try {
        const res = await fetch(item.attachment.url);
        if (res.ok) {
          return await res.json();
        }
      } catch(e) {
        console.warn('Failed to fetch ntfy attachment:', e);
      }
    }
    return null;
  }

  // =========================================================================
  // AUTH HEADERS & SESSION TOKEN HELPER
  // =========================================================================
  function getClientAuthHeaders(extra = {}) {
    const headers = { 'Content-Type': 'application/json', ...extra };
    try {
      const token = localStorage.getItem('tkst_session_token');
      if (token) {
        headers['Authorization'] = 'Bearer ' + token;
      }
    } catch(e) {}
    return headers;
  }

  // =========================================================================
  // QUIZ BANK — Endpoint dedicado para persistência permanente das questões
  // =========================================================================

  async function pushQuizBankToCloud(bank, deletedIds) {
    try {
      const customOnly = stripDefaultImages((bank || []).filter(q => q && q.id && q.question));
      const deleted = Array.isArray(deletedIds) ? deletedIds : (JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || []);
      
      // Obtém o mapa de questões editadas do usuário
      let editedMap = {};
      try {
        editedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      } catch(e) {}

      // 0. Persistência Permanente no Google Firebase Realtime Database (Nuvem em Tempo Real)
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        const fbHeaders = getClientAuthHeaders();
        fetch(`${fbUrl}/quiz_bank/edited_questions.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(editedMap)
        }).catch(() => {});

        fetch(`${fbUrl}/quiz_bank/deleted_ids.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(deleted)
        }).catch(() => {});

        fetch(`${fbUrl}/quiz_bank/custom_bank.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(customOnly)
        }).catch(() => {});

        fetch(`${fbUrl}/quiz_bank/master_bank.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(customOnly)
        }).catch(() => {});

        fetch(`${fbUrl}/quiz_bank/sync_meta.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify({ timestamp: Date.now(), senderId: CLIENT_SENDER_ID, count: customOnly.length })
        }).catch(() => {});

        fetch(`${fbUrl}/sync_state/custom_quiz_bank.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(customOnly)
        }).catch(() => {});

        fetch(`${fbUrl}/sync_state/edited_quiz_questions.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(editedMap)
        }).catch(() => {});

        fetch(`${fbUrl}/sync_state/deletedQuizIds.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(deleted)
        }).catch(() => {});
      }

      // 1. Endpoint dedicado /api/quiz-bank (persistência entre requisições)
      fetch('/api/quiz-bank', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify({ bank: customOnly, deletedQuizIds: deleted, editedMap })
      }).catch(() => {});

      // 2. Commit automático no GitHub via endpoint server-side seguro
      pushQuizBankToServer(customOnly, deleted).catch(() => {});

      // 3. Transmissão prioritária e imediata do Delta de Edições via NTFY (pacote único e leve < 2KB)
      // Garante sincronização instantânea com celulares e outros PCs sem risco de rate limit (429)
      broadcastQuizEditDelta(editedMap, customOnly);

      // 4. Transmissão secundária em lote (para sincronização de novas questões completas)
      if (customOnly.length > 0) {
        broadcastQuizBankChunks(customOnly);
      }
    } catch(err) {
      console.warn('Quiz bank push notice:', err);
    }
  }

  // Transmite delta direto de questões editadas em pacote ultra-leve (< 3.5KB) via NTFY
  async function broadcastQuizEditDelta(editedMap, questions) {
    try {
      const localEdited = (editedMap && Object.keys(editedMap).length > 0)
        ? editedMap
        : JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      
      const cleanEditedMap = {};
      Object.keys(localEdited).forEach(id => {
        const q = localEdited[id];
        if (q && q.id && q.question) {
          const { image, ...rest } = q;
          cleanEditedMap[id] = (image && image.length > 400) ? { ...rest, image: '' } : q;
        }
      });

      const keys = Object.keys(cleanEditedMap);
      if (keys.length === 0) return;

      const fullPayload = JSON.stringify({
        type: 'tkst_quiz_edit_delta',
        senderId: CLIENT_SENDER_ID,
        editedMap: cleanEditedMap,
        timestamp: Date.now()
      });

      // Se couber em um único pacote NTFY (< 3500 bytes), transmite de forma atômica e instantânea
      if (fullPayload.length <= 3500) {
        await fetch(SYNC_URL, {
          method: 'POST',
          headers: {
            'Title': 'TKST_QUIZ_EDIT_DELTA',
            'Content-Type': 'text/plain; charset=utf-8'
          },
          body: fullPayload
        });
      } else {
        // Ordena por updatedAt decrescente para priorizar as alterações mais recentes
        const sortedKeys = keys.sort((a, b) => (cleanEditedMap[b].updatedAt || 0) - (cleanEditedMap[a].updatedAt || 0));
        for (let i = 0; i < sortedKeys.length; i += 5) {
          const chunkMap = {};
          sortedKeys.slice(i, i + 5).forEach(k => { chunkMap[k] = cleanEditedMap[k]; });
          const msg = {
            type: 'tkst_quiz_edit_delta',
            senderId: CLIENT_SENDER_ID,
            editedMap: chunkMap,
            timestamp: Date.now()
          };
          await fetch(SYNC_URL, {
            method: 'POST',
            headers: {
              'Title': 'TKST_QUIZ_EDIT_DELTA',
              'Content-Type': 'text/plain; charset=utf-8'
            },
            body: JSON.stringify(msg)
          });
          if (sortedKeys.length > 5) await new Promise(r => setTimeout(r, 120));
        }
      }

      // Notificação leve para dispositivos em repouso
      await fetch(SYNC_URL, {
        method: 'POST',
        headers: {
          'Title': 'TKST_DATA_V2_PING',
          'Content-Type': 'text/plain; charset=utf-8'
        },
        body: JSON.stringify({ type: 'sync_notification', senderId: CLIENT_SENDER_ID, timestamp: Date.now() })
      });
    } catch(err) {
      console.warn('Quiz edit delta broadcast notice:', err);
    }
  }

  // Recebe e aplica imediatamente edições de questões feitas no PC ou em outros dispositivos
  function handleIncomingQuizEditDelta(data) {
    if (!data) return;
    try {
      const incomingMap = data.editedMap || {};
      const incomingQuestions = Array.isArray(data.questions) ? data.questions : [];
      let localEditedMap = {};
      try {
        localEditedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      } catch(e) {}

      let modified = false;
      Object.keys(incomingMap).forEach(qId => {
        const eq = incomingMap[qId];
        if (eq && eq.id && eq.question) {
          const cur = localEditedMap[qId];
          if (!cur || !cur.updatedAt || (eq.updatedAt && eq.updatedAt >= cur.updatedAt)) {
            localEditedMap[qId] = eq;
            modified = true;
          }
        }
      });
      incomingQuestions.forEach(q => {
        if (q && q.id && q.question) {
          const cur = localEditedMap[q.id];
          if (!cur || !cur.updatedAt || (q.updatedAt && q.updatedAt >= cur.updatedAt)) {
            localEditedMap[q.id] = q;
            modified = true;
          }
        }
      });

      if (modified) {
        localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(localEditedMap));

        // Atualiza referências globais em memória caso existam
        if (Array.isArray(window.TKST_DEFAULT_QUIZ_BANK)) {
          Object.keys(localEditedMap).forEach(qId => {
            const eq = localEditedMap[qId];
            const dIdx = window.TKST_DEFAULT_QUIZ_BANK.findIndex(item => item && (item.id === qId || String(item.id) === String(qId)));
            if (dIdx !== -1) {
              window.TKST_DEFAULT_QUIZ_BANK[dIdx] = { ...window.TKST_DEFAULT_QUIZ_BANK[dIdx], ...eq };
            }
          });
        }
        if (Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS)) {
          Object.keys(localEditedMap).forEach(qId => {
            const eq = localEditedMap[qId];
            const vIdx = window.TKST_CUSTOM_VAULT_QUESTIONS.findIndex(item => item && (item.id === qId || String(item.id) === String(qId)));
            if (vIdx !== -1) {
              window.TKST_CUSTOM_VAULT_QUESTIONS[vIdx] = { ...window.TKST_CUSTOM_VAULT_QUESTIONS[vIdx], ...eq };
            }
          });
        }

        // Atualiza o banco oficial em memória e cofre local
        let updatedBank = [];
        if (window.TKST_AUTH && typeof window.TKST_AUTH.getCustomQuizBank === 'function') {
          updatedBank = window.TKST_AUTH.getCustomQuizBank();
        } else {
          const rawSaved = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK) || '[]');
          const bMap = new Map();
          rawSaved.forEach(q => { if (q && q.id) bMap.set(q.id, q); });
          Object.keys(localEditedMap).forEach(k => {
            const eq = localEditedMap[k];
            if (eq && eq.id) bMap.set(eq.id, { ...(bMap.get(eq.id) || {}), ...eq });
          });
          updatedBank = Array.from(bMap.values());
          window.TKST_QUIZ_BANK = updatedBank;
          window.TKST_QUIZ = updatedBank;
          safeSaveQuizBank(updatedBank);
        }

        window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', {
          detail: { count: updatedBank.length, updated: true, fromDelta: true }
        }));
      }
    } catch(err) {
      console.warn('handleIncomingQuizEditDelta error:', err);
    }
  }

  // Transmite questões em lotes leves (chunks de até 5 questões) para garantir que
  // nunca ultrapassem o limite de 4KB do pubsub ntfy.sh
  async function broadcastQuizBankChunks(bank) {
    if (!Array.isArray(bank) || bank.length === 0) return;
    try {
      const customOnly = stripDefaultImages(bank.filter(q => q && q.id && q.question));
      // Garante que imagens pesadas não inflem o pacote além dos 3.5KB do ntfy.sh
      const lightweightOnly = customOnly.map(q => {
        if (!q) return null;
        if (q.image && q.image.length > 250) {
          const { image, ...rest } = q;
          return { ...rest, image: '' };
        }
        return q;
      }).filter(Boolean);

      const CHUNK_SIZE = 5;
      const totalChunks = Math.ceil(lightweightOnly.length / CHUNK_SIZE);
      const broadcastId = 'quiz_sync_' + Date.now();

      for (let i = 0; i < totalChunks; i++) {
        const slice = lightweightOnly.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
        const chunkMsg = {
          type: 'tkst_quiz_chunk',
          senderId: CLIENT_SENDER_ID,
          broadcastId,
          chunkIndex: i,
          totalChunks,
          count: lightweightOnly.length,
          questions: slice,
          timestamp: Date.now()
        };
        try {
          await fetch(SYNC_URL, {
            method: 'POST',
            headers: {
              'Title': `TKST_QUIZ_CHUNK_${i+1}_OF_${totalChunks}`,
              'Content-Type': 'text/plain; charset=utf-8'
            },
            body: JSON.stringify(chunkMsg)
          });
          if (totalChunks > 1) await new Promise(r => setTimeout(r, 60));
        } catch(e) {}
      }
    } catch(err) {
      console.warn('Quiz chunk broadcast notice:', err);
    }
  }

  let _chunkSaveTimeout = null;
  let _chunkBankMap = null;

  // Recebe e mescla lotes de questões transmitidos via nuvem NTFY com debouncing
  function handleIncomingQuizChunk(data) {
    if (!data || (!Array.isArray(data.questions) && !Array.isArray(data.bank))) return;
    const incoming = Array.isArray(data.questions) ? data.questions : data.bank;
    if (incoming.length === 0) return;
    try {
      const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      if (!_chunkBankMap) {
        _chunkBankMap = new Map();
        const curBank = window.TKST_QUIZ_BANK || [];
        curBank.forEach(q => { if (q && q.id) _chunkBankMap.set(q.id, q); });
        const defaultList = [
      ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
      ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
    ].filter(q => q && q.id && !deletedIds.includes(q.id));
        defaultList.forEach(q => { if (!_chunkBankMap.has(q.id)) _chunkBankMap.set(q.id, { ...q }); });
      }

      let anyNew = false;
      let anyModified = false;
      const restored = restoreDefaultImages(incoming);
      let localEditedMap = {};
      try {
        localEditedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      } catch(e) {}

      restored.forEach(q => {
        if (q && q.id && q.question && !deletedIds.includes(q.id)) {
          const existing = _chunkBankMap.get(q.id);
          if (!existing) {
            _chunkBankMap.set(q.id, q);
            anyNew = true;
          } else if (q._edited || (q.updatedAt && (!existing.updatedAt || q.updatedAt >= existing.updatedAt))) {
            const updatedItem = { ...existing, ...q, image: q.image || existing.image };
            _chunkBankMap.set(q.id, updatedItem);
            anyModified = true;
            if (q._edited) {
              localEditedMap[q.id] = updatedItem;
            }
          }
        }
      });

      const merged = Array.from(_chunkBankMap.values());
      window.TKST_QUIZ_BANK = merged;
      window.TKST_QUIZ = merged;

      // Debounce do salvamento em disco para não congelar o browser recebendo múltiplos chunks
      if (_chunkSaveTimeout) clearTimeout(_chunkSaveTimeout);
      _chunkSaveTimeout = setTimeout(() => {
        _chunkSaveTimeout = null;
        _chunkBankMap = null;
        try {
          localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(localEditedMap));
        } catch(e) {}
        safeSaveQuizBank(merged);
        if (anyNew || anyModified) {
          window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', {
            detail: { count: merged.length, updated: true }
          }));
        }
      }, 400);
    } catch(err) {
      console.warn('Incoming quiz chunk notice:', err);
    }
  }

  // Busca questões customizadas e edições diretamente do assets/data/quiz-custom.json no GitHub (fonte permanente).
  async function pullQuizBankFromGitHub() {
    try {
      const REPO = 'albinokira-crypto/tkst-alunos';
      const BRANCH = 'main';
      const rawUrl = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/assets/data/quiz-custom.json?_=${Date.now()}`;
      const res = await fetch(rawUrl, { cache: 'no-store' });
      if (!res.ok) return [];

      const json = await res.json();
      if (!json || typeof json !== 'object') return [];

      if (json.editedQuestions && typeof json.editedQuestions === 'object') {
        try {
          const curMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
          localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify({ ...curMap, ...json.editedQuestions }));
        } catch(e) {}
      }
      if (Array.isArray(json.deletedQuizIds) && json.deletedQuizIds.length > 0) {
        try {
          const curDel = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES) || '[]');
          const setDel = new Set([...curDel, ...json.deletedQuizIds]);
          localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(Array.from(setDel)));
        } catch(e) {}
      }

      return Array.isArray(json.customQuestions) ? json.customQuestions : [];
    } catch(err) {
      console.warn('Quiz bank GitHub pull notice:', err);
      return [];
    }
  }

  async function pullQuizBankFromCloud() {
    try {
      const QUIZ_STAMP = 'tkst_quiz_stamp_v365_protected';
      if (localStorage.getItem('tkst_quiz_official_stamp') !== QUIZ_STAMP) {
        localStorage.setItem('tkst_quiz_official_stamp', QUIZ_STAMP);
      }
      let deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      try {
        const legacyDel = JSON.parse(localStorage.getItem('tkst_deleted_quizzes') || '[]');
        if (Array.isArray(legacyDel) && legacyDel.length > 0) {
          deletedIds = Array.from(new Set([...deletedIds, ...legacyDel]));
        }
      } catch(e) {}
      const mergeEditedMapSafe = (targetMap, incomingObj) => {
        if (!incomingObj || typeof incomingObj !== 'object') return;
        Object.keys(incomingObj).forEach(qId => {
          const inc = incomingObj[qId];
          if (!inc || !inc.id || !inc.question) return;
          const cur = targetMap[qId];
          const curUpd = Number((cur && cur.updatedAt) || 0);
          const inUpd = Number(inc.updatedAt || 0);
          if (!cur || inUpd > curUpd || (inUpd === curUpd && !cur.image && inc.image)) {
            const keptImg = inc._imageCleared ? '' : (inc.image || (cur && cur.image) || '');
            targetMap[qId] = { ...(cur || {}), ...inc, image: keptImg };
          }
        });
      };
      const mergeCloudBankListSafe = (targetMap, list) => {
        if (!Array.isArray(list)) return;
        list.forEach(q => {
          if (!q || !q.id || !q.question) return;
          const ex = targetMap.get(q.id);
          if (!ex) {
            targetMap.set(q.id, q);
            return;
          }
          const exUpd = Number(ex.updatedAt || 0);
          const inUpd = Number(q.updatedAt || 0);
          if (inUpd > exUpd || (inUpd === exUpd && !ex.image && q.image)) {
            const keptImg = q._imageCleared ? '' : (q.image || ex.image || '');
            targetMap.set(q.id, { ...ex, ...q, image: keptImg });
          } else if (!ex.image && q.image && !ex._imageCleared) {
            targetMap.set(q.id, { ...ex, image: q.image });
          }
        });
      };
      const defaultList = [
      ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
      ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
    ].filter(q => q && q.id && !deletedIds.includes(q.id));
      let localSaved = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK)) || [];

      // Mantém todas as questões válidas do banco
      if (Array.isArray(localSaved) && localSaved.length > 0) {
        localSaved = localSaved.filter(q => q && q.id && q.question);
      }

      // Auto-recupera do cofre permanente se localSaved estiver vazio
      if (!Array.isArray(localSaved) || localSaved.length === 0) {
        try {
          const vault = JSON.parse(localStorage.getItem('tkst_quiz_vault_permanent')) || [];
          if (Array.isArray(vault) && vault.length > 0) {
            localSaved = vault.filter(q => q && q.id && q.question);
            safeSaveQuizBank(localSaved);
          }
        } catch(e) {}
      }

      const bankMap = new Map();

      // 1. Base default questions (questões oficiais com imagens do Sensei)
      defaultList.forEach(q => bankMap.set(q.id, { ...q }));

      // 2. Overlay current local questions (preserva texto limpo oficial para questões do cofre)
      if (Array.isArray(localSaved)) {
        restoreDefaultImages(localSaved).forEach(q => {
          if (!deletedIds.includes(q.id)) {
            const vaultQ = bankMap.get(q.id);
            if (vaultQ) {
              q = { ...vaultQ, ...q, image: q.image || vaultQ.image };
            }
            bankMap.set(q.id, q);
          }
        });
      }

      // 3. 1ª tentativa: Google Firebase Realtime Database (Nuvem Oficial Permanente: quiz_bank + sync_state)
      let cloudQuestions = [];
      const cloudMap = new Map();
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        try {
          const fbController = new AbortController();
          const fbTimeout = setTimeout(() => fbController.abort(), 12000);
          const [fbRes, ssBankRes, ssEdRes, ssDelRes] = await Promise.all([
            fetch(fbUrl + '/quiz_bank.json', { cache: 'no-store', signal: fbController.signal }).catch(() => null),
            fetch(fbUrl + '/sync_state/custom_quiz_bank.json', { cache: 'no-store', signal: fbController.signal }).catch(() => null),
            fetch(fbUrl + '/sync_state/edited_quiz_questions.json', { cache: 'no-store', signal: fbController.signal }).catch(() => null),
            fetch(fbUrl + '/sync_state/deletedQuizIds.json', { cache: 'no-store', signal: fbController.signal }).catch(() => null)
          ]);
          clearTimeout(fbTimeout);
          const curMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
          if (fbRes && fbRes.ok) {
            const fbData = await fbRes.json().catch(() => null);
            if (fbData && typeof fbData === 'object') {
              if (fbData.edited_questions && typeof fbData.edited_questions === 'object') {
                mergeEditedMapSafe(curMap, fbData.edited_questions);
              }
              if (Array.isArray(fbData.deleted_ids) && fbData.deleted_ids.length > 0) {
                deletedIds = Array.from(new Set([...deletedIds, ...fbData.deleted_ids]));
              }
              if (Array.isArray(fbData.master_bank) && fbData.master_bank.length > 0) {
                mergeCloudBankListSafe(cloudMap, fbData.master_bank);
              } else if (Array.isArray(fbData.custom_bank) && fbData.custom_bank.length > 0) {
                mergeCloudBankListSafe(cloudMap, fbData.custom_bank);
              }
            }
          }
          if (ssDelRes && ssDelRes.ok) {
            const ssDel = await ssDelRes.json().catch(() => null);
            if (Array.isArray(ssDel) && ssDel.length > 0) {
              deletedIds = Array.from(new Set([...deletedIds, ...ssDel]));
            }
          }
          if (ssEdRes && ssEdRes.ok) {
            const ssEd = await ssEdRes.json().catch(() => null);
            if (ssEd && typeof ssEd === 'object' && !Array.isArray(ssEd)) {
              mergeEditedMapSafe(curMap, ssEd);
            }
          }
          if (ssBankRes && ssBankRes.ok) {
            const ssBank = await ssBankRes.json().catch(() => null);
            const ssArr = Array.isArray(ssBank) ? ssBank : (ssBank && typeof ssBank === 'object' ? Object.values(ssBank) : []);
            if (ssArr.length > 0) {
              mergeCloudBankListSafe(cloudMap, ssArr);
            }
          }
          try {
            localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deletedIds));
            localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(curMap));
          } catch(e) {}
        } catch(fbErr) {
          console.warn('Firebase quiz_bank pull notice:', fbErr);
        }
      }

      // 4. 2ª tentativa: endpoint dedicado /api/quiz-bank
      try {
        const res = await fetch('/api/quiz-bank', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            mergeCloudBankListSafe(cloudMap, json.data);
          }
          if (json && json.editedMap && typeof json.editedMap === 'object' && Object.keys(json.editedMap).length > 0) {
            try {
              const curMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
              mergeEditedMapSafe(curMap, json.editedMap);
              localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(curMap));
            } catch(e) {}
          }
          if (json && Array.isArray(json.deletedQuizIds) && json.deletedQuizIds.length > 0) {
            deletedIds = Array.from(new Set([...deletedIds, ...json.deletedQuizIds]));
            try { localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deletedIds)); } catch(e) {}
          }
        }
      } catch(e) {}

      // 4. 2ª tentativa: busca de /api/sync e mescla com cloudMap por timestamp
      try {
        const syncRes = await fetch('/api/sync', { cache: 'no-store' });
        if (syncRes.ok) {
          const syncJson = await syncRes.json();
          const syncBank = (syncJson && syncJson.custom_quiz_bank) || (syncJson && syncJson.data && syncJson.data.custom_quiz_bank);
          if (Array.isArray(syncBank) && syncBank.length > 0) {
            mergeCloudBankListSafe(cloudMap, syncBank);
          }
          const syncEdited = (syncJson && syncJson.edited_quiz_questions) || (syncJson && syncJson.data && syncJson.data.edited_quiz_questions);
          if (syncEdited && typeof syncEdited === 'object' && Object.keys(syncEdited).length > 0) {
            try {
              const curMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
              mergeEditedMapSafe(curMap, syncEdited);
              localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(curMap));
            } catch(e) {}
          }
        }
      } catch(e) {}

      // 5. 3ª tentativa (fallback): lê direto do GitHub se necessário
      if (cloudMap.size === 0) {
        const ghQuestions = await pullQuizBankFromGitHub();
        if (Array.isArray(ghQuestions)) {
          ghQuestions.forEach(q => { if (q && q.id) cloudMap.set(q.id, q); });
        }
      }

      // 6. 4ª tentativa (fallback estático): lê assets/data/quiz-questions.json
      if (cloudMap.size === 0) {
        try {
          const jsonRes = await fetch('./assets/data/quiz-questions.json?_=' + Date.now(), { cache: 'no-store' });
          if (jsonRes.ok) {
            const staticQ = await jsonRes.json();
            if (Array.isArray(staticQ) && staticQ.length > 0) {
              staticQ.forEach(q => { if (q && q.id) cloudMap.set(q.id, q); });
            }
          }
        } catch(e) {}
      }

      cloudQuestions = Array.from(cloudMap.values());

      // Recupera o mapa permanente de questões editadas pelo Sensei
      let activeEditedMap = {};
      try {
        activeEditedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      } catch(e) {}

      if (cloudQuestions.length > 0) {
        // Master Bank ou Custom Bank da nuvem é a autoridade máxima!
        // Questões locais/padrão que não estão no banco da nuvem foram excluídas na curadoria
        const cloudIds = new Set(cloudQuestions.map(q => q && q.id).filter(Boolean));
        let addedDel = false;
        defaultList.forEach(dq => {
          if (dq && dq.id && !cloudIds.has(dq.id) && !deletedIds.includes(dq.id)) {
            deletedIds.push(dq.id);
            addedDel = true;
          }
        });
        if (addedDel) {
          try { localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deletedIds)); } catch(e) {}
        }

        // Reconstrói o banco a partir do cloudQuestions sem ressuscitar itens deletados
        bankMap.clear();
        const restoredCloud = restoreDefaultImages(cloudQuestions);
        restoredCloud.forEach(q => {
          if (q && q.id && q.question && !deletedIds.includes(q.id)) {
            const eq = activeEditedMap[q.id];
            if (eq) {
              const eqUpd = Number(eq.updatedAt || 0);
              const qUpd = Number(q.updatedAt || 0);
              if (qUpd > eqUpd || (qUpd === eqUpd && !eq.image && q.image)) {
                const keptImg = q._imageCleared ? '' : (q.image || eq.image || '');
                const mergedQ = { ...eq, ...q, image: keptImg };
                activeEditedMap[q.id] = mergedQ;
                bankMap.set(q.id, mergedQ);
              } else {
                const keptImg = eq._imageCleared ? '' : (eq.image || q.image || '');
                bankMap.set(q.id, { ...q, ...eq, image: keptImg });
              }
            } else {
              bankMap.set(q.id, q);
            }
          }
        });
      }

      // Re-aplica edições somente se forem >= à versão do banco para aquele ID (e preserva imagem)
      Object.keys(activeEditedMap).forEach(qId => {
        const eq = activeEditedMap[qId];
        if (eq && eq.id && eq.question && !deletedIds.includes(eq.id)) {
          const vaultQ = bankMap.get(eq.id);
          const vaultUpd = Number((vaultQ && vaultQ.updatedAt) || 0);
          const eqUpd = Number(eq.updatedAt || 0);
          if (!vaultQ || eqUpd >= vaultUpd) {
            const keptImg = eq._imageCleared ? '' : (eq.image || (vaultQ && vaultQ.image) || '');
            const finalItem = { ...(vaultQ || {}), ...eq, _edited: true, _custom: true, image: keptImg };
            bankMap.set(eq.id, finalItem);
            activeEditedMap[qId] = finalItem;
          } else {
            activeEditedMap[qId] = { ...vaultQ };
          }
        }
      });

      try {
        localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deletedIds));
      } catch(e) {}

      try {
        localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(activeEditedMap));
      } catch(e) {}

      const merged = Array.from(bankMap.values());
      const prevBank = window.TKST_QUIZ_BANK || [];
      const sig = (list) => JSON.stringify((Array.isArray(list) ? list : []).map(q => [
        q.id,
        q.updatedAt || 0,
        q.question || '',
        q.options || [],
        q.correctIndex ?? 0,
        q.image ? 1 : 0,
        q._edited ? 1 : 0
      ]));
      const actuallyChanged = prevBank.length !== merged.length || sig(prevBank) !== sig(merged);
      safeSaveQuizBank(merged);
      window.TKST_QUIZ_BANK = merged;
      window.TKST_QUIZ = merged;
      if (actuallyChanged) {
        window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', { detail: { count: merged.length, updated: true } }));
      }
    } catch(err) {
      console.warn('Quiz bank pull notice:', err);
    }
  }

  // Commit server-side seguro: o token GITHUB_TOKEN fica exclusivamente
  // na variável de ambiente da Vercel — nunca exposto ao browser.
  async function pushQuizBankToServer(bank, deletedIds) {
    if (!Array.isArray(bank) && (!deletedIds || !deletedIds.length)) return;
    const deleted = Array.isArray(deletedIds) ? deletedIds : (JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || []);
    let editedMap = {};
    try {
      editedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
    } catch(e) {}
    try {
      const res = await fetch('/api/quiz-commit', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify({
          customQuestions: bank || [],
          deletedQuizIds: deleted,
          editedMap: editedMap
        })
      });

      if (!res.ok) return;
      const json = await res.json();

      if (json.success) {
        window.dispatchEvent(new CustomEvent('tkst_quiz_committed', {
          detail: { count: json.committed, commitUrl: json.commitUrl }
        }));
      }
      // Falha silenciosa — questões já estão salvas no localStorage e /api/quiz-bank
    } catch(err) {
      console.warn('Quiz server commit notice:', err);
    }
  }

  // =========================================================================
  // STUDENTS PERMANENT CLOUD SYNC & GITHUB STORAGE
  // =========================================================================
  async function pullStudentsFromCloud() {
    try {
      try {
        // 1. Fonte oficial primária: Firebase sync_state
        const fbUrl = getEffectiveFirebaseUrl();
        if (fbUrl) {
          try {
            const fbRes = await fetch(`${fbUrl}/sync_state.json?_=${Date.now()}`, { cache: 'no-store' });
            if (fbRes.ok) {
              const fbJson = await fbRes.json();
              if (fbJson && Array.isArray(fbJson.students) && fbJson.students.length > 0) {
                applyCloudData(fbJson, { isFirebaseSync: true });
                return;
              }
            }
          } catch(e) {}
        }

        // 2. Fallback: endpoint /api/student-commit (GitHub API)
        try {
          const res = await fetch('/api/student-commit', { cache: 'no-store' });
          if (res.ok) {
            const json = await res.json();
            if (json && json.success && json.data && Array.isArray(json.data.students) && json.data.students.length > 0) {
              applyCloudData({
                students: json.data.students || [],
                deletedStudentIds: json.data.deletedStudentIds || []
              });
              return;
            }
          }
        } catch(e) {}

        // 3. Fallback: endpoint /api/sync (Estado em memória serverless)
        try {
          const syncRes = await fetch('/api/sync', { cache: 'no-store' });
          if (syncRes.ok) {
            const syncJson = await syncRes.json();
            if (syncJson && syncJson.success && syncJson.data && Array.isArray(syncJson.data.students) && syncJson.data.students.length > 0) {
              applyCloudData({
                students: syncJson.data.students || [],
                deletedStudentIds: syncJson.data.deletedStudentIds || []
              });
              return;
            }
          }
        } catch(e) {}

        // 4. Fallback emergencial apenas quando o armazenamento local ainda está vazio (primeiro acesso offline)
        const existingLocal = (() => {
          try { return JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]'); } catch(e) { return []; }
        })();
        if (!Array.isArray(existingLocal) || existingLocal.length === 0) {
          try {
            const res = await fetch('./assets/data/students.json?_=' + Date.now(), { cache: 'no-store' });
            if (res.ok) {
              const json = await res.json();
              if (json && Array.isArray(json.students) && json.students.length > 0) {
                applyCloudData({
                  students: json.students,
                  deletedStudentIds: json.deletedStudentIds || []
                });
                return;
              }
            }
          } catch(e) {}
        }
      } finally {
        await pullStudentRolesFromFirebase().catch(() => {});
      }
    } catch(err) {
      console.warn('Students pull notice:', err);
    }
  }

  async function pushStudentsToServer(students, deletedIds) {
    if (!Array.isArray(students) || students.length === 0) return;
    const deleted = Array.isArray(deletedIds) ? deletedIds : (JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || []);
    try {
      const sanitized = students.map(s => {
        if (!s) return null;
        const { password, phone, passwordHash, passwordSalt, ...safe } = s;
        return safe;
      }).filter(Boolean);

      fetch('/api/student-commit', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify({
          students: sanitized,
          deletedStudentIds: deleted
        })
      }).catch(() => {});
    } catch(err) {
      console.warn('Student server commit notice:', err);
    }
  }

  const PENDING_STUDENT_SYNC_KEY = 'tkst_pending_student_sync_ids';
  const _autoHealAttemptTs = new Map();

  function getPendingStudentSyncIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PENDING_STUDENT_SYNC_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.filter(Boolean).map(String) : [];
    } catch(e) {
      return [];
    }
  }

  function setPendingStudentSyncFlag(studentId, isPending) {
    if (!studentId) return;
    const sid = String(studentId);
    const list = getPendingStudentSyncIds();
    const has = list.includes(sid);
    if (isPending && !has) {
      list.push(sid);
      safeLocalStorageSet(PENDING_STUDENT_SYNC_KEY, JSON.stringify(list));
    } else if (!isPending && has) {
      safeLocalStorageSet(PENDING_STUDENT_SYNC_KEY, JSON.stringify(list.filter(id => id !== sid)));
    }
  }

  async function syncStudentRecordToServer(studentObj, hashHex = '', saltHex = '', opts = {}) {
    if (!studentObj || !studentObj.id || !studentObj.username || !studentObj.name) return false;
    setPendingStudentSyncFlag(studentObj.id, true);
    try {
      const { password: _pw, passwordHash: _ph, passwordSalt: _ps, phone: _pn, _regTime: _rt, _syncPending: _sp, ...safeToSend } = studentObj;
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 7500) : null;
      const res = await fetch('/api/student-register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'register',
          student: safeToSend,
          passwordHash: hashHex || '',
          passwordSalt: saltHex || ''
        }),
        ...(controller ? { signal: controller.signal } : {})
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data && data.success) {
          if (opts.saveToken && data.token) {
            try {
              const curUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null');
              if (!curUser || curUser.id === studentObj.id) {
                localStorage.setItem('tkst_session_token', data.token);
              }
            } catch(e) {}
          }
          setPendingStudentSyncFlag(studentObj.id, false);
          return true;
        }
      }
    } catch(e) {}
    return false;
  }

  async function healAndUploadLocalStudent(studentObj, saveToken) {
    if (!studentObj || !studentObj.id || !studentObj.username || !studentObj.name) return false;
    const sid = String(studentObj.id);
    if (studentObj.username === 'irons365' || ['std_01', 'std_02', 'std_03', 'sensei_01'].includes(sid)) return false;

    const now = Date.now();
    const lastTry = _autoHealAttemptTs.get(sid) || 0;
    if (now - lastTry < 60000) return false;
    _autoHealAttemptTs.set(sid, now);

    let hashHex = studentObj.passwordHash || '';
    let saltHex = studentObj.passwordSalt || '';
    if (!hashHex && studentObj.password && window.TKST_AUTH && typeof window.TKST_AUTH._derivePasswordHash === 'function') {
      try {
        const derived = await window.TKST_AUTH._derivePasswordHash(studentObj.password);
        hashHex = derived.hash || '';
        saltHex = derived.salt || '';
      } catch(e) {}
    }

    const ok = await syncStudentRecordToServer(studentObj, hashHex, saltHex, { saveToken });
    if (ok) {
      pushToCloud();
    }
    return ok;
  }

  async function flushPendingStudentSyncs() {
    const pendingIds = getPendingStudentSyncIds();
    if (pendingIds.length === 0) return;
    let students = [];
    let curUser = null;
    try { students = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]') || []; } catch(e) {}
    try { curUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null'); } catch(e) {}
    for (const sid of pendingIds) {
      const target = students.find(s => s && String(s.id) === sid) || (curUser && String(curUser.id) === sid ? curUser : null);
      if (target) {
        await healAndUploadLocalStudent(target, Boolean(curUser && String(curUser.id) === sid));
      } else {
        setPendingStudentSyncFlag(sid, false);
      }
    }
  }

  function autoHealMissingLocalStudents(cloudStudents, deletedIds, studentMap) {
    if (!Array.isArray(cloudStudents)) return;
    const cloudIds = new Set(cloudStudents.map(s => s && s.id ? String(s.id) : '').filter(Boolean));
    const cloudUsernames = new Set(cloudStudents.map(s => s && s.username ? String(s.username).trim().toLowerCase() : '').filter(Boolean));
    const deletedSet = new Set((Array.isArray(deletedIds) ? deletedIds : []).map(String));

    let curUser = null;
    try { curUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null'); } catch(e) {}
    const pendingIds = getPendingStudentSyncIds();
    const candidateIds = Array.from(new Set([
      ...(curUser && curUser.id ? [String(curUser.id)] : []),
      ...pendingIds
    ]));

    candidateIds.forEach(cid => {
      if (!cid || deletedSet.has(cid)) {
        setPendingStudentSyncFlag(cid, false);
        return;
      }
      const rec = (studentMap && studentMap.get(cid)) || (curUser && String(curUser.id) === cid ? curUser : null);
      if (!rec || !rec.username || !rec.name || rec.username === 'irons365' || ['std_01', 'std_02', 'std_03', 'sensei_01'].includes(cid)) {
        return;
      }
      const cleanUser = String(rec.username).trim().toLowerCase();
      if (cloudIds.has(cid) || cloudUsernames.has(cleanUser)) {
        setPendingStudentSyncFlag(cid, false);
        return;
      }
      healAndUploadLocalStudent(rec, Boolean(curUser && String(curUser.id) === cid)).catch(() => {});
    });
  }

  // =========================================================================
  // GLOSSARY PERMANENT CLOUD SYNC & GITHUB STORAGE
  // =========================================================================
  // GLOSSARY CLOUD SYNC & AUTO-PERSISTENCE
  // =========================================================================
  async function pullGlossaryFromCloud() {
    try {
      const deletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      const defaultGlossary = window.TKST_DEFAULT_GLOSSARY || window.TKST_GLOSSARY || {};
      let baseGlossary = JSON.parse(JSON.stringify(defaultGlossary));
      let localGlossary = JSON.parse(localStorage.getItem(STORAGE_KEY_GLOSSARY));
      const fileCustom = window.TKST_CUSTOM_GLOSSARY || {};
      const cats = ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'];

      let cloudGlossary = null;
      let cloudDeleted = [];

      // 1. Tenta endpoint dedicado /api/glossary
      try {
        const res = await fetch('/api/glossary', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && json.success && (json.custom_glossary || json.data) && typeof (json.custom_glossary || json.data) === 'object') {
            const dataObj = json.custom_glossary || json.data;
            if (Object.keys(dataObj).length > 0) {
              cloudGlossary = dataObj;
              if (Array.isArray(json.deletedGlossaryTerms)) {
                cloudDeleted = json.deletedGlossaryTerms;
              }
            }
          }
        }
      } catch(e) {}

      // 2. Fallback: assets/data/glossary-custom.json
      if (!cloudGlossary || Object.keys(cloudGlossary).length === 0) {
        try {
          const staticRes = await fetch('assets/data/glossary-custom.json?_=' + Date.now());
          if (staticRes.ok) {
            const staticJson = await staticRes.json();
            if (staticJson && (staticJson.custom_glossary || staticJson.glossary)) {
              cloudGlossary = staticJson.custom_glossary || staticJson.glossary;
              if (Array.isArray(staticJson.deletedGlossaryTerms)) {
                cloudDeleted = staticJson.deletedGlossaryTerms;
              }
            }
          }
        } catch(e) {}
      }

      // 3. Mescla deleted terms
      const allDeleted = Array.from(new Set([...deletedTerms, ...cloudDeleted]));
      if (allDeleted.length !== deletedTerms.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_GLOSSARY, JSON.stringify(allDeleted));
      }

      const hasBase = cats.some(c => Array.isArray(baseGlossary[c]) && baseGlossary[c].length > 0);
      const hasCloud = cloudGlossary && cats.some(c => Array.isArray(cloudGlossary[c]) && cloudGlossary[c].length > 0);
      const hasLocal = localGlossary && cats.some(c => Array.isArray(localGlossary[c]) && localGlossary[c].length > 0);

      // Se scripts do dicionário ainda não carregaram e local vazio, não sobrescreve com vazio
      if (!hasBase && !hasCloud && !hasLocal) {
        return;
      }

      // 4. Monta dicionário mesclado
      cats.forEach(cat => {
        if (!baseGlossary[cat]) baseGlossary[cat] = [];
        const termMap = new Map();

        // 4.1 Termos base padrão
        baseGlossary[cat].forEach(t => {
          if (t && t.japanese) termMap.set(t.japanese.toLowerCase().trim(), { ...t });
        });

        // 4.2 Termos do arquivo bundle (GitHub commits estáticos)
        if (fileCustom && Array.isArray(fileCustom[cat])) {
          fileCustom[cat].forEach(t => {
            if (t && t.japanese && !allDeleted.includes(t.japanese.toLowerCase().trim())) {
              termMap.set(t.japanese.toLowerCase().trim(), t);
            }
          });
        }

        // 4.3 Termos da nuvem (/api/glossary ou assets/data/glossary-custom.json)
        if (cloudGlossary && Array.isArray(cloudGlossary[cat])) {
          cloudGlossary[cat].forEach(t => {
            if (t && t.japanese && !allDeleted.includes(t.japanese.toLowerCase().trim())) {
              const existing = termMap.get(t.japanese.toLowerCase().trim());
              if (!existing || !existing.updatedAt || (t.updatedAt && t.updatedAt >= existing.updatedAt)) {
                termMap.set(t.japanese.toLowerCase().trim(), t);
              }
            }
          });
        }

        // 4.4 Termos locais (preserva edições locais recentes do Sensei)
        if (localGlossary && Array.isArray(localGlossary[cat])) {
          localGlossary[cat].forEach(t => {
            if (t && t.japanese && !allDeleted.includes(t.japanese.toLowerCase().trim())) {
              const existing = termMap.get(t.japanese.toLowerCase().trim());
              if (!existing || !existing.updatedAt || (t.updatedAt && t.updatedAt >= existing.updatedAt) || t._edited) {
                termMap.set(t.japanese.toLowerCase().trim(), t);
              }
            }
          });
        }

        baseGlossary[cat] = Array.from(termMap.values()).filter(t => t && t.japanese && !allDeleted.includes(t.japanese.toLowerCase().trim()));
      });

      const localStr = localStorage.getItem(STORAGE_KEY_GLOSSARY);
      const newStr = JSON.stringify(baseGlossary);
      if (localStr !== newStr) {
        localStorage.setItem(STORAGE_KEY_GLOSSARY, newStr);
        window.TKST_GLOSSARY = baseGlossary;
        window.dispatchEvent(new CustomEvent('tkst_glossary_updated'));
      }
    } catch(err) {
      console.warn('Glossary pull notice:', err);
    }
  }

  async function pushGlossaryToServer(glossary, deletedTerms) {
    if (!glossary || typeof glossary !== 'object') return;
    const deleted = Array.isArray(deletedTerms) ? deletedTerms : (JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || []);

    const payload = {
      custom_glossary: glossary,
      customGlossary: glossary,
      glossary: glossary,
      deletedGlossaryTerms: deleted
    };

    // 1. Post para endpoint dedicado /api/glossary
    try {
      fetch('/api/glossary', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify(payload)
      }).catch(() => {});
    } catch(e) {}

    // 2. Post para commit permanente no GitHub /api/glossary-commit
    try {
      const res = await fetch('/api/glossary-commit', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const json = await res.json();
        if (json && json.success) {
          window.dispatchEvent(new CustomEvent('tkst_glossary_committed', {
            detail: { commitUrl: json.commitUrl }
          }));
        }
      }
    } catch(err) {
      console.warn('Glossary server commit notice:', err);
    }
  }

  // =========================================================================
  // QUIZ SUBMISSIONS DEDUPLICATION & PERMANENT CLOUD SYNC
  // =========================================================================
  function normalizeBelt(belt, kyu) {
    if (kyu !== undefined && kyu !== null && kyu !== '') {
      const kStr = String(kyu).toLowerCase().trim();
      if (kStr === 'all' || kStr === 'geral') return 'all';
      const num = parseInt(kStr, 10);
      if (!isNaN(num) && num >= 1 && num <= 7) return 'kyu_' + num;
      if (!isNaN(num) && num <= 0) return 'dan';
    }
    const raw = String(belt || '').toLowerCase();
    const kyuMatch = raw.match(/([1-7])\s*[ºo°]?\s*kyu/i);
    if (kyuMatch) return 'kyu_' + kyuMatch[1];
    if (raw.includes('preta') || raw.includes('dan') || raw.includes('shodan')) return 'dan';
    const paraMatch = raw.match(/para\s+(branca|amarela|vermelha|laranja|verde|roxa|marrom|preta)/i);
    const targetStr = paraMatch ? paraMatch[1] : raw;
    const bStr = targetStr.replace(/[^a-z0-9]/g, '');
    if (bStr.includes('branca') || bStr.includes('7')) return 'kyu_7';
    if (bStr.includes('amarela') || bStr.includes('6')) return 'kyu_6';
    if (bStr.includes('vermelha') || bStr.includes('5')) return 'kyu_5';
    if (bStr.includes('laranja') || bStr.includes('4')) return 'kyu_4';
    if (bStr.includes('verde') || bStr.includes('3')) return 'kyu_3';
    if (bStr.includes('roxa') || bStr.includes('2')) return 'kyu_2';
    if (bStr.includes('marrom') || bStr.includes('1')) return 'kyu_1';
    if (bStr.includes('geral') || bStr.includes('all')) return 'all';
    return bStr || 'all';
  }

  function isKyuCandidate(belt, kyu, role, username) {
    if (String(username || '').toLowerCase().trim() === 'irons365') return false;
    const b = (belt || '').toLowerCase();
    if (
      b.includes('preta') || b.includes('dan') || b.includes('sensei') ||
      b.includes('shodan') || b.includes('nidan') || b.includes('sandan') ||
      b.includes('yondan') || b.includes('godan') || b.includes('master')
    ) return false;
    if (kyu !== undefined && kyu !== null && String(kyu).trim() !== '' && String(kyu).toLowerCase().trim() !== 'all') {
      const kNum = Number(kyu);
      if (!isNaN(kNum) && kNum <= 0) return false;
    }
    return true;
  }

  function buildDeletedScoreMatcher(deletedIds) {
    const rawList = Array.isArray(deletedIds)
      ? deletedIds
      : (deletedIds instanceof Set ? Array.from(deletedIds) : (() => {
          try { return JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || []; } catch(e) { return []; }
        })());
    const idSet = new Set();
    const tombstonesByOwner = new Map();
    rawList.forEach(raw => {
      const id = String(raw || '').trim();
      if (!id) return;
      idSet.add(id);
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
    return (item, ownerKeys = []) => {
      if (!item || typeof item !== 'object') return false;
      if (item.id && idSet.has(String(item.id).trim())) return true;
      if (tombstonesByOwner.size === 0 || !Array.isArray(ownerKeys) || ownerKeys.length === 0) return false;
      const itemTime = new Date(item.date || 0).getTime();
      if (!itemTime || isNaN(itemTime)) return false;
      for (const rawKey of ownerKeys) {
        const key = String(rawKey || '').toLowerCase().trim();
        const tsList = key ? tombstonesByOwner.get(key) : null;
        if (tsList && tsList.some(ts => Math.abs(itemTime - ts) <= 2000)) return true;
      }
      return false;
    };
  }

  function isScoreItemDeleted(item, ownerKeys = [], deletedIds = null) {
    return buildDeletedScoreMatcher(deletedIds)(item, ownerKeys);
  }

  function compactQuizDetailsArray(details) {
    if (!Array.isArray(details) || details.length === 0) return [];
    let changed = false;
    const cleaned = details.map(det => {
      if (!det || typeof det !== 'object') return det;
      const img = typeof det.image === 'string' ? det.image : '';
      if (img && (img.startsWith('data:') || img.length >= 1000)) {
        changed = true;
        const { image, ...rest } = det;
        return rest;
      }
      return det;
    });
    return changed ? cleaned : details;
  }

  function trimQuizSubmissions(list, maxItems = 1200, keepDetailsCount = 200) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, maxItems).map((item, idx) => {
      if (!item || typeof item !== 'object') return item;
      if (idx >= keepDetailsCount) {
        return (Array.isArray(item.details) && item.details.length > 0) ? { ...item, details: [] } : item;
      }
      if (Array.isArray(item.details) && item.details.length > 0) {
        const cleanedDetails = compactQuizDetailsArray(item.details);
        return cleanedDetails !== item.details ? { ...item, details: cleanedDetails } : item;
      }
      return item;
    });
  }

  function getScoreIdPriority(id) {
    const s = String(id || '').trim();
    if (!s) return 0;
    if (s.startsWith('legacy_')) return 1;
    if (s.startsWith('quiz_rec_') || s.startsWith('quiz_std_') || s.startsWith('quiz_scans_') || s.startsWith('quiz_scanp_')) return 2;
    return 3;
  }

  function buildDeterministicScoreId(ownerId, item) {
    if (item && item.id) return String(item.id).trim();
    const cleanOwner = String(ownerId || 'anon').trim() || 'anon';
    const beltNorm = normalizeBelt(item && item.beltLevel, item && item.beltKyu).replace(/[^a-z0-9]/g, '') || 'all';
    const ts = new Date((item && (item.date || item.correctedAt)) || 0).getTime() || Date.now();
    return `legacy_${cleanOwner}_${beltNorm}_${ts}`;
  }

  function deduplicateQuizSubmissions(list) {
    if (!Array.isArray(list)) return [];
    const sorted = [...list].filter(Boolean).sort((a, b) => {
      const timeA = new Date(a.date || 0).getTime();
      const timeB = new Date(b.date || 0).getTime();
      return timeA - timeB;
    });

    const kept = [];
    for (const item of sorted) {
      const itemTime = new Date(item.date || 0).getTime();
      const itemStudentId = (item.studentId || '').toString().trim().toLowerCase();
      const itemStudentUser = (item.studentUsername || '').toString().trim().toLowerCase();
      const itemBeltNorm = normalizeBelt(item.beltLevel, item.beltKyu);
      const itemScore = Number(item.score);
      const itemTotal = Number(item.total);

      let matchIdx = -1;
      for (let i = 0; i < kept.length; i++) {
        const k = kept[i];
        const kTime = new Date(k.date || 0).getTime();
        const kStudentId = (k.studentId || '').toString().trim().toLowerCase();
        const kStudentUser = (k.studentUsername || '').toString().trim().toLowerCase();
        const kBeltNorm = normalizeBelt(k.beltLevel, k.beltKyu);
        const kScore = Number(k.score);
        const kTotal = Number(k.total);

        const sameStudent = (itemStudentId && (itemStudentId === kStudentId || itemStudentId === kStudentUser)) ||
                            (itemStudentUser && (itemStudentUser === kStudentId || itemStudentUser === kStudentUser));

        if (sameStudent &&
            itemBeltNorm === kBeltNorm &&
            kScore === itemScore &&
            kTotal === itemTotal &&
            Math.abs(itemTime - kTime) <= 60000) {
          matchIdx = i;
          break;
        }
      }

      if (matchIdx === -1) {
        kept.push(item);
      } else {
        const existing = kept[matchIdx];
        const itemHasDetails = Array.isArray(item.details) && item.details.length > 0;
        const existingHasDetails = Array.isArray(existing.details) && existing.details.length > 0;
        const itemIsOrig = !item.id?.startsWith('quiz_rec_') && !item.id?.startsWith('quiz_std_');
        const existingIsOrig = !existing.id?.startsWith('quiz_rec_') && !existing.id?.startsWith('quiz_std_');

        if ((!existingHasDetails && itemHasDetails) || (!existingIsOrig && itemIsOrig)) {
          kept[matchIdx] = item;
        }
      }
    }
    return kept.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  }

  // Saneamento imediato no startup para eliminar duplicatas acumuladas em localStorage
  try {
    const rawLocal = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS));
    if (Array.isArray(rawLocal) && rawLocal.length > 0) {
      const sanitized = deduplicateQuizSubmissions(rawLocal);
      if (sanitized.length !== rawLocal.length) {
        safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(trimQuizSubmissions(sanitized, 2000, 200)));
      }
    }
  } catch(e) {}

  function applySyncedKyuPauseState(src) {
    if (!src || typeof src !== 'object') return false;
    const inPauseUpd = Number(src.kyu_ranking_pause_updated_at || 0);
    if (inPauseUpd <= 0) return false;
    const localUpd = Number(localStorage.getItem('tkst_kyu_ranking_pause_updated_at') || 0);
    if (inPauseUpd > localUpd) {
      const isPaused = Boolean(src.kyu_ranking_paused);
      localStorage.setItem('tkst_kyu_ranking_paused', isPaused ? 'true' : 'false');
      if (isPaused && src.kyu_ranking_paused_at) {
        localStorage.setItem('tkst_kyu_ranking_paused_at', String(src.kyu_ranking_paused_at));
      } else {
        localStorage.removeItem('tkst_kyu_ranking_paused_at');
      }
      localStorage.setItem('tkst_kyu_ranking_pause_updated_at', String(inPauseUpd));
      return true;
    }
    return false;
  }

  async function pullQuizSubmissionsFromCloud() {
    try {
      const deletedSubIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
      const deletedSet = new Set(deletedSubIds);
      let fetchedSubs = null;

      // 1. Fonte oficial primária: Firebase nós leves de simulados + controle de ranking
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        try {
          const ts = Date.now();
          const [subsRes, delRes, resetRes, clearedRes, pausedRes, pausedAtRes, pauseUpdRes] = await Promise.all([
            fetch(`${fbUrl}/sync_state/quiz_submissions.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/deletedQuizSubIds.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/kyu_ranking_reset_at.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/quiz_list_cleared_at.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/kyu_ranking_paused.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/kyu_ranking_paused_at.json?_=${ts}`, { cache: 'no-store' }).catch(() => null),
            fetch(`${fbUrl}/sync_state/kyu_ranking_pause_updated_at.json?_=${ts}`, { cache: 'no-store' }).catch(() => null)
          ]);
          if (subsRes && subsRes.ok) {
            const subsJson = await subsRes.json().catch(() => null);
            if (Array.isArray(subsJson) && subsJson.length > 0) {
              fetchedSubs = subsJson;
            }
          }
          if (delRes && delRes.ok) {
            const delJson = await delRes.json().catch(() => null);
            if (Array.isArray(delJson)) {
              delJson.forEach(id => deletedSet.add(id));
            }
          }
          if (resetRes && resetRes.ok) {
            const rReset = await resetRes.json().catch(() => null);
            if (rReset && rReset !== 'null') {
              applyMaxIsoTimestamp('tkst_kyu_ranking_reset_at', String(rReset));
            }
          }
          if (clearedRes && clearedRes.ok) {
            const rCleared = await clearedRes.json().catch(() => null);
            if (rCleared && rCleared !== 'null') {
              applyMaxIsoTimestamp('tkst_quiz_list_cleared_at', String(rCleared));
            }
          }
          const [rPaused, rPausedAt, rPauseUpd] = await Promise.all([
            pausedRes && pausedRes.ok ? pausedRes.json().catch(() => null) : null,
            pausedAtRes && pausedAtRes.ok ? pausedAtRes.json().catch(() => null) : null,
            pauseUpdRes && pauseUpdRes.ok ? pauseUpdRes.json().catch(() => null) : null
          ]);
          if (Number(rPauseUpd || 0) > 0) {
            applySyncedKyuPauseState({
              kyu_ranking_paused: Boolean(rPaused),
              kyu_ranking_paused_at: (rPausedAt && rPausedAt !== 'null') ? rPausedAt : null,
              kyu_ranking_pause_updated_at: Number(rPauseUpd || 0)
            });
          }
        } catch(e) {}
      }

      // 2. Fallback secundário: endpoint /api/submission-commit
      if (!fetchedSubs) {
        try {
          const res = await fetch('/api/submission-commit', { cache: 'no-store' });
          if (res.ok) {
            const json = await res.json();
            if (json && json.success && json.data) {
              if (Array.isArray(json.data.quiz_submissions) && json.data.quiz_submissions.length > 0) {
                fetchedSubs = json.data.quiz_submissions;
              }
              if (Array.isArray(json.data.deletedQuizSubIds)) {
                json.data.deletedQuizSubIds.forEach(id => deletedSet.add(id));
              }
              if (json.data.kyu_ranking_reset_at) {
                applyMaxIsoTimestamp('tkst_kyu_ranking_reset_at', json.data.kyu_ranking_reset_at);
              }
              if (json.data.quiz_list_cleared_at) {
                applyMaxIsoTimestamp('tkst_quiz_list_cleared_at', json.data.quiz_list_cleared_at);
              }
              applySyncedKyuPauseState(json.data);
            }
          }
        } catch(e) {}
      }

      // 4. Tenta carregar do endpoint /api/sync
      if (!fetchedSubs) {
        try {
          const syncRes = await fetch('/api/sync', { cache: 'no-store' });
          if (syncRes.ok) {
            const syncJson = await syncRes.json();
            if (syncJson && syncJson.data && Array.isArray(syncJson.data.quiz_submissions) && syncJson.data.quiz_submissions.length > 0) {
              fetchedSubs = syncJson.data.quiz_submissions;
            }
          }
        } catch(e) {}
      }

      const localSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || [];
      const subMap = new Map();
      localSubs.forEach(s => {
        if (s && s.id && !deletedSet.has(s.id)) subMap.set(s.id, s);
      });
      if (Array.isArray(fetchedSubs)) {
        fetchedSubs.forEach(s => {
          if (s && s.id && !deletedSet.has(s.id)) subMap.set(s.id, s);
        });
      }

      // Helper para verificar se simulado equivalente já existe em subMap com índice O(1) de alta performance
      const existingSubIndex = new Set();
      subMap.forEach(s => {
        if (!s) return;
        const sId = (s.studentId || '').toString().trim().toLowerCase();
        const sUser = (s.studentUsername || '').toString().trim().toLowerCase();
        const sBelt = normalizeBelt(s.beltLevel, s.beltKyu);
        const dtMinute = Math.floor(new Date(s.date || 0).getTime() / 60000);
        if (sId) {
          existingSubIndex.add(`${sId}|${sBelt}|${s.score}|${s.total}|${dtMinute}`);
          existingSubIndex.add(`${sId}|${sBelt}|${s.score}|${s.total}|${dtMinute - 1}`);
          existingSubIndex.add(`${sId}|${sBelt}|${s.score}|${s.total}|${dtMinute + 1}`);
        }
        if (sUser) {
          existingSubIndex.add(`${sUser}|${sBelt}|${s.score}|${s.total}|${dtMinute}`);
          existingSubIndex.add(`${sUser}|${sBelt}|${s.score}|${s.total}|${dtMinute - 1}`);
          existingSubIndex.add(`${sUser}|${sBelt}|${s.score}|${s.total}|${dtMinute + 1}`);
        }
      });

      const hasEquivalentSubmission = (sid, suser, belt, beltKyu, score, total, date) => {
        const dtMinute = Math.floor(new Date(date || 0).getTime() / 60000);
        const targetSid = (sid || '').toString().trim().toLowerCase();
        const targetUser = (suser || '').toString().trim().toLowerCase();
        const targetBelt = normalizeBelt(belt, beltKyu);
        if (targetSid && existingSubIndex.has(`${targetSid}|${targetBelt}|${score}|${total}|${dtMinute}`)) return true;
        if (targetUser && existingSubIndex.has(`${targetUser}|${targetBelt}|${score}|${total}|${dtMinute}`)) return true;
        return false;
      };

      // 5. Auto-recupera simulados salvos em tkst_student_progress caso não existam ainda em submissions
      try {
        const isDeletedScore = buildDeletedScoreMatcher(deletedSet);
        const allProgress = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {};
        const allStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
        let recoveredAny = false;

        Object.keys(allProgress).forEach(uid => {
          const prog = allProgress[uid];
          if (prog && Array.isArray(prog.quizScores)) {
            const student = allStudents.find(s => s && (s.id === uid || s.username === uid)) || { id: uid, name: 'Aluno', username: uid, currentBelt: 'Faixa Branca', currentKyu: 7 };
            prog.quizScores.forEach((qs, qIdx) => {
              if (!qs || isDeletedScore(qs, [uid, student.id, student.username])) return;
              const score = typeof qs.score === 'number' ? qs.score : 10;
              const total = typeof qs.total === 'number' ? qs.total : 10;
              const belt = qs.beltLevel || student.currentBelt;
              const date = qs.date || new Date().toISOString();
              const subId = `quiz_rec_${uid}_${qIdx}_${new Date(date).getTime()}`;

              if (!hasEquivalentSubmission(student.id, student.username, belt, qs.beltKyu, score, total, date) && !subMap.has(subId) && !deletedSet.has(subId)) {
                const recSub = {
                  id: subId,
                  studentId: student.id,
                  studentName: student.name,
                  studentUsername: student.username,
                  studentBelt: student.currentBelt,
                  studentKyu: student.currentKyu !== undefined ? student.currentKyu : 7,
                  beltLevel: belt,
                  beltKyu: qs.beltKyu !== undefined ? qs.beltKyu : (student.currentKyu !== undefined ? student.currentKyu : 7),
                  score: score,
                  total: total,
                  percentage: typeof qs.percentage === 'number' ? qs.percentage : 100,
                  passed: typeof qs.score === 'number' ? (score / (total || 10)) >= 0.7 : true,
                  perfect: typeof qs.score === 'number' ? score === (total || 10) : true,
                  date: date,
                  details: []
                };
                subMap.set(subId, recSub);
                recoveredAny = true;
              }
            });
          }
        });

        // Também varre allStudents.quizScores
        allStudents.forEach(std => {
          if (std && Array.isArray(std.quizScores)) {
            std.quizScores.forEach((qs, qIdx) => {
              if (!qs || isDeletedScore(qs, [std.id, std.username])) return;
              const score = typeof qs.score === 'number' ? qs.score : 10;
              const total = typeof qs.total === 'number' ? qs.total : 10;
              const belt = qs.beltLevel || std.currentBelt;
              const date = qs.date || new Date().toISOString();
              const subId = `quiz_std_${std.id}_${qIdx}_${new Date(date).getTime()}`;

              if (!hasEquivalentSubmission(std.id, std.username, belt, qs.beltKyu, score, total, date) && !subMap.has(subId) && !deletedSet.has(subId)) {
                const recSub = {
                  id: subId,
                  studentId: std.id,
                  studentName: std.name,
                  studentUsername: std.username,
                  studentBelt: std.currentBelt,
                  studentKyu: std.currentKyu !== undefined ? std.currentKyu : 7,
                  beltLevel: belt,
                  beltKyu: qs.beltKyu !== undefined ? qs.beltKyu : (std.currentKyu !== undefined ? std.currentKyu : 7),
                  score: score,
                  total: total,
                  percentage: typeof qs.percentage === 'number' ? qs.percentage : 100,
                  passed: typeof qs.score === 'number' ? (score / (total || 10)) >= 0.7 : true,
                  perfect: typeof qs.score === 'number' ? score === (total || 10) : true,
                  date: date,
                  details: []
                };
                subMap.set(subId, recSub);
                recoveredAny = true;
              }
            });
          }
        });

        if (recoveredAny && window.TKST_AUTH && typeof window.TKST_AUTH.isMasterAdmin === 'function' && window.TKST_AUTH.isMasterAdmin()) {
          const syncList = trimQuizSubmissions(deduplicateQuizSubmissions(Array.from(subMap.values())), 2000, 200);
          pushQuizSubmissionsToServer(syncList, Array.from(deletedSet));
        }
      } catch(e) {}

      const rawMerged = Array.from(subMap.values())
        .map(s => {
          if (!s) return null;
          const { details, ...lightweight } = s;
          return lightweight;
        })
        .filter(Boolean);

      const mergedSubs = trimQuizSubmissions(deduplicateQuizSubmissions(rawMerged), 2000, 200);

      safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(mergedSubs));
      window.dispatchEvent(new CustomEvent('tkst_submissions_updated', { detail: mergedSubs }));
    } catch(err) {
      console.warn('Quiz submissions pull notice:', err);
    }
  }

  function getPendingQuizSubmissions() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_QUIZ_SUBS) || '[]');
      return Array.isArray(parsed) ? parsed.filter(s => s && s.id) : [];
    } catch (e) {
      return [];
    }
  }

  function savePendingQuizSubmissions(list) {
    try {
      const clean = Array.isArray(list) ? list.filter(s => s && s.id).slice(0, 50) : [];
      if (clean.length === 0) {
        localStorage.removeItem(STORAGE_KEY_PENDING_QUIZ_SUBS);
      } else {
        safeLocalStorageSet(STORAGE_KEY_PENDING_QUIZ_SUBS, JSON.stringify(clean));
      }
    } catch (e) {}
  }

  function enqueuePendingQuizSubmission(submission) {
    if (!submission || !submission.id) return;
    const queue = getPendingQuizSubmissions().filter(s => s.id !== submission.id);
    queue.unshift(submission);
    savePendingQuizSubmissions(queue);
  }

  function markPendingQuizSubmissionsSynced(ids) {
    const idSet = new Set(Array.isArray(ids) ? ids : []);
    if (idSet.size === 0) return;
    const remaining = getPendingQuizSubmissions().filter(s => !idSet.has(s.id));
    savePendingQuizSubmissions(remaining);
  }

  async function pushQuizSubmissionsToServer(submissions, deletedIds) {
    if (!Array.isArray(submissions)) return { ok: false, persisted: false };
    const deleted = Array.isArray(deletedIds) ? deletedIds : (JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || []);
    const kyuRankingResetAt = localStorage.getItem('tkst_kyu_ranking_reset_at') || null;
    const quizListClearedAt = localStorage.getItem('tkst_quiz_list_cleared_at') || null;
    const kyuRankingPaused = localStorage.getItem('tkst_kyu_ranking_paused') === 'true';
    const kyuRankingPausedAt = kyuRankingPaused ? (localStorage.getItem('tkst_kyu_ranking_paused_at') || null) : null;
    const kyuRankingPauseUpdatedAt = Number(localStorage.getItem('tkst_kyu_ranking_pause_updated_at') || 0);
    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 8000);
      const res = await fetch('/api/submission-commit', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        signal: ctrl.signal,
        body: JSON.stringify({
          quiz_submissions: submissions,
          deletedQuizSubIds: deleted,
          kyu_ranking_reset_at: kyuRankingResetAt,
          quiz_list_cleared_at: quizListClearedAt,
          kyu_ranking_paused: kyuRankingPaused,
          kyu_ranking_paused_at: kyuRankingPausedAt,
          kyu_ranking_pause_updated_at: kyuRankingPauseUpdatedAt
        })
      });
      clearTimeout(tid);
      if (res.ok) {
        const json = await res.json().catch(() => null);
        return { ok: true, persisted: Boolean(json && json.persisted) };
      }
      return { ok: false, persisted: false };
    } catch(err) {
      console.warn('Quiz submissions server commit notice:', err);
      return { ok: false, persisted: false };
    }
  }

  let _flushingPendingQuizSubs = false;
  async function flushPendingQuizSubmissions(showFeedback = false) {
    if (_flushingPendingQuizSubs) return { synced: 0, remaining: getPendingQuizSubmissions().length };
    const pending = getPendingQuizSubmissions();
    if (pending.length === 0) return { synced: 0, remaining: 0 };
    if (isOfflineExamModeEnabled()) {
      return { synced: 0, remaining: pending.length };
    }

    _flushingPendingQuizSubs = true;
    try {
      const deletedQuizSubIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]') || [];
      const delSet = new Set(deletedQuizSubIds);
      const activePending = pending.filter(s => s && s.id && !delSet.has(s.id));
      if (activePending.length === 0) {
        savePendingQuizSubmissions([]);
        return { synced: 0, remaining: 0 };
      }

      const localSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]') || [];
      const subMap = new Map();
      localSubs.forEach(s => {
        if (s && s.id && !delSet.has(s.id)) subMap.set(s.id, s);
      });
      activePending.forEach(s => {
        subMap.set(s.id, s);
      });
      const fullPayloadSubs = trimQuizSubmissions(deduplicateQuizSubmissions(Array.from(subMap.values())), 2000, 200);
      const [serverRes, cloudOk] = await Promise.all([
        pushQuizSubmissionsToServer(fullPayloadSubs, deletedQuizSubIds),
        pushToCloud()
      ]);

      if (cloudOk || (serverRes && serverRes.ok && serverRes.persisted)) {
        const flushedIds = activePending.map(s => s.id);
        markPendingQuizSubmissionsSynced(flushedIds);
        window.dispatchEvent(new CustomEvent('tkst_pending_quiz_synced', {
          detail: { count: flushedIds.length, showFeedback: Boolean(showFeedback) }
        }));
        return { synced: flushedIds.length, remaining: getPendingQuizSubmissions().length };
      }
      return { synced: 0, remaining: getPendingQuizSubmissions().length };
    } catch (e) {
      return { synced: 0, remaining: getPendingQuizSubmissions().length };
    } finally {
      _flushingPendingQuizSubs = false;
    }
  }

  // =========================================================================
  // MODO OFFLINE AUTOMATICO & FILA PERSISTENTE DE CORRECOES (FIREBASE + DOJOBOOK)
  // =========================================================================
  try {
    localStorage.removeItem(STORAGE_KEY_OFFLINE_EXAM_MODE);
  } catch (e) {}

  let _autoOfflineDetected = false;
  let _autoOfflineDetectedAt = 0;
  let _lastNetProbeAt = 0;
  let _activeNetProbePromise = null;

  function notifyOfflineExamStateChanged(reason, recovered = false) {
    const effective = isOfflineExamModeEnabled();
    try {
      window.dispatchEvent(new CustomEvent('tkst_offline_exam_mode_changed', {
        detail: { autoOffline: Boolean(_autoOfflineDetected), effective, reason: reason || '', recovered }
      }));
    } catch (e) {}
    if (recovered && !effective) {
      try {
        window.dispatchEvent(new CustomEvent('tkst_connectivity_restored', {
          detail: { reason: reason || 'probe_ok' }
        }));
      } catch (e) {}
    }
  }

  function isManualOfflineExamMode() {
    return false;
  }

  function isOfflineExamModeEnabled() {
    const netOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    return netOffline || Boolean(_autoOfflineDetected);
  }

  function markNetworkOffline(reason) {
    const wasAuto = _autoOfflineDetected;
    _autoOfflineDetected = true;
    _autoOfflineDetectedAt = Date.now();
    _lastNetProbeAt = Date.now();
    if (!wasAuto) {
      notifyOfflineExamStateChanged(reason || 'network_unreachable', false);
    }
    return true;
  }

  function markNetworkOnline(reason) {
    const wasAuto = _autoOfflineDetected;
    _autoOfflineDetected = false;
    _autoOfflineDetectedAt = 0;
    _lastNetProbeAt = Date.now();
    if (wasAuto) {
      notifyOfflineExamStateChanged(reason || 'network_ok', true);
      setTimeout(() => {
        flushPendingQuizSubmissions(true).catch(() => {});
      }, 250);
    }
    return true;
  }

  async function probeConnectivity(force = false, timeoutMs = 1800) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      markNetworkOffline('navigator_offline');
      return false;
    }
    if (!force && (Date.now() - _lastNetProbeAt) < 5000) {
      return !isOfflineExamModeEnabled();
    }
    if (_activeNetProbePromise) {
      return await _activeNetProbePromise;
    }

    _activeNetProbePromise = (async () => {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
      try {
        const res = await fetch(`./assets/data/version.json?_=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          ...(ctrl ? { signal: ctrl.signal } : {})
        });
        if (tid) clearTimeout(tid);
        _lastNetProbeAt = Date.now();
        if (res && res.ok) {
          markNetworkOnline('probe_ok');
          return true;
        }
        markNetworkOffline(`probe_http_${res ? res.status : 0}`);
        return false;
      } catch (e) {
        if (tid) clearTimeout(tid);
        markNetworkOffline((e && e.name) || 'probe_failed');
        return false;
      } finally {
        _activeNetProbePromise = null;
      }
    })();

    return await _activeNetProbePromise;
  }

  function setOfflineExamModeEnabled(enabled) {
    if (enabled) return markNetworkOffline('manual_fallback');
    return markNetworkOnline('reset');
  }

  function getPendingExamCorrections() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_PENDING_EXAM_CORRECTIONS) || '[]');
      return Array.isArray(parsed) ? parsed.filter(j => j && j.id && (j.needsFirebase || j.needsDojobook)) : [];
    } catch (e) {
      return [];
    }
  }

  function savePendingExamCorrections(list) {
    const clean = Array.isArray(list)
      ? list.filter(j => j && j.id && (j.needsFirebase || j.needsDojobook)).slice(0, 120)
      : [];
    try {
      if (clean.length === 0) {
        localStorage.removeItem(STORAGE_KEY_PENDING_EXAM_CORRECTIONS);
      } else {
        safeLocalStorageSet(STORAGE_KEY_PENDING_EXAM_CORRECTIONS, JSON.stringify(clean));
      }
    } catch (e) {}
    try {
      window.dispatchEvent(new CustomEvent('tkst_pending_exam_corrections_changed', {
        detail: { count: clean.length }
      }));
    } catch (e) {}
    return clean;
  }

  function enqueuePendingExamCorrection(job) {
    if (!job || !job.id) return getPendingExamCorrections();
    const jobId = String(job.id);
    const existing = getPendingExamCorrections();
    const prev = existing.find(j => String(j.id) === jobId);
    const nextJob = {
      id: jobId,
      createdAt: (prev && prev.createdAt) || job.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      needsFirebase: job.needsFirebase !== undefined ? Boolean(job.needsFirebase) : Boolean(prev && prev.needsFirebase),
      needsDojobook: job.needsDojobook !== undefined ? Boolean(job.needsDojobook) : Boolean(prev && prev.needsDojobook),
      correctedRecord: job.correctedRecord || (prev && prev.correctedRecord) || null,
      dojobookPayload: job.dojobookPayload || (prev && prev.dojobookPayload) || null,
      lastError: job.lastError || ''
    };
    const rest = existing.filter(j => String(j.id) !== jobId);
    if (nextJob.needsFirebase || nextJob.needsDojobook) {
      rest.unshift(nextJob);
    }
    return savePendingExamCorrections(rest);
  }

  function markPendingExamCorrectionPartSynced(id, part) {
    if (!id) return getPendingExamCorrections().length;
    const targetId = String(id);
    const queue = getPendingExamCorrections();
    const updated = [];
    queue.forEach(item => {
      if (String(item.id) !== targetId) {
        updated.push(item);
        return;
      }
      if (part === 'all') return;
      const copy = { ...item };
      if (part === 'firebase') copy.needsFirebase = false;
      if (part === 'dojobook') copy.needsDojobook = false;
      copy.updatedAt = new Date().toISOString();
      if (copy.needsFirebase || copy.needsDojobook) {
        updated.push(copy);
      }
    });
    return savePendingExamCorrections(updated).length;
  }

  function updatePendingExamCorrectionError(id, errText) {
    if (!id) return;
    const targetId = String(id);
    const queue = getPendingExamCorrections();
    const updated = queue.map(item => {
      if (String(item.id) !== targetId) return item;
      return { ...item, lastError: String(errText || '').slice(0, 180), updatedAt: new Date().toISOString() };
    });
    savePendingExamCorrections(updated);
  }

  async function syncCorrectedExamRecordToFirebase(lightweight, timeoutMs = 4500) {
    if (!lightweight || !lightweight.id) return { ok: false, status: 0 };
    if (isOfflineExamModeEnabled()) return { ok: false, status: 0, offline: true };
    const fbUrl = getEffectiveFirebaseUrl();
    if (!fbUrl) return { ok: false, status: 0 };

    const recordId = String(lightweight.id);
    const fbHeaders = getClientAuthHeaders();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      fetch(`${fbUrl}/corrected_exams_deleted/${encodeURIComponent(recordId)}.json`, {
        method: 'DELETE',
        headers: fbHeaders
      }).catch(() => {});

      const res = await fetch(`${fbUrl}/corrected_exams/${encodeURIComponent(recordId)}.json`, {
        method: 'PUT',
        headers: fbHeaders,
        body: JSON.stringify(lightweight),
        ...(controller ? { signal: controller.signal } : {})
      });
      if (timer) clearTimeout(timer);
      if (res && res.ok) markNetworkOnline('firebase_put_ok');
      return { ok: res.ok, status: res.status };
    } catch (e) {
      if (timer) clearTimeout(timer);
      markNetworkOffline((e && e.name) || 'firebase_put_fail');
      return { ok: false, status: 0, offline: true };
    }
  }

  // =========================================================================
  // KATA VIDEOS PERMANENT CLOUD SYNC & GITHUB STORAGE
  // =========================================================================
  async function pullKataVideosFromCloud() {
    try {
      let cloudVideos = null;
      try {
        const res = await fetch('/api/kata-commit', { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && json.success && json.data && typeof json.data === 'object' && Object.keys(json.data).length > 0) {
            cloudVideos = json.data;
          }
        }
      } catch(e) {}

      if (!cloudVideos) {
        try {
          const res = await fetch('assets/data/kata-videos.json?_=' + Date.now(), { cache: 'no-store' });
          if (res.ok) {
            const json = await res.json();
            if (json && typeof json === 'object' && Object.keys(json).length > 0) {
              cloudVideos = json;
            }
          }
        } catch(e) {}
      }

      if (cloudVideos) {
        let localVideos = {};
        try { localVideos = JSON.parse(localStorage.getItem(STORAGE_KEY_VIDEOS)) || {}; } catch(e) {}
        const merged = { ...cloudVideos, ...localVideos };
        const vStr = JSON.stringify(merged);
        if (localStorage.getItem(STORAGE_KEY_VIDEOS) !== vStr) {
          localStorage.setItem(STORAGE_KEY_VIDEOS, vStr);
          window.dispatchEvent(new CustomEvent('tkst_videos_updated', { detail: merged }));
        }
      }
    } catch(err) {
      console.warn('Kata videos pull notice:', err);
    }
  }

  async function pushKataVideosToServer(videos) {
    if (!videos || typeof videos !== 'object') return;
    try {
      fetch('/api/kata-commit', {
        method: 'POST',
        headers: getClientAuthHeaders(),
        body: JSON.stringify({
          custom_videos: videos
        })
      }).catch(() => {});
    } catch(err) {
      console.warn('Kata videos server commit notice:', err);
    }
  }

  // Sincronização em nuvem e arquivo para vídeos de Kumite
  async function pullKumiteVideosFromCloud() {
    try {
      let cloudVideos = null;
      try {
        const res = await fetch('assets/data/kumite-videos.json?_=' + Date.now(), { cache: 'no-store' });
        if (res.ok) {
          const json = await res.json();
          if (json && typeof json === 'object' && Object.keys(json).length > 0) {
            cloudVideos = json;
          }
        }
      } catch(e) {}

      if (cloudVideos) {
        let localVideos = {};
        try { localVideos = JSON.parse(localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS)) || {}; } catch(e) {}
        const merged = { ...cloudVideos, ...localVideos };
        const vStr = JSON.stringify(merged);
        if (localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS) !== vStr) {
          localStorage.setItem(STORAGE_KEY_KUMITE_VIDEOS, vStr);
          window.dispatchEvent(new CustomEvent('tkst_kumite_videos_updated', { detail: merged }));
        }
      }
    } catch(err) {
      console.warn('Kumite videos pull notice:', err);
    }
  }

  async function pushToCloud() {
    if (isSyncing) {
      syncPending = true;
      return false;
    }
    isSyncing = true;
    try {
      const deletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
      const dojos = (JSON.parse(localStorage.getItem(STORAGE_KEY_DOJOS)) || []).filter(d => typeof d === 'string' && d.trim().length > 0 && !deletedDojos.includes(d.toLowerCase().trim()));
      const rawStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
      const students = rawStudents.map(s => {
        if (!s) return null;
        const { password, phone, passwordHash, passwordSalt, ...safe } = s;
        return safe;
      }).filter(Boolean);

      const videos = JSON.parse(localStorage.getItem(STORAGE_KEY_VIDEOS)) || {};
      const kumite_videos = JSON.parse(localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS)) || {};
      const progress = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {};
      const deletedStudentIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
      const deletedQuizIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      const deletedQuizSubIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
      const deletedGlossaryTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      const pendingQuizSubs = getPendingQuizSubmissions();
      const rawSubsList = (JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || []).filter(s => s && !deletedQuizSubIds.includes(s.id));
      const pushSubMap = new Map();
      rawSubsList.forEach(s => { if (s && s.id) pushSubMap.set(s.id, s); });
      pendingQuizSubs.forEach(s => { if (s && s.id && !deletedQuizSubIds.includes(s.id)) pushSubMap.set(s.id, s); });
      const quiz_submissions = trimQuizSubmissions(deduplicateQuizSubmissions(Array.from(pushSubMap.values())), 2000, 200);
      const allSavedQuiz = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK)) || [];
      const currentUserForQuizGuard = (() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null'); } catch(e) { return null; }
      })();
      const isAdminWriter = Boolean(
        currentUserForQuizGuard &&
        (currentUserForQuizGuard.role === 'admin' ||
          String(currentUserForQuizGuard.username || '').trim().toLowerCase() === 'irons365')
      );
      const custom_quiz_bank = isAdminWriter
        ? stripDefaultImages(allSavedQuiz.filter(q => q && q.id && q.question && !deletedQuizIds.includes(q.id)))
        : undefined;
      
      const allGlossary = JSON.parse(localStorage.getItem(STORAGE_KEY_GLOSSARY)) || {};
      const custom_glossary = {};
      ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'].forEach(cat => {
        if (Array.isArray(allGlossary[cat])) {
          const edited = allGlossary[cat].filter(t => t && (t._edited || t._custom));
          if (edited.length > 0) custom_glossary[cat] = edited;
        }
      });

      const deletedMediaIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_MEDIA)) || [];
      const allMedia = JSON.parse(localStorage.getItem(STORAGE_KEY_MEDIA)) || [];
      const custom_media = allMedia.filter(m => !deletedMediaIds.includes(m.id));

      const deletedAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ALBUMS)) || [];
      const allAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_ALBUMS)) || [];
      const custom_albums = allAlbums.filter(a => a && a.id && !deletedAlbums.includes(a.id));

      const deletedSubAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_SUBALBUMS)) || [];
      const allSubAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
      const custom_subalbums = allSubAlbums.filter(s => {
        if (!s || !s.name) return false;
        const key = (s.albumId || 'exames') + '::' + s.name.trim().toLowerCase();
        return !deletedSubAlbums.includes(key);
      });

      const payload = {
        dojos,
        students,
        student_roles: JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}'),
        custom_videos: videos,
        custom_kumite_videos: kumite_videos,
        progress,
        quiz_submissions,
        ...(isAdminWriter ? {
          custom_quiz_bank,
          edited_quiz_questions: JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}')
        } : {}),
        custom_glossary,
        custom_media,
        custom_albums,
        custom_subalbums,
        custom_curriculum: JSON.parse(localStorage.getItem(STORAGE_KEY_CURRICULUM)) || {},
        home_slide_filter: (() => {
          try {
            const f = JSON.parse(localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) || 'null');
            return (f && typeof f === 'object') ? f : null;
          } catch (e) { return null; }
        })(),
        generated_exams: JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}'),
        kyu_ranking_reset_at: localStorage.getItem('tkst_kyu_ranking_reset_at') || null,
        quiz_list_cleared_at: localStorage.getItem('tkst_quiz_list_cleared_at') || null,
        kyu_ranking_paused: localStorage.getItem('tkst_kyu_ranking_paused') === 'true',
        kyu_ranking_paused_at: localStorage.getItem('tkst_kyu_ranking_paused') === 'true' ? (localStorage.getItem('tkst_kyu_ranking_paused_at') || null) : null,
        kyu_ranking_pause_updated_at: Number(localStorage.getItem('tkst_kyu_ranking_pause_updated_at') || 0),
        deletedMediaIds,
        deletedAlbums,
        deletedSubAlbums,
        deletedStudentIds,
        ...(isAdminWriter ? { deletedQuizIds } : {}),
        deletedQuizSubIds,
        deletedGlossaryTerms,
        deletedDojos,
        senderId: CLIENT_SENDER_ID,
        timestamp: Date.now()
      };

      const payloadStr = JSON.stringify(payload);

      // 0. Post to Google Firebase Realtime Database (Nuvem Oficial Permanente)
      let fbOk = false;
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        try {
          const fbCtrl = new AbortController();
          const fbTid = setTimeout(() => fbCtrl.abort(), 12000);
          const fbRes = await fetch(`${fbUrl}/sync_state.json`, {
            method: 'PUT',
            headers: getClientAuthHeaders(),
            signal: fbCtrl.signal,
            body: payloadStr
          });
          clearTimeout(fbTid);
          fbOk = Boolean(fbRes && fbRes.ok);
        } catch (fbErr) {
          fbOk = false;
        }
      }

      // 1. Post to Vercel Serverless Sync API (garante persistência de estado em nuvem)
      try {
        await fetch('/api/sync', {
          method: 'POST',
          headers: getClientAuthHeaders(),
          body: payloadStr
        });
      } catch(syncErr) {
        console.warn('Vercel sync notice:', syncErr);
      }

      // 2. Post to real-time pubsub stream (ntfy.sh) com proteção estrita do limite de 4KB
      try {
        if (payloadStr.length <= 3500) {
          await fetch(SYNC_URL, {
            method: 'POST',
            headers: { 
              'Title': 'TKST_DATA_V2',
              'Content-Type': 'text/plain; charset=utf-8'
            },
            body: payloadStr
          });
        } else {
          // Payload grande: envia ping de notificação ultra-leve (< 100 bytes) para não estourar o limite de 4KB do ntfy.sh
          await fetch(SYNC_URL, {
            method: 'POST',
            headers: { 
              'Title': 'TKST_DATA_V2_PING',
              'Content-Type': 'text/plain; charset=utf-8'
            },
            body: JSON.stringify({ type: 'sync_notification', senderId: CLIENT_SENDER_ID, timestamp: Date.now() })
          });
          // Garante transmissão das questões em lotes seguros (< 3.5KB) para o PC/celular em tempo real
          if (custom_quiz_bank && custom_quiz_bank.length > 0) {
            broadcastQuizBankChunks(custom_quiz_bank);
          }
        }
      } catch(ntfyErr) {
        console.warn('ntfy.sh stream notice:', ntfyErr);
      }

      window.dispatchEvent(new CustomEvent('tkst_cloud_synced', { detail: { type: 'push', time: new Date() } }));
      return fbOk;
    } catch(err) {
      console.warn('Cloud auto-push notice:', err);
      return false;
    } finally {
      isSyncing = false;
      if (syncPending) {
        syncPending = false;
        setTimeout(() => {
          pushToCloud().then((ok) => {
            if (ok && getPendingQuizSubmissions().length > 0) {
              flushPendingQuizSubmissions(false).catch(() => {});
            }
          }).catch(() => {});
        }, 300);
      }
    }
  }

  let _mistakesPushTimer = null;
  function scheduleMistakesCloudPush() {
    if (_mistakesPushTimer) clearTimeout(_mistakesPushTimer);
    _mistakesPushTimer = setTimeout(() => {
      _mistakesPushTimer = null;
      pushToCloud().catch(() => {});
    }, 1500);
  }

  function normalizeMistakeKeyClient(q) {
    if (!q) return '';
    if (q.k) return String(q.k).trim();
    if (q.id) return `id:${String(q.id).trim()}`;
    return `q:${String(q.question || '').trim().toLowerCase().replace(/\s+/g, ' ')}`;
  }

  function mergeQuizMistakesDataClient(entryA, entryB) {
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
      const key = normalizeMistakeKeyClient(item);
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

  function mergeQuizScoresArrays(arrA, arrB, ownerKeys = [], deletedSubIds = null) {
    const isDeletedScore = buildDeletedScoreMatcher(deletedSubIds);
    const combined = [
      ...(Array.isArray(arrA) ? arrA : []),
      ...(Array.isArray(arrB) ? arrB : [])
    ];
    if (combined.length === 0) return [];
    const unique = [];
    combined.forEach(item => {
      if (!item || typeof item !== 'object') return;
      if (isDeletedScore(item, ownerKeys)) return;
      const score = typeof item.score === 'number' ? item.score : (Number(item.score) || 0);
      const total = typeof item.total === 'number' ? item.total : (Number(item.total) || 10);
      const belt = normalizeBelt(item.beltLevel, item.beltKyu);
      const t = new Date(item.date || item.correctedAt || 0).getTime() || 0;
      const matchIdx = unique.findIndex(u => {
        if (u.id && item.id && String(u.id) === String(item.id)) return true;
        const uBelt = normalizeBelt(u.beltLevel, u.beltKyu);
        const ut = new Date(u.date || u.correctedAt || 0).getTime() || 0;
        return u.score === score && u.total === total && uBelt === belt && Math.abs(t - ut) <= 60000;
      });
      if (matchIdx === -1) {
        unique.push({ ...item, score, total });
      } else if ((!unique[matchIdx].id && item.id) || (String(unique[matchIdx].id || '').startsWith('legacy_') && item.id && !String(item.id).startsWith('legacy_'))) {
        unique[matchIdx] = { ...unique[matchIdx], id: item.id };
      }
    });
    return unique;
  }

  function mergeProgressMaps(localProg, cloudProg, deletedSubIds = null) {
    const base = (localProg && typeof localProg === 'object') ? { ...localProg } : {};
    Object.keys(base).forEach(uid => {
      const lEntry = base[uid];
      if (lEntry && typeof lEntry === 'object') {
        const mergedMistakes = mergeQuizMistakesDataClient(lEntry, null);
        base[uid] = {
          ...lEntry,
          quizScores: Array.isArray(lEntry.quizScores) ? mergeQuizScoresArrays(lEntry.quizScores, [], [uid], deletedSubIds) : lEntry.quizScores,
          ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
        };
      }
    });
    if (!cloudProg || typeof cloudProg !== 'object') return base;
    Object.keys(cloudProg).forEach(uid => {
      const cEntry = cloudProg[uid];
      if (!cEntry || typeof cEntry !== 'object') return;
      const lEntry = base[uid];
      if (!lEntry || typeof lEntry !== 'object') {
        const mergedMistakes = mergeQuizMistakesDataClient(cEntry, null);
        base[uid] = {
          ...cEntry,
          quizScores: mergeQuizScoresArrays(cEntry.quizScores, [], [uid], deletedSubIds),
          ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
        };
      } else {
        const mergedMistakes = mergeQuizMistakesDataClient(lEntry, cEntry);
        base[uid] = {
          ...lEntry,
          ...cEntry,
          masteredItems: { ...(lEntry.masteredItems || {}), ...(cEntry.masteredItems || {}) },
          quizScores: mergeQuizScoresArrays(lEntry.quizScores, cEntry.quizScores, [uid], deletedSubIds),
          ...(mergedMistakes.quizMistakes.length > 0 || Object.keys(mergedMistakes.masteredMistakes).length > 0 ? mergedMistakes : {})
        };
      }
    });
    return base;
  }

  function applyMaxIsoTimestamp(storageKey, incomingIso) {
    if (!incomingIso || incomingIso === 'null') return false;
    const inMs = new Date(incomingIso).getTime();
    if (!inMs || isNaN(inMs)) return false;
    const curIso = localStorage.getItem(storageKey);
    const curMs = curIso ? new Date(curIso).getTime() : 0;
    if (!curIso || isNaN(curMs) || inMs > curMs) {
      safeLocalStorageSet(storageKey, String(incomingIso));
      return true;
    }
    return false;
  }

  function applyCloudData(cloudData, options = {}) {
    if (!cloudData || typeof cloudData !== 'object') return;
    let changed = false;
    let submissionsChanged = false;

    // 0. Sync Kyu Ranking Reset At & Quiz List Cleared At
    if (cloudData.kyu_ranking_reset_at && applyMaxIsoTimestamp('tkst_kyu_ranking_reset_at', cloudData.kyu_ranking_reset_at)) {
      changed = true;
    }
    if (cloudData.quiz_list_cleared_at && applyMaxIsoTimestamp('tkst_quiz_list_cleared_at', cloudData.quiz_list_cleared_at)) {
      changed = true;
      submissionsChanged = true;
    }
    if (applySyncedKyuPauseState(cloudData)) {
      changed = true;
      submissionsChanged = true;
    }

    // 1. Sync Deleted Student IDs (Tombstones)
    let localDeleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
    if (Array.isArray(cloudData.deletedStudentIds)) {
      const mergedDeleted = Array.from(new Set([...localDeleted, ...cloudData.deletedStudentIds]));
      if (mergedDeleted.length !== localDeleted.length) {
        safeLocalStorageSet(STORAGE_KEY_DELETED, JSON.stringify(mergedDeleted));
        localDeleted = mergedDeleted;
        changed = true;
      }
    }

    // 2. Sync Deleted Quiz IDs (Tombstones for Quiz Questions)
    let localDeletedQuizzes = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
    if (Array.isArray(cloudData.deletedQuizIds)) {
      const mergedDelQuizzes = Array.from(new Set([...localDeletedQuizzes, ...cloudData.deletedQuizIds]));
      if (mergedDelQuizzes.length !== localDeletedQuizzes.length) {
        safeLocalStorageSet(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(mergedDelQuizzes));
        localDeletedQuizzes = mergedDelQuizzes;
        changed = true;
      }
    }

    // 3. Sync Deleted Quiz Submissions (Tombstones for Deleted Student Tests)
    let localDeletedSubIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
    if (Array.isArray(cloudData.deletedQuizSubIds)) {
      const mergedDelSubs = Array.from(new Set([...localDeletedSubIds, ...cloudData.deletedQuizSubIds]));
      if (mergedDelSubs.length !== localDeletedSubIds.length) {
        safeLocalStorageSet(STORAGE_KEY_DELETED_QUIZ_SUBS, JSON.stringify(mergedDelSubs));
        localDeletedSubIds = mergedDelSubs;
        changed = true;
      }
    }

    // 4. Sync Students (Expunge deleted & merge active with conflict protection)
    if (Array.isArray(cloudData.students)) {
      let localStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
      let localRoles = {};
      try { localRoles = JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}') || {}; } catch(e) { localRoles = {}; }
      if (cloudData.student_roles && typeof cloudData.student_roles === 'object') {
        Object.keys(cloudData.student_roles).forEach(sid => {
          const rec = cloudData.student_roles[sid];
          if (!rec || !rec.role) return;
          const cur = localRoles[sid];
          if (!cur || Number(rec.roleUpdatedAt || 0) >= Number(cur.roleUpdatedAt || 0)) {
            localRoles[sid] = rec;
          }
        });
        safeLocalStorageSet(STORAGE_KEY_ROLES, JSON.stringify(localRoles));
      }
      const studentMap = new Map();

      // Keep local students not deleted (and expunge any tombstoned quiz scores)
      localStudents.forEach(s => {
        if (s && s.id && !localDeleted.includes(s.id)) {
          const cleanScores = Array.isArray(s.quizScores)
            ? mergeQuizScoresArrays(s.quizScores, [], [s.id, s.username], localDeletedSubIds)
            : [];
          if (Array.isArray(s.quizScores) && cleanScores.length !== s.quizScores.length) changed = true;
          studentMap.set(s.id, { ...s, quizScores: cleanScores });
        }
      });

      // Merge cloud students not deleted
      cloudData.students.forEach(s => {
        if (!s || !s.id || localDeleted.includes(s.id)) return;
        const existing = studentMap.get(s.id);
        if (!existing) {
          const added = { ...s };
          const roleRec = localRoles[s.id];
          if (roleRec && roleRec.role && s.username !== 'irons365') {
            const rTime = Number(roleRec.roleUpdatedAt || 0);
            const sRoleTime = Number(s.roleUpdatedAt || s.updatedAt || 0);
            if (rTime >= sRoleTime) {
              added.role = roleRec.role === 'admin' ? 'admin' : 'aluno';
              added.roleUpdatedAt = rTime;
            }
          }
          studentMap.set(s.id, added);
          changed = true;
        } else {
          let studentModified = false;
          const merged = { ...existing };

          // Status conflict resolution:
          const existingStatus = existing.status || 'pending';
          const cloudStatus = s.status || 'pending';
          const localStatusTime = existing.statusUpdatedAt || (existingStatus === 'approved' ? 1 : 0);
          const cloudStatusTime = s.statusUpdatedAt || (cloudStatus === 'approved' ? 1 : 0);

          if (existingStatus !== 'pending' && cloudStatus === 'pending') {
            // NEVER revert approved/rejected to pending unless cloud statusUpdatedAt is strictly newer than local approval!
            if (cloudStatusTime > localStatusTime && cloudStatusTime > (existing.approvedAt ? new Date(existing.approvedAt).getTime() : 0)) {
              merged.status = cloudStatus;
              merged.statusUpdatedAt = cloudStatusTime;
              studentModified = true;
            }
          } else if (existingStatus === 'pending' && cloudStatus !== 'pending') {
            // Cloud has approval/rejection! Accept it!
            merged.status = cloudStatus;
            merged.statusUpdatedAt = cloudStatusTime || Date.now();
            if (s.approvedAt) merged.approvedAt = s.approvedAt;
            if (s.rejectedAt) merged.rejectedAt = s.rejectedAt;
            studentModified = true;
          } else if (cloudStatusTime >= localStatusTime) {
            if (merged.status !== cloudStatus) {
              merged.status = cloudStatus;
              studentModified = true;
            }
            merged.statusUpdatedAt = cloudStatusTime;
          }

          // Profile fields: update only if cloud is strictly newer than local edits
          const localUpdateTime = existing.updatedAt || 0;
          const cloudUpdateTime = s.updatedAt || 0;
          if (cloudUpdateTime > localUpdateTime) {
            ['name', 'phone', 'currentBelt', 'currentKyu', 'targetBelt', 'dojo', 'notes', 'avatar', 'startDate'].forEach(f => {
              if (s[f] !== undefined && s[f] !== null && s[f] !== '' && s[f] !== merged[f]) {
                merged[f] = s[f];
                studentModified = true;
              }
            });
            ['dojobookId', 'dojobookCod', 'dojobookNome'].forEach(f => {
              if (s[f] !== undefined && s[f] !== merged[f]) {
                merged[f] = s[f];
                studentModified = true;
              }
            });
            if (Array.isArray(s.quizScores) && s.quizScores.length > 0) {
              const combinedScores = mergeQuizScoresArrays(merged.quizScores, s.quizScores, [merged.id, merged.username], localDeletedSubIds);
              if (combinedScores.length !== (merged.quizScores ? merged.quizScores.length : 0)) {
                merged.quizScores = combinedScores;
                studentModified = true;
              }
            }
            if (s.password && !merged.password) {
              merged.password = s.password;
              studentModified = true;
            }
            merged.updatedAt = cloudUpdateTime;
          } else if (Array.isArray(s.quizScores) && s.quizScores.length > 0) {
            const combinedScores = mergeQuizScoresArrays(merged.quizScores, s.quizScores, [merged.id, merged.username], localDeletedSubIds);
            if (combinedScores.length !== (merged.quizScores ? merged.quizScores.length : 0)) {
              merged.quizScores = combinedScores;
              studentModified = true;
            }
          }

          // Role conflict resolution: timestamp-protected via roleUpdatedAt/updatedAt (never let legacy static snapshots revert)
          if (merged.username === 'irons365') {
            if (merged.role !== 'admin') {
              merged.role = 'admin';
              studentModified = true;
            }
          } else if (s.role) {
            const localRoleTime = Number(merged.roleUpdatedAt || merged.updatedAt || 0);
            const cloudRoleTime = Number(s.roleUpdatedAt || s.updatedAt || 0);
            if (cloudRoleTime > localRoleTime) {
              const nextRole = s.role === 'admin' ? 'admin' : 'aluno';
              if (merged.role !== nextRole || Number(merged.roleUpdatedAt || 0) !== cloudRoleTime) {
                merged.role = nextRole;
                merged.roleUpdatedAt = cloudRoleTime;
                studentModified = true;
              }
            }
          }

          const roleRec = localRoles[merged.id];
          if (roleRec && roleRec.role && merged.username !== 'irons365') {
            const recTime = Number(roleRec.roleUpdatedAt || 0);
            const curRoleTime = Number(merged.roleUpdatedAt || merged.updatedAt || 0);
            if (recTime >= curRoleTime) {
              const nextRole = roleRec.role === 'admin' ? 'admin' : 'aluno';
              if (merged.role !== nextRole || Number(merged.roleUpdatedAt || 0) !== recTime) {
                merged.role = nextRole;
                merged.roleUpdatedAt = recTime;
                studentModified = true;
              }
            }
          }

          // Presence / Last Active (always take newer)
          const localActive = existing.lastActive ? new Date(existing.lastActive).getTime() : 0;
          const cloudActive = s.lastActive ? new Date(s.lastActive).getTime() : 0;
          if (cloudActive > localActive) {
            merged.lastActive = cloudActive;
            studentModified = true;
          }

          if (studentModified) {
            studentMap.set(s.id, merged);
            changed = true;
          }
        }
      });

      const finalStudents = Array.from(studentMap.values());
      const localStr = localStorage.getItem(STORAGE_KEY_STUDENTS);
      const newStr = JSON.stringify(finalStudents);
      if (localStr !== newStr) {
        safeLocalStorageSet(STORAGE_KEY_STUDENTS, newStr);
        changed = true;
      }

      // Update logged-in user if their profile changed
      const currentUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER));
      if (currentUser) {
        const freshUser = finalStudents.find(s => s.id === currentUser.id || s.username === currentUser.username);
        if (freshUser && JSON.stringify(freshUser) !== JSON.stringify(currentUser)) {
          safeLocalStorageSet(STORAGE_KEY_USER, JSON.stringify(freshUser));
          window.dispatchEvent(new CustomEvent('tkst_user_changed', { detail: freshUser }));
          changed = true;
        }
      }

      if (options && options.isFirebaseSync && cloudData.students.length > 0) {
        autoHealMissingLocalStudents(cloudData.students, localDeleted, studentMap);
      }
    } else if (cloudData.student_roles && typeof cloudData.student_roles === 'object') {
      if (applyStudentRolesMap(cloudData.student_roles)) {
        changed = true;
      }
    }

    // Sync Deleted Dojos (Tombstone)
    let localDeletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
    if (!localDeletedDojos.includes('tkst matriz - central')) {
      localDeletedDojos.push('tkst matriz - central');
    }
    if (Array.isArray(cloudData.deletedDojos)) {
      const mergedDeletedDojos = Array.from(new Set([...localDeletedDojos, ...cloudData.deletedDojos.map(d => (d || '').toLowerCase().trim())]));
      if (mergedDeletedDojos.length !== localDeletedDojos.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_DOJOS, JSON.stringify(mergedDeletedDojos));
        localDeletedDojos = mergedDeletedDojos;
        changed = true;
      }
    }

    // 4. Sync Dojos (Tombstones ALWAYS win, never un-delete!)
    if (Array.isArray(cloudData.dojos)) {
      let localDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DOJOS)) || [];
      const combined = [...localDojos, ...cloudData.dojos];
      const mergedDojos = Array.from(new Set(combined))
        .filter(d => typeof d === 'string' && d.trim().length > 0 && !localDeletedDojos.includes(d.toLowerCase().trim()) && d.toLowerCase().trim() !== 'tkst matriz - central');
      const currentDojosStr = localStorage.getItem(STORAGE_KEY_DOJOS);
      const newDojosStr = JSON.stringify(mergedDojos);
      if (currentDojosStr !== newDojosStr) {
        localStorage.setItem(STORAGE_KEY_DOJOS, newDojosStr);
        changed = true;
      }
    }

    // 5. Sync Custom Videos (Incoming cloud updates take precedence over stale local storage)
    if (cloudData.custom_videos && typeof cloudData.custom_videos === 'object') {
      let localVideos = JSON.parse(localStorage.getItem(STORAGE_KEY_VIDEOS)) || {};
      const mergedVideos = { ...localVideos, ...cloudData.custom_videos };
      const vStr = JSON.stringify(mergedVideos);
      if (localStorage.getItem(STORAGE_KEY_VIDEOS) !== vStr) {
        localStorage.setItem(STORAGE_KEY_VIDEOS, vStr);
        window.dispatchEvent(new CustomEvent('tkst_videos_updated', { detail: mergedVideos }));
        changed = true;
      }
    }

    // 5b. Sync Custom Kumite Videos (Demonstrações oficiais de Kumite)
    if (cloudData.custom_kumite_videos && typeof cloudData.custom_kumite_videos === 'object') {
      let localKumiteVideos = JSON.parse(localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS)) || {};
      const mergedKumiteVideos = { ...localKumiteVideos, ...cloudData.custom_kumite_videos };
      const kvStr = JSON.stringify(mergedKumiteVideos);
      if (localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS) !== kvStr) {
        localStorage.setItem(STORAGE_KEY_KUMITE_VIDEOS, kvStr);
        window.dispatchEvent(new CustomEvent('tkst_kumite_videos_updated', { detail: mergedKumiteVideos }));
        changed = true;
      }
    }

    if (cloudData.progress && typeof cloudData.progress === 'object') {
      let localProg = {};
      try { localProg = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {}; } catch(e) {}
      const mergedProg = mergeProgressMaps(localProg, cloudData.progress, localDeletedSubIds);
      const pStr = JSON.stringify(mergedProg);
      if (localStorage.getItem(STORAGE_KEY_PROGRESS) !== pStr) {
        safeLocalStorageSet(STORAGE_KEY_PROGRESS, pStr);
        changed = true;
      }
      try {
        const curUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null');
        if (curUser && curUser.id && mergedProg[curUser.id] && Array.isArray(mergedProg[curUser.id].quizMistakes)) {
          const mKey = `${STORAGE_KEY_MISTAKES_PREFIX}${curUser.id}`;
          const nextMistakesStr = JSON.stringify(mergedProg[curUser.id].quizMistakes);
          if (localStorage.getItem(mKey) !== nextMistakesStr) {
            safeLocalStorageSet(mKey, nextMistakesStr);
            window.dispatchEvent(new CustomEvent('tkst_mistakes_updated', { detail: mergedProg[curUser.id].quizMistakes }));
          }
        }
      } catch (e) {}
    }

    // 6. Sync Quiz Submissions (Filter out tombstoned deleted tests, preserving compacted details)
    if (Array.isArray(cloudData.quiz_submissions)) {
      const localSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || [];
      const subMap = new Map();
      const putCompactSub = (s) => {
        if (!s || !s.id || localDeletedSubIds.includes(s.id)) return;
        const nextItem = Array.isArray(s.details) && s.details.length > 0
          ? { ...s, details: compactQuizDetailsArray(s.details) }
          : s;
        const prev = subMap.get(s.id);
        if (!prev) {
          subMap.set(s.id, nextItem);
        } else {
          const prevHas = Array.isArray(prev.details) && prev.details.length > 0;
          const nextHas = Array.isArray(nextItem.details) && nextItem.details.length > 0;
          if (!prevHas && nextHas) {
            subMap.set(s.id, { ...prev, ...nextItem });
          } else if (prevHas && !nextHas) {
            subMap.set(s.id, { ...nextItem, details: prev.details });
          } else {
            subMap.set(s.id, nextItem);
          }
        }
      };
      localSubs.forEach(putCompactSub);
      cloudData.quiz_submissions.forEach(putCompactSub);
      const mergedSubs = trimQuizSubmissions(deduplicateQuizSubmissions(Array.from(subMap.values())), 1200, 200);
      const newSubsStr = JSON.stringify(mergedSubs);
      if (localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) !== newSubsStr) {
        safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, newSubsStr);
        changed = true;
        submissionsChanged = true;
      }
    }

    // 7. Sync Custom Quiz Bank & Edited Questions (Filter out tombstoned deleted questions and merge with defaults)
    if ((Array.isArray(cloudData.custom_quiz_bank) && cloudData.custom_quiz_bank.length > 0) || (cloudData.edited_quiz_questions && typeof cloudData.edited_quiz_questions === 'object')) {
      const defaultList = (window.TKST_DEFAULT_QUIZ_BANK || []).filter(q => !localDeletedQuizzes.includes(q.id));
      let localSaved = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK)) || [];
      if (Array.isArray(localSaved)) {
        localSaved = restoreDefaultImages(localSaved);
      }
      const bankMap = new Map();
      defaultList.forEach(q => bankMap.set(q.id, { ...q }));
      localSaved.forEach(q => {
        if (!localDeletedQuizzes.includes(q.id)) bankMap.set(q.id, q);
      });

      let activeEditedMap = {};
      try {
        activeEditedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}');
      } catch(e) {}

      // Mescla edições que vieram da nuvem
      if (cloudData.edited_quiz_questions && typeof cloudData.edited_quiz_questions === 'object') {
        Object.keys(cloudData.edited_quiz_questions).forEach(qId => {
          const incomingQ = cloudData.edited_quiz_questions[qId];
          if (incomingQ && incomingQ.id && incomingQ.question && !localDeletedQuizzes.includes(incomingQ.id)) {
            const currentQ = activeEditedMap[qId];
            if (!currentQ || !currentQ.updatedAt || (incomingQ.updatedAt && incomingQ.updatedAt >= currentQ.updatedAt)) {
              activeEditedMap[qId] = incomingQ;
              changed = true;
            }
          }
        });
      }

      if (Array.isArray(cloudData.custom_quiz_bank)) {
        const restoredIncoming = restoreDefaultImages(cloudData.custom_quiz_bank);
        restoredIncoming.forEach(q => {
          if (!localDeletedQuizzes.includes(q.id) && q && q.id && q.question) {
            if (activeEditedMap[q.id]) {
              const eq = activeEditedMap[q.id];
              if (q._edited && q.updatedAt && eq.updatedAt && q.updatedAt > eq.updatedAt) {
                activeEditedMap[q.id] = q;
                bankMap.set(q.id, q);
                changed = true;
              } else {
                bankMap.set(q.id, eq);
              }
            } else {
              const localQ = bankMap.get(q.id);
              const updatedItem = { ...(localQ || {}), ...q, image: q.image || (localQ && localQ.image) || '' };
              bankMap.set(q.id, updatedItem);
              if (q._edited) {
                activeEditedMap[q.id] = updatedItem;
                changed = true;
              }
            }
          }
        });
      }

      // Re-aplica mapa dedicado de edições com prioridade absoluta
      Object.keys(activeEditedMap).forEach(qId => {
        const eq = activeEditedMap[qId];
        if (eq && eq.id && eq.question && !localDeletedQuizzes.includes(eq.id)) {
          const vaultQ = bankMap.get(eq.id);
          const finalItem = { ...(vaultQ || {}), ...eq, _edited: true, _custom: true, image: eq.image || (vaultQ && vaultQ.image) || '' };
          bankMap.set(eq.id, finalItem);
          activeEditedMap[qId] = finalItem;
        }
      });

      try {
        localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(activeEditedMap));
      } catch(e) {}

      const mergedBank = Array.from(bankMap.values());
      const currentBankLength = Array.isArray(window.TKST_QUIZ_BANK) ? window.TKST_QUIZ_BANK.length : 0;
      safeSaveQuizBank(mergedBank);
      window.TKST_QUIZ_BANK = mergedBank;
      window.TKST_QUIZ = mergedBank;
      if (changed || currentBankLength !== mergedBank.length) {
        window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', { detail: { count: mergedBank.length, updated: true } }));
        changed = true;
      }
    }

    // 8. Sync Custom Glossary (Merge with defaults and filter deleted terms)
    let localDeletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
    if (Array.isArray(cloudData.deletedGlossaryTerms)) {
      const mergedDelTerms = Array.from(new Set([...localDeletedTerms, ...cloudData.deletedGlossaryTerms]));
      if (mergedDelTerms.length !== localDeletedTerms.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_GLOSSARY, JSON.stringify(mergedDelTerms));
        localDeletedTerms = mergedDelTerms;
        changed = true;
      }
    }

    if (cloudData.custom_glossary && typeof cloudData.custom_glossary === 'object' && Object.keys(cloudData.custom_glossary).length > 0) {
      const defaultGlossary = window.TKST_DEFAULT_GLOSSARY || window.TKST_GLOSSARY || {};
      let baseGlossary = JSON.parse(JSON.stringify(defaultGlossary));
      let localGlossary = JSON.parse(localStorage.getItem(STORAGE_KEY_GLOSSARY)) || baseGlossary;
      const fileCustom = window.TKST_CUSTOM_GLOSSARY || {};

      ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'].forEach(cat => {
        if (!baseGlossary[cat]) baseGlossary[cat] = [];
        const termMap = new Map();
        baseGlossary[cat].forEach(t => {
          if (t && t.japanese) termMap.set(t.japanese.toLowerCase().trim(), { ...t });
        });
        if (fileCustom && Array.isArray(fileCustom[cat])) {
          fileCustom[cat].forEach(t => {
            if (t && t.japanese && !localDeletedTerms.includes(t.japanese.toLowerCase().trim())) {
              termMap.set(t.japanese.toLowerCase().trim(), t);
            }
          });
        }
        (cloudData.custom_glossary[cat] || []).forEach(t => {
          if (t && t.japanese && !localDeletedTerms.includes(t.japanese.toLowerCase().trim())) {
            const key = t.japanese.toLowerCase().trim();
            const existing = termMap.get(key);
            if (!existing || !existing.updatedAt || (t.updatedAt && t.updatedAt >= existing.updatedAt)) {
              const merged = (!t.image && existing && existing.image) ? { ...t, image: existing.image } : t;
              termMap.set(key, merged);
            }
          }
        });
        (localGlossary[cat] || []).forEach(t => {
          if (t && t.japanese && !localDeletedTerms.includes(t.japanese.toLowerCase().trim())) {
            const key = t.japanese.toLowerCase().trim();
            const existing = termMap.get(key);
            if (!existing || !existing.updatedAt || (t.updatedAt && t.updatedAt >= existing.updatedAt) || t._edited) {
              const merged = (!t.image && existing && existing.image) ? { ...t, image: existing.image } : t;
              termMap.set(key, merged);
            }
          }
        });

        baseGlossary[cat] = Array.from(termMap.values()).filter(t => t && t.japanese && !localDeletedTerms.includes(t.japanese.toLowerCase().trim()));
      });

      const localGStr = localStorage.getItem(STORAGE_KEY_GLOSSARY);
      const newGStr = JSON.stringify(baseGlossary);
      if (localGStr !== newGStr) {
        localStorage.setItem(STORAGE_KEY_GLOSSARY, newGStr);
        window.TKST_GLOSSARY = baseGlossary;
        changed = true;
      }
    }

    // 9. Sync Deleted Media IDs & Custom Media
    let localDeletedMediaIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_MEDIA)) || [];
    if (Array.isArray(cloudData.deletedMediaIds)) {
      const mergedDelMedia = Array.from(new Set([...localDeletedMediaIds, ...cloudData.deletedMediaIds]));
      if (mergedDelMedia.length !== localDeletedMediaIds.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_MEDIA, JSON.stringify(mergedDelMedia));
        localDeletedMediaIds = mergedDelMedia;
        changed = true;
      }
    }

    if (Array.isArray(cloudData.custom_media)) {
      let localMedia = JSON.parse(localStorage.getItem(STORAGE_KEY_MEDIA)) || [];
      const mediaMap = new Map();
      localMedia.forEach(m => {
        if (m && m.id && !localDeletedMediaIds.includes(m.id)) mediaMap.set(m.id, m);
      });
      cloudData.custom_media.forEach(m => {
        if (m && m.id && !localDeletedMediaIds.includes(m.id)) {
          const localM = mediaMap.get(m.id);
          if (!localM || !localM.updatedAt || (m.updatedAt && m.updatedAt >= localM.updatedAt)) {
            mediaMap.set(m.id, m);
          }
        }
      });
      const mergedMedia = Array.from(mediaMap.values());
      const localMediaStr = localStorage.getItem(STORAGE_KEY_MEDIA);
      const newMediaStr = JSON.stringify(mergedMedia);
      if (localMediaStr !== newMediaStr) {
        localStorage.setItem(STORAGE_KEY_MEDIA, newMediaStr);
        window.dispatchEvent(new CustomEvent('tkst_media_updated', { detail: mergedMedia }));
        changed = true;
      }
    }

    // 10. Sync Deleted Albums & Custom Albums
    let localDeletedAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ALBUMS)) || [];
    if (Array.isArray(cloudData.deletedAlbums)) {
      const mergedDelAlbums = Array.from(new Set([...localDeletedAlbums, ...cloudData.deletedAlbums]));
      if (mergedDelAlbums.length !== localDeletedAlbums.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_ALBUMS, JSON.stringify(mergedDelAlbums));
        localDeletedAlbums = mergedDelAlbums;
        changed = true;
      }
    }

    if (Array.isArray(cloudData.custom_albums)) {
      let localAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_ALBUMS)) || [];
      const albumMap = new Map();
      localAlbums.forEach(a => {
        if (a && a.id && !localDeletedAlbums.includes(a.id)) albumMap.set(a.id, a);
      });
      cloudData.custom_albums.forEach(a => {
        if (a && a.id && !localDeletedAlbums.includes(a.id)) {
          const localA = albumMap.get(a.id);
          if (!localA || !localA.updatedAt || (a.updatedAt && a.updatedAt >= localA.updatedAt)) {
            albumMap.set(a.id, a);
          }
        }
      });
      const mergedAlbums = Array.from(albumMap.values());
      const localAlbStr = localStorage.getItem(STORAGE_KEY_ALBUMS);
      const newAlbStr = JSON.stringify(mergedAlbums);
      if (localAlbStr !== newAlbStr) {
        localStorage.setItem(STORAGE_KEY_ALBUMS, newAlbStr);
        window.dispatchEvent(new CustomEvent('tkst_albums_updated', { detail: mergedAlbums }));
        changed = true;
      }
    }

    // 11. Sync Deleted SubAlbums & Custom SubAlbums
    let localDeletedSubAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_SUBALBUMS)) || [];
    if (Array.isArray(cloudData.deletedSubAlbums)) {
      const mergedDelSubs = Array.from(new Set([...localDeletedSubAlbums, ...cloudData.deletedSubAlbums.map(k => (k || '').toLowerCase().trim())]));
      if (mergedDelSubs.length !== localDeletedSubAlbums.length) {
        localStorage.setItem(STORAGE_KEY_DELETED_SUBALBUMS, JSON.stringify(mergedDelSubs));
        localDeletedSubAlbums = mergedDelSubs;
        changed = true;
      }
    }

    if (Array.isArray(cloudData.custom_subalbums)) {
      let localSubAlbums = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
      const subMap = new Map();
      localSubAlbums.forEach(s => {
        if (s && s.name) {
          const key = (s.albumId || 'exames') + '::' + s.name.trim().toLowerCase();
          if (!localDeletedSubAlbums.includes(key)) subMap.set(key, s);
        }
      });
      cloudData.custom_subalbums.forEach(s => {
        if (s && s.name) {
          const key = (s.albumId || 'exames') + '::' + s.name.trim().toLowerCase();
          if (!localDeletedSubAlbums.includes(key)) {
            const localS = subMap.get(key);
            if (!localS || !localS.updatedAt || (s.updatedAt && s.updatedAt >= localS.updatedAt)) {
              subMap.set(key, s);
            }
          }
        }
      });
      const mergedSubs = Array.from(subMap.values());
      const localSubsStr = localStorage.getItem(STORAGE_KEY_SUBALBUMS);
      const newSubsStr = JSON.stringify(mergedSubs);
      if (localSubsStr !== newSubsStr) {
        localStorage.setItem(STORAGE_KEY_SUBALBUMS, newSubsStr);
        window.dispatchEvent(new CustomEvent('tkst_subalbums_updated', { detail: mergedSubs }));
        changed = true;
      }
    }

    // 12. Sync Custom Curriculum (Plano de Estudos)
    if (cloudData.custom_curriculum && typeof cloudData.custom_curriculum === 'object') {
      let localCurr = {};
      try { localCurr = JSON.parse(localStorage.getItem(STORAGE_KEY_CURRICULUM)) || {}; } catch(e) {}
      const mergedCurr = { ...localCurr, ...cloudData.custom_curriculum };
      const currStr = JSON.stringify(mergedCurr);
      if (localStorage.getItem(STORAGE_KEY_CURRICULUM) !== currStr) {
        safeLocalStorageSet(STORAGE_KEY_CURRICULUM, currStr);
        window.dispatchEvent(new CustomEvent('tkst_curriculum_updated'));
        changed = true;
      }
    }

    // 13. Sync Home Photo Slide Filter Config (Exclusivo Master)
    if (cloudData.home_slide_filter && typeof cloudData.home_slide_filter === 'object') {
      const nextFilter = normalizeHomeSlideFilter(cloudData.home_slide_filter);
      const curFilter = normalizeHomeSlideFilter((() => {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) || 'null'); } catch (e) { return null; }
      })());
      if (nextFilter.updatedAt > 0 && nextFilter.updatedAt >= curFilter.updatedAt) {
        const nextStr = JSON.stringify(nextFilter);
        if (localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) !== nextStr) {
          safeLocalStorageSet(STORAGE_KEY_HOME_SLIDE_FILTER, nextStr);
          window.dispatchEvent(new CustomEvent('tkst_home_slide_filter_updated', { detail: nextFilter }));
          changed = true;
        }
      }
    }

    // 13. Sync Generated Exams (Provas Geradas vinculadas ao código de 5 caracteres)
    if (cloudData.generated_exams && typeof cloudData.generated_exams === 'object') {
      try {
        let localExams = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}');
        const incoming = cloudData.generated_exams;
        const mergedExams = { ...localExams };
        Object.keys(incoming).forEach(k => {
          const rec = incoming[k];
          if (rec && typeof rec === 'object') {
            const raw = String(rec.examId || rec.baseExamId || k).replace(/^#/, '').trim().toUpperCase();
            const b5 = raw.split('-')[0].replace(/[^0-9A-Z]/g, '').slice(0, 5);
            mergedExams[k] = mergeExamRecordSafely(mergedExams[k], rec);
            if (raw && raw !== k) mergedExams[raw] = mergeExamRecordSafely(mergedExams[raw], rec);
            if (b5 && b5 !== k && b5 !== raw) mergedExams[b5] = mergeExamRecordSafely(mergedExams[b5], rec);
          }
        });
        const exStr = JSON.stringify(mergedExams);
        if (!window.TKST_GENERATED_EXAMS_CACHE) window.TKST_GENERATED_EXAMS_CACHE = {};
        Object.assign(window.TKST_GENERATED_EXAMS_CACHE, mergedExams);
        if (localStorage.getItem('tkst_generated_exams') !== exStr) {
          safeLocalStorageSet('tkst_generated_exams', exStr);
        }
      } catch(e) {}
    }

    if (changed) {
      window.dispatchEvent(new CustomEvent('tkst_cloud_synced', { detail: { type: 'pull', time: new Date() } }));
      if (submissionsChanged) {
        if (window.TKST_AUTH) window.TKST_AUTH._cachedSubs = null;
        window.dispatchEvent(new CustomEvent('tkst_submissions_updated'));
      }
    }
  }

  let lastPullTime = 0;
  let isPullingCloud = false;
  async function pullFromCloud(force = false) {
    const now = Date.now();
    if (isPullingCloud) return;
    if (!force && (now - lastPullTime < 4000)) {
      return; // Já sincronizou recentemente; evita tempestade de rede e travamentos
    }
    if (force && (now - lastPullTime < 1500)) {
      return; // Debounce mínimo para evitar rajada simultânea de startup + focus + visibilitychange
    }
    isPullingCloud = true;
    lastPullTime = now;
    try {
      flushPendingStudentSyncs().catch(() => {});
      flushPendingQuizSubmissions(false).catch(() => {});
      // 0. Hidrata provas geradas diretamente do arquivo JSON estático
      try {
        const examsRes = await fetch('./assets/data/generated-exams.json?_=' + Date.now(), { cache: 'no-store' });
        if (examsRes.ok) {
          const fileExams = await examsRes.json();
          if (fileExams && typeof fileExams === 'object') {
            let localExams = {};
            try { localExams = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}'); } catch(e) {}
            const merged = { ...fileExams, ...localExams };
            if (!window.TKST_GENERATED_EXAMS_CACHE) window.TKST_GENERATED_EXAMS_CACHE = {};
            Object.assign(window.TKST_GENERATED_EXAMS_CACHE, merged);
            safeLocalStorageSet('tkst_generated_exams', JSON.stringify(merged));
          }
        }
      } catch(e) {}

      // 1. Endpoint dedicado do quiz bank (mais confiável — dados nunca são sobrescritos)
      pullQuizBankFromCloud().catch(() => {});

      // 2. Endpoint dedicado de alunos permanentes no GitHub e cargos no Firebase
      pullStudentsFromCloud().catch(() => {});
      pullStudentRolesFromFirebase().catch(() => {});

      // 3. Endpoint dedicado de simulados permanentes no GitHub
      pullQuizSubmissionsFromCloud().catch(() => {});
      pullHomeSlideFilterFromCloud().catch(() => {});

      // 3b. Endpoint dedicado de provas geradas permanentes no GitHub
      try {
        if (window.TKST_AUTH && typeof window.TKST_AUTH.syncAllGeneratedExams === 'function') {
          window.TKST_AUTH.syncAllGeneratedExams().catch(() => {});
        }
      } catch(e) {}

      // 4. Endpoint dedicado de glossário japonês permanente no GitHub
      pullGlossaryFromCloud().catch(() => {});

      // 5. Endpoint dedicado de vídeos dos Katas permanente no GitHub
      pullKataVideosFromCloud().catch(() => {});
      pullKumiteVideosFromCloud().catch(() => {});

      let fetchedMainState = false;

      // 5b. Sincronização geral persistente via Google Firebase Realtime Database
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        try {
          const fbController = new AbortController();
          const fbTimeout = setTimeout(() => fbController.abort(), 12000);
          const fbRes = await fetch(fbUrl + '/sync_state.json', { cache: 'no-store', signal: fbController.signal });
          clearTimeout(fbTimeout);
          if (fbRes.ok) {
            const fbSync = await fbRes.json();
            if (fbSync && typeof fbSync === 'object') {
              applyCloudData(fbSync, { isFirebaseSync: true });
              fetchedMainState = true;
            }
          }
        } catch(e) {}
      }

      // 6. Vercel Serverless /api/sync (dados gerais: alunos, dojos, etc.)
      try {
        const apiRes = await fetch('/api/sync', { cache: 'no-store' });
        if (apiRes.ok) {
          const apiJson = await apiRes.json();
          if (apiJson && apiJson.success && apiJson.data) {
            applyCloudData(apiJson.data);
            fetchedMainState = true;
          }
        }
      } catch(e) {}

      // 3. Poll ntfy.sh (tempo real — histórico completo das últimas 24h com timeout)
      try {
        const pollController = new AbortController();
        const pollTimeout = setTimeout(() => pollController.abort(), 3500);
        const res = await fetch(SYNC_URL + '/json?poll=1&since=24h', { signal: pollController.signal });
        clearTimeout(pollTimeout);
        if (res.ok) {
          const text = await res.text();
          if (text && text.trim()) {
            const lines = text.trim().split('\n');
            let appliedMainCloudData = fetchedMainState;
            let addedAnyNtfySub = false;
            for (let i = lines.length - 1; i >= 0; i--) {
              try {
                const item = JSON.parse(lines[i]);
                const cloudData = await parseNtfyItem(item);
                if (cloudData) {
                  // Previne auto-eco: se a mensagem foi originada por esta mesma aba/dispositivo, ignora
                  if (cloudData.senderId && cloudData.senderId === CLIENT_SENDER_ID) {
                    continue;
                  }
                  if (cloudData.type === 'tkst_exam_generated' && cloudData.record) {
                    handleIncomingExamRecord(cloudData.record);
                    continue;
                  }
                  if (cloudData.type === 'tkst_quiz_submission' && cloudData.submission) {
                    if (handleIncomingQuizSubmission(cloudData.submission, true)) {
                      addedAnyNtfySub = true;
                    }
                    continue;
                  }
                  if (cloudData.type === 'tkst_quiz_edit_delta') {
                    handleIncomingQuizEditDelta(cloudData);
                    continue;
                  }
                  if (cloudData.type === 'tkst_quiz_chunk') {
                    handleIncomingQuizChunk(cloudData);
                    continue;
                  }
                  if (cloudData.type === 'quiz_sync_broadcast' && Array.isArray(cloudData.bank)) {
                    handleIncomingQuizChunk({ questions: cloudData.bank });
                    continue;
                  }
                  if (cloudData.type === 'sync_notification') {
                    continue;
                  }
                  if (!appliedMainCloudData) {
                    applyCloudData(cloudData);
                    appliedMainCloudData = true;
                  }
                }
              } catch(e) {}
            }
            if (addedAnyNtfySub) {
              window.dispatchEvent(new CustomEvent('tkst_submissions_updated'));
            }
          }
        }
      } catch(pollErr) {
        // Timeout ou falha transitória do ntfy silenciosa
      }
    } catch(err) {
      console.warn('Initial cloud pull notice:', err);
    } finally {
      isPullingCloud = false;
    }
  }

  function hasExamQuestionsArray(rec) {
    return Boolean(rec && Array.isArray(rec.questions) && rec.questions.length > 0 &&
      rec.questions.some(q => q && (q.question || q.title) && Array.isArray(q.options) && q.options.length >= 2));
  }

  function hasExamFullDetails(rec) {
    return Boolean(rec && (rec.studentName || rec.studentAbbr) && hasExamQuestionsArray(rec));
  }

  function mergeExamRecordSafely(existing, incoming) {
    if (!existing || typeof existing !== 'object') return incoming || null;
    if (!incoming || typeof incoming !== 'object') return existing;
    const merged = { ...existing, ...incoming };
    if (!hasExamQuestionsArray(incoming) && hasExamQuestionsArray(existing)) {
      merged.questions = existing.questions;
    }
    if (!incoming.studentName && existing.studentName) merged.studentName = existing.studentName;
    if (!incoming.studentAbbr && existing.studentAbbr) merged.studentAbbr = existing.studentAbbr;
    if (!incoming.studentId && existing.studentId) merged.studentId = existing.studentId;
    if (!incoming.dojoName && existing.dojoName) merged.dojoName = existing.dojoName;
    if ((!Array.isArray(incoming.answers) || incoming.answers.length === 0) && Array.isArray(existing.answers) && existing.answers.length > 0) {
      merged.answers = existing.answers;
    }
    if ((!incoming.date || String(incoming.date).includes('_')) && existing.date) merged.date = existing.date;
    return merged;
  }

  function handleIncomingExamRecord(rec) {
    if (!rec) return;
    try {
      const cleanId = String(rec.examId || rec.baseExamId || '').trim().toUpperCase();
      const baseCode = cleanId.replace(/^#/, '').split('-')[0].replace(/[^0-9A-Z]/g, '').slice(0, 5);
      if (!window.TKST_GENERATED_EXAMS_CACHE) window.TKST_GENERATED_EXAMS_CACHE = {};
      if (rec.examId) window.TKST_GENERATED_EXAMS_CACHE[rec.examId] = mergeExamRecordSafely(window.TKST_GENERATED_EXAMS_CACHE[rec.examId], rec);
      if (cleanId) window.TKST_GENERATED_EXAMS_CACHE[cleanId] = mergeExamRecordSafely(window.TKST_GENERATED_EXAMS_CACHE[cleanId], rec);
      if (baseCode) window.TKST_GENERATED_EXAMS_CACHE[baseCode] = mergeExamRecordSafely(window.TKST_GENERATED_EXAMS_CACHE[baseCode], rec);
      let localExams = {};
      try { localExams = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}'); } catch(e) {}
      if (rec.examId) localExams[rec.examId] = mergeExamRecordSafely(localExams[rec.examId], rec);
      if (cleanId) localExams[cleanId] = mergeExamRecordSafely(localExams[cleanId], rec);
      if (baseCode) localExams[baseCode] = mergeExamRecordSafely(localExams[baseCode], rec);
      safeLocalStorageSet('tkst_generated_exams', JSON.stringify(localExams));
    } catch(e) {}
  }

  function handleIncomingQuizSubmission(sub, suppressEvent = false) {
    if (!sub || !sub.id) return false;
    try {
      const deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
      if (deletedSubs.includes(sub.id)) return false;
      let localSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || [];
      const exists = localSubs.some(s => s && (s.id === sub.id || (s.studentId === sub.studentId && normalizeBelt(s.beltLevel, s.beltKyu) === normalizeBelt(sub.beltLevel, sub.beltKyu) && s.score === sub.score && s.total === sub.total && Math.abs(new Date(s.date || 0) - new Date(sub.date || 0)) <= 60000)));
      if (!exists) {
        localSubs.unshift(sub);
        localSubs = trimQuizSubmissions(deduplicateQuizSubmissions(localSubs), 2000, 200);
        safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(localSubs));

        // Atualiza notas do aluno local se existir (prioridade absoluta por studentId)
        try {
          let students = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
          let sIdx = sub.studentId ? students.findIndex(st => st && st.id === sub.studentId) : -1;
          if (sIdx === -1 && sub.studentUsername && String(sub.studentUsername).toLowerCase() !== 'aluno') {
            const subUserLow = String(sub.studentUsername).toLowerCase().trim();
            sIdx = students.findIndex(st => st && (st.username || '').toLowerCase().trim() === subUserLow);
          }
          if (sIdx !== -1) {
            const st = students[sIdx];
            if (!Array.isArray(st.quizScores)) st.quizScores = [];
            const subBeltNorm = normalizeBelt(sub.beltLevel, sub.beltKyu);
            const alreadyInProfile = st.quizScores.some(qs => qs && (
              (qs.id && sub.id && qs.id === sub.id) ||
              (normalizeBelt(qs.beltLevel, qs.beltKyu) === subBeltNorm && qs.score === sub.score && qs.total === sub.total && Math.abs(new Date(qs.date || 0) - new Date(sub.date || 0)) <= 60000)
            ));
            if (!alreadyInProfile) {
              st.quizScores.push({
                id: sub.id,
                date: sub.date,
                score: sub.score,
                total: sub.total,
                percentage: sub.percentage,
                beltLevel: sub.beltLevel,
                beltKyu: sub.beltKyu
              });
              localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
            }
          }
        } catch(e) {}

        if (!suppressEvent) {
          window.dispatchEvent(new CustomEvent('tkst_submissions_updated', { detail: localSubs }));
        }
        return true;
      }
      return false;
    } catch(e) {
      return false;
    }
  }

  function broadcastQuizSubmission(submission) {
    if (!submission) return;
    try {
      const payload = JSON.stringify({
        type: 'tkst_quiz_submission',
        submission: {
          id: submission.id,
          studentId: submission.studentId,
          studentName: submission.studentName,
          studentUsername: submission.studentUsername,
          studentBelt: submission.studentBelt,
          studentKyu: submission.studentKyu,
          beltLevel: submission.beltLevel,
          beltKyu: submission.beltKyu,
          score: submission.score,
          total: submission.total,
          percentage: submission.percentage,
          passed: submission.passed,
          perfect: submission.perfect,
          date: submission.date
        },
        senderId: CLIENT_SENDER_ID,
        timestamp: Date.now()
      });
      if (payload.length <= 3500) {
        fetch(SYNC_URL, {
          method: 'POST',
          headers: {
            'Title': 'TKST_QUIZ_SUBMISSION',
            'Content-Type': 'text/plain; charset=utf-8'
          },
          body: payload
        }).catch(() => {});
      }
    } catch(e) {}
  }

  let _activeFirebaseEs = null;
  function initFirebaseRealtimeStream() {
    try {
      const fbUrl = getEffectiveFirebaseUrl();
      if (!fbUrl || typeof EventSource === 'undefined') return;
      if (_activeFirebaseEs) {
        try { _activeFirebaseEs.close(); } catch(e) {}
        _activeFirebaseEs = null;
      }
      const es = new EventSource(fbUrl + '/quiz_bank.json');
      _activeFirebaseEs = es;

      const handleFirebasePayload = (path, data) => {
        if (!data) return;
        if (data.senderId && data.senderId === CLIENT_SENDER_ID) return;

        let localEditedMap = {};
        try { localEditedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}'); } catch(e) {}
        let modified = false;

        if (path === '/' || path === '') {
          if (Array.isArray(data.master_bank) && data.master_bank.length > 0) {
            safeSaveQuizBank(data.master_bank);
            window.TKST_QUIZ_BANK = restoreDefaultImages(data.master_bank);
            window.TKST_QUIZ = window.TKST_QUIZ_BANK;
            modified = true;
          } else if (Array.isArray(data.custom_bank) && data.custom_bank.length > 0) {
            safeSaveQuizBank(data.custom_bank);
            window.TKST_QUIZ_BANK = restoreDefaultImages(data.custom_bank);
            window.TKST_QUIZ = window.TKST_QUIZ_BANK;
            modified = true;
          }
          if (data.edited_questions && typeof data.edited_questions === 'object') {
            Object.keys(data.edited_questions).forEach(k => {
              const q = data.edited_questions[k];
              if (q && q.id) {
                const cur = localEditedMap[k];
                if (!cur || !cur.updatedAt || (q.updatedAt && q.updatedAt >= cur.updatedAt)) {
                  localEditedMap[k] = q;
                  modified = true;
                }
              }
            });
          }
          if (Array.isArray(data.deleted_ids)) {
            const curDel = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES) || '[]');
            const setDel = new Set([...curDel, ...data.deleted_ids]);
            localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(Array.from(setDel)));
          }
        } else if (path.startsWith('/master_bank') || path.startsWith('/custom_bank')) {
          if (Array.isArray(data) && data.length > 0) {
            safeSaveQuizBank(data);
            window.TKST_QUIZ_BANK = restoreDefaultImages(data);
            window.TKST_QUIZ = window.TKST_QUIZ_BANK;
            modified = true;
          }
        } else if (path.startsWith('/sync_meta')) {
          pullQuizBankFromCloud();
        } else if (path.startsWith('/edited_questions')) {
          if (data && data.id && data.question) {
            const cur = localEditedMap[data.id];
            if (!cur || !cur.updatedAt || (data.updatedAt && data.updatedAt >= cur.updatedAt)) {
              localEditedMap[data.id] = data;
              modified = true;
            }
          } else if (typeof data === 'object') {
            Object.keys(data).forEach(k => {
              const q = data[k];
              if (q && q.id && q.question) {
                const cur = localEditedMap[k];
                if (!cur || !cur.updatedAt || (q.updatedAt && q.updatedAt >= cur.updatedAt)) {
                  localEditedMap[k] = q;
                  modified = true;
                }
              }
            });
          }
        }

        if (modified) {
          localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(localEditedMap));
          if (Array.isArray(window.TKST_DEFAULT_QUIZ_BANK)) {
            Object.keys(localEditedMap).forEach(qId => {
              const eq = localEditedMap[qId];
              const dIdx = window.TKST_DEFAULT_QUIZ_BANK.findIndex(item => item && (item.id === qId || String(item.id) === String(qId)));
              if (dIdx !== -1) {
                window.TKST_DEFAULT_QUIZ_BANK[dIdx] = { ...window.TKST_DEFAULT_QUIZ_BANK[dIdx], ...eq };
              }
            });
          }
          if (Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS)) {
            Object.keys(localEditedMap).forEach(qId => {
              const eq = localEditedMap[qId];
              const vIdx = window.TKST_CUSTOM_VAULT_QUESTIONS.findIndex(item => item && (item.id === qId || String(item.id) === String(qId)));
              if (vIdx !== -1) {
                window.TKST_CUSTOM_VAULT_QUESTIONS[vIdx] = { ...window.TKST_CUSTOM_VAULT_QUESTIONS[vIdx], ...eq };
              }
            });
          }
          if (window.TKST_AUTH && typeof window.TKST_AUTH.getCustomQuizBank === 'function') {
            const updatedBank = window.TKST_AUTH.getCustomQuizBank();
            window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', {
              detail: { count: updatedBank.length, updated: true, fromFirebase: true }
            }));
          }
        }
      };

      es.addEventListener('put', (e) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed) handleFirebasePayload(parsed.path || '/', parsed.data);
        } catch(err) {}
      });

      es.addEventListener('patch', (e) => {
        try {
          const parsed = JSON.parse(e.data);
          if (parsed) handleFirebasePayload(parsed.path || '/', parsed.data);
        } catch(err) {}
      });

      es.onerror = () => {
        if (es.readyState === 2) {
          try { es.close(); } catch(e) {}
          _activeFirebaseEs = null;
          setTimeout(() => {
            if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
              initFirebaseRealtimeStream();
            }
          }, 10000);
        }
      };
    } catch(err) {
      console.warn('Firebase Realtime Stream notice:', err);
    }
  }

  let _activeEventSource = null;
  function initRealtimeStream() {
    try {
      if (typeof EventSource !== 'undefined') {
        if (_activeEventSource) {
          try { _activeEventSource.close(); } catch(e) {}
          _activeEventSource = null;
        }
        const es = new EventSource(SYNC_URL + '/sse');
        _activeEventSource = es;
        es.onmessage = async function(e) {
          try {
            const parsed = JSON.parse(e.data);
            if (parsed) {
              const cloudData = await parseNtfyItem(parsed);
              if (cloudData) {
                // Previne auto-eco: se a mensagem foi transmitida por este mesmo cliente, ignora completamente
                if (cloudData.senderId && cloudData.senderId === CLIENT_SENDER_ID) {
                  return;
                }
                if (cloudData.type === 'tkst_exam_generated' && cloudData.record) {
                  handleIncomingExamRecord(cloudData.record);
                } else if (cloudData.type === 'tkst_quiz_submission' && cloudData.submission) {
                  handleIncomingQuizSubmission(cloudData.submission);
                } else if (cloudData.type === 'tkst_quiz_edit_delta') {
                  handleIncomingQuizEditDelta(cloudData);
                } else if (cloudData.type === 'tkst_quiz_chunk') {
                  handleIncomingQuizChunk(cloudData);
                } else if (cloudData.type === 'quiz_sync_broadcast' && Array.isArray(cloudData.bank)) {
                  handleIncomingQuizChunk({ questions: cloudData.bank });
                } else if (cloudData.type === 'sync_notification') {
                  pullFromCloud(true);
                } else {
                  applyCloudData(cloudData);
                }
              }
            }
          } catch(err) {}
        };
        es.onerror = function() {
          if (es.readyState === 2) { // EventSource.CLOSED
            try { es.close(); } catch(e) {}
            _activeEventSource = null;
            setTimeout(() => {
              if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
                initRealtimeStream();
              }
            }, 4000);
          }
        };
      }
    } catch(err) {}
  }

  // Sincronização inicial em background diferida (nunca bloqueia o boot e nunca faz push sem ação do usuário)
  setTimeout(() => {
    pullFromCloud(true).catch(() => {});
    initFirebaseRealtimeStream();
    initRealtimeStream();
  }, 1000);

  // Sincronização automática em caso de retorno do app ou desbloqueio de tela
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        flushPendingQuizSubmissions(true).catch(() => {});
        pullFromCloud(true);
        if (!_activeFirebaseEs || _activeFirebaseEs.readyState === 2) {
          initFirebaseRealtimeStream();
        }
        if (!_activeEventSource || _activeEventSource.readyState === 2) {
          initRealtimeStream();
        }
      }
    });
    window.addEventListener('focus', () => {
      pullFromCloud(true);
      if (!_activeFirebaseEs || _activeFirebaseEs.readyState === 2) {
        initFirebaseRealtimeStream();
      }
    });
    window.addEventListener('online', () => {
      flushPendingStudentSyncs().catch(() => {});
      flushPendingQuizSubmissions(true).catch(() => {});
      pullFromCloud(true);
    });
    window.addEventListener('DOMContentLoaded', () => {
      pullGlossaryFromCloud();
    });
  }

  function initStorage() {
    // Reset legacy sessions if migrating to Nick system
    if (!localStorage.getItem(AUTH_VERSION_KEY)) {
      localStorage.removeItem(STORAGE_KEY_USER);
      localStorage.setItem(AUTH_VERSION_KEY, 'true');
    }

    // Initialize Dojos (Ensure deleted dojos and default list are clean)
    try {
      let deletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
      if (!deletedDojos.includes('tkst matriz - central')) {
        deletedDojos.push('tkst matriz - central');
        localStorage.setItem(STORAGE_KEY_DELETED_DOJOS, JSON.stringify(deletedDojos));
      }

      let savedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DOJOS));
      if (Array.isArray(savedDojos)) {
        savedDojos = savedDojos.filter(d => typeof d === 'string' && d.trim().length > 0 && !deletedDojos.includes(d.toLowerCase().trim()) && d.toLowerCase().trim() !== 'tkst matriz - central');
        localStorage.setItem(STORAGE_KEY_DOJOS, JSON.stringify(savedDojos));
      } else {
        localStorage.setItem(STORAGE_KEY_DOJOS, JSON.stringify(OFFICIAL_DOJOS));
      }
    } catch(e) {}

    // Seed default accounts (including Admin irons365 and João Gabriel)
    let students = [];
    try {
      students = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
    } catch(e) {
      students = [];
    }

    // Ensure Master Admin exists without hardcoded plain text credentials
    const adminIndex = students.findIndex(s => s.username === 'irons365');
    const masterAdminDefault = {
      id: 'admin_irons365',
      username: 'irons365',
      email: 'irons365@tkst.com.br',
      name: 'Sensei Diego',
      role: 'admin',
      currentBelt: 'Faixa Preta',
      targetBelt: 'Faixa Preta',
      currentKyu: 0,
      dojo: 'TKST Central & Diretoria Geral',
      startDate: '2000-01-01',
      avatar: 'assets/images/logo-tkst.png',
      status: 'approved',
      updatedAt: 1,
      notes: 'Administrador Master responsável por todo o sistema, arquivos e aprovações.'
    };

    if (adminIndex === -1) {
      students.unshift(masterAdminDefault);
    } else {
      // Keep all user edits (name, belt, etc.) and only fill missing fields
      students[adminIndex] = { ...masterAdminDefault, ...students[adminIndex] };
    }

    // Ensure João Gabriel Fonseca da Silva is ALWAYS present and approved (match strictly to prevent homonym collision)
    const joaoIndex = students.findIndex(s => {
      if (!s) return false;
      if (s.id === 'std_joaogabriel') return true;
      if (s.username && s.username.toLowerCase().trim() === 'joaogabriel.dasilva3150@gmail.com') return true;
      if (s.email && s.email.toLowerCase().trim() === 'joaogabriel.dasilva3150@gmail.com') return true;
      const fullNorm = String(s.name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
      return fullNorm === 'joao gabriel fonseca da silva';
    });
    const joaoGabrielDefault = {
      id: 'std_joaogabriel',
      username: 'joaogabriel.dasilva3150@gmail.com',
      email: 'joaogabriel.dasilva3150@gmail.com',
      name: 'João Gabriel Fonseca da Silva',
      role: 'aluno',
      currentBelt: 'Faixa Amarela (6º Kyu)',
      targetBelt: 'Faixa Vermelha (5º Kyu)',
      currentKyu: 6,
      dojo: 'TKST Santo Aleixo',
      startDate: '2026-08-20',
      avatar: 'assets/images/logo-tkst.png',
      status: 'approved',
      approvedAt: '2026-08-20T15:30:00.000Z',
      createdAt: '2026-08-20T15:08:00.000Z',
      updatedAt: 1,
      statusUpdatedAt: 1,
      notes: 'Aluno matriculado na unidade TKST Santo Aleixo. Acesso liberado pelo Sensei Diego.'
    };

    if (joaoIndex === -1) {
      students.push(joaoGabrielDefault);
    } else {
      students[joaoIndex] = { ...joaoGabrielDefault, ...students[joaoIndex], id: 'std_joaogabriel', status: 'approved' };
    }

    // Default sample students
    if (students.length === 2) {
      students.push(
        {
          id: 'std_01',
          username: 'lucas.karate',
          email: 'lucas@tkst.com.br',
          name: 'Lucas Silva',
          role: 'aluno',
          currentBelt: 'Faixa Branca',
          targetBelt: 'Faixa Amarela (6º Kyu)',
          currentKyu: 6,
          dojo: 'TKST Matriz - Central',
          startDate: '2026-01-10',
          avatar: 'assets/images/tigre.png',
          status: 'approved',
          notes: 'Treinando para o exame de Faixa Amarela.'
        },
        {
          id: 'std_02',
          username: 'mariana.costa',
          email: 'mariana@tkst.com.br',
          name: 'Mariana Costa',
          role: 'aluno',
          currentBelt: 'Faixa Vermelha',
          targetBelt: 'Faixa Laranja (4º Kyu)',
          currentKyu: 4,
          dojo: 'TKST Santo Aleixo',
          startDate: '2025-06-15',
          avatar: 'assets/images/logo-tkst-clean.png',
          status: 'approved',
          notes: 'Focada no Heian Sandan e Sanbon Kumite.'
        }
      );
    }

    // Auto-migra qualquer aluno pendente para aprovado imediatamente (elimina bloqueios de cadastro)
    let hadPending = false;
    students.forEach(s => {
      if (s && s.status === 'pending') {
        s.status = 'approved';
        s.approvedAt = s.approvedAt || new Date().toISOString();
        s.statusUpdatedAt = Date.now();
        hadPending = true;
      }
    });

    localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));

    if (!localStorage.getItem(STORAGE_KEY_PROGRESS)) {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify({}));
    }

    // Inicializa vídeos oficiais dos 26 Kata garantindo que nenhum Kata fique sem vídeo
    try {
      let currentVideos = JSON.parse(localStorage.getItem(STORAGE_KEY_VIDEOS));
      if (!currentVideos || typeof currentVideos !== 'object' || Object.keys(currentVideos).length === 0) {
        currentVideos = window.TKST_DEFAULT_KATA_VIDEOS || {};
        localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(currentVideos));
      } else if (window.TKST_DEFAULT_KATA_VIDEOS) {
        let changedVideos = false;
        Object.keys(window.TKST_DEFAULT_KATA_VIDEOS).forEach(kId => {
          if (!currentVideos[kId] || (Array.isArray(currentVideos[kId]) && currentVideos[kId].length === 0)) {
            currentVideos[kId] = window.TKST_DEFAULT_KATA_VIDEOS[kId];
            changedVideos = true;
          }
        });
        if (changedVideos) {
          localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(currentVideos));
        }
      }
    } catch(e) {}

    // Limpeza de emergência para simulados pesados (details) que estouram a cota do localStorage em celulares
    try {
      const rawSubs = localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS);
      if (rawSubs && (rawSubs.length > 30000 || rawSubs.includes('"details":['))) {
        const parsed = JSON.parse(rawSubs);
        if (Array.isArray(parsed)) {
          const lightweight = parsed.map(s => {
            if (!s) return null;
            const { details, ...rest } = s;
            return rest;
          }).filter(Boolean);
          safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(lightweight.slice(0, 500)));
        }
      }
    } catch(e) {}

    // Inicialização do storage concluída
  }

  initStorage();

  function normalizeExamBaseCode(raw) {
    if (!raw) return '';
    return String(raw).replace(/^#/, '').replace(/^C[OÓ]DIGO:?\s*/i, '').trim().toUpperCase().split('-')[0].replace(/[^0-9A-Z]/g, '').slice(0, 5);
  }

  function cacheGeneratedExamsMap(examsMap) {
    if (!examsMap || typeof examsMap !== 'object') return {};
    if (!window.TKST_GENERATED_EXAMS_CACHE) window.TKST_GENERATED_EXAMS_CACHE = {};
    let store = {};
    try { store = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}') || {}; } catch(e) {}

    Object.keys(examsMap).forEach(k => {
      const item = examsMap[k];
      if (!item || typeof item !== 'object') return;
      const exCache = window.TKST_GENERATED_EXAMS_CACHE[k];
      if (!exCache || (!exCache.studentName && item.studentName) || (!hasExamQuestionsArray(exCache) && hasExamQuestionsArray(item)) || Number(item.timestamp || 0) >= Number(exCache.timestamp || 0)) {
        window.TKST_GENERATED_EXAMS_CACHE[k] = mergeExamRecordSafely(exCache, item);
      }
      const exStore = store[k];
      if (!exStore || (!exStore.studentName && item.studentName) || (!hasExamQuestionsArray(exStore) && hasExamQuestionsArray(item)) || Number(item.timestamp || 0) >= Number(exStore.timestamp || 0)) {
        store[k] = mergeExamRecordSafely(exStore, item);
      }
    });

    safeLocalStorageSet('tkst_generated_exams', JSON.stringify(store));
    return store;
  }

  function findExamInMap(examsMap, baseCode, cleanId) {
    if (!examsMap || typeof examsMap !== 'object') return null;
    let match = (baseCode && examsMap[baseCode]) || (cleanId && examsMap[cleanId]);
    if (!match && baseCode) {
      match = Object.values(examsMap).find(x => {
        if (!x) return false;
        return normalizeExamBaseCode(x.examId || x.baseExamId) === baseCode;
      });
    }
    return match || null;
  }

  function normalizeHomeSlideFilter(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const albums = Array.isArray(src.albums)
      ? Array.from(new Set(src.albums.map(v => String(v || '').trim()).filter(Boolean)))
      : [];
    const subAlbums = Array.isArray(src.subAlbums)
      ? Array.from(new Set(src.subAlbums.map(v => String(v || '').trim().toLowerCase()).filter(Boolean)))
      : [];
    return {
      enabled: Boolean(src.enabled),
      albums,
      subAlbums,
      updatedAt: Number(src.updatedAt || 0) || 0
    };
  }

  async function pullHomeSlideFilterFromCloud() {
    try {
      const fbUrl = getEffectiveFirebaseUrl();
      if (!fbUrl) return null;
      const res = await fetch(`${fbUrl}/sync_state/home_slide_filter.json?_=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      const cloudCfg = await res.json().catch(() => null);
      if (cloudCfg && typeof cloudCfg === 'object') {
        const nextFilter = normalizeHomeSlideFilter(cloudCfg);
        const curFilter = normalizeHomeSlideFilter((() => {
          try { return JSON.parse(localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) || 'null'); } catch (e) { return null; }
        })());
        if (nextFilter.updatedAt > 0 && nextFilter.updatedAt >= curFilter.updatedAt) {
          const nextStr = JSON.stringify(nextFilter);
          if (localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) !== nextStr) {
            safeLocalStorageSet(STORAGE_KEY_HOME_SLIDE_FILTER, nextStr);
            window.dispatchEvent(new CustomEvent('tkst_home_slide_filter_updated', { detail: nextFilter }));
          }
        }
        return nextFilter;
      }
    } catch (e) { }
    return null;
  }

  async function fetchFirebaseJsonWithTimeout(relativePath, timeoutMs = 3000) {
    if (isOfflineExamModeEnabled()) return null;
    const fbUrl = getEffectiveFirebaseUrl();
    if (!fbUrl) return null;
    try {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tid = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
      const cleanPath = String(relativePath || '').replace(/^\/+/, '');
      const sep = cleanPath.includes('?') ? '&' : '?';
      const res = await fetch(`${fbUrl}/${cleanPath}${sep}_=${Date.now()}`, {
        cache: 'no-store',
        ...(controller ? { signal: controller.signal } : {})
      });
      if (tid) clearTimeout(tid);
      if (res.ok) {
        markNetworkOnline('firebase_get_ok');
        return await res.json().catch(() => null);
      }
    } catch(e) {
      if ((typeof navigator !== 'undefined' && navigator.onLine === false) || (e && (e.name === 'AbortError' || e.name === 'TypeError'))) {
        markNetworkOffline((e && e.name) || 'firebase_get_fail');
      }
    }
    return null;
  }

  window.TKST_AUTH = {
    syncNow: function() {
      return pullFromCloud(true);
    },

    pullStudentsFromCloud: function() {
      return pullStudentsFromCloud();
    },

    pullQuizSubmissionsFromCloud: function() {
      return pullQuizSubmissionsFromCloud();
    },

    pullHomeSlideFilterFromCloud: function() {
      return pullHomeSlideFilterFromCloud();
    },

    getHomeSlideFilter: function() {
      try {
        return normalizeHomeSlideFilter(JSON.parse(localStorage.getItem(STORAGE_KEY_HOME_SLIDE_FILTER) || 'null'));
      } catch (e) {
        return normalizeHomeSlideFilter(null);
      }
    },

    saveHomeSlideFilter: async function(config) {
      if (!this.isStrictMaster || !this.isStrictMaster()) {
        return { success: false, message: 'Somente o login Master (Sensei Diego) pode configurar os álbuns do slide.' };
      }
      const nextConfig = normalizeHomeSlideFilter({
        ...(config || {}),
        updatedAt: Date.now()
      });
      safeLocalStorageSet(STORAGE_KEY_HOME_SLIDE_FILTER, JSON.stringify(nextConfig));
      window.dispatchEvent(new CustomEvent('tkst_home_slide_filter_updated', { detail: nextConfig }));

      let cloudSynced = false;
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        try {
          const res = await fetch(`${fbUrl}/sync_state/home_slide_filter.json`, {
            method: 'PUT',
            headers: getClientAuthHeaders(),
            body: JSON.stringify(nextConfig)
          });
          cloudSynced = Boolean(res && res.ok);
        } catch (e) { }
      }
      pushToCloud().catch(() => {});
      return { success: true, cloudSynced, config: nextConfig };
    },

    pushNow: function() {
      return pushToCloud();
    },

    getAuthHeaders: function(extra = {}) {
      return getClientAuthHeaders(extra);
    },

    getCurrentUser: function() {
      try {
        let user = JSON.parse(localStorage.getItem(STORAGE_KEY_USER)) || null;
        if (user) {
          const all = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
          const found = all.find(s => s && (s.id === user.id || (s.username && s.username.toLowerCase() === (user.username || '').toLowerCase())));
          if (user.username === 'irons365' || (user.name && user.name.toLowerCase().includes('diego')) || user.username === 'carvalhonicole204@gmail.com' || user.id === 'std_1789162821949_aluw8') {
            user.name = 'Sensei Diego';
            user.role = 'admin';
            if (found) {
              if (found.dojobookId !== undefined) user.dojobookId = found.dojobookId;
              if (found.dojobookCod !== undefined) user.dojobookCod = found.dojobookCod;
              if (found.dojobookNome !== undefined) user.dojobookNome = found.dojobookNome;
            }
          } else if (found) {
            let syncChanged = false;
            if (found.role && found.role !== user.role) {
              user.role = found.role;
              syncChanged = true;
            }
            ['dojobookId', 'dojobookCod', 'dojobookNome'].forEach(f => {
              if (found[f] !== undefined && found[f] !== user[f]) {
                user[f] = found[f];
                syncChanged = true;
              }
            });
            if (syncChanged) {
              localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
            }
          }
        }
        return user;
      } catch (e) {
        return null;
      }
    },

    isAdmin: function() {
      const user = this.getCurrentUser();
      if (!user) return false;
      const uRole = (user.role || '').toLowerCase().trim();
      const uName = (user.username || '').toLowerCase().trim();
      return uRole === 'admin' || uName === 'irons365' || uName === 'admin';
    },

    isMasterAdmin: function() {
      const user = this.getCurrentUser();
      if (!user) return false;
      const uName = (user.username || '').toLowerCase().trim();
      return uName === 'irons365' || uName === 'admin';
    },

    isStrictMaster: function() {
      const user = this.getCurrentUser();
      if (!user) return false;
      return String(user.username || '').trim().toLowerCase() === 'irons365';
    },

    canManageStudents: function() {
      return this.isAdmin();
    },

    canManageCredentials: function() {
      return this.isAdmin();
    },

    _cachedStudents: null,
    _cachedStudentsRaw: null,

    getAllStudents: function() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]';
        if (this._cachedStudents && this._cachedStudentsRaw === raw) {
          return this._cachedStudents;
        }

        let students = JSON.parse(raw) || [];
        let updated = false;
        students.forEach(s => {
          if (s && s.status === 'pending') {
            s.status = 'approved';
            s.approvedAt = s.approvedAt || new Date().toISOString();
            updated = true;
          }
          if (s && (s.username === 'carvalhonicole204@gmail.com' || s.id === 'std_1789162821949_aluw8') && s.role !== 'admin') {
            s.role = 'admin';
            updated = true;
          }
        });

        function computeRegTime(s) {
          if (!s) return 0;
          if (s._regTime !== undefined) return s._regTime;
          if (s.createdAt) {
            const t = new Date(s.createdAt).getTime();
            if (!isNaN(t) && t > 0) return (s._regTime = t);
          }
          if (s.approvedAt) {
            const t = new Date(s.approvedAt).getTime();
            if (!isNaN(t) && t > 0) return (s._regTime = t);
          }
          if (s.startDate) {
            const t = new Date(s.startDate).getTime();
            if (!isNaN(t) && t > 0) return (s._regTime = t);
          }
          const match = (s.id || '').match(/\d{12,14}/);
          if (match) {
            const t = parseInt(match[0], 10);
            if (!isNaN(t) && t > 0) return (s._regTime = t);
          }
          if (s.updatedAt) {
            const t = typeof s.updatedAt === 'number' ? s.updatedAt : new Date(s.updatedAt).getTime();
            if (!isNaN(t) && t > 0) return (s._regTime = t);
          }
          return (s._regTime = 0);
        }

        students.forEach(s => { if (s) computeRegTime(s); });

        // Ordena por data de cadastro (mais recentes primeiro, Sensei Master no topo)
        students.sort((a, b) => {
          if (a.username === 'irons365') return -1;
          if (b.username === 'irons365') return 1;
          return (b._regTime || 0) - (a._regTime || 0);
        });

        this._cachedStudents = students;
        this._cachedStudentsRaw = raw;

        if (updated) {
          const newRaw = JSON.stringify(students);
          this._cachedStudentsRaw = newRaw;
          localStorage.setItem(STORAGE_KEY_STUDENTS, newRaw);
        }

        return students;
      } catch (e) {
        return [];
      }
    },

    getTodayRegisteredStudents: function() {
      const students = this.getAllStudents();
      const todayStr = new Date().toISOString().split('T')[0];
      return students.filter(s => {
        if (!s || s.username === 'irons365') return false;
        const regDate = s.createdAt ? s.createdAt.split('T')[0] : (s.approvedAt ? s.approvedAt.split('T')[0] : '');
        return regDate === todayStr;
      });
    },

    setStudentRole: function(studentId, newRole) {
      if (!this.canManageCredentials()) {
        return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode alterar credenciais de administradores.' };
      }
      return this.adminUpdateStudent(studentId, { role: newRole });
    },

    // ==========================================
    // DOJO MANAGEMENT
    // ==========================================
    getDojos: function() {
      let deletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
      if (!deletedDojos.includes('tkst matriz - central')) {
        deletedDojos.push('tkst matriz - central');
      }
      try {
        const dojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DOJOS));
        if (Array.isArray(dojos) && dojos.length > 0) {
          const filtered = dojos.filter(d => typeof d === 'string' && d.trim().length > 0 && !deletedDojos.includes(d.toLowerCase().trim()) && d.toLowerCase().trim() !== 'tkst matriz - central');
          if (filtered.length > 0) return filtered;
        }
      } catch(e) {}
      return OFFICIAL_DOJOS.filter(d => !deletedDojos.includes(d.toLowerCase().trim()) && d.toLowerCase().trim() !== 'tkst matriz - central');
    },

    addDojo: function(dojoName) {
      const trimmed = (dojoName || '').trim();
      if (!trimmed) return { success: false, message: 'Digite o nome do Dojo.' };

      let deletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
      deletedDojos = deletedDojos.filter(d => (d || '').toLowerCase().trim() !== trimmed.toLowerCase());
      localStorage.setItem(STORAGE_KEY_DELETED_DOJOS, JSON.stringify(deletedDojos));

      let dojos = this.getDojos();
      if (dojos.some(d => (d || '').toLowerCase().trim() === trimmed.toLowerCase())) {
        return { success: false, message: 'Já existe um Dojo cadastrado com este nome.' };
      }

      dojos.push(trimmed);
      localStorage.setItem(STORAGE_KEY_DOJOS, JSON.stringify(dojos));
      pushToCloud();
      return { success: true, dojos };
    },

    deleteDojo: function(dojoName) {
      const trimmed = (dojoName || '').trim();
      if (!trimmed) return { success: false, message: 'Nome inválido de Dojo.' };

      let deletedDojos = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_DOJOS)) || [];
      if (!deletedDojos.includes(trimmed.toLowerCase())) {
        deletedDojos.push(trimmed.toLowerCase());
      }
      localStorage.setItem(STORAGE_KEY_DELETED_DOJOS, JSON.stringify(deletedDojos));

      let dojos = this.getDojos();
      dojos = dojos.filter(d => (d || '').toLowerCase().trim() !== trimmed.toLowerCase());
      localStorage.setItem(STORAGE_KEY_DOJOS, JSON.stringify(dojos));
      pushToCloud();
      return { success: true, dojos };
    },

    // ==========================================
    // CUSTOM KATA VIDEOS (CLOUD SYNCED - MULTI-VIDEO SUPPORT)
    // ==========================================
    getCustomKataVideos: function() {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY_VIDEOS)) || {};
        const normalized = {};
        Object.keys(raw).forEach(kataId => {
          const val = raw[kataId];
          if (typeof val === 'string') {
            if (val.trim()) {
              normalized[kataId] = [{
                id: 'vid_legacy',
                title: 'Vídeo Técnico Principal',
                description: 'Demonstração oficial do Kata.',
                url: val.trim()
              }];
            }
          } else if (Array.isArray(val)) {
            normalized[kataId] = val.filter(v => v && v.url && v.url.trim()).map((v, i) => ({
              id: v.id || `vid_${i + 1}`,
              title: (v.title && v.title.trim()) || `Vídeo ${i + 1}`,
              description: (v.description && v.description.trim()) || '',
              url: v.url.trim()
            }));
          }
        });

        // Garante que todo Kata sem vídeo customizado receba os vídeos oficiais recuperados
        const defaults = window.TKST_DEFAULT_KATA_VIDEOS || {};
        Object.keys(defaults).forEach(kataId => {
          if (!normalized[kataId] || normalized[kataId].length === 0) {
            normalized[kataId] = defaults[kataId];
          }
        });

        return normalized;
      } catch (e) {
        return window.TKST_DEFAULT_KATA_VIDEOS || {};
      }
    },

    saveCustomKataVideos: function(videos) {
      localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(videos || {}));
      pushToCloud();
      pushKataVideosToServer(videos);
      window.dispatchEvent(new CustomEvent('tkst_videos_updated', { detail: videos }));
    },

    saveKataVideosList: function(kataId, list) {
      const allVideos = this.getCustomKataVideos();
      if (Array.isArray(list) && list.length > 0) {
        allVideos[kataId] = list.filter(v => v && v.url && v.url.trim()).map((v, i) => ({
          id: v.id || `vid_${Date.now()}_${i}`,
          title: (v.title && v.title.trim()) || `Vídeo ${i + 1}`,
          description: (v.description && v.description.trim()) || '',
          url: v.url.trim()
        }));
      } else {
        delete allVideos[kataId];
      }
      this.saveCustomKataVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    addKataVideo: function(kataId, title, url, description = '') {
      const allVideos = this.getCustomKataVideos();
      const currentList = allVideos[kataId] || [];
      if (!url || !url.trim()) return { success: false, message: 'URL do vídeo é obrigatória.' };

      currentList.push({
        id: `vid_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        title: (title && title.trim()) || `Vídeo ${currentList.length + 1}`,
        description: (description && description.trim()) || '',
        url: url.trim()
      });
      allVideos[kataId] = currentList;
      this.saveCustomKataVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    updateKataVideo: function(kataId, videoId, title, url, description = '') {
      const allVideos = this.getCustomKataVideos();
      const currentList = allVideos[kataId] || [];
      const idx = currentList.findIndex(v => v.id === videoId);
      if (idx === -1) return { success: false, message: 'Vídeo não encontrado.' };

      currentList[idx] = {
        id: videoId,
        title: (title && title.trim()) || `Vídeo ${idx + 1}`,
        description: (description && description.trim()) || '',
        url: url.trim()
      };
      allVideos[kataId] = currentList;
      this.saveCustomKataVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    deleteKataVideo: function(kataId, videoId) {
      const allVideos = this.getCustomKataVideos();
      let currentList = allVideos[kataId] || [];
      currentList = currentList.filter(v => v.id !== videoId);
      if (currentList.length > 0) {
        allVideos[kataId] = currentList;
      } else {
        delete allVideos[kataId];
      }
      this.saveCustomKataVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    saveKataVideo: function(kataId, url) {
      if (url && url.trim()) {
        return this.addKataVideo(kataId, 'Vídeo Técnico', url.trim(), '');
      } else {
        return this.saveKataVideosList(kataId, []);
      }
    },

    // ==========================================
    // KUMITE VIDEOS DEMONSTRATION MANAGEMENT
    // ==========================================
    getCustomKumiteVideos: function() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_KUMITE_VIDEOS);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch(e) {}
      return window.TKST_DEFAULT_KUMITE_VIDEOS || {};
    },

    saveCustomKumiteVideos: function(videos) {
      localStorage.setItem(STORAGE_KEY_KUMITE_VIDEOS, JSON.stringify(videos || {}));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_kumite_videos_updated', { detail: videos }));
    },

    saveCustomKumiteVideo: function(partKey, videoData) {
      if (!partKey) return { success: false, message: 'Chave da modalidade é obrigatória.' };
      const allVideos = this.getCustomKumiteVideos();
      if (!videoData || !videoData.url || !videoData.url.trim()) {
        delete allVideos[partKey];
      } else {
        allVideos[partKey] = {
          url: videoData.url.trim(),
          title: (videoData.title && videoData.title.trim()) || 'Vídeo Demonstrativo',
          description: (videoData.description && videoData.description.trim()) || '',
          updatedAt: Date.now()
        };
      }
      this.saveCustomKumiteVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    deleteCustomKumiteVideo: function(partKey) {
      const allVideos = this.getCustomKumiteVideos();
      delete allVideos[partKey];
      this.saveCustomKumiteVideos(allVideos);
      return { success: true, videos: allVideos };
    },

    pullKumiteVideosFromCloud: pullKumiteVideosFromCloud,

    // ==========================================
    // PRESENCE & ONLINE STATUS TRACKING
    // ==========================================
    isOnline: function(studentOrTimestamp) {
      if (!studentOrTimestamp) return false;
      let timestamp = studentOrTimestamp;
      if (typeof studentOrTimestamp === 'object') {
        const currentUser = this.getCurrentUser();
        if (currentUser && (currentUser.id === studentOrTimestamp.id || currentUser.username === studentOrTimestamp.username)) {
          return true;
        }
        timestamp = studentOrTimestamp.lastActive;
      }
      if (!timestamp) return false;
      const time = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
      if (isNaN(time) || time <= 0) return false;
      const diff = Date.now() - time;
      return diff >= 0 && diff <= 4 * 60 * 1000;
    },

    getLastSeenText: function(studentOrTimestamp) {
      if (this.isOnline(studentOrTimestamp)) return 'Online agora';
      let timestamp = studentOrTimestamp;
      if (typeof studentOrTimestamp === 'object') {
        timestamp = studentOrTimestamp.lastActive;
      }
      if (!timestamp) return 'Nunca acessou';
      const time = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
      if (isNaN(time) || time <= 0) return 'Nunca acessou';
      const diffMin = Math.max(0, Math.floor((Date.now() - time) / (1000 * 60)));
      if (diffMin < 1) return 'Online há instantes';
      if (diffMin < 60) return `Visto há ${diffMin}m`;
      const diffHours = Math.floor(diffMin / 60);
      if (diffHours < 24) return `Visto há ${diffHours}h`;
      const diffDays = Math.floor(diffHours / 24);
      return `Visto há ${diffDays}d`;
    },

    recordHeartbeat: function() {
      const user = this.getCurrentUser();
      if (!user) return;
      const now = Date.now();
      const prev = user.lastActive ? (typeof user.lastActive === 'number' ? user.lastActive : new Date(user.lastActive).getTime()) : 0;
      if (now - prev < 45000) return; // Limite de 1 heartbeat a cada 45s; zero overhead em cliques

      user.lastActive = now;
      try {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
        const raw = localStorage.getItem(STORAGE_KEY_STUDENTS);
        if (raw) {
          const students = JSON.parse(raw);
          const idx = students.findIndex(s => s.id === user.id || s.username === user.username);
          if (idx !== -1) {
            students[idx].lastActive = now;
            const newRaw = JSON.stringify(students);
            if (this._cachedStudents && this._cachedStudents[idx]) {
              this._cachedStudents[idx].lastActive = now;
            }
            this._cachedStudentsRaw = newRaw;
            localStorage.setItem(STORAGE_KEY_STUDENTS, newRaw);
          }
        }
      } catch(e) {}
    },

    // ==========================================
    // AUTHENTICATION (BY NICK OR USERNAME)
    // ==========================================
    setCurrentUser: function(user) {
      if (user) {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEY_USER);
      }
      window.dispatchEvent(new CustomEvent('tkst_user_changed', { detail: user }));
    },

    logout: function() {
      try {
        localStorage.removeItem('tkst_session_token');
      } catch(e) {}
      this.setCurrentUser(null);
    },

    _normalizeText: function(str) {
      if (!str || typeof str !== 'string') return '';
      return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
    },

    _derivePasswordHash: async function(password, existingSalt = null) {
      const passStr = String(password || '');
      if (!passStr || !window.crypto || !window.crypto.subtle) {
        return { salt: '', hash: '' };
      }
      let saltHex = existingSalt ? String(existingSalt).trim() : '';
      if (!saltHex) {
        const saltBytes = new Uint8Array(16);
        window.crypto.getRandomValues(saltBytes);
        saltHex = Array.from(saltBytes).map(b => b.toString(16).padStart(2, '0')).join('');
      }
      const saltArr = new Uint8Array(saltHex.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
      const passKey = await window.crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(passStr),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const bits = await window.crypto.subtle.deriveBits(
        { name: 'PBKDF2', salt: saltArr, iterations: 100000, hash: 'SHA-256' },
        passKey,
        256
      );
      const hashHex = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
      return { salt: saltHex, hash: hashHex };
    },

    _verifyPasswordPbkdf2: async function(password, saltHex, expectedHash) {
      if (!password || !saltHex || !expectedHash) return false;
      try {
        if (!window.crypto || !window.crypto.subtle) return false;
        const enc = new TextEncoder();
        const passKey = await window.crypto.subtle.importKey(
          'raw',
          enc.encode(password),
          { name: 'PBKDF2' },
          false,
          ['deriveBits']
        );
        const cleanSalt = saltHex.trim();
        const saltBytes = new Uint8Array(cleanSalt.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
        const derivedBits = await window.crypto.subtle.deriveBits(
          { name: 'PBKDF2', salt: saltBytes, iterations: 100000, hash: 'SHA-256' },
          passKey,
          256
        );
        const computed = Array.from(new Uint8Array(derivedBits))
          .map(b => b.toString(16).padStart(2, '0'))
          .join('');
        return computed.toLowerCase() === expectedHash.toLowerCase();
      } catch(e) {
        return false;
      }
    },

    findStudentFlexible: function(query) {
      if (!query || typeof query !== 'string') return null;
      const students = this.getAllStudents();
      const normQ = this._normalizeText(query);
      const normClean = normQ.replace(/[@._\s-]/g, '');
      const normPrefix = normQ.split('@')[0];

      return students.find(s => {
        if (!s) return false;
        const sUser = this._normalizeText(s.username);
        const sEmail = this._normalizeText(s.email);
        const sId = this._normalizeText(s.id);
        const sName = this._normalizeText(s.name);

        if (sUser === normQ || sEmail === normQ || sId === normQ) return true;

        const sEmailPrefix = sEmail.split('@')[0];
        const sUserPrefix = sUser.split('@')[0];
        if (sEmailPrefix === normQ || sUserPrefix === normQ) return true;
        if (normPrefix && (sEmailPrefix === normPrefix || sUserPrefix === normPrefix)) return true;

        if (sName && (sName === normQ || sName.startsWith(normQ + ' ') || normQ === sName.split(' ')[0])) return true;

        if (normClean && normClean.length >= 3) {
          if (sUser.replace(/[@._\s-]/g, '') === normClean) return true;
          if (sEmail.replace(/[@._\s-]/g, '') === normClean) return true;
        }

        return false;
      }) || null;
    },

    login: async function(identifier, password) {
      if (!identifier || !password) {
        return { success: false, message: 'Por favor, preencha o seu Nick de Usuário e a senha.' };
      }

      const cleanId = identifier.trim();
      const cleanPass = password.trim();

      // 1. Tenta chamar o endpoint centralizado /api/login no servidor / Cloudflare
      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: cleanId, password: cleanPass })
        });

        const data = await res.json().catch(() => ({}));

        if (res.ok && data && data.success && data.user) {
          if (data.token) {
            try {
              localStorage.setItem('tkst_session_token', data.token);
            } catch(e) {}
          }
          try {
            const storedRoles = JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}') || {};
            const storedStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]') || [];
            const matchedStd = storedStudents.find(st => st && (st.id === data.user.id || (st.username && st.username.toLowerCase() === (data.user.username || '').toLowerCase())));
            const roleRec = storedRoles[data.user.id];
            const apiRoleTime = Number(data.user.roleUpdatedAt || data.user.updatedAt || 0);
            const stdRoleTime = matchedStd ? Number(matchedStd.roleUpdatedAt || matchedStd.updatedAt || 0) : -1;
            const recRoleTime = roleRec ? Number(roleRec.roleUpdatedAt || 0) : -1;
            if (data.user.username === 'irons365') {
              data.user.role = 'admin';
            } else if (recRoleTime >= Math.max(apiRoleTime, stdRoleTime) && roleRec && roleRec.role) {
              data.user.role = roleRec.role === 'admin' ? 'admin' : 'aluno';
              data.user.roleUpdatedAt = recRoleTime;
            } else if (stdRoleTime >= apiRoleTime && matchedStd && matchedStd.role) {
              data.user.role = matchedStd.role === 'admin' ? 'admin' : 'aluno';
              if (matchedStd.roleUpdatedAt) data.user.roleUpdatedAt = matchedStd.roleUpdatedAt;
            }
          } catch(e) {}
          data.user.lastActive = Date.now();
          data.user.status = 'approved';
          this.setCurrentUser(data.user);
          pullStudentRolesFromFirebase().catch(() => {});
          return { success: true, user: data.user };
        }

        // Servidor alcançado e rejeitou credencial ou status explicitamente — não cai no fallback offline com senha antiga
        if (res.status === 401 || res.status === 403) {
          return {
            success: false,
            message: (data && data.message) || 'Usuário ou senha incorretos.'
          };
        }
      } catch (networkErr) {
        console.warn('API login request notice, activating local secure verification:', networkErr);
      }

      // 2. FALLBACK SEGURO CLIENT-SIDE: Somente se servidor offline / erro 5xx
      const localStudent = this.findStudentFlexible(cleanId);
      if (localStudent) {
        if (localStudent.status === 'rejected' || localStudent.status === 'inactive') {
          return {
            success: false,
            message: localStudent.status === 'inactive'
              ? 'Seu cadastro está temporariamente inativo. Entre em contato com seu Sensei.'
              : 'Seu cadastro não foi aprovado pela coordenação. Entre em contato com seu Sensei.'
          };
        }

        let isValid = false;
        const hasConfiguredCreds = Boolean((localStudent.passwordHash && localStudent.passwordSalt) || localStudent.password);

        if (localStudent.passwordHash && localStudent.passwordSalt) {
          isValid = await this._verifyPasswordPbkdf2(cleanPass, localStudent.passwordSalt, localStudent.passwordHash);
        } else if (localStudent.password) {
          isValid = (localStudent.password === cleanPass);
        } else if (!hasConfiguredCreds && cleanPass === '1234') {
          isValid = true;
        }

        if (isValid) {
          const { password: _p, passwordHash: _ph, passwordSalt: _ps, ...safeUser } = localStudent;
          safeUser.status = 'approved';
          safeUser.lastActive = Date.now();
          this.setCurrentUser(safeUser);
          return { success: true, user: safeUser, fromLocalVerification: true };
        }
      }

      return { 
        success: false, 
        message: 'Usuário ou senha incorretos. Caso tenha esquecido, utilize o botão "Esqueceu o Usuário ou a Senha?" logo abaixo.' 
      };
    },

    recoverPassword: async function(query, newPassword) {
      if (!query || !newPassword) {
        return { success: false, message: 'Informe seu usuário/nome e a nova senha.' };
      }
      const passClean = newPassword.trim();
      if (passClean.length < 4 || passClean.length > 20) {
        return { success: false, message: 'A nova senha deve conter entre 4 e 20 caracteres.' };
      }

      const student = this.findStudentFlexible(query);
      if (!student) {
        return { success: false, message: 'Nenhuma matrícula de aluno foi localizada com os dados informados.' };
      }

      try {
        const derived = await this._derivePasswordHash(passClean);
        const salt = derived.salt;
        const hash = derived.hash;

        if (!hash || !salt) {
          return { success: false, message: 'Seu navegador não suporta criptografia segura para redefinir a senha.' };
        }

        try {
          const srvRes = await fetch('/api/student-register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'recover',
              studentId: student.id,
              username: student.username,
              passwordHash: hash,
              passwordSalt: salt
            })
          });
          const srvJson = await srvRes.json().catch(() => ({}));
          if (!srvRes.ok) {
            return {
              success: false,
              message: (srvJson && (srvJson.error || srvJson.message)) || 'Não foi possível atualizar a senha no servidor.'
            };
          }
        } catch (netErr) {
          console.warn('Recover password network notice:', netErr);
        }

        const students = this.getAllStudents();
        const idx = students.findIndex(s => s.id === student.id);
        if (idx >= 0) {
          delete students[idx].password;
          students[idx].passwordSalt = salt;
          students[idx].passwordHash = hash;
          students[idx].updatedAt = Date.now();
          students[idx].status = 'approved';
          localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
          this._cachedStudents = students;
          this._cachedStudentsRaw = JSON.stringify(students);

          if (typeof pushStudentsToServer === 'function') {
            pushStudentsToServer(students, []);
          }
          if (typeof broadcastStudentChunk === 'function') {
            broadcastStudentChunk(students[idx]);
          }
          pushToCloud();

          return { success: true, student: students[idx], message: 'Senha redefinida com sucesso!' };
        }
      } catch(err) {
        return { success: false, message: 'Erro ao redefinir senha: ' + err.message };
      }
      return { success: false, message: 'Erro ao salvar nova senha.' };
    },

    register: function(studentData) {
      const students = this.getAllStudents();
      const cleanNick = (studentData.username || '').trim().toLowerCase();

      if (!cleanNick) {
        return { success: false, message: 'O campo Nick é obrigatório para sua matrícula.' };
      }

      if (cleanNick.length < 3) {
        return { success: false, message: 'O Nick deve conter no mínimo 3 caracteres.' };
      }

      if (students.some(s => s.username && s.username.toLowerCase() === cleanNick)) {
        return { success: false, message: `O Nick "${cleanNick}" já está em uso por outro aluno. Por favor, escolha outro Nick.` };
      }

      const pass = (studentData.password || '').trim();
      const passRegex = /^[a-zA-Z0-9]{4,11}$/;
      if (!passRegex.test(pass)) {
        return { success: false, message: 'A senha deve conter entre 4 e 11 caracteres (somente letras e números).' };
      }

      const beltKyuMap = {
        'Faixa Branca': 7,
        'Faixa Branca (7º Kyu)': 7,
        'Faixa Amarela': 6,
        'Faixa Amarela (6º Kyu)': 6,
        'Faixa Vermelha': 5,
        'Faixa Vermelha (5º Kyu)': 5,
        'Faixa Laranja': 4,
        'Faixa Laranja (4º Kyu)': 4,
        'Faixa Verde': 3,
        'Faixa Verde (3º Kyu)': 3,
        'Faixa Roxa': 2,
        'Faixa Roxa (2º Kyu)': 2,
        'Faixa Marrom': 1,
        'Faixa Marrom (1º Kyu)': 1,
        'Faixa Preta': 0,
        'Faixa Preta (Shodan)': 0,
        'Faixa Preta (Shodan - 1º Dan)': 0,
        'Faixa Preta (Nidan - 2º Dan)': 0,
        'Faixa Preta (Sandan - 3º Dan)': 0,
        'Faixa Preta (Yondan - 4º Dan)': 0,
        'Faixa Preta (Godan - 5º Dan)': 0,
        'Faixa Preta (Sensei Master)': 0
      };

      const selectedBelt = studentData.currentBelt || 'Faixa Branca (7º Kyu)';
      let parsedKyu = parseInt(studentData.currentKyu);
      if (isNaN(parsedKyu) || parsedKyu === undefined) {
        parsedKyu = beltKyuMap[selectedBelt] !== undefined ? beltKyuMap[selectedBelt] : 7;
      }
      if (selectedBelt.toLowerCase().includes('preta') || selectedBelt.toLowerCase().includes('dan') || selectedBelt.toLowerCase().includes('sensei')) {
        parsedKyu = 0;
      }

      const isBlack = parsedKyu === 0 || selectedBelt.toLowerCase().includes('preta') || selectedBelt.toLowerCase().includes('dan');
      const targetBelt = isBlack ? 'Faixa Preta' : (studentData.targetBelt || (parsedKyu === 7 ? 'Faixa Amarela (6º Kyu)' : 'Faixa Preta'));

      // Cruzamento inteligente de nomes com a base de alunos gerenciada pelo Sensei
      const cleanName = (studentData.name || '').trim();
      const normInput = cleanName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ');

      // Procura na base somente por nome completo exato normalizado (evita colisão entre homônimos)
      let matchedExistingStudent = null;
      if (normInput.length >= 3) {
        matchedExistingStudent = students.find(s => {
          if (!s || !s.name || s.username === 'irons365') return false;
          const normExisting = s.name
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, ' ');

          return normInput === normExisting;
        });
      }

      const newStudent = {
        id: matchedExistingStudent ? matchedExistingStudent.id : ('std_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5)),
        username: cleanNick,
        email: studentData.email ? studentData.email.trim() : `${cleanNick}@tkst.local`,
        name: cleanName,
        role: studentData.role || 'aluno',
        currentBelt: selectedBelt,
        targetBelt: targetBelt,
        currentKyu: parsedKyu,
        dojo: studentData.dojo || (matchedExistingStudent ? matchedExistingStudent.dojo : 'TKST Santo Aleixo'),
        startDate: studentData.startDate || (matchedExistingStudent ? matchedExistingStudent.startDate : new Date().toISOString().split('T')[0]),
        avatar: studentData.avatar || (matchedExistingStudent ? matchedExistingStudent.avatar : 'assets/images/logo-tkst.png'),
        status: 'approved',
        approvedAt: new Date().toISOString(),
        createdAt: matchedExistingStudent ? (matchedExistingStudent.createdAt || new Date().toISOString()) : new Date().toISOString(),
        updatedAt: Date.now(),
        statusUpdatedAt: Date.now(),
        notes: studentData.notes || 'Novo aluno cadastrado pelo portal.'
      };

      if (matchedExistingStudent) {
        const existIdx = students.findIndex(s => s.id === matchedExistingStudent.id);
        if (existIdx !== -1) {
          students[existIdx] = { ...students[existIdx], ...newStudent };
        } else {
          students.push(newStudent);
        }
      } else {
        students.push(newStudent);
      }

      safeLocalStorageSet(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      setPendingStudentSyncFlag(newStudent.id, true);

      const curUserBeforeReg = this.getCurrentUser();
      const allowSessionToken = !curUserBeforeReg || curUserBeforeReg.id === newStudent.id || (curUserBeforeReg.role !== 'admin' && curUserBeforeReg.username !== 'irons365');
      const deletedStudentIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];

      const syncPromise = (async () => {
        let hashHex = '';
        let saltHex = '';
        if (pass && typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
          try {
            const derived = await window.TKST_AUTH._derivePasswordHash(pass);
            hashHex = derived.hash || '';
            saltHex = derived.salt || '';

            const curStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]') || [];
            const idx = curStudents.findIndex(s => s && s.id === newStudent.id);
            if (idx !== -1 && hashHex && saltHex) {
              curStudents[idx].passwordHash = hashHex;
              curStudents[idx].passwordSalt = saltHex;
              safeLocalStorageSet(STORAGE_KEY_STUDENTS, JSON.stringify(curStudents));
            }
          } catch(e) {}
        }

        let serverSynced = await syncStudentRecordToServer(newStudent, hashHex, saltHex, { saveToken: allowSessionToken });
        if (!serverSynced) {
          await new Promise(resolve => setTimeout(resolve, 900));
          serverSynced = await syncStudentRecordToServer(newStudent, hashHex, saltHex, { saveToken: allowSessionToken });
        }

        pushStudentsToServer(students, deletedStudentIds);
        await pushToCloud();
        return serverSynced;
      })();

      // Login automático imediato após o cadastro
      this.setCurrentUser(newStudent);

      return { success: true, user: newStudent, autoApproved: true, syncPromise };
    },

    approveStudent: function(studentId) {
      if (!this.canManageStudents()) return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode aprovar alunos.' };
      const students = this.getAllStudents();
      const idx = students.findIndex(s => s.id === studentId);
      if (idx !== -1) {
        students[idx].status = 'approved';
        students[idx].approvedAt = new Date().toISOString();
        students[idx].statusUpdatedAt = Date.now();
        students[idx].updatedAt = Date.now();
        localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
        const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
        pushStudentsToServer(students, deleted);
        pushToCloud();
        return { success: true, student: students[idx] };
      }
      return { success: false, message: 'Aluno não encontrado.' };
    },

    importDojobookStudents: function(studentsList) {
      if (!this.canManageStudents()) return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode importar alunos.' };
      if (!Array.isArray(studentsList) || studentsList.length === 0) return { success: false, message: 'Nenhum aluno para importar.' };
      let currentStudents = this.getAllStudents();
      const studentMap = new Map();
      currentStudents.forEach(s => {
        if (s && s.id) studentMap.set(s.id, s);
      });

      let addedCount = 0;
      let updatedCount = 0;

      studentsList.forEach(item => {
        if (!item || !item.name) return;
        const cleanName = item.name.trim();
        if (cleanName.length < 2) return;

        // Normalização para busca
        const normItem = cleanName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        let existing = null;
        for (const [id, s] of studentMap.entries()) {
          if (s && s.name && s.username !== 'irons365') {
            const normS = s.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
            if (normS === normItem || normS.includes(normItem) || normItem.includes(normS)) {
              existing = s;
              break;
            }
          }
        }

        if (existing) {
          if (item.currentBelt) existing.currentBelt = item.currentBelt;
          if (item.dojo) existing.dojo = item.dojo;
          if (item.phone) existing.phone = item.phone;
          existing.status = 'approved';
          existing.updatedAt = Date.now();
          updatedCount++;
        } else {
          const newId = 'std_dojo_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
          const genNick = cleanName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '') + Math.floor(Math.random()*90 + 10);
          const newObj = {
            id: newId,
            username: item.username || genNick,
            email: item.email || `${genNick}@tkst.local`,
            password: item.password || '1234',
            name: cleanName,
            role: 'aluno',
            currentBelt: item.currentBelt || 'Faixa Branca (7º Kyu)',
            targetBelt: item.targetBelt || 'Faixa Amarela (6º Kyu)',
            currentKyu: item.currentKyu !== undefined ? item.currentKyu : 7,
            dojo: item.dojo || 'TKST Santo Aleixo',
            startDate: item.startDate || new Date().toISOString().split('T')[0],
            avatar: 'assets/images/logo-tkst.png',
            status: 'approved',
            approvedAt: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: Date.now(),
            phone: item.phone || '',
            notes: 'Importado da base oficial DojôBook.'
          };
          studentMap.set(newId, newObj);
          addedCount++;
        }
      });

      const finalStudents = Array.from(studentMap.values());
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(finalStudents));
      const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
      pushStudentsToServer(finalStudents, deleted);
      pushToCloud();

      return { success: true, added: addedCount, updated: updatedCount, total: finalStudents.length };
    },

    rejectStudent: function(studentId) {
      if (!this.canManageStudents()) return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode recusar alunos.' };
      const students = this.getAllStudents();
      const idx = students.findIndex(s => s.id === studentId);
      if (idx !== -1) {
        students[idx].status = 'rejected';
        students[idx].rejectedAt = new Date().toISOString();
        students[idx].statusUpdatedAt = Date.now();
        students[idx].updatedAt = Date.now();
        localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
        const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
        pushStudentsToServer(students, deleted);
        pushToCloud();
        return { success: true, student: students[idx] };
      }
      return { success: false, message: 'Aluno não encontrado.' };
    },

    deleteStudent: function(studentId) {
      if (!this.canManageStudents()) return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode excluir alunos.' };
      let students = this.getAllStudents();
      const target = students.find(s => s.id === studentId);
      if (target && target.username === 'irons365') {
        return { success: false, message: 'Não é permitido excluir o Administrador Geral Master.' };
      }

      // Record tombstone so this student is never resurrected by other devices
      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED) || '[]');
      if (!deleted.includes(studentId)) {
        deleted.push(studentId);
        localStorage.setItem(STORAGE_KEY_DELETED, JSON.stringify(deleted));
      }

      students = students.filter(s => s.id !== studentId);
      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      pushStudentsToServer(students, deleted);
      pushToCloud();
      return { success: true };
    },

    adminUpdateStudent: function(studentId, updatedData) {
      if (!studentId) return { success: false, message: 'ID do aluno inválido.' };

      // Se for apenas alteração de credencial/role, exige canManageCredentials
      const isRoleOnlyChange = updatedData && Object.keys(updatedData).length === 1 && updatedData.role !== undefined;
      if (isRoleOnlyChange) {
        if (!this.canManageCredentials()) {
          return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode conceder ou alterar credenciais de administrador.' };
        }
      } else {
        if (!this.canManageStudents()) {
          return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode gerenciar ou editar cadastros de alunos.' };
        }
      }

      let students = this.getAllStudents();
      const idx = students.findIndex(s => s.id === studentId);
      if (idx === -1) {
        return { success: false, message: 'Aluno não encontrado na base.' };
      }

      const existing = { ...students[idx] };

      // Validate new username if changed
      if (updatedData.username) {
        const cleanNick = updatedData.username.trim().toLowerCase();
        if (cleanNick.length < 3) {
          return { success: false, message: 'O Nick/Login deve conter no mínimo 3 caracteres.' };
        }
        const duplicate = students.find(s => s.id !== studentId && s.username && s.username.toLowerCase() === cleanNick);
        if (duplicate) {
          return { success: false, message: `O Nick "${cleanNick}" já está em uso por outro aluno.` };
        }
        existing.username = cleanNick;
      }

      // Update password locally only if explicitly provided (cloud persistence via masterSetStudentPassword)
      if (updatedData.password) {
        const pass = updatedData.password.trim();
        if (pass.length < 4 || pass.length > 20) {
          return { success: false, message: 'A nova senha deve conter entre 4 e 20 caracteres.' };
        }
      }

      if (updatedData.name && updatedData.name.trim()) {
        existing.name = updatedData.name.trim();
      }

      if (updatedData.email !== undefined) {
        existing.email = updatedData.email.trim();
      }

      if (updatedData.phone !== undefined) {
        existing.phone = updatedData.phone.trim();
      }

      if (updatedData.dojo) {
        existing.dojo = updatedData.dojo.trim();
      }

      if (updatedData.currentBelt) {
        existing.currentBelt = updatedData.currentBelt;
        const beltKyuMap = {
          'Faixa Branca': 7,
          'Faixa Branca (7º Kyu)': 7,
          'Faixa Amarela': 6,
          'Faixa Amarela (6º Kyu)': 6,
          'Faixa Vermelha': 5,
          'Faixa Vermelha (5º Kyu)': 5,
          'Faixa Laranja': 4,
          'Faixa Laranja (4º Kyu)': 4,
          'Faixa Verde': 3,
          'Faixa Verde (3º Kyu)': 3,
          'Faixa Roxa': 2,
          'Faixa Roxa (2º Kyu)': 2,
          'Faixa Marrom': 1,
          'Faixa Marrom (1º Kyu)': 1,
          'Faixa Preta': 0,
          'Faixa Preta (Shodan)': 0,
          'Faixa Preta (Shodan - 1º Dan)': 0,
          'Faixa Preta (Nidan - 2º Dan)': 0,
          'Faixa Preta (Sandan - 3º Dan)': 0,
          'Faixa Preta (Yondan - 4º Dan)': 0,
          'Faixa Preta (Godan - 5º Dan)': 0,
          'Faixa Preta (Sensei Master)': 0
        };
        if (beltKyuMap[updatedData.currentBelt] !== undefined) {
          existing.currentKyu = beltKyuMap[updatedData.currentBelt];
        }
      }

      if (updatedData.targetBelt) {
        existing.targetBelt = updatedData.targetBelt.trim();
      }

      if (updatedData.status) {
        existing.status = updatedData.status;
        existing.statusUpdatedAt = Date.now();
        if (updatedData.status === 'approved' && !existing.approvedAt) {
          existing.approvedAt = new Date().toISOString();
        }
      }

      if (updatedData.role) {
        if (!this.canManageCredentials()) {
          return { success: false, message: 'Apenas o Administrador Master pode conceder ou alterar credenciais.' };
        }
        const nowRoleTs = Date.now();
        if (existing.username === 'irons365') {
          existing.role = 'admin';
        } else {
          existing.role = updatedData.role === 'admin' ? 'admin' : 'aluno';
        }
        existing.roleUpdatedAt = nowRoleTs;
        pushStudentRoleToFirebase(studentId, existing.role, nowRoleTs, existing.username);
      }

      if (updatedData.notes !== undefined) {
        existing.notes = updatedData.notes.trim();
      }

      if (updatedData.dojobookId !== undefined) {
        existing.dojobookId = String(updatedData.dojobookId || '').trim();
      }
      if (updatedData.dojobookCod !== undefined) {
        existing.dojobookCod = String(updatedData.dojobookCod || '').trim();
      }
      if (updatedData.dojobookNome !== undefined) {
        existing.dojobookNome = String(updatedData.dojobookNome || '').trim();
      }

      existing.updatedAt = Date.now();
      students[idx] = existing;

      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      this._cachedStudents = null;
      this._cachedStudentsRaw = null;
      const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
      pushStudentsToServer(students, deleted);
      pushToCloud();

      // If updating currently logged in user profile
      const currentUser = this.getCurrentUser();
      if (currentUser && currentUser.id === studentId) {
        this.setCurrentUser(existing);
      }

      return { success: true, student: existing };
    },

    applyDojobookSyncForCurrentUser: function(syncPatch) {
      if (!syncPatch || !syncPatch.currentBelt) return { changedBelt: false };
      let currentUser = null;
      try {
        currentUser = JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null');
      } catch (e) {
        currentUser = null;
      }
      if (!currentUser) return { changedBelt: false };

      const beltChanged =
        currentUser.currentBelt !== syncPatch.currentBelt ||
        Number(currentUser.currentKyu) !== Number(syncPatch.currentKyu) ||
        (syncPatch.targetBelt && currentUser.targetBelt !== syncPatch.targetBelt);

      if (!beltChanged) return { changedBelt: false };

      const nextUser = {
        ...currentUser,
        currentBelt: syncPatch.currentBelt,
        currentKyu: syncPatch.currentKyu,
        targetBelt: syncPatch.targetBelt || currentUser.targetBelt || 'Faixa Preta'
      };
      safeLocalStorageSet(STORAGE_KEY_USER, JSON.stringify(nextUser));

      try {
        const students = this.getAllStudents();
        const idx = students.findIndex(s => s && (s.id === currentUser.id || (s.username && s.username.toLowerCase() === (currentUser.username || '').toLowerCase())));
        if (idx !== -1) {
          students[idx] = {
            ...students[idx],
            currentBelt: syncPatch.currentBelt,
            currentKyu: syncPatch.currentKyu,
            targetBelt: syncPatch.targetBelt || students[idx].targetBelt || 'Faixa Preta',
            updatedAt: Date.now()
          };
          safeLocalStorageSet(STORAGE_KEY_STUDENTS, JSON.stringify(students));
          this._cachedStudents = null;
          this._cachedStudentsRaw = null;
          if (this.canManageStudents()) {
            const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
            pushStudentsToServer(students, deleted);
            pushToCloud();
          }
        }
      } catch (e) {}

      return { changedBelt: true, user: nextUser };
    },

    syncStudentsBeltsFromDojobook: function(patches) {
      if (!this.canManageStudents() || !Array.isArray(patches) || patches.length === 0) {
        return { updatedCount: 0 };
      }
      const patchById = new Map(patches.map(p => [p.studentId, p]));
      const students = this.getAllStudents();
      let updatedCount = 0;
      const now = Date.now();
      const nextStudents = students.map(s => {
        if (!s) return s;
        const p = patchById.get(s.id);
        if (!p || !p.currentBelt) return s;
        const differs =
          s.currentBelt !== p.currentBelt ||
          Number(s.currentKyu) !== Number(p.currentKyu) ||
          (p.targetBelt && s.targetBelt !== p.targetBelt);
        if (!differs) return s;
        updatedCount += 1;
        return {
          ...s,
          currentBelt: p.currentBelt,
          currentKyu: p.currentKyu,
          targetBelt: p.targetBelt || s.targetBelt || 'Faixa Preta',
          updatedAt: now
        };
      });

      if (updatedCount > 0) {
        safeLocalStorageSet(STORAGE_KEY_STUDENTS, JSON.stringify(nextStudents));
        this._cachedStudents = null;
        this._cachedStudentsRaw = null;
        const cur = this.getCurrentUser();
        if (cur) {
          const fresh = nextStudents.find(s => s && (s.id === cur.id || (s.username && s.username.toLowerCase() === (cur.username || '').toLowerCase())));
          if (fresh && (fresh.currentBelt !== cur.currentBelt || Number(fresh.currentKyu) !== Number(cur.currentKyu))) {
            safeLocalStorageSet(STORAGE_KEY_USER, JSON.stringify({ ...cur, currentBelt: fresh.currentBelt, currentKyu: fresh.currentKyu, targetBelt: fresh.targetBelt }));
          }
        }
        const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
        pushStudentsToServer(nextStudents, deleted);
        pushToCloud();
      }
      return { updatedCount };
    },

    masterSetStudentPassword: async function(studentId, newPassword, masterVerifyPassword = '') {
      if (!this.isStrictMaster()) {
        return { success: false, message: 'Apenas o Administrador Master (Sensei Diego) pode alterar senhas de outros cadastros.' };
      }
      const passClean = String(newPassword || '').trim();
      if (passClean.length < 4 || passClean.length > 20) {
        return { success: false, message: 'A nova senha deve conter entre 4 e 20 caracteres.' };
      }

      if (masterVerifyPassword && masterVerifyPassword.trim()) {
        try {
          const authRes = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: 'irons365', password: masterVerifyPassword.trim() })
          });
          const authJson = await authRes.json().catch(() => ({}));
          if (!authRes.ok || !authJson || !authJson.token) {
            return {
              success: false,
              requiresMasterReauth: true,
              message: (authJson && authJson.message) || 'Senha Master atual incorreta.'
            };
          }
          localStorage.setItem('tkst_session_token', authJson.token);
        } catch (err) {
          return { success: false, message: 'Erro de conexão ao validar a conta Master.' };
        }
      }

      const derived = await this._derivePasswordHash(passClean);
      if (!derived.hash || !derived.salt) {
        return { success: false, message: 'Seu navegador não suporta criptografia segura.' };
      }

      try {
        const res = await fetch('/api/student-register', {
          method: 'POST',
          headers: getClientAuthHeaders(),
          body: JSON.stringify({
            action: 'master_set_password',
            studentId,
            passwordHash: derived.hash,
            passwordSalt: derived.salt
          })
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401 || res.status === 403) {
          return {
            success: false,
            requiresMasterReauth: true,
            message: (data && data.error) || 'Sessão Master expirada. Confirme sua senha Master atual abaixo.'
          };
        }
        if (!res.ok || !data || !data.success) {
          return { success: false, message: (data && data.error) || 'Falha ao salvar a nova senha no servidor.' };
        }

        const students = this.getAllStudents();
        const idx = students.findIndex(s => s.id === studentId);
        if (idx !== -1) {
          delete students[idx].password;
          students[idx].passwordSalt = derived.salt;
          students[idx].passwordHash = derived.hash;
          students[idx].updatedAt = Date.now();
          localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
          this._cachedStudents = null;
          this._cachedStudentsRaw = null;
          const currentUser = this.getCurrentUser();
          if (currentUser && currentUser.id === studentId) {
            this.setCurrentUser(students[idx]);
          }
        }
        return { success: true, message: 'Senha redefinida no servidor com sucesso!' };
      } catch (err) {
        return { success: false, message: 'Erro de conexão com o servidor: ' + err.message };
      }
    },

    getProgress: function(userId) {
      const uid = userId || (this.getCurrentUser() ? this.getCurrentUser().id : 'guest');
      try {
        const allProgress = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {};
        return allProgress[uid] || { masteredItems: {}, quizScores: [] };
      } catch (e) {
        return { masteredItems: {}, quizScores: [] };
      }
    },

    toggleMasteredItem: function(itemId) {
      const user = this.getCurrentUser();
      if (!user) return false;
      const allProgress = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {};
      if (!allProgress[user.id]) {
        allProgress[user.id] = { masteredItems: {}, quizScores: [] };
      }
      const isMastered = !allProgress[user.id].masteredItems[itemId];
      allProgress[user.id].masteredItems[itemId] = isMastered;
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(allProgress));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_progress_updated', { detail: { itemId, isMastered } }));
      return isMastered;
    },

    updateProfile: async function(updatedData) {
      const currentUser = this.getCurrentUser();
      if (!currentUser) return { success: false, message: 'Nenhum usuário logado no momento.' };

      let students = this.getAllStudents();
      const userIndex = students.findIndex(s => s.id === currentUser.id || (s.username && s.username.toLowerCase() === (currentUser.username || '').toLowerCase()));

      const cleanName = (updatedData.name || '').trim();
      if (!cleanName) {
        return { success: false, message: 'O nome completo não pode ficar vazio.' };
      }

      const cleanNick = (updatedData.username || '').trim().toLowerCase();
      if (!cleanNick || cleanNick.length < 3) {
        return { success: false, message: 'O Nick deve ter no mínimo 3 caracteres.' };
      }

      // Check if new nick is taken by another user
      if (students.some(s => s.id !== currentUser.id && s.username && s.username.toLowerCase() === cleanNick)) {
        return { success: false, message: `O Nick "${cleanNick}" já está sendo usado por outro aluno.` };
      }

      let passwordChanged = false;
      let newPasswordSalt = currentUser.passwordSalt;
      let newPasswordHash = currentUser.passwordHash;
      if (updatedData.password && updatedData.password.trim()) {
        const pass = updatedData.password.trim();
        if (pass.length < 4 || pass.length > 20) {
          return { success: false, message: 'A nova senha deve ter entre 4 e 20 caracteres.' };
        }
        if (updatedData.passwordConfirm !== undefined && pass !== updatedData.passwordConfirm.trim()) {
          return { success: false, message: 'A confirmação da nova senha não confere.' };
        }

        const derived = await this._derivePasswordHash(pass);
        if (!derived.hash || !derived.salt) {
          return { success: false, message: 'Seu navegador não suporta criptografia segura para atualizar a senha.' };
        }

        try {
          const srvRes = await fetch('/api/student-register', {
            method: 'POST',
            headers: getClientAuthHeaders(),
            body: JSON.stringify({
              action: 'change_own_password',
              studentId: currentUser.id,
              username: cleanNick,
              passwordHash: derived.hash,
              passwordSalt: derived.salt
            })
          });
          const srvJson = await srvRes.json().catch(() => ({}));
          if (!srvRes.ok) {
            return {
              success: false,
              message: (srvJson && srvJson.error) || 'Sessão expirada. Saia e faça login novamente antes de trocar sua senha.'
            };
          }
        } catch (err) {
          return { success: false, message: 'Não foi possível conectar ao servidor para salvar a nova senha.' };
        }

        newPasswordSalt = derived.salt;
        newPasswordHash = derived.hash;
        passwordChanged = true;
      }

      const beltKyuMap = {
        'Faixa Branca': 7,
        'Faixa Branca (7º Kyu)': 7,
        'Faixa Amarela': 6,
        'Faixa Amarela (6º Kyu)': 6,
        'Faixa Vermelha': 5,
        'Faixa Vermelha (5º Kyu)': 5,
        'Faixa Laranja': 4,
        'Faixa Laranja (4º Kyu)': 4,
        'Faixa Verde': 3,
        'Faixa Verde (3º Kyu)': 3,
        'Faixa Roxa': 2,
        'Faixa Roxa (2º Kyu)': 2,
        'Faixa Marrom': 1,
        'Faixa Marrom (1º Kyu)': 1,
        'Faixa Preta': 0,
        'Faixa Preta (Shodan)': 0,
        'Faixa Preta (Shodan - 1º Dan)': 0,
        'Faixa Preta (Nidan - 2º Dan)': 0,
        'Faixa Preta (Sandan - 3º Dan)': 0,
        'Faixa Preta (Yondan - 4º Dan)': 0,
        'Faixa Preta (Godan - 5º Dan)': 0,
        'Faixa Preta (Sensei Master)': 0
      };

      const beltTargetMap = {
        7: 'Faixa Amarela (6º Kyu)',
        6: 'Faixa Vermelha (5º Kyu)',
        5: 'Faixa Laranja (4º Kyu)',
        4: 'Faixa Verde (3º Kyu)',
        3: 'Faixa Roxa (2º Kyu)',
        2: 'Faixa Marrom (1º Kyu)',
        1: 'Faixa Preta',
        0: 'Faixa Preta'
      };

      const selectedBelt = updatedData.currentBelt || currentUser.currentBelt;
      const kyu = beltKyuMap[selectedBelt] !== undefined ? beltKyuMap[selectedBelt] : (currentUser.currentKyu || 6);
      const targetBelt = (selectedBelt.includes('Sensei') || selectedBelt.includes('Preta') || selectedBelt.includes('Dan')) ? 'Faixa Preta' : (beltTargetMap[kyu] || 'Faixa Preta');

      const updatedUser = {
        ...currentUser,
        name: cleanName,
        username: cleanNick,
        phone: updatedData.phone !== undefined ? updatedData.phone.trim() : (currentUser.phone || ''),
        dojo: updatedData.dojo ? updatedData.dojo.trim() : (currentUser.dojo || 'TKST Santo Aleixo'),
        currentBelt: selectedBelt,
        currentKyu: kyu,
        targetBelt: targetBelt,
        avatar: updatedData.avatar || currentUser.avatar || 'assets/images/logo-tkst.png',
        updatedAt: Date.now()
      };
      if (passwordChanged) {
        delete updatedUser.password;
        updatedUser.passwordSalt = newPasswordSalt;
        updatedUser.passwordHash = newPasswordHash;
      }

      if (currentUser.username === 'irons365' || currentUser.role === 'admin') {
        updatedUser.role = 'admin';
      }

      if (userIndex !== -1) {
        students[userIndex] = { ...students[userIndex], ...updatedUser };
        if (passwordChanged) delete students[userIndex].password;
      } else {
        students.push(updatedUser);
      }

      localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(students));
      this._cachedStudents = null;
      this._cachedStudentsRaw = null;
      this.setCurrentUser(updatedUser);
      const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
      pushStudentsToServer(students, deleted);
      pushToCloud();

      return { success: true, user: updatedUser };
    },

    syncNow: async function() {
      await flushPendingQuizSubmissions(false);
      await pushToCloud();
      await pullFromCloud(true);
      return { success: true, timestamp: new Date() };
    },

    saveQuizSubmission: function(data) {
      const user = this.getCurrentUser();
      if (!user && !data.studentId && !data.studentName) return null;

      const isExamCorrection = Boolean(data && (data.isOmr || data.isManualGrading || data.examCode));
      const normName = (v) => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
      const isTechId = (v) => {
        const s = String(v || '').trim();
        return !s || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s) || /^(std_|cand_|temp_|app_)/i.test(s);
      };
      const normDataName = normName(data.studentName);
      const normDataUser = normName(data.studentUsername);

      const nowIso = new Date().toISOString();
      const submissionId = 'quiz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
      const allStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
      const matchedAccount =
        (data.studentId && allStudents.find(s => s && (s.id === data.studentId || s.dojobookId === data.studentId))) ||
        (normDataUser && normDataUser !== 'aluno' && allStudents.find(s => s && normName(s.username) === normDataUser)) ||
        (data.studentName && !isTechId(data.studentName) && allStudents.find(s => s && (s.name === data.studentName || s.username === data.studentName))) ||
        (normDataName && !isTechId(data.studentName) && allStudents.find(s => s && (normName(s.name) === normDataName || normName(s.username) === normDataName))) ||
        null;

      let resolvedExternalName = (!isTechId(data.studentName) && String(data.studentName || '').trim()) || '';
      if (!resolvedExternalName && !matchedAccount && data.studentId) {
        try {
          const dCache = JSON.parse(localStorage.getItem('tkst_dojobook_candidates_cache') || 'null') || {};
          const dList = [...(dCache.candidatos || []), ...(dCache.alunos || [])];
          const dbMatch = dList.find(d => d && (String(d.id) === String(data.studentId) || String(d.cod) === String(data.studentId)));
          if (dbMatch && dbMatch.nome && !isTechId(dbMatch.nome)) {
            resolvedExternalName = String(dbMatch.nome).trim();
          }
          if (!resolvedExternalName) {
            const corrObj = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}') || {};
            const cRec = Object.values(corrObj).find(c => c && String(c.studentId) === String(data.studentId) && c.studentName && !isTechId(c.studentName));
            if (cRec) resolvedExternalName = String(cRec.studentName).trim();
          }
        } catch(e) {}
      }

      const evaluatedUser = matchedAccount || (isExamCorrection && (resolvedExternalName || data.studentId)
        ? {
            id: data.studentId || ('cand_' + (normDataName.replace(/[^a-z0-9]/g, '_').slice(0, 28) || Date.now())),
            name: resolvedExternalName || 'Aluno TKST',
            username: (!isTechId(data.studentUsername) && data.studentUsername) || 'aluno',
            currentBelt: data.studentBelt || data.beltLevel || 'Faixa Branca',
            currentKyu: data.beltKyu !== undefined ? data.beltKyu : 6
          }
        : (user || { id: 'temp_student', name: resolvedExternalName || 'Aluno TKST', username: 'aluno' }));

      // 1. Update user progress in local storage
      const allProgress = JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS)) || {};
      if (!allProgress[evaluatedUser.id]) {
        allProgress[evaluatedUser.id] = { masteredItems: {}, quizScores: [] };
      }
      if (!allProgress[evaluatedUser.id].quizScores) {
        allProgress[evaluatedUser.id].quizScores = [];
      }
      const scoreItem = {
        id: submissionId,
        date: nowIso,
        score: data.score,
        total: data.total,
        percentage: Math.round((data.score / data.total) * 100),
        beltLevel: data.beltLevel,
        beltKyu: data.beltKyu !== undefined ? data.beltKyu : 7,
        isOmr: Boolean(data.isOmr)
      };
      allProgress[evaluatedUser.id].quizScores.push(scoreItem);
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(allProgress));

      // 2. Also record directly into the student profile object in allStudents (only when matched to a portal account)
      if (matchedAccount) {
        try {
          const studentIndex = allStudents.findIndex(s => s && (s.id === matchedAccount.id || (s.username && s.username === matchedAccount.username)));
          if (studentIndex >= 0) {
            const std = allStudents[studentIndex];
            std.quizScores = std.quizScores || [];
            std.quizScores.push(scoreItem);
            std.updatedAt = Date.now();
            allStudents[studentIndex] = std;
            localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(allStudents));
            const deletedStudentIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
            if (!isOfflineExamModeEnabled()) {
              pushStudentsToServer(allStudents, deletedStudentIds);
            }
          }
        } catch(e) {}
      }

      // 3. Add to global submissions for admin review
      let submissions = [];
      try {
        submissions = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || [];
      } catch(e) { submissions = []; }

      const submission = {
        id: submissionId,
        studentId: evaluatedUser.id,
        studentName: evaluatedUser.name || evaluatedUser.username,
        studentUsername: evaluatedUser.username || evaluatedUser.name,
        studentBelt: evaluatedUser.currentBelt || data.beltLevel || 'Faixa Branca',
        studentKyu: evaluatedUser.currentKyu !== undefined ? evaluatedUser.currentKyu : (data.beltKyu !== undefined ? data.beltKyu : 7),
        beltLevel: data.beltLevel,
        beltKyu: data.beltKyu !== undefined ? data.beltKyu : 7,
        score: data.score,
        total: data.total,
        percentage: Math.round((data.score / data.total) * 100),
        passed: Math.round((data.score / data.total) * 100) >= 70,
        perfect: data.score === data.total,
        date: nowIso,
        details: compactQuizDetailsArray(Array.isArray(data.details) ? data.details : []),
        isOmr: Boolean(data.isOmr),
        isManualGrading: Boolean(data.isManualGrading),
        examCode: data.examCode || '',
        examDate: data.examDate || '',
        correctedByUsername: data.correctedByUsername || '',
        correctedByName: data.correctedByName || '',
        correctedById: data.correctedById || '',
        correctedAt: data.correctedAt || '',
        overallConfidence: data.overallConfidence || null
      };

      submissions.unshift(submission);
      submissions = trimQuizSubmissions(deduplicateQuizSubmissions(submissions), 2000, 200);
      safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(submissions));
      this._cachedSubs = submissions;
      this._cachedSubsRaw = JSON.stringify(submissions);
      this._cachedCloudFullSubs = null;
      this._cachedCloudFullSubsTs = 0;
      window.dispatchEvent(new CustomEvent('tkst_submissions_updated', { detail: submissions }));

      const deletedQuizSubIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
      enqueuePendingQuizSubmission(submission);
      if (!isOfflineExamModeEnabled()) {
        broadcastQuizSubmission(submission);
        flushPendingQuizSubmissions(false).catch(() => {});
      }
      return submission;
    },

    _cachedSubs: null,
    _cachedSubsRaw: null,
    _cachedSubsDelRaw: null,

    getAllQuizSubmissions: function() {
      try {
        const rawDel = localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]';
        const rawLocal = localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]';

        if (this._cachedSubs && this._cachedSubsRaw === rawLocal && this._cachedSubsDelRaw === rawDel) {
          return this._cachedSubs;
        }

        const deletedSubIds = JSON.parse(rawDel) || [];
        const deletedSet = new Set(deletedSubIds);
        let subs = JSON.parse(rawLocal) || [];
        
        const subMap = new Map();
        subs.forEach(s => {
          if (s && s.id && !deletedSet.has(s.id)) subMap.set(s.id, s);
        });

        // Auto-recupera de allStudents.quizScores (respeitando exclusões e tombstones)
        try {
          const isDeletedScore = buildDeletedScoreMatcher(deletedSet);
          const allStudents = this.getAllStudents();
          allStudents.forEach(std => {
            if (std && Array.isArray(std.quizScores)) {
              std.quizScores.forEach((qs, qIdx) => {
                if (!qs || isDeletedScore(qs, [std.id, std.username])) return;
                const score = typeof qs.score === 'number' ? qs.score : 10;
                const total = typeof qs.total === 'number' ? qs.total : 10;
                const pct = typeof qs.percentage === 'number' ? qs.percentage : Math.round((score / total) * 100);
                const date = qs.date || new Date().toISOString();
                const dt = new Date(date).getTime();
                const subId = `quiz_std_${std.id}_${qIdx}_${dt}`;

                if (!subMap.has(subId) && !deletedSet.has(subId)) {
                  subMap.set(subId, {
                    id: subId,
                    studentId: std.id,
                    studentName: std.name,
                    studentUsername: std.username,
                    studentBelt: std.currentBelt || 'Faixa Branca',
                    studentKyu: std.currentKyu !== undefined ? std.currentKyu : 7,
                    beltLevel: qs.beltLevel || std.currentBelt || 'Geral',
                    beltKyu: qs.beltKyu !== undefined ? qs.beltKyu : (std.currentKyu !== undefined ? std.currentKyu : 7),
                    score: score,
                    total: total,
                    percentage: pct,
                    passed: pct >= 70,
                    perfect: score === total,
                    date: date,
                    details: []
                  });
                }
              });
            }
          });
        } catch(e) {}

        const result = deduplicateQuizSubmissions(Array.from(subMap.values()));

        // Corrige nomes que ficaram gravados como UUID técnico usando alunos cadastrados, DojôBook ou Provas Corrigidas
        try {
          const isTechLabel = (v) => {
            const s = String(v || '').trim();
            return !s || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s) || /^(std_|cand_|temp_|app_)/i.test(s);
          };
          const needsFix = result.some(r => r && (isTechLabel(r.studentName) || String(r.studentName || '').trim().toLowerCase() === 'aluno'));
          if (needsFix) {
            const nameByKey = new Map();
            try {
              (this.getAllStudents() || []).forEach(st => {
                if (!st || !st.name || isTechLabel(st.name)) return;
                if (st.id) nameByKey.set(String(st.id).trim().toLowerCase(), st.name);
                if (st.dojobookId) nameByKey.set(String(st.dojobookId).trim().toLowerCase(), st.name);
                if (st.username) nameByKey.set(String(st.username).trim().toLowerCase(), st.name);
              });
            } catch(e) {}
            try {
              const dCache = JSON.parse(localStorage.getItem('tkst_dojobook_candidates_cache') || 'null') || {};
              [...(dCache.alunos || []), ...(dCache.candidatos || [])].forEach(d => {
                if (!d || !d.nome || isTechLabel(d.nome)) return;
                if (d.id) {
                  const k = String(d.id).trim().toLowerCase();
                  if (!nameByKey.has(k)) nameByKey.set(k, String(d.nome).trim());
                }
                if (d.cod) {
                  const k2 = String(d.cod).trim().toLowerCase();
                  if (!nameByKey.has(k2)) nameByKey.set(k2, String(d.nome).trim());
                }
              });
            } catch(e) {}
            try {
              const corrObj = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}') || {};
              Object.values(corrObj).forEach(c => {
                if (!c || !c.studentId || !c.studentName || isTechLabel(c.studentName)) return;
                const k = String(c.studentId).trim().toLowerCase();
                if (!nameByKey.has(k)) nameByKey.set(k, String(c.studentName).trim());
              });
            } catch(e) {}

            result.forEach(r => {
              if (!r) return;
              if (isTechLabel(r.studentName) || String(r.studentName || '').trim().toLowerCase() === 'aluno') {
                const keys = [r.studentId, r.studentUsername, r.studentName].filter(Boolean).map(v => String(v).trim().toLowerCase());
                for (const k of keys) {
                  const realName = nameByKey.get(k);
                  if (realName) {
                    r.studentName = realName;
                    break;
                  }
                }
              }
            });
          }
        } catch(e) {}

        result.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

        this._cachedSubs = result;
        this._cachedSubsRaw = rawLocal;
        this._cachedSubsDelRaw = rawDel;

        if (result.length !== subs.length) {
          const slicedStr = JSON.stringify(trimQuizSubmissions(result, 2000, 200));
          this._cachedSubsRaw = slicedStr;
          safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, slicedStr);
        }
        return result;
      } catch(e) {
        return [];
      }
    },

    deleteQuizSubmission: function(subId) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas o administrador pode excluir simulados.' };

      const rawSubmissions = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || [];
      const cachedSubs = Array.isArray(this._cachedSubs) ? this._cachedSubs : [];
      const targetSub = rawSubmissions.find(s => s && s.id === subId) || cachedSubs.find(s => s && s.id === subId) || null;

      let deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
      if (!deletedSubs.includes(subId)) deletedSubs.push(subId);
      if (targetSub && targetSub.studentId && targetSub.date) {
        const ts = new Date(targetSub.date).getTime();
        if (!isNaN(ts)) {
          const tombstoneId = `quiz_std_${targetSub.studentId}_0_${ts}`;
          if (!deletedSubs.includes(tombstoneId)) deletedSubs.push(tombstoneId);
        }
      }
      localStorage.setItem(STORAGE_KEY_DELETED_QUIZ_SUBS, JSON.stringify(deletedSubs));

      const submissions = rawSubmissions.filter(s => s && s.id !== subId);
      safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(submissions));

      const isDeletedScore = buildDeletedScoreMatcher(deletedSubs);
      const matchesDeletedSub = (qs, ownerKeys) => {
        if (!qs) return false;
        if (isDeletedScore(qs, ownerKeys)) return true;
        if (!targetSub) return false;
        const qsBelt = normalizeBelt(qs.beltLevel, qs.beltKyu);
        const subBelt = normalizeBelt(targetSub.beltLevel, targetSub.beltKyu);
        const qTs = new Date(qs.date || 0).getTime();
        const sTs = new Date(targetSub.date || 0).getTime();
        return Number(qs.score) === Number(targetSub.score) &&
               Number(qs.total || 10) === Number(targetSub.total || 10) &&
               qsBelt === subBelt &&
               Math.abs(qTs - sTs) <= 60000;
      };

      // Remove também das fichas de alunos e dos caches de progresso para não ressuscitar pontos no ranking
      let studentsUpdated = false;
      try {
        const allStudents = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS)) || [];
        allStudents.forEach(st => {
          if (!st || !Array.isArray(st.quizScores)) return;
          const matchesOwner = !targetSub ||
            st.id === targetSub.studentId ||
            (targetSub.studentUsername && st.username && st.username.toLowerCase() === targetSub.studentUsername.toLowerCase());
          if (!matchesOwner) return;
          const prevLen = st.quizScores.length;
          st.quizScores = st.quizScores.filter(qs => !matchesDeletedSub(qs, [st.id, st.username]));
          if (st.quizScores.length !== prevLen) {
            st.updatedAt = Date.now();
            studentsUpdated = true;
          }
        });
        if (studentsUpdated) {
          localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(allStudents));
          this._cachedStudents = null;
          this._cachedStudentsRaw = null;
          const deletedStudentIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
          pushStudentsToServer(allStudents, deletedStudentIds);
        }
      } catch (e) {}

      [STORAGE_KEY_PROGRESS, 'tkst_progress_v2'].forEach(pKey => {
        try {
          const pRaw = localStorage.getItem(pKey);
          if (!pRaw) return;
          const pObj = JSON.parse(pRaw);
          if (!pObj || typeof pObj !== 'object') return;
          let pChanged = false;
          Object.keys(pObj).forEach(uid => {
            if (!pObj[uid] || !Array.isArray(pObj[uid].quizScores)) return;
            const matchesOwner = !targetSub ||
              uid === targetSub.studentId ||
              (targetSub.studentUsername && uid.toLowerCase() === targetSub.studentUsername.toLowerCase());
            if (!matchesOwner) return;
            const prevLen = pObj[uid].quizScores.length;
            pObj[uid].quizScores = pObj[uid].quizScores.filter(qs => !matchesDeletedSub(qs, [uid]));
            if (pObj[uid].quizScores.length !== prevLen) pChanged = true;
          });
          if (pChanged) safeLocalStorageSet(pKey, JSON.stringify(pObj));
        } catch (e) {}
      });

      this._cachedSubs = null;
      this._cachedSubsRaw = null;
      this._cachedSubsDelRaw = null;
      this._cachedCloudFullSubs = null;
      this._cachedCloudFullSubsTs = 0;

      pushQuizSubmissionsToServer(submissions, deletedSubs);
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_submissions_updated', { detail: submissions }));
      return { success: true, remaining: submissions.length };
    },

    _cachedCloudFullSubs: null,
    _cachedCloudFullSubsTs: 0,

    fetchCloudSubmissionsWithDetails: async function(force = false) {
      if (!force && Array.isArray(this._cachedCloudFullSubs) && (Date.now() - this._cachedCloudFullSubsTs < 60000)) {
        return this._cachedCloudFullSubs;
      }
      try {
        const fbUrl = getEffectiveFirebaseUrl();
        if (!fbUrl) return this.getAllQuizSubmissions();
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 5000);
        const res = await fetch(`${fbUrl}/sync_state/quiz_submissions.json?_=${Date.now()}`, { cache: 'no-store', signal: ctrl.signal });
        clearTimeout(tid);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            const delSet = new Set(this.getDeletedQuizSubIds());
            const filtered = data.filter(s => s && s.id && !delSet.has(s.id));
            this._cachedCloudFullSubs = filtered;
            this._cachedCloudFullSubsTs = Date.now();
            return filtered;
          }
        }
      } catch (e) {}
      return this.getAllQuizSubmissions();
    },

    isKyuCandidate: isKyuCandidate,
    isScoreDeleted: isScoreItemDeleted,
    getDeletedStudentIds: function() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED) || '[]') || []; } catch(e) { return []; }
    },
    getDeletedQuizSubIds: function() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]') || []; } catch(e) { return []; }
    },
    getAllProgressMap: function() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || '{}') || {}; } catch(e) { return {}; }
    },
    getPendingQuizSubmissionCount: function() {
      return getPendingQuizSubmissions().length;
    },
    flushPendingQuizSubmissions: async function(showFeedback = true) {
      return flushPendingQuizSubmissions(showFeedback);
    },
    getUserQuizMistakes: function(userId) {
      const uid = userId || (this.getCurrentUser() && this.getCurrentUser().id);
      if (!uid) return { list: [], mastered: {}, hasRecordedHistory: false };
      let localList = [];
      try {
        const parsed = JSON.parse(localStorage.getItem(`${STORAGE_KEY_MISTAKES_PREFIX}${uid}`) || '[]');
        if (Array.isArray(parsed)) localList = parsed;
      } catch (e) { localList = []; }

      const allProg = this.getAllProgressMap();
      const progEntry = (allProg[uid] && typeof allProg[uid] === 'object') ? allProg[uid] : {};
      const merged = mergeQuizMistakesDataClient(
        { quizMistakes: localList, masteredMistakes: {} },
        progEntry
      );
      const hasRecordedHistory =
        localList.length > 0 ||
        Array.isArray(progEntry.quizMistakes) ||
        Boolean(progEntry.masteredMistakes && Object.keys(progEntry.masteredMistakes).length > 0);
      try {
        if (merged.quizMistakes.length > 0 || localList.length > 0) {
          safeLocalStorageSet(`${STORAGE_KEY_MISTAKES_PREFIX}${uid}`, JSON.stringify(merged.quizMistakes));
        }
      } catch (e) {}
      return { list: merged.quizMistakes, mastered: merged.masteredMistakes, hasRecordedHistory };
    },
    saveUserQuizMistakes: function(userId, mistakesList, masteredMap = null) {
      const uid = userId || (this.getCurrentUser() && this.getCurrentUser().id);
      if (!uid) return [];
      const compactList = (Array.isArray(mistakesList) ? mistakesList : [])
        .filter(item => item && item.question)
        .map(item => ({
          k: normalizeMistakeKeyClient(item),
          id: item.id || '',
          question: item.question,
          options: Array.isArray(item.options) ? item.options : [],
          correctIndex: typeof item.correctIndex === 'number' ? item.correctIndex : 0,
          wrongCount: Math.max(1, Number(item.wrongCount || 1)),
          lastWrongAt: item.lastWrongAt || new Date().toISOString()
        }))
        .slice(0, 60);
      try {
        safeLocalStorageSet(`${STORAGE_KEY_MISTAKES_PREFIX}${uid}`, JSON.stringify(compactList));
      } catch (e) {}

      const allProg = this.getAllProgressMap();
      if (!allProg[uid]) allProg[uid] = { masteredItems: {}, quizScores: [] };
      const existingMastered = (allProg[uid].masteredMistakes && typeof allProg[uid].masteredMistakes === 'object') ? allProg[uid].masteredMistakes : {};
      allProg[uid].quizMistakes = compactList;
      if (masteredMap && typeof masteredMap === 'object') {
        allProg[uid].masteredMistakes = { ...existingMastered, ...masteredMap };
      } else if (!allProg[uid].masteredMistakes) {
        allProg[uid].masteredMistakes = existingMastered;
      }
      safeLocalStorageSet(STORAGE_KEY_PROGRESS, JSON.stringify(allProg));
      scheduleMistakesCloudPush();
      return compactList;
    },
    markUserQuizMistakeMastered: function(userId, questionObj) {
      const uid = userId || (this.getCurrentUser() && this.getCurrentUser().id);
      const key = normalizeMistakeKeyClient(questionObj);
      if (!uid || !key) return false;
      const state = this.getUserQuizMistakes(uid);
      const filtered = state.list.filter(item => normalizeMistakeKeyClient(item) !== key);
      const removed = filtered.length !== state.list.length;
      const nextMastered = { ...(state.mastered || {}), [key]: new Date().toISOString() };
      this.saveUserQuizMistakes(uid, filtered, nextMastered);
      return removed;
    },

    getKyuRankingResetAt: function() {
      return localStorage.getItem('tkst_kyu_ranking_reset_at') || null;
    },

    getQuizListClearedAt: function() {
      return localStorage.getItem('tkst_quiz_list_cleared_at') || null;
    },

    clearAllQuizSubmissionsList: async function() {
      if (!this.isStrictMaster || !this.isStrictMaster()) {
        throw new Error('Apenas o login Master (Sensei Diego) pode limpar todos os simulados realizados.');
      }
      const clearedIso = new Date().toISOString();
      safeLocalStorageSet('tkst_quiz_list_cleared_at', clearedIso);

      try {
        const fbUrl = getEffectiveFirebaseUrl();
        const subs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]') || [];
        const deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]') || [];
        const tasks = [
          pushQuizSubmissionsToServer(subs, deletedSubs),
          pushToCloud()
        ];
        if (fbUrl) {
          tasks.push(
            fetch(`${fbUrl}/sync_state/quiz_list_cleared_at.json`, {
              method: 'PUT',
              headers: getClientAuthHeaders(),
              body: JSON.stringify(clearedIso)
            }).catch(() => null)
          );
        }
        await Promise.all(tasks);
      } catch (e) {}

      window.dispatchEvent(new CustomEvent('tkst_submissions_updated'));
      return { success: true, clearedAt: clearedIso };
    },

    isKyuRankingPaused: function() {
      return localStorage.getItem('tkst_kyu_ranking_paused') === 'true';
    },

    getKyuRankingPausedAt: function() {
      return this.isKyuRankingPaused() ? (localStorage.getItem('tkst_kyu_ranking_paused_at') || null) : null;
    },

    setKyuRankingPaused: async function(paused) {
      if (!this.isStrictMaster || !this.isStrictMaster()) {
        throw new Error('Apenas o login Master (Sensei Diego) pode pausar ou retomar o ranking dos Kyus.');
      }
      const nextPaused = Boolean(paused);
      localStorage.setItem('tkst_kyu_ranking_paused', nextPaused ? 'true' : 'false');
      if (nextPaused) {
        if (!localStorage.getItem('tkst_kyu_ranking_paused_at')) {
          localStorage.setItem('tkst_kyu_ranking_paused_at', new Date().toISOString());
        }
      } else {
        localStorage.removeItem('tkst_kyu_ranking_paused_at');
      }
      localStorage.setItem('tkst_kyu_ranking_pause_updated_at', String(Date.now()));

      try {
        const subs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]') || [];
        const deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]') || [];
        await Promise.all([
          pushQuizSubmissionsToServer(subs, deletedSubs),
          pushToCloud()
        ]);
      } catch (e) {}

      window.dispatchEvent(new CustomEvent('tkst_submissions_updated'));
      return true;
    },

    resetKyuRanking: async function(options = {}) {
      if (!this.isStrictMaster || !this.isStrictMaster()) {
        throw new Error('Apenas o login Master (Sensei Diego) pode zerar o ranking dos Kyus.');
      }

      const wasPaused = this.isKyuRankingPaused();
      const pausedAtIso = this.getKyuRankingPausedAt();
      const pausedAtMs = pausedAtIso ? new Date(pausedAtIso).getTime() : 0;
      const preservePausedScores = Boolean(wasPaused && pausedAtIso && !isNaN(pausedAtMs) && pausedAtMs > 0);

      const cutoffMs = preservePausedScores ? pausedAtMs : Date.now();
      const cutoffIso = preservePausedScores ? pausedAtIso : new Date(cutoffMs).toISOString();
      localStorage.setItem('tkst_kyu_ranking_reset_at', cutoffIso);

      if (preservePausedScores && options && options.unpauseAfterReset !== false) {
        localStorage.setItem('tkst_kyu_ranking_paused', 'false');
        localStorage.removeItem('tkst_kyu_ranking_paused_at');
        localStorage.setItem('tkst_kyu_ranking_pause_updated_at', String(Date.now()));
      }

      try {
        const subs = this.getAllQuizSubmissions() || [];
        const kyuSubIds = [];
        subs.forEach(s => {
          if (!s || !s.id) return;
          if (!isKyuCandidate(s.studentBelt, s.studentKyu, '', s.studentUsername)) return;
          const sMs = s.date ? new Date(s.date).getTime() : 0;
          if (!preservePausedScores || !sMs || isNaN(sMs) || sMs <= cutoffMs) {
            kyuSubIds.push(s.id);
          }
        });

        let deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS)) || [];
        kyuSubIds.forEach(id => {
          if (!deletedSubs.includes(id)) deletedSubs.push(id);
        });
        localStorage.setItem(STORAGE_KEY_DELETED_QUIZ_SUBS, JSON.stringify(deletedSubs));

        const filterAfterCutoff = (arr) => {
          if (!Array.isArray(arr)) return [];
          if (!preservePausedScores) return [];
          return arr.filter(qs => {
            if (!qs) return false;
            const qMs = qs.date ? new Date(qs.date).getTime() : 0;
            return qMs > cutoffMs;
          });
        };

        // Limpa apenas pontuações até o corte (preservando provas congeladas feitas na pausa)
        let allStudents = this.getAllStudents() || [];
        let updatedStudents = false;
        allStudents.forEach(st => {
          if (st && isKyuCandidate(st.currentBelt, st.currentKyu, st.role, st.username)) {
            if (Array.isArray(st.quizScores) && st.quizScores.length > 0) {
              const kept = filterAfterCutoff(st.quizScores);
              if (kept.length !== st.quizScores.length) {
                st.quizScores = kept;
                st.updatedAt = Date.now();
                updatedStudents = true;
              }
            }
          }
        });
        if (updatedStudents) {
          localStorage.setItem(STORAGE_KEY_STUDENTS, JSON.stringify(allStudents));
          this._cachedStudents = null;
          this._cachedStudentsRaw = null;
        }

        [STORAGE_KEY_PROGRESS, 'tkst_progress_v2'].forEach(pKey => {
          try {
            const pRaw = localStorage.getItem(pKey);
            if (!pRaw) return;
            const pObj = JSON.parse(pRaw);
            if (pObj && typeof pObj === 'object') {
              let pChanged = false;
              Object.keys(pObj).forEach(k => {
                if (pObj[k] && Array.isArray(pObj[k].quizScores) && pObj[k].quizScores.length > 0) {
                  const kept = filterAfterCutoff(pObj[k].quizScores);
                  if (kept.length !== pObj[k].quizScores.length) {
                    pObj[k].quizScores = kept;
                    pChanged = true;
                  }
                }
              });
              if (pChanged) safeLocalStorageSet(pKey, JSON.stringify(pObj));
            }
          } catch (e) { }
        });

        this._cachedSubs = null;
        this._cachedSubsRaw = null;
        this._cachedSubsDelRaw = null;
        this._cachedCloudFullSubs = null;
        this._cachedCloudFullSubsTs = 0;

        const remainingSubs = (JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS)) || []).filter(s => !deletedSubs.includes(s.id));
        safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(remainingSubs));

        if (updatedStudents) {
          const deletedStudentIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED)) || [];
          pushStudentsToServer(allStudents, deletedStudentIds);
        }
        await Promise.all([
          pushQuizSubmissionsToServer(remainingSubs, deletedSubs),
          pushToCloud()
        ]);
      } catch (e) {
        console.warn('Erro ao processar zeramento de ranking:', e);
      }

      window.dispatchEvent(new CustomEvent('tkst_submissions_updated'));
      return true;
    },

    normalizeBelt: normalizeBelt,

    scanAndSyncAllSimuladoScores: async function() {
      const fetchJsonMeta = async (url, timeoutMs = 9000) => {
        try {
          const ctrl = new AbortController();
          const tid = setTimeout(() => ctrl.abort(), timeoutMs);
          const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
          clearTimeout(tid);
          if (!res.ok) return { ok: false, data: null };
          const data = await res.json().catch(() => null);
          return { ok: true, data };
        } catch(e) {
          return { ok: false, data: null };
        }
      };

      const fetchTextSafe = async (url, timeoutMs = 4500) => {
        try {
          const ctrl = new AbortController();
          const tid = setTimeout(() => ctrl.abort(), timeoutMs);
          const res = await fetch(url, { cache: 'no-store', signal: ctrl.signal });
          clearTimeout(tid);
          if (!res.ok) return '';
          return await res.text();
        } catch(e) {
          return '';
        }
      };

      const normName = (v) => (v || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

      try {
        let beforeSubsList = [];
        try {
          const beforeSubsRaw = localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]';
          beforeSubsList = deduplicateQuizSubmissions(JSON.parse(beforeSubsRaw) || []);
        } catch(e) { beforeSubsList = []; }

        const fbUrl = getEffectiveFirebaseUrl();
        const bust = Date.now();
        const noopMeta = Promise.resolve({ ok: false, data: null });

        const [
          fbStudentsMeta,
          fbRolesMeta,
          fbProgressMeta,
          fbSubsMeta,
          fbDelSubsMeta,
          fbDelStudentsMeta,
          fbResetMeta,
          fbQuizClearedMeta,
          fbPausedMeta,
          fbPausedAtMeta,
          fbPauseUpdMeta,
          fbCorrectedMeta,
          fbCorrectedDelMeta,
          apiSubCommitMeta,
          apiStudentCommitMeta,
          ntfyText
        ] = await Promise.all([
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/students.json?_=${bust}`, 9000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/student_roles.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/progress.json?_=${bust}`, 9000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/quiz_submissions.json?_=${bust}`, 9500) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/deletedQuizSubIds.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/deletedStudentIds.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/kyu_ranking_reset_at.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/quiz_list_cleared_at.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/kyu_ranking_paused.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/kyu_ranking_paused_at.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/sync_state/kyu_ranking_pause_updated_at.json?_=${bust}`, 6000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/corrected_exams.json?_=${bust}`, 7000) : noopMeta,
          fbUrl ? fetchJsonMeta(`${fbUrl}/corrected_exams_deleted.json?_=${bust}`, 6000) : noopMeta,
          fetchJsonMeta(`/api/submission-commit?_=${bust}`, 5500),
          fetchJsonMeta(`/api/student-commit?_=${bust}`, 5500),
          fetchTextSafe(`${SYNC_URL}/json?poll=1&since=24h`, 4000)
        ]);

        const fbSyncState = {
          students: Array.isArray(fbStudentsMeta.data) ? fbStudentsMeta.data : null,
          student_roles: (fbRolesMeta.data && typeof fbRolesMeta.data === 'object') ? fbRolesMeta.data : null,
          progress: (fbProgressMeta.data && typeof fbProgressMeta.data === 'object') ? fbProgressMeta.data : null,
          quiz_submissions: Array.isArray(fbSubsMeta.data) ? fbSubsMeta.data : null,
          deletedQuizSubIds: Array.isArray(fbDelSubsMeta.data) ? fbDelSubsMeta.data : null,
          deletedStudentIds: Array.isArray(fbDelStudentsMeta.data) ? fbDelStudentsMeta.data : null,
          kyu_ranking_reset_at: (fbResetMeta.data && fbResetMeta.data !== 'null') ? fbResetMeta.data : null,
          quiz_list_cleared_at: (fbQuizClearedMeta.data && fbQuizClearedMeta.data !== 'null') ? fbQuizClearedMeta.data : null,
          kyu_ranking_paused: Boolean(fbPausedMeta.data),
          kyu_ranking_paused_at: (fbPausedAtMeta.data && fbPausedAtMeta.data !== 'null') ? fbPausedAtMeta.data : null,
          kyu_ranking_pause_updated_at: Number(fbPauseUpdMeta.data || 0)
        };
        const fbCorrected = fbCorrectedMeta.data;
        const fbCorrectedDeleted = fbCorrectedDelMeta.data;
        const apiSubCommitJson = apiSubCommitMeta.data;
        const apiStudentCommitJson = apiStudentCommitMeta.data;

        const cloudReachable = Boolean(
          fbStudentsMeta.ok || fbSubsMeta.ok || fbProgressMeta.ok ||
          apiSubCommitMeta.ok || apiStudentCommitMeta.ok
        );

        // 1. Atualiza data de zeramento oficial, pausa e tombstones a partir de todas as fontes
        const parseIdsArr = (key) => {
          try {
            const p = JSON.parse(localStorage.getItem(key) || '[]');
            return Array.isArray(p) ? p.filter(Boolean) : [];
          } catch(e) { return []; }
        };
        const deletedSubIds = new Set(parseIdsArr(STORAGE_KEY_DELETED_QUIZ_SUBS));
        const deletedStudentIds = new Set(parseIdsArr(STORAGE_KEY_DELETED));
        const deletedCorrectedIds = new Set(parseIdsArr(STORAGE_KEY_DELETED_CORRECTED));

        let latestResetIso = localStorage.getItem('tkst_kyu_ranking_reset_at') || null;
        let rankingResetTime = latestResetIso ? new Date(latestResetIso).getTime() : 0;

        const considerResetIso = (iso) => {
          if (!iso) return;
          const t = new Date(iso).getTime();
          if (!isNaN(t) && t > rankingResetTime) {
            rankingResetTime = t;
            latestResetIso = iso;
          }
        };

        [
          fbSyncState,
          apiSubCommitJson && apiSubCommitJson.data
        ].forEach(src => {
          if (!src || typeof src !== 'object') return;
          considerResetIso(src.kyu_ranking_reset_at);
          if (src.quiz_list_cleared_at) applyMaxIsoTimestamp('tkst_quiz_list_cleared_at', src.quiz_list_cleared_at);
          applySyncedKyuPauseState(src);
          if (Array.isArray(src.deletedQuizSubIds)) src.deletedQuizSubIds.forEach(id => id && deletedSubIds.add(id));
          if (Array.isArray(src.deletedStudentIds)) src.deletedStudentIds.forEach(id => id && deletedStudentIds.add(id));
        });

        if (fbSyncState.student_roles) {
          applyStudentRolesMap(fbSyncState.student_roles);
        }

        if (fbCorrectedDeleted && typeof fbCorrectedDeleted === 'object') {
          Object.keys(fbCorrectedDeleted).forEach(k => {
            if (fbCorrectedDeleted[k]) deletedCorrectedIds.add(k);
          });
        }

        if (latestResetIso) {
          safeLocalStorageSet('tkst_kyu_ranking_reset_at', latestResetIso);
        }
        safeLocalStorageSet(STORAGE_KEY_DELETED_QUIZ_SUBS, JSON.stringify(Array.from(deletedSubIds)));
        safeLocalStorageSet(STORAGE_KEY_DELETED, JSON.stringify(Array.from(deletedStudentIds)));
        safeLocalStorageSet(STORAGE_KEY_DELETED_CORRECTED, JSON.stringify(Array.from(deletedCorrectedIds)));

        // 2. Mescla lista completa de alunos preservando a união de quizScores e o cargo mais recente
        const storedRolesMap = (() => {
          try { return JSON.parse(localStorage.getItem(STORAGE_KEY_ROLES) || '{}') || {}; } catch(e) { return {}; }
        })();
        const localStudentsArr = (() => {
          try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_STUDENTS) || '[]');
            return Array.isArray(parsed) ? parsed : [];
          } catch(e) { return []; }
        })();
        const studentMap = new Map();
        const mergeStudentsSource = (arr) => {
          if (!Array.isArray(arr)) return;
          arr.forEach(s => {
            if (!s || !s.id || deletedStudentIds.has(s.id)) return;
            const prev = studentMap.get(s.id);
            if (!prev) {
              studentMap.set(s.id, { ...s, quizScores: mergeQuizScoresArrays(s.quizScores, [], [s.id, s.username], deletedSubIds) });
            } else {
              const newer = (s.updatedAt || 0) >= (prev.updatedAt || 0) ? s : prev;
              const older = newer === s ? prev : s;
              const merged = { ...older, ...newer };
              const rNewer = Number(s.roleUpdatedAt || s.updatedAt || 0) >= Number(prev.roleUpdatedAt || prev.updatedAt || 0) ? s : prev;
              if (rNewer && rNewer.role) {
                merged.role = rNewer.username === 'irons365' ? 'admin' : rNewer.role;
                if (rNewer.roleUpdatedAt) merged.roleUpdatedAt = rNewer.roleUpdatedAt;
              }
              merged.quizScores = mergeQuizScoresArrays(prev.quizScores, s.quizScores, [s.id, prev.username, s.username], deletedSubIds);
              studentMap.set(s.id, merged);
            }
          });
        };

        mergeStudentsSource(localStudentsArr);
        mergeStudentsSource(fbSyncState.students);
        mergeStudentsSource(apiStudentCommitJson && apiStudentCommitJson.data && apiStudentCommitJson.data.students);

        studentMap.forEach((st, sid) => {
          const rec = storedRolesMap[sid];
          if (rec && rec.role && st.username !== 'irons365') {
            const recTime = Number(rec.roleUpdatedAt || 0);
            const curTime = Number(st.roleUpdatedAt || st.updatedAt || 0);
            if (recTime >= curTime) {
              st.role = rec.role === 'admin' ? 'admin' : 'aluno';
              st.roleUpdatedAt = recTime;
            }
          }
        });

        const allStudents = Array.from(studentMap.values());
        const findStudentMatch = (sid, suser, sname) => {
          const uLow = (suser || '').toLowerCase().trim();
          const nLow = normName(sname);
          return allStudents.find(st =>
            (sid && st.id === sid) ||
            (uLow && uLow !== 'aluno' && (st.username || '').toLowerCase().trim() === uLow) ||
            (nLow && nLow !== 'aluno' && nLow !== 'aluno tkst' && normName(st.name) === nLow)
          ) || null;
        };

        // 3. Mescla progress locais e da nuvem (tkst_student_progress + tkst_progress_v2 + nuvem)
        let mergedProgress = {};
        try {
          mergedProgress = mergeProgressMaps(
            JSON.parse(localStorage.getItem(STORAGE_KEY_PROGRESS) || '{}'),
            JSON.parse(localStorage.getItem('tkst_progress_v2') || '{}'),
            deletedSubIds
          );
        } catch(e) { mergedProgress = {}; }
        if (fbSyncState.progress) {
          mergedProgress = mergeProgressMaps(mergedProgress, fbSyncState.progress, deletedSubIds);
        }

        // 4. Mescla todas as submissões de simulados conhecidas (preservando detalhes compactados)
        const subMap = new Map();
        const addSubIfValid = (s) => {
          if (!s || !s.id || deletedSubIds.has(s.id)) return;
          const dt = new Date(s.date || 0).getTime();
          if (rankingResetTime > 0 && !isNaN(dt) && dt <= rankingResetTime && isKyuCandidate(s.studentBelt, s.studentKyu, '', s.studentUsername)) {
            return;
          }
          const compacted = (Array.isArray(s.details) && s.details.length > 0)
            ? { ...s, details: compactQuizDetailsArray(s.details) }
            : s;
          const prev = subMap.get(s.id);
          if (!prev) {
            subMap.set(s.id, compacted);
          } else {
            const prevHas = Array.isArray(prev.details) && prev.details.length > 0;
            const nextHas = Array.isArray(compacted.details) && compacted.details.length > 0;
            if (!prevHas && nextHas) {
              subMap.set(s.id, { ...prev, ...compacted });
            } else if (prevHas && !nextHas) {
              subMap.set(s.id, { ...compacted, details: prev.details });
            } else {
              subMap.set(s.id, compacted);
            }
          }
        };

        try {
          const localSubsArr = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]');
          if (Array.isArray(localSubsArr)) localSubsArr.forEach(addSubIfValid);
        } catch(e) {}
        [
          fbSyncState.quiz_submissions,
          apiSubCommitJson && apiSubCommitJson.data && apiSubCommitJson.data.quiz_submissions
        ].forEach(arr => {
          if (Array.isArray(arr)) arr.forEach(addSubIfValid);
        });

        // Processa submissões em tempo real vindas do ntfy
        if (ntfyText && ntfyText.trim()) {
          const lines = ntfyText.trim().split('\n');
          for (let i = lines.length - 1; i >= 0; i--) {
            try {
              const item = JSON.parse(lines[i]);
              const cloudData = await parseNtfyItem(item);
              if (cloudData) {
                if (cloudData.type === 'tkst_quiz_submission' && cloudData.submission) {
                  addSubIfValid(cloudData.submission);
                } else if (Array.isArray(cloudData.quiz_submissions)) {
                  cloudData.quiz_submissions.forEach(addSubIfValid);
                }
              }
            } catch(e) {}
          }
        }

        // Índice rápido O(1) de equivalência para evitar duplicatas durante varredura
        const addSubKeysToSet = (targetSet, sub, includeId = false) => {
          if (!sub) return;
          const b = normalizeBelt(sub.beltLevel, sub.beltKyu);
          const min = Math.floor(new Date(sub.date || 0).getTime() / 60000);
          [
            sub.studentId,
            sub.studentUsername,
            normName(sub.studentName)
          ].filter(Boolean).forEach(k => {
            const kl = String(k).trim().toLowerCase();
            targetSet.add(`${kl}|${b}|${sub.score}|${sub.total}|${min}`);
            targetSet.add(`${kl}|${b}|${sub.score}|${sub.total}|${min - 1}`);
            targetSet.add(`${kl}|${b}|${sub.score}|${sub.total}|${min + 1}`);
          });
          if (includeId && sub.id) targetSet.add(`id:${sub.id}`);
        };

        const isSubInSet = (targetSet, sid, suser, sname, belt, beltKyu, score, total, date) => {
          const b = normalizeBelt(belt, beltKyu);
          const min = Math.floor(new Date(date || 0).getTime() / 60000);
          return [sid, suser, normName(sname)].filter(Boolean).some(k => {
            const kl = String(k).trim().toLowerCase();
            return targetSet.has(`${kl}|${b}|${score}|${total}|${min}`);
          });
        };

        const existingIndex = new Set();
        subMap.forEach(s => addSubKeysToSet(existingIndex, s));

        const isEligibleKyuStudent = (stObj, fallbackBelt, fallbackKyu, fallbackUser) => {
          const role = stObj ? stObj.role : '';
          const user = stObj ? stObj.username : fallbackUser;
          const belt = stObj ? stObj.currentBelt : fallbackBelt;
          const kyu = stObj ? stObj.currentKyu : fallbackKyu;
          return isKyuCandidate(belt, kyu, role, user);
        };

        const promoteScoreItem = (prefix, ownerKey, stObj, qs, idx) => {
          if (!qs || (!stObj && deletedStudentIds.has(ownerKey))) return;
          if (isScoreItemDeleted(qs, [ownerKey, stObj && stObj.id, stObj && stObj.username], deletedSubIds)) return;
          const score = typeof qs.score === 'number' ? qs.score : Number(qs.score);
          const total = typeof qs.total === 'number' ? qs.total : (Number(qs.total) || 10);
          if (isNaN(score)) return;
          const date = qs.date || qs.correctedAt || new Date().toISOString();
          const dt = new Date(date).getTime();
          if (isNaN(dt) || (rankingResetTime > 0 && dt <= rankingResetTime)) return;

          const sid = (stObj && stObj.id) || ownerKey;
          const suser = (stObj && stObj.username) || ownerKey;
          const sname = (stObj && stObj.name) || qs.studentName || ownerKey;
          const sbelt = (stObj && stObj.currentBelt) || qs.beltLevel || 'Faixa Branca';
          const skyu = (stObj && stObj.currentKyu !== undefined) ? stObj.currentKyu : (qs.beltKyu !== undefined ? qs.beltKyu : 7);

          if (!isEligibleKyuStudent(stObj, sbelt, skyu, suser)) return;

          const belt = qs.beltLevel || sbelt;
          const subId = `${prefix}_${sid}_${idx}_${dt}`;

          if (deletedSubIds.has(subId) || subMap.has(subId)) return;
          if (isSubInSet(existingIndex, sid, suser, sname, belt, qs.beltKyu, score, total, date)) return;

          const pct = typeof qs.percentage === 'number' ? qs.percentage : Math.round((score / (total || 10)) * 100);
          const recSub = {
            id: subId,
            studentId: sid,
            studentName: sname,
            studentUsername: suser,
            studentBelt: sbelt,
            studentKyu: skyu,
            beltLevel: belt,
            beltKyu: qs.beltKyu !== undefined ? qs.beltKyu : skyu,
            score: score,
            total: total,
            percentage: pct,
            passed: pct >= 70,
            perfect: score === total,
            date: date,
            details: []
          };
          subMap.set(subId, recSub);
          addSubKeysToSet(existingIndex, recSub);

          if (stObj) {
            stObj.quizScores = mergeQuizScoresArrays(stObj.quizScores, [{
              id: subId,
              date: date,
              score: score,
              total: total,
              percentage: pct,
              beltLevel: belt,
              beltKyu: recSub.beltKyu
            }], [stObj.id, stObj.username], deletedSubIds);
          }
        };

        // 5a. Varre todas as pontuações em progress (tkst_student_progress + tkst_progress_v2 + nuvem)
        Object.keys(mergedProgress).forEach(uid => {
          const prog = mergedProgress[uid];
          if (!prog || !Array.isArray(prog.quizScores)) return;
          const stObj = findStudentMatch(uid, uid, '');
          prog.quizScores.forEach((qs, idx) => promoteScoreItem('quiz_scanp', uid, stObj, qs, idx));
        });

        // 5b. Varre quizScores em cada ficha de aluno
        allStudents.forEach(stObj => {
          if (!stObj || !Array.isArray(stObj.quizScores)) return;
          stObj.quizScores.forEach((qs, idx) => promoteScoreItem('quiz_scans', stObj.id, stObj, qs, idx));
        });

        // 5c. Varre provas corrigidas ativas (não excluídas) após a atualização
        const correctedCandidates = [];
        try {
          const localCorr = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
          Object.keys(localCorr).forEach(k => localCorr[k] && correctedCandidates.push({ key: k, rec: localCorr[k] }));
        } catch(e) {}
        if (fbCorrected && typeof fbCorrected === 'object') {
          Object.keys(fbCorrected).forEach(k => fbCorrected[k] && correctedCandidates.push({ key: k, rec: fbCorrected[k] }));
        }
        correctedCandidates.forEach(({ key, rec }, idx) => {
          const rid = rec.recordId || key;
          if (!rid || deletedCorrectedIds.has(rid)) return;
          const cTs = new Date(rec.correctedAt || 0).getTime();
          if (!cTs || isNaN(cTs) || cTs < CORRECTED_EXAMS_MIN_TS) return;
          if (rankingResetTime > 0 && cTs <= rankingResetTime) return;
          const stObj = findStudentMatch(rec.studentId, '', rec.studentName);
          promoteScoreItem('quiz_scanc', rec.studentId || rid, stObj, {
            score: rec.score,
            total: rec.total || 10,
            beltLevel: rec.beltLevel,
            beltKyu: rec.kyu,
            studentName: rec.studentName,
            date: rec.correctedAt
          }, idx);
        });

        // 6. Sincroniza submissões Kyu válidas de volta para quizScores do perfil correspondente
        let updatedStudentProfiles = false;
        subMap.forEach(sub => {
          const stObj = findStudentMatch(sub.studentId, sub.studentUsername, sub.studentName);
          if (!stObj || !isEligibleKyuStudent(stObj, sub.studentBelt, sub.studentKyu, sub.studentUsername)) return;
          const prevLen = Array.isArray(stObj.quizScores) ? stObj.quizScores.length : 0;
          stObj.quizScores = mergeQuizScoresArrays(stObj.quizScores, [{
            id: sub.id,
            date: sub.date,
            score: sub.score,
            total: sub.total,
            percentage: sub.percentage,
            beltLevel: sub.beltLevel,
            beltKyu: sub.beltKyu
          }], [stObj.id, stObj.username], deletedSubIds);
          if (stObj.quizScores.length !== prevLen) {
            updatedStudentProfiles = true;
          }
        });

        const finalSubs = trimQuizSubmissions(deduplicateQuizSubmissions(Array.from(subMap.values())), 1200, 200);
        const deletedArr = Array.from(deletedSubIds);

        // Compara somente submissões Kyu elegíveis válidas após a deduplicação final
        const beforeIndexSet = new Set();
        beforeSubsList.forEach(s => {
          if (!s || deletedSubIds.has(s.id)) return;
          const dt = new Date(s.date || 0).getTime();
          if (rankingResetTime > 0 && !isNaN(dt) && dt <= rankingResetTime) return;
          addSubKeysToSet(beforeIndexSet, s, true);
        });

        let newlyComputedCount = 0;
        finalSubs.forEach(s => {
          if (!s || deletedSubIds.has(s.id)) return;
          const stMatch = findStudentMatch(s.studentId, s.studentUsername, s.studentName);
          if (!isEligibleKyuStudent(stMatch, s.studentBelt, s.studentKyu, s.studentUsername)) return;
          const dt = new Date(s.date || 0).getTime();
          if (rankingResetTime > 0 && !isNaN(dt) && dt <= rankingResetTime) return;
          if (s.id && beforeIndexSet.has(`id:${s.id}`)) return;
          if (!isSubInSet(beforeIndexSet, s.studentId, s.studentUsername, s.studentName, s.beltLevel, s.beltKyu, s.score, s.total, s.date)) {
            newlyComputedCount++;
          }
        });

        safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(finalSubs));
        safeLocalStorageSet(STORAGE_KEY_PROGRESS, JSON.stringify(mergedProgress));
        if (allStudents.length > 0 && (newlyComputedCount > 0 || updatedStudentProfiles || allStudents.length !== localStudentsArr.length)) {
          safeLocalStorageSet(STORAGE_KEY_STUDENTS, JSON.stringify(allStudents));
          this._cachedStudents = null;
          this._cachedStudentsRaw = null;
        }

        this._cachedSubs = null;
        this._cachedSubsRaw = null;
        this._cachedSubsDelRaw = null;

        if (newlyComputedCount > 0 || updatedStudentProfiles) {
          pushQuizSubmissionsToServer(finalSubs, deletedArr).catch(() => {});
          if (updatedStudentProfiles && allStudents.length > 0) {
            pushStudentsToServer(allStudents, Array.from(deletedStudentIds)).catch(() => {});
          }
          if (fbUrl) {
            fetch(`${fbUrl}/sync_state/quiz_submissions.json`, {
              method: 'PUT',
              headers: getClientAuthHeaders(),
              body: JSON.stringify(finalSubs)
            }).catch(() => {});
          }
          pushToCloud().catch(() => {});
        }

        window.dispatchEvent(new CustomEvent('tkst_submissions_updated', { detail: finalSubs }));

        return {
          success: cloudReachable,
          recoveredCount: newlyComputedCount,
          totalSubmissions: finalSubs.length
        };
      } catch (err) {
        console.warn('Deep ranking scan notice:', err);
        return { success: false, recoveredCount: 0, error: err && err.message };
      }
    },

    getCustomQuizBank: function() {
      const del = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      const rawDefault = [
        ...(Array.isArray(window.TKST_DEFAULT_QUIZ_BANK) ? window.TKST_DEFAULT_QUIZ_BANK : []),
        ...(Array.isArray(window.TKST_CUSTOM_VAULT_QUESTIONS) ? window.TKST_CUSTOM_VAULT_QUESTIONS : [])
      ].filter(q => q && q.id && !del.includes(q.id));
      
      let saved = null;
      try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_BANK));
        if (Array.isArray(saved) && saved.length > 0) {
          saved = restoreDefaultImages(saved);
        }

        // Auto-recupera do cofre se estiver vazio
        if (!Array.isArray(saved) || saved.length === 0) {
          const vault = JSON.parse(localStorage.getItem('tkst_quiz_vault_permanent') || '[]');
          if (Array.isArray(vault) && vault.length > 0) {
            saved = restoreDefaultImages(vault);
          }
        }
      } catch(e) {}

      const bankMap = new Map();

      if (Array.isArray(saved) && saved.length > 0) {
        // Banco salvo/curado tem prioridade absoluta! Não ressuscitamos questões deletadas
        const savedIds = new Set(saved.map(q => q && q.id).filter(Boolean));
        let addedDel = false;
        rawDefault.forEach(dq => {
          if (!savedIds.has(dq.id) && !del.includes(dq.id)) {
            del.push(dq.id);
            addedDel = true;
          }
        });
        if (addedDel) {
          try { localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(del)); } catch(e) {}
        }

        saved.forEach(q => {
          if (q && q.id && !del.includes(q.id)) {
            bankMap.set(q.id, q);
          }
        });
      } else {
        rawDefault.forEach(q => { if (q && q.id) bankMap.set(q.id, { ...q }); });
      }

      // Sobrepõe apenas edições >= à versão atual no banco e preserva imagens existentes
      try {
        const editedStored = localStorage.getItem('tkst_edited_quiz_questions');
        if (editedStored) {
          const editedMap = JSON.parse(editedStored);
          if (editedMap && typeof editedMap === 'object') {
            Object.keys(editedMap).forEach(qId => {
              const eq = editedMap[qId];
              if (eq && eq.id && eq.question && !del.includes(eq.id)) {
                const vaultQ = bankMap.get(eq.id);
                if (!vaultQ || Number(eq.updatedAt || 0) >= Number(vaultQ.updatedAt || 0)) {
                  const keptImg = eq._imageCleared ? '' : (eq.image || (vaultQ && vaultQ.image) || '');
                  bankMap.set(eq.id, { ...(vaultQ || {}), ...eq, image: keptImg });
                }
              }
            });
          }
        }
      } catch(e) {}

      const mergedBank = restoreDefaultImages(Array.from(bankMap.values()));
      window.TKST_QUIZ_BANK = mergedBank;
      window.TKST_QUIZ = mergedBank;

      safeSaveQuizBank(mergedBank);

      return mergedBank;
    },

    saveCustomQuizBank: function(bank) {
      if (!Array.isArray(bank)) return false;
      const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      
      // Deduplica rigorosamente por ID para garantir que cada questão só exista uma única vez
      const bankMap = new Map();
      bank.forEach(q => {
        if (q && q.id && !deletedIds.includes(q.id)) {
          bankMap.set(q.id, q);
        }
      });
      const cleanBank = restoreDefaultImages(Array.from(bankMap.values()));

      window.TKST_QUIZ_BANK = cleanBank;
      window.TKST_QUIZ = cleanBank;

      // 1. Salva localmente com redundância no Cofre Permanente e proteção de quota
      safeSaveQuizBank(cleanBank);

      // Mantém histórico leve (sem base64 duplicado) para auditoria sem estourar o storage
      try {
        let history = [];
        try {
          history = JSON.parse(localStorage.getItem('tkst_quiz_backup_history') || '[]');
        } catch(e) { history = []; }
        const lightSummary = cleanBank.map(q => ({ id: q.id, kyuNumber: q.kyuNumber, question: q.question, hasImage: !!q.image }));
        history.unshift({ timestamp: Date.now(), count: cleanBank.length, bankSummary: lightSummary });
        if (history.length > 5) history = history.slice(0, 5);
        try {
          localStorage.setItem('tkst_quiz_backup_history', JSON.stringify(history));
        } catch(e) {}
      } catch (storageErr) {}

      // 2. Envia ao endpoint DEDICADO /api/quiz-bank (persistência garantida)
      pushQuizBankToCloud(cleanBank, deletedIds);

      // 3. Envia ao sync geral (ntfy.sh + /api/sync) para outros dados
      pushToCloud();

      // 4. Dispara evento de sync para atualizar badge na UI de forma assíncrona
      setTimeout(() => {
        try {
          window.dispatchEvent(new CustomEvent('tkst_quiz_bank_saved', {
            detail: { count: cleanBank.length, savedAt: new Date() }
          }));
          window.dispatchEvent(new CustomEvent('tkst_quiz_bank_updated', {
            detail: cleanBank
          }));
        } catch(e) {}
      }, 50);

      return true;
    },

    deleteQuizQuestion: function(qId) {
      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
      if (!deleted.includes(qId)) deleted.push(qId);
      localStorage.setItem(STORAGE_KEY_DELETED_QUIZZES, JSON.stringify(deleted));

      let current = this.getCustomQuizBank();
      let bank = current.filter(item => item.id !== qId);
      localStorage.setItem(STORAGE_KEY_QUIZ_BANK, JSON.stringify(bank));
      try {
        localStorage.setItem('tkst_quiz_vault_permanent', JSON.stringify(bank));
      } catch(e) {}

      try {
        const editedStored = localStorage.getItem('tkst_edited_quiz_questions');
        if (editedStored) {
          const editedMap = JSON.parse(editedStored);
          if (editedMap && editedMap[qId]) {
            delete editedMap[qId];
            localStorage.setItem('tkst_edited_quiz_questions', JSON.stringify(editedMap));
          }
        }
      } catch(e) {}

      window.TKST_QUIZ_BANK = bank;

      // Sincroniza deleção no Firebase Realtime Database
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        const fbHeaders = getClientAuthHeaders();
        fetch(`${fbUrl}/quiz_bank/edited_questions/${qId}.json`, { method: 'DELETE', headers: fbHeaders }).catch(() => {});
        fetch(`${fbUrl}/quiz_bank/deleted_ids.json`, {
          method: 'PUT',
          headers: fbHeaders,
          body: JSON.stringify(deleted)
        }).catch(() => {});
      }

      // Sincroniza deleção no endpoint dedicado
      pushQuizBankToCloud(bank, deleted);
      pushToCloud();
      return bank;
    },

    saveQuizResult: function(score, total, kyu) {
      return this.saveQuizSubmission({ score, total, beltLevel: kyu || 'Geral' });
    },

    _cachedGlossary: null,
    _cachedGlossaryRaw: null,
    _cachedDeletedGlossaryRaw: null,

    getCustomGlossary: function() {
      const rawDeleted = localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY) || '[]';
      const rawSaved = localStorage.getItem(STORAGE_KEY_GLOSSARY) || '{}';

      if (this._cachedGlossary && this._cachedGlossaryRaw === rawSaved && this._cachedDeletedGlossaryRaw === rawDeleted) {
        return this._cachedGlossary;
      }

      const deletedTerms = JSON.parse(rawDeleted) || [];
      const defaultGlossary = window.TKST_DEFAULT_GLOSSARY || window.TKST_GLOSSARY || {};
      const fileCustom = window.TKST_CUSTOM_GLOSSARY || {};
      const cats = ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'];
      const baseGlossary = {};

      try {
        let saved = JSON.parse(rawSaved) || {};
        cats.forEach(cat => {
          baseGlossary[cat] = [];
          const termMap = new Map();
          
          // 1. Termos padrão
          if (Array.isArray(defaultGlossary[cat])) {
            defaultGlossary[cat].forEach(t => {
              if (t && t.japanese) termMap.set(t.japanese.toLowerCase().trim(), { ...t });
            });
          }

          // 2. Termos do arquivo bundle (GitHub)
          if (fileCustom && Array.isArray(fileCustom[cat])) {
            fileCustom[cat].forEach(t => {
              if (t && t.japanese && !deletedTerms.includes(t.japanese.toLowerCase().trim())) {
                termMap.set(t.japanese.toLowerCase().trim(), t);
              }
            });
          }

          // 3. Termos salvos localmente (preserva imagens padrão caso o item salvo ainda não possua imagem)
          if (saved && Array.isArray(saved[cat])) {
            saved[cat].forEach(t => {
              if (t && t.japanese && !deletedTerms.includes(t.japanese.toLowerCase().trim())) {
                const key = t.japanese.toLowerCase().trim();
                const existing = termMap.get(key);
                if (!existing || !existing.updatedAt || (t.updatedAt && t.updatedAt >= existing.updatedAt) || t._edited) {
                  const merged = (!t.image && existing && existing.image) ? { ...t, image: existing.image } : t;
                  termMap.set(key, merged);
                }
              }
            });
          }

          baseGlossary[cat] = Array.from(termMap.values()).filter(t => t && t.japanese && !deletedTerms.includes(t.japanese.toLowerCase().trim()));
        });

        this._cachedGlossary = baseGlossary;
        this._cachedGlossaryRaw = rawSaved;
        this._cachedDeletedGlossaryRaw = rawDeleted;
        window.TKST_GLOSSARY = baseGlossary;
        return baseGlossary;
      } catch(e) {
        this._cachedGlossary = defaultGlossary;
        window.TKST_GLOSSARY = defaultGlossary;
        return defaultGlossary;
      }
    },

    saveCustomGlossary: function(glossary) {
      if (!glossary || typeof glossary !== 'object') return false;
      const deletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      
      // 1. Atualiza memória global imediatamente
      window.TKST_GLOSSARY = glossary;
      this._cachedGlossary = glossary;
      this._cachedGlossaryRaw = null; // Invalida cache raw para próxima leitura

      // 2. Salva no localStorage com proteção contra QuotaExceededError
      safeLocalStorageSet(STORAGE_KEY_GLOSSARY, JSON.stringify(glossary));

      // 3. Sincroniza com o servidor (onde não há limitação de localStorage)
      try {
        pushGlossaryToServer(glossary, deletedTerms);
      } catch(e) {
        console.warn('pushGlossaryToServer notice:', e);
      }
      try {
        pushToCloud();
      } catch(e) {
        console.warn('pushToCloud notice:', e);
      }

      try {
        window.dispatchEvent(new CustomEvent('tkst_glossary_updated'));
      } catch(e) {}

      return true;
    },

    addGlossaryTerm: function(category, term) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas o administrador pode cadastrar novos termos.' };
      if (!category || !term || !term.japanese || !term.meaning) {
        return { success: false, error: 'Preencha todos os campos obrigatórios.' };
      }

      let deletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      const cleanKey = term.japanese.toLowerCase().trim();
      deletedTerms = deletedTerms.filter(k => k !== cleanKey);
      localStorage.setItem(STORAGE_KEY_DELETED_GLOSSARY, JSON.stringify(deletedTerms));

      const glossary = this.getCustomGlossary();
      if (!glossary[category]) glossary[category] = [];

      const finalTerm = {
        ...term,
        _custom: true,
        _edited: true,
        updatedAt: Date.now()
      };

      const existingIdx = glossary[category].findIndex(t => t.japanese && t.japanese.toLowerCase().trim() === cleanKey);
      if (existingIdx !== -1) {
        glossary[category][existingIdx] = finalTerm;
      } else {
        glossary[category].unshift(finalTerm);
      }

      this.saveCustomGlossary(glossary);
      return { success: true, term: finalTerm };
    },

    deleteGlossaryTerm: function(category, japaneseName) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas o administrador pode excluir termos.' };
      const cleanKey = (japaneseName || '').toLowerCase().trim();

      let deletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      if (!deletedTerms.includes(cleanKey)) deletedTerms.push(cleanKey);
      localStorage.setItem(STORAGE_KEY_DELETED_GLOSSARY, JSON.stringify(deletedTerms));

      const glossary = this.getCustomGlossary();
      const cats = ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'];
      cats.forEach(c => {
        if (glossary[c]) {
          glossary[c] = glossary[c].filter(t => (t.japanese || '').toLowerCase().trim() !== cleanKey);
        }
      });
      this.saveCustomGlossary(glossary);
      return { success: true };
    },

    updateGlossaryTerm: function(oldCategory, oldJapaneseName, newCategory, newTermData) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas o administrador pode editar termos.' };
      if (!newCategory || !newTermData || !newTermData.japanese || !newTermData.meaning) {
        return { success: false, error: 'Preencha todos os campos obrigatórios.' };
      }

      const oldCleanKey = (oldJapaneseName || '').toLowerCase().trim();
      const newCleanKey = newTermData.japanese.toLowerCase().trim();

      let deletedTerms = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_GLOSSARY)) || [];
      if (oldCleanKey && oldCleanKey !== newCleanKey) {
        if (!deletedTerms.includes(oldCleanKey)) deletedTerms.push(oldCleanKey);
        deletedTerms = deletedTerms.filter(k => k !== newCleanKey);
        localStorage.setItem(STORAGE_KEY_DELETED_GLOSSARY, JSON.stringify(deletedTerms));
      }

      const glossary = this.getCustomGlossary();

      // Recupera propriedades técnicas anteriores caso não tenham sido enviadas
      let existingTerm = null;
      const cats = ['bases', 'defesas', 'socosGolpes', 'chutes', 'comandosEContagem'];

      // 1. Procura na categoria de origem informada
      if (oldCategory && glossary[oldCategory]) {
        existingTerm = glossary[oldCategory].find(t => (t.japanese || '').toLowerCase().trim() === oldCleanKey);
        if (existingTerm) {
          glossary[oldCategory] = glossary[oldCategory].filter(t => (t.japanese || '').toLowerCase().trim() !== oldCleanKey);
        }
      }

      // 2. Se não encontrou na categoria informada, busca e remove de qualquer outra categoria onde esteja
      if (!existingTerm) {
        for (const c of cats) {
          if (glossary[c]) {
            const found = glossary[c].find(t => (t.japanese || '').toLowerCase().trim() === oldCleanKey);
            if (found) {
              existingTerm = found;
              glossary[c] = glossary[c].filter(t => (t.japanese || '').toLowerCase().trim() !== oldCleanKey);
              break;
            }
          }
        }
      }

      if (!glossary[newCategory]) glossary[newCategory] = [];

      const finalTerm = {
        ...(existingTerm || {}),
        ...newTermData,
        _edited: true,
        updatedAt: Date.now()
      };

      // Remove duplicatas em newCategory e insere no topo
      glossary[newCategory] = glossary[newCategory].filter(t => (t.japanese || '').toLowerCase().trim() !== newCleanKey);
      glossary[newCategory].unshift(finalTerm);

      this.saveCustomGlossary(glossary);
      return { success: true, term: finalTerm };
    },

    // ==========================================
    // MEDIA GALLERY (FOTOS & VÍDEOS) MANAGEMENT
    // ==========================================
    getCustomMedia: function() {
      try {
        const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_MEDIA)) || [];
        const defaults = (window.TKST_DEFAULT_MEDIA || []).filter(m => !deletedIds.includes(m.id));
        const saved = (JSON.parse(localStorage.getItem(STORAGE_KEY_MEDIA)) || []).filter(m => !deletedIds.includes(m.id));
        
        const mediaMap = new Map();
        // 1. Base default items
        defaults.forEach(m => mediaMap.set(m.id, { ...m }));
        // 2. Saved custom additions/edits
        saved.forEach(m => mediaMap.set(m.id, { ...m }));

        const list = Array.from(mediaMap.values());
        // Sort descending by date, then id
        return list.sort((a, b) => {
          const dateA = a.date || '';
          const dateB = b.date || '';
          if (dateA && dateB) return dateB.localeCompare(dateA);
          return (b.id || '').localeCompare(a.id || '');
        });
      } catch (e) {
        return window.TKST_DEFAULT_MEDIA || [];
      }
    },

    saveCustomMedia: function(mediaList) {
      safeLocalStorageSet(STORAGE_KEY_MEDIA, JSON.stringify(mediaList || []));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_media_updated', { detail: mediaList }));
    },

    addMediaItem: function(mediaItem) {
      const all = this.getCustomMedia();
      const newItem = {
        ...mediaItem,
        id: mediaItem.id || `media_custom_${Date.now()}`,
        date: mediaItem.date || new Date().toISOString().split('T')[0],
        updatedAt: Date.now(),
        _custom: true
      };
      all.unshift(newItem);
      this.saveCustomMedia(all);
      return newItem;
    },

    addMediaItems: function(mediaItemsList) {
      if (!Array.isArray(mediaItemsList) || mediaItemsList.length === 0) return [];
      const all = this.getCustomMedia();
      const now = Date.now();
      const today = new Date().toISOString().split('T')[0];
      const newItems = mediaItemsList.map((item, idx) => ({
        ...item,
        id: item.id || `media_custom_${now}_${idx}_${Math.random().toString(36).substr(2, 5)}`,
        date: item.date || today,
        updatedAt: now,
        _custom: true
      }));
      all.unshift(...newItems);
      this.saveCustomMedia(all);
      return newItems;
    },

    updateMediaItem: function(id, updatedFields) {
      const all = this.getCustomMedia();
      const index = all.findIndex(m => m.id === id);
      if (index === -1) return null;
      all[index] = {
        ...all[index],
        ...updatedFields,
        updatedAt: Date.now(),
        _edited: true
      };
      this.saveCustomMedia(all);
      return all[index];
    },

    deleteMediaItem: function(id) {
      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_MEDIA)) || [];
      if (!deleted.includes(id)) {
        deleted.push(id);
        safeLocalStorageSet(STORAGE_KEY_DELETED_MEDIA, JSON.stringify(deleted));
      }
      const all = this.getCustomMedia().filter(m => m.id !== id);
      this.saveCustomMedia(all);
      return true;
    },

    deleteMediaItems: function(ids) {
      if (!Array.isArray(ids) || ids.length === 0) return false;
      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_MEDIA)) || [];
      let addedCount = 0;
      ids.forEach(id => {
        if (!deleted.includes(id)) {
          deleted.push(id);
          addedCount++;
        }
      });
      if (addedCount > 0) {
        safeLocalStorageSet(STORAGE_KEY_DELETED_MEDIA, JSON.stringify(deleted));
      }
      const all = this.getCustomMedia().filter(m => !ids.includes(m.id));
      this.saveCustomMedia(all);
      return true;
    },

    // ==========================================
    // CUSTOM ALBUMS MANAGEMENT
    // ==========================================
    getCustomAlbums: function() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_ALBUMS)) || [];
      } catch(e) {
        return [];
      }
    },

    getDeletedAlbumIds: function() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ALBUMS)) || [];
      } catch(e) {
        return [];
      }
    },

    saveCustomAlbums: function(albums) {
      safeLocalStorageSet(STORAGE_KEY_ALBUMS, JSON.stringify(albums || []));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_albums_updated', { detail: albums }));
    },

    addAlbum: function(albumData) {
      const all = this.getCustomAlbums();
      const slug = albumData.id || ('album_' + Date.now());
      const newAlbum = {
        id: slug,
        title: albumData.title || 'Novo Álbum',
        icon: albumData.icon || 'fas fa-folder',
        badge: albumData.badge || albumData.title || 'Álbum',
        description: albumData.description || '',
        cover: albumData.cover || 'assets/images/logo-tkst-2.jpg',
        hasSubAlbums: albumData.hasSubAlbums || false,
        _custom: true,
        createdAt: Date.now()
      };
      // Prevent duplicate id
      const existingIndex = all.findIndex(a => a.id === slug);
      if (existingIndex !== -1) {
        all[existingIndex] = { ...all[existingIndex], ...newAlbum };
      } else {
        all.push(newAlbum);
      }
      this.saveCustomAlbums(all);
      return newAlbum;
    },

    deleteAlbum: function(albumId) {
      if (!albumId) return false;
      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_ALBUMS)) || [];
      if (!deleted.includes(albumId)) {
        deleted.push(albumId);
        safeLocalStorageSet(STORAGE_KEY_DELETED_ALBUMS, JSON.stringify(deleted));
      }
      const all = this.getCustomAlbums().filter(a => a.id !== albumId);
      this.saveCustomAlbums(all);
      return true;
    },

    updateAlbum: function(albumId, updatedFields) {
      const all = this.getCustomAlbums();
      const index = all.findIndex(a => a.id === albumId);
      if (index === -1) {
        const override = { id: albumId, ...updatedFields, updatedAt: Date.now() };
        all.push(override);
        this.saveCustomAlbums(all);
        return override;
      }
      all[index] = { ...all[index], ...updatedFields, updatedAt: Date.now() };
      this.saveCustomAlbums(all);
      return all[index];
    },

    // ==========================================
    // CUSTOM SUBALBUMS MANAGEMENT
    // ==========================================
    getCustomSubAlbums: function(albumId) {
      try {
        const deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_SUBALBUMS)) || [];
        const all = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
        const valid = all.filter(sub => {
          if (!sub || !sub.name) return false;
          const key = (sub.albumId || 'exames') + '::' + sub.name.trim().toLowerCase();
          return !deleted.includes(key);
        });
        if (albumId) {
          return valid.filter(sub => (sub.albumId || 'exames') === albumId);
        }
        return valid;
      } catch(e) {
        return [];
      }
    },

    saveCustomSubAlbums: function(subalbums) {
      safeLocalStorageSet(STORAGE_KEY_SUBALBUMS, JSON.stringify(subalbums || []));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_subalbums_updated', { detail: subalbums }));
    },

    addSubAlbum: function(albumId, name, extra = {}) {
      if (!name || typeof name !== 'string' || !name.trim()) return null;
      const cleanName = name.trim();
      const parentId = albumId || 'exames';
      const key = parentId + '::' + cleanName.toLowerCase();

      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_SUBALBUMS)) || [];
      if (deleted.includes(key)) {
        deleted = deleted.filter(k => k !== key);
        safeLocalStorageSet(STORAGE_KEY_DELETED_SUBALBUMS, JSON.stringify(deleted));
      }

      const all = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
      const existingIdx = all.findIndex(s => (s.albumId || 'exames') === parentId && s.name.trim().toLowerCase() === cleanName.toLowerCase());

      const slug = extra.id || ('sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5));
      const subItem = {
        id: slug,
        albumId: parentId,
        name: cleanName,
        description: extra.description || '',
        cover: extra.cover || '',
        dojo: extra.dojo || 'TKST',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        ...extra
      };

      if (existingIdx !== -1) {
        all[existingIdx] = { ...all[existingIdx], ...subItem, updatedAt: Date.now() };
      } else {
        all.push(subItem);
      }

      this.saveCustomSubAlbums(all);
      return subItem;
    },

    deleteSubAlbum: function(albumId, name) {
      if (!name) return false;
      const cleanName = name.trim();
      const parentId = albumId || 'exames';
      const key = parentId + '::' + cleanName.toLowerCase();

      let deleted = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_SUBALBUMS)) || [];
      if (!deleted.includes(key)) {
        deleted.push(key);
        safeLocalStorageSet(STORAGE_KEY_DELETED_SUBALBUMS, JSON.stringify(deleted));
      }

      let all = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
      all = all.filter(s => !((s.albumId || 'exames') === parentId && s.name.trim().toLowerCase() === cleanName.toLowerCase()));
      this.saveCustomSubAlbums(all);

      // Desassocia subálbum das mídias existentes
      const customMedia = this.getCustomMedia();
      let mediaChanged = false;
      customMedia.forEach(m => {
        if ((m.album === parentId || m.category === parentId) && m.subAlbum && m.subAlbum.trim().toLowerCase() === cleanName.toLowerCase()) {
          m.subAlbum = '';
          m.updatedAt = Date.now();
          mediaChanged = true;
        }
      });
      if (mediaChanged) {
        this.saveCustomMedia(customMedia);
      }

      return true;
    },

    renameSubAlbum: function(albumId, oldName, newName) {
      if (!oldName || !newName || oldName === newName) return false;
      const cleanOld = oldName.trim();
      const cleanNew = newName.trim();
      const parentId = albumId || 'exames';

      // 1. Atualiza nos subálbuns persistentes
      let allSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_SUBALBUMS)) || [];
      const subIdx = allSubs.findIndex(s => (s.albumId || 'exames') === parentId && s.name.trim().toLowerCase() === cleanOld.toLowerCase());
      if (subIdx !== -1) {
        allSubs[subIdx].name = cleanNew;
        allSubs[subIdx].updatedAt = Date.now();
      } else {
        allSubs.push({
          id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
          albumId: parentId,
          name: cleanNew,
          description: '',
          cover: '',
          dojo: 'TKST',
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
      this.saveCustomSubAlbums(allSubs);

      // 2. Atualiza nas mídias
      const customMedia = this.getCustomMedia();
      const allMedia = this.getMediaList();
      let modified = false;

      allMedia.forEach(m => {
        if ((!albumId || m.album === albumId || m.category === albumId) && m.subAlbum === oldName) {
          const cIndex = customMedia.findIndex(cm => cm.id === m.id);
          if (cIndex !== -1) {
            customMedia[cIndex] = { ...customMedia[cIndex], subAlbum: cleanNew, updatedAt: Date.now() };
          } else {
            customMedia.push({ ...m, subAlbum: cleanNew, updatedAt: Date.now(), _edited: true });
          }
          modified = true;
        }
      });

      if (modified) {
        this.saveCustomMedia(customMedia);
      }
      return true;
    },

    // ==========================================
    // STUDY PLAN (CURRICULUM) MANAGEMENT
    // Autonomia total de edição de técnicas para o Administrador (Sensei Diego)
    // ==========================================
    getCustomCurriculum: function() {
      const defaults = window.TKST_DEFAULT_CURRICULUM || window.TKST_CURRICULUM || [];
      let customMap = {};
      try {
        customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_CURRICULUM)) || {};
      } catch(e) {}

      return defaults.map(defBelt => {
        const customBelt = customMap[defBelt.kyuNumber];
        if (customBelt && typeof customBelt === 'object') {
          return {
            ...defBelt,
            ...customBelt,
            kihon: Array.isArray(customBelt.kihon) ? customBelt.kihon : defBelt.kihon,
            geri: Array.isArray(customBelt.geri) ? customBelt.geri : defBelt.geri,
            ukemi: Array.isArray(customBelt.ukemi) ? customBelt.ukemi : defBelt.ukemi,
            dachiWaza: Array.isArray(customBelt.dachiWaza) ? customBelt.dachiWaza : defBelt.dachiWaza,
            shodanProgram: customBelt.shodanProgram ? customBelt.shodanProgram : defBelt.shodanProgram,
            _customized: true
          };
        }
        return JSON.parse(JSON.stringify(defBelt));
      });
    },

    getBeltCurriculum: function(kyuNumber) {
      const curr = this.getCustomCurriculum();
      const num = Number(kyuNumber);
      return curr.find(c => c.kyuNumber === num) || null;
    },

    saveBeltCurriculum: function(kyuNumber, beltData) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas administradores podem alterar o plano de estudos.' };
      let customMap = {};
      try {
        customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_CURRICULUM)) || {};
      } catch(e) {}

      const num = Number(kyuNumber);
      customMap[num] = {
        ...beltData,
        updatedAt: Date.now(),
        _customized: true
      };
      safeLocalStorageSet(STORAGE_KEY_CURRICULUM, JSON.stringify(customMap));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_curriculum_updated', { detail: { kyuNumber: num } }));
      return { success: true };
    },

    updateCurriculumTechnique: function(kyuNumber, sectionKey, indexOrId, updatedData) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas administradores podem alterar o plano de estudos.' };
      const belt = this.getBeltCurriculum(kyuNumber);
      if (!belt) return { success: false, error: 'Exame de graduação não encontrado.' };

      if (sectionKey === 'kihon') {
        if (!Array.isArray(belt.kihon)) belt.kihon = [];
        const idx = typeof indexOrId === 'number' ? indexOrId : belt.kihon.findIndex(k => k.id === indexOrId);
        if (idx < 0 || idx >= belt.kihon.length) return { success: false, error: 'Técnica de Kihon não encontrada.' };
        belt.kihon[idx] = {
          ...belt.kihon[idx],
          ...updatedData,
          updatedAt: Date.now()
        };
      } else if (sectionKey === 'geri') {
        if (!Array.isArray(belt.geri)) belt.geri = [];
        const idx = typeof indexOrId === 'number' ? indexOrId : belt.geri.findIndex(g => g.id === indexOrId);
        if (idx < 0 || idx >= belt.geri.length) return { success: false, error: 'Técnica de Geri não encontrada.' };
        belt.geri[idx] = {
          ...belt.geri[idx],
          ...updatedData,
          updatedAt: Date.now()
        };
      } else if (sectionKey === 'ukemi') {
        if (!Array.isArray(belt.ukemi)) belt.ukemi = [];
        const idx = Number(indexOrId);
        if (idx < 0 || idx >= belt.ukemi.length) return { success: false, error: 'Técnica de Ukemi não encontrada.' };
        belt.ukemi[idx] = {
          ...belt.ukemi[idx],
          ...updatedData,
          updatedAt: Date.now()
        };
      } else if (sectionKey === 'dachiWaza') {
        if (!Array.isArray(belt.dachiWaza)) belt.dachiWaza = [];
        const idx = Number(indexOrId);
        if (idx >= 0 && idx < belt.dachiWaza.length) {
          belt.dachiWaza[idx] = typeof updatedData === 'string' ? updatedData : (updatedData.name || updatedData.technique || '');
        }
      } else if (sectionKey && belt.shodanProgram && belt.shodanProgram[sectionKey]) {
        const list = belt.shodanProgram[sectionKey];
        const idx = Number(indexOrId);
        if (idx >= 0 && idx < list.length) {
          list[idx] = {
            ...list[idx],
            ...updatedData,
            updatedAt: Date.now()
          };
        }
      }

      return this.saveBeltCurriculum(kyuNumber, belt);
    },

    addCurriculumTechnique: function(kyuNumber, sectionKey, newTechData) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas administradores podem alterar o plano de estudos.' };
      const belt = this.getBeltCurriculum(kyuNumber);
      if (!belt) return { success: false, error: 'Exame de graduação não encontrado.' };

      if (sectionKey === 'kihon') {
        if (!Array.isArray(belt.kihon)) belt.kihon = [];
        const newId = `k${kyuNumber}-${Date.now().toString().slice(-4)}`;
        belt.kihon.push({
          id: newId,
          technique: newTechData.technique || '',
          stance: newTechData.stance || 'Zenkutsu Dachi',
          direction: newTechData.direction || 'Mae (Avanço)',
          count: newTechData.count || '5 vezes (Go Kai)',
          focus: newTechData.focus || '',
          videoUrl: newTechData.videoUrl || '',
          _custom: true,
          updatedAt: Date.now()
        });
      } else if (sectionKey === 'geri') {
        if (!Array.isArray(belt.geri)) belt.geri = [];
        belt.geri.push({
          name: newTechData.name || '',
          detail: newTechData.detail || '',
          _custom: true,
          updatedAt: Date.now()
        });
      } else if (sectionKey === 'ukemi') {
        if (!Array.isArray(belt.ukemi)) belt.ukemi = [];
        belt.ukemi.push({
          name: newTechData.name || '',
          detail: newTechData.detail || '',
          _custom: true,
          updatedAt: Date.now()
        });
      } else if (sectionKey === 'dachiWaza') {
        if (!Array.isArray(belt.dachiWaza)) belt.dachiWaza = [];
        const dName = typeof newTechData === 'string' ? newTechData : (newTechData.name || newTechData.technique || '');
        if (dName) belt.dachiWaza.push(dName);
      } else if (sectionKey && belt.shodanProgram && belt.shodanProgram[sectionKey]) {
        belt.shodanProgram[sectionKey].push({
          name: newTechData.name || '',
          direction: newTechData.direction || 'Mae',
          arrow: newTechData.arrow || (newTechData.direction === 'Sagate' ? '⬅' : (newTechData.direction === 'Mae / Mawate' ? '🔄' : '➡')),
          _custom: true,
          updatedAt: Date.now()
        });
      }

      return this.saveBeltCurriculum(kyuNumber, belt);
    },

    deleteCurriculumTechnique: function(kyuNumber, sectionKey, indexOrId) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas administradores podem alterar o plano de estudos.' };
      const belt = this.getBeltCurriculum(kyuNumber);
      if (!belt) return { success: false, error: 'Exame de graduação não encontrado.' };

      if (sectionKey === 'kihon' && Array.isArray(belt.kihon)) {
        const idx = typeof indexOrId === 'number' ? indexOrId : belt.kihon.findIndex(k => k.id === indexOrId);
        if (idx >= 0 && idx < belt.kihon.length) belt.kihon.splice(idx, 1);
      } else if (sectionKey === 'geri' && Array.isArray(belt.geri)) {
        const idx = typeof indexOrId === 'number' ? indexOrId : belt.geri.findIndex(g => g.id === indexOrId);
        if (idx >= 0 && idx < belt.geri.length) belt.geri.splice(idx, 1);
      } else if (sectionKey === 'ukemi' && Array.isArray(belt.ukemi)) {
        const idx = Number(indexOrId);
        if (idx >= 0 && idx < belt.ukemi.length) belt.ukemi.splice(idx, 1);
      } else if (sectionKey === 'dachiWaza' && Array.isArray(belt.dachiWaza)) {
        const idx = Number(indexOrId);
        if (idx >= 0 && idx < belt.dachiWaza.length) belt.dachiWaza.splice(idx, 1);
      } else if (sectionKey && belt.shodanProgram && belt.shodanProgram[sectionKey]) {
        const idx = Number(indexOrId);
        if (idx >= 0 && idx < belt.shodanProgram[sectionKey].length) {
          belt.shodanProgram[sectionKey].splice(idx, 1);
        }
      }

      return this.saveBeltCurriculum(kyuNumber, belt);
    },

    resetCurriculumBelt: function(kyuNumber) {
      if (!this.isAdmin()) return { success: false, error: 'Apenas administradores podem alterar o plano de estudos.' };
      let customMap = {};
      try {
        customMap = JSON.parse(localStorage.getItem(STORAGE_KEY_CURRICULUM)) || {};
      } catch(e) {}

      const num = Number(kyuNumber);
      delete customMap[num];
      safeLocalStorageSet(STORAGE_KEY_CURRICULUM, JSON.stringify(customMap));
      pushToCloud();
      window.dispatchEvent(new CustomEvent('tkst_curriculum_updated', { detail: { kyuNumber: num } }));
      return { success: true };
    },

    broadcastGeneratedExam: function(record) {
      if (!record || (!record.examId && !record.baseExamId)) return;
      try {
        const cleanId = String(record.examId || record.baseExamId).trim().toUpperCase();
        const baseCode = normalizeExamBaseCode(cleanId);
        const keyMap = {};
        if (baseCode) keyMap[baseCode] = record;
        if (cleanId && cleanId !== baseCode) keyMap[cleanId] = record;
        if (record.examId && record.examId !== baseCode && record.examId !== cleanId) keyMap[record.examId] = record;
        cacheGeneratedExamsMap(keyMap);
        if (isOfflineExamModeEnabled()) return;

        // 1. Transmissão instantânea ultra-leve via NTFY (< 400 bytes, sem lista de questões)
        const { questions: _omitQ, ...ntfyRecord } = record;
        fetch(SYNC_URL, {
          method: 'POST',
          headers: {
            'Title': 'TKST_EXAM_GENERATED',
            'Content-Type': 'text/plain; charset=utf-8'
          },
          body: JSON.stringify({
            type: 'tkst_exam_generated',
            senderId: CLIENT_SENDER_ID,
            record: ntfyRecord,
            timestamp: Date.now()
          })
        }).catch(() => {});

        // 2. Persistência direta em /api/sync
        fetch('/api/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ generated_exams: keyMap })
        }).catch(() => {});

        // 3. Persistência permanente direta no Firebase RTDB (nó individual sem sobrescrever outras provas)
        const fbUrl = getEffectiveFirebaseUrl();
        if (fbUrl && baseCode) {
          fetch(`${fbUrl}/sync_state/generated_exams/${encodeURIComponent(baseCode)}.json`, {
            method: 'PUT',
            headers: getClientAuthHeaders(),
            body: JSON.stringify(record)
          }).catch(() => {});
        }
      } catch(e) {}
    },

    getGeneratedExam: function(examId) {
      if (!examId) return null;
      const clean = String(examId).replace(/^#/, '').replace(/^C[OÓ]DIGO:?\s*/i, '').trim().toUpperCase();
      const baseCode = normalizeExamBaseCode(clean);
      try {
        const fromCache = findExamInMap(window.TKST_GENERATED_EXAMS_CACHE, baseCode, clean);
        if (fromCache) return fromCache;
        const store = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}');
        const fromStore = findExamInMap(store, baseCode, clean);
        if (fromStore) return fromStore;
      } catch(e) {}
      return null;
    },

    syncAllGeneratedExams: async function() {
      try {
        let localExams = {};
        try {
          localExams = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}') || {};
        } catch(e) {}

        let isOfflinePrepared = false;
        try { isOfflinePrepared = Boolean(localStorage.getItem('tkst_offline_exam_prep_meta_v1')); } catch(e) {}
        if (isOfflineExamModeEnabled() || isOfflinePrepared) {
          return Object.keys(localExams).length > 0 ? cacheGeneratedExamsMap(localExams) : {};
        }

        // 1. Baixa provas geradas diretamente do Firebase RTDB
        let cloudExams = await fetchFirebaseJsonWithTimeout('sync_state/generated_exams.json', 5000);
        const fbUrl = getEffectiveFirebaseUrl();

        // 2. Envia para o Firebase apenas provas locais ausentes ou mais completas (via PATCH seguro)
        const localKeys = Object.keys(localExams);
        if (localKeys.length > 0) {
          fetch('/api/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ generated_exams: localExams })
          }).catch(() => {});

          if (fbUrl && cloudExams && typeof cloudExams === 'object') {
            const delta = {};
            localKeys.forEach(k => {
              const loc = localExams[k];
              if (!loc || typeof loc !== 'object') return;
              const rem = cloudExams[k];
              if (!rem || (!rem.studentName && loc.studentName) || (!Array.isArray(rem.questions) && Array.isArray(loc.questions) && loc.questions.length > 0) || Number(loc.timestamp || 0) > Number(rem.timestamp || 0)) {
                delta[k] = loc;
              }
            });
            if (Object.keys(delta).length > 0) {
              fetch(`${fbUrl}/sync_state/generated_exams.json`, {
                method: 'PATCH',
                headers: getClientAuthHeaders(),
                body: JSON.stringify(delta)
              }).catch(() => {});
              Object.assign(cloudExams, delta);
            }
          }
        }

        // 3. Fallback estático caso Firebase esteja offline
        if (!cloudExams || typeof cloudExams !== 'object') {
          try {
            const resStatic = await fetch('./assets/data/generated-exams.json?_=' + Date.now(), { cache: 'no-store' });
            if (resStatic.ok) cloudExams = await resStatic.json();
          } catch(e) {}
        }

        if (cloudExams && typeof cloudExams === 'object') {
          return cacheGeneratedExamsMap(cloudExams);
        }
      } catch(e) {}
      return null;
    },

    fetchExamFromCloud: async function(examId) {
      if (!examId) return null;
      const clean = String(examId).replace(/^#/, '').replace(/^C[OÓ]DIGO:?\s*/i, '').trim().toUpperCase();
      const baseCode = normalizeExamBaseCode(clean);

      // 1. Verifica cache local (retorna imediatamente apenas se já tiver aluno + questões completas)
      let bestExam = this.getGeneratedExam(baseCode) || this.getGeneratedExam(clean) || null;
      if (hasExamFullDetails(bestExam)) return bestExam;
      if (isOfflineExamModeEnabled()) return bestExam;

      // Verifica rapidamente se há internet real antes de disparar múltiplos timeouts na nuvem
      const onlineOk = await probeConnectivity(false, 1800);
      if (!onlineOk) return bestExam;

      // 1.5 Busca direta no Firebase RTDB (individual leve primeiro, depois mapa completo)
      if (baseCode) {
        const directRec = await fetchFirebaseJsonWithTimeout(`sync_state/generated_exams/${encodeURIComponent(baseCode)}.json`, 2500);
        if (directRec && typeof directRec === 'object' && Array.isArray(directRec.answers)) {
          cacheGeneratedExamsMap({ [baseCode]: directRec });
          handleIncomingExamRecord(directRec);
          bestExam = mergeExamRecordSafely(bestExam, directRec);
          if (hasExamFullDetails(bestExam)) return bestExam;
        }
      }
      if (isOfflineExamModeEnabled()) return bestExam;

      const fbExams = await fetchFirebaseJsonWithTimeout('sync_state/generated_exams.json', 2800);
      if (fbExams && typeof fbExams === 'object') {
        cacheGeneratedExamsMap(fbExams);
        const match = findExamInMap(fbExams, baseCode, clean);
        if (match) {
          handleIncomingExamRecord(match);
          bestExam = mergeExamRecordSafely(bestExam, match);
          if (hasExamFullDetails(bestExam)) return bestExam;
        }
      }
      if (isOfflineExamModeEnabled()) return bestExam;

      // 2. Fallback: arquivo estático de provas geradas (atualizado com todas as provas)
      if (!bestExam || !hasExamFullDetails(bestExam)) {
        try {
          const stCtrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
          const stTid = stCtrl ? setTimeout(() => stCtrl.abort(), 2200) : null;
          const resFile = await fetch('./assets/data/generated-exams.json?_=' + Date.now(), {
            cache: 'no-store',
            ...(stCtrl ? { signal: stCtrl.signal } : {})
          });
          if (stTid) clearTimeout(stTid);
          if (resFile.ok) {
            const examsData = await resFile.json();
            if (examsData && typeof examsData === 'object') {
              cacheGeneratedExamsMap(examsData);
              const match = findExamInMap(examsData, baseCode, clean);
              if (match) {
                handleIncomingExamRecord(match);
                bestExam = mergeExamRecordSafely(bestExam, match);
                if (hasExamFullDetails(bestExam)) return bestExam;
              }
            }
          }
        } catch(e) {
          markNetworkOffline((e && e.name) || 'static_exams_fail');
        }
      }
      if (isOfflineExamModeEnabled()) return bestExam;

      // 3. Fallback: /api/sync com timeout curto
      if (!bestExam || !hasExamFullDetails(bestExam)) {
        try {
          const controller = new AbortController();
          const tid = setTimeout(() => controller.abort(), 2200);
          const res = await fetch('/api/sync', { cache: 'no-store', signal: controller.signal });
          clearTimeout(tid);
          if (res.ok) {
            const json = await res.json();
            const cloudExams = (json && json.data && json.data.generated_exams) || (json && json.generated_exams);
            if (cloudExams && typeof cloudExams === 'object') {
              cacheGeneratedExamsMap(cloudExams);
              const match = findExamInMap(cloudExams, baseCode, clean);
              if (match) {
                handleIncomingExamRecord(match);
                bestExam = mergeExamRecordSafely(bestExam, match);
                if (hasExamFullDetails(bestExam)) return bestExam;
              }
            }
          }
        } catch(e) {
          markNetworkOffline((e && e.name) || 'api_sync_fail');
        }
      }
      if (isOfflineExamModeEnabled()) return bestExam;

      // 4. Fallback: poll no ntfy somente se ainda faltar identificação do aluno
      if (!bestExam || !(bestExam.studentName || bestExam.studentAbbr)) {
        try {
          const controller = new AbortController();
          const tid = setTimeout(() => controller.abort(), 2200);
          const pollRes = await fetch(SYNC_URL + '/json?poll=1', { signal: controller.signal });
          clearTimeout(tid);
          if (pollRes.ok) {
            const text = await pollRes.text();
            if (text && text.trim()) {
              const lines = text.trim().split('\n');
              for (let i = lines.length - 1; i >= 0; i--) {
                try {
                  const item = JSON.parse(lines[i]);
                  const cloudData = await parseNtfyItem(item);
                  if (cloudData && cloudData.type === 'tkst_exam_generated' && cloudData.record) {
                    handleIncomingExamRecord(cloudData.record);
                    const r = cloudData.record;
                    if (normalizeExamBaseCode(r.examId || r.baseExamId) === baseCode) {
                      bestExam = mergeExamRecordSafely(bestExam, r);
                      break;
                    }
                  }
                } catch(e) {}
              }
            }
          }
        } catch(e) {}
      }

      return bestExam || this.getGeneratedExam(baseCode) || this.getGeneratedExam(clean);
    },

    deduplicateQuizSubmissions: deduplicateQuizSubmissions,
    broadcastQuizBank: broadcastQuizBankChunks,
    broadcastQuizEditDelta: broadcastQuizEditDelta,
    pushToCloud: pushToCloud,
    pullQuizBankFromCloud: pullQuizBankFromCloud,
    publishDeviceAsMasterBank: async function() {
      try {
        const bank = this.getCustomQuizBank();
        const deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZZES)) || [];
        const customOnly = stripDefaultImages((bank || []).filter(q => q && q.id && q.question));
        let editedMap = {};
        try { editedMap = JSON.parse(localStorage.getItem('tkst_edited_quiz_questions') || '{}'); } catch(e) {}
        const fbUrl = getEffectiveFirebaseUrl();
        if (fbUrl) {
          const fbHeaders = getClientAuthHeaders();
          await fetch(`${fbUrl}/quiz_bank/master_bank.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify(customOnly)
          });
          await fetch(`${fbUrl}/quiz_bank/custom_bank.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify(customOnly)
          });
          await fetch(`${fbUrl}/quiz_bank/deleted_ids.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify(deletedIds)
          });
          await fetch(`${fbUrl}/quiz_bank/edited_questions.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify(editedMap)
          });
          await fetch(`${fbUrl}/quiz_bank/sync_meta.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify({ timestamp: Date.now(), senderId: CLIENT_SENDER_ID, count: customOnly.length })
          });
        }
        pushToCloud();
        return { success: true, count: customOnly.length };
      } catch(err) {
        console.error('Error publishing master bank:', err);
        return { success: false, error: err };
      }
    },
    getFirebaseUrl: function() { return getEffectiveFirebaseUrl(); },
    setFirebaseUrl: function(url) {
      if (!url || !url.trim()) {
        localStorage.removeItem(STORAGE_KEY_FIREBASE);
      } else {
        localStorage.setItem(STORAGE_KEY_FIREBASE, url.trim());
      }
      pushToCloud();
      pullFromCloud(true);
      return true;
    },
    initFirebaseRealtimeStream: initFirebaseRealtimeStream,

    isManualOfflineExamMode: isManualOfflineExamMode,
    setOfflineExamModeEnabled: setOfflineExamModeEnabled,
    isOfflineExamModeEnabled: isOfflineExamModeEnabled,
    isAutoOfflineDetected: function() { return Boolean(_autoOfflineDetected); },
    markNetworkOffline: markNetworkOffline,
    markNetworkOnline: markNetworkOnline,
    probeConnectivity: probeConnectivity,
    getPendingExamCorrections: getPendingExamCorrections,
    enqueuePendingExamCorrection: enqueuePendingExamCorrection,
    markPendingExamCorrectionPartSynced: markPendingExamCorrectionPartSynced,
    updatePendingExamCorrectionError: updatePendingExamCorrectionError,
    syncCorrectedExamRecordToFirebase: syncCorrectedExamRecordToFirebase,
    flushPendingQuizSubmissions: flushPendingQuizSubmissions,

    clearPreparedOfflineExams: function(downloadedKeys) {
      setOfflineExamModeEnabled(false);
      try { localStorage.removeItem('tkst_offline_exam_prep_meta_v1'); } catch(e) {}
      try {
        if (Array.isArray(downloadedKeys) && downloadedKeys.length > 0) {
          const removeSet = new Set(downloadedKeys.map(k => String(k || '').trim().toUpperCase()).filter(Boolean));
          const store = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}') || {};
          Object.keys(store).forEach(k => {
            const base = normalizeExamBaseCode(k);
            if (removeSet.has(k.trim().toUpperCase()) || removeSet.has(base)) {
              delete store[k];
            }
          });
          if (Object.keys(store).length === 0) {
            localStorage.removeItem('tkst_generated_exams');
          } else {
            safeLocalStorageSet('tkst_generated_exams', JSON.stringify(store));
          }
          if (window.TKST_GENERATED_EXAMS_CACHE && typeof window.TKST_GENERATED_EXAMS_CACHE === 'object') {
            Object.keys(window.TKST_GENERATED_EXAMS_CACHE).forEach(k => {
              const base = normalizeExamBaseCode(k);
              if (removeSet.has(k.trim().toUpperCase()) || removeSet.has(base)) {
                delete window.TKST_GENERATED_EXAMS_CACHE[k];
              }
            });
          }
        }
      } catch(e) {}
      return true;
    },

    syncFilteredExamsForCandidates: async function(candidates, exames) {
      const candList = Array.isArray(candidates) ? candidates.filter(Boolean) : [];
      if (candList.length === 0) {
        return {
          examsCount: 0,
          candidatesCount: 0,
          matchedCandidatesCount: 0,
          missingCandidates: [],
          keys: [],
          examsMap: {}
        };
      }

      let localExams = {};
      try {
        localExams = JSON.parse(localStorage.getItem('tkst_generated_exams') || '{}') || {};
      } catch(e) { localExams = {}; }

      // Busca mapas de provas existentes em memória (sem gravar todas no aparelho)
      const [fbExams, apiSyncExams] = await Promise.all([
        fetchFirebaseJsonWithTimeout('sync_state/generated_exams.json', 6000),
        (async () => {
          try {
            const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
            const res = await fetch('/api/sync', { cache: 'no-store', ...(ctrl ? { signal: ctrl.signal } : {}) });
            if (timer) clearTimeout(timer);
            if (res.ok) {
              const json = await res.json();
              return (json && json.data && json.data.generated_exams) || (json && json.generated_exams) || null;
            }
          } catch(e) {}
          return null;
        })()
      ]);

      let cloudExams = fbExams;
      const fbUrl = getEffectiveFirebaseUrl();

      // Garante envio para o Firebase caso haja prova local recém-impressa ainda não replicada
      const localKeys = Object.keys(localExams);
      if (localKeys.length > 0 && fbUrl && cloudExams && typeof cloudExams === 'object') {
        const delta = {};
        localKeys.forEach(k => {
          const loc = localExams[k];
          if (!loc || typeof loc !== 'object') return;
          const rem = cloudExams[k];
          if (!rem || (!rem.studentName && loc.studentName) || (!hasExamQuestionsArray(rem) && hasExamQuestionsArray(loc)) || Number(loc.timestamp || 0) > Number(rem.timestamp || 0)) {
            delta[k] = loc;
          }
        });
        if (Object.keys(delta).length > 0) {
          fetch(`${fbUrl}/sync_state/generated_exams.json`, {
            method: 'PATCH',
            headers: getClientAuthHeaders(),
            body: JSON.stringify(delta)
          }).catch(() => {});
          Object.assign(cloudExams, delta);
        }
      }

      let staticExams = null;
      if (!cloudExams || typeof cloudExams !== 'object') {
        try {
          const resStatic = await fetch('./assets/data/generated-exams.json?_=' + Date.now(), { cache: 'no-store' });
          if (resStatic.ok) staticExams = await resStatic.json();
        } catch(e) {}
      }

      // Consolida apenas em memória e filtra estritamente por alunos inscritos no exame que já tenham prova gerada
      const combinedPool = {};
      const ingestSource = (srcMap) => {
        if (!srcMap || typeof srcMap !== 'object') return;
        Object.keys(srcMap).forEach(rawKey => {
          const item = srcMap[rawKey];
          if (!item || typeof item !== 'object') return;
          if (!Array.isArray(item.answers) || item.answers.length < 10) return;
          if (!item.studentId && !item.studentName && !item.studentAbbr) return;
          const codeKey = normalizeExamBaseCode(item.examId || item.baseExamId || rawKey);
          if (!codeKey || codeKey.length < 4) return;
          combinedPool[codeKey] = mergeExamRecordSafely(combinedPool[codeKey], { ...item, examId: item.examId || codeKey, baseExamId: codeKey });
        });
      };
      ingestSource(staticExams);
      ingestSource(apiSyncExams);
      ingestSource(cloudExams);
      ingestSource(localExams);

      const poolValues = Object.keys(combinedPool).map(k => ({ codeKey: k, exam: combinedPool[k] }));

      const normText = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
      const mapBeltToKyu = (b) => {
        const s = normText(b);
        if (s.includes('amarela') || s.includes('6o') || s.includes('6 kyu') || s.includes('6º')) return 6;
        if (s.includes('vermelha') || s.includes('5o') || s.includes('5 kyu') || s.includes('5º')) return 5;
        if (s.includes('laranja') || s.includes('4o') || s.includes('4 kyu') || s.includes('4º')) return 4;
        if (s.includes('verde') || s.includes('3o') || s.includes('3 kyu') || s.includes('3º')) return 3;
        if (s.includes('roxa') || s.includes('2o') || s.includes('2 kyu') || s.includes('2º')) return 2;
        if (s.includes('marrom') || s.includes('1o') || s.includes('1 kyu') || s.includes('1º')) return 1;
        if (s.includes('shodan') || s.includes('1o dan') || s.includes('1º dan') || (s.includes('preta') && !s.includes('2') && !s.includes('3'))) return 0;
        if (s.includes('nidan') || s.includes('2o dan') || s.includes('2º dan')) return -1;
        if (s.includes('sandan') || s.includes('3o dan') || s.includes('3º dan')) return -2;
        return null;
      };
      const normDateBr = (raw) => {
        const s = String(raw || '').trim();
        if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
          const p = s.split('T')[0].split('-');
          if (p.length === 3) return `${p[2]}/${p[1]}/${p[0]}`;
        }
        const m = s.match(/(\d{2}\/\d{2}\/\d{4})/);
        return m ? m[1] : '';
      };
      const parseBrMs = (br) => {
        const m = String(br || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])).getTime() : 0;
      };

      const filteredMap = {};
      const missingCandidates = [];
      let matchedCandidatesCount = 0;

      candList.forEach(c => {
        if (!c || !c.nome) return;
        const cIds = new Set([c.id, c.cod, c.codigo, c.matricula].filter(Boolean).map(v => String(v).trim().toUpperCase()));
        const cName = normText(c.nome);
        const cKyu = mapBeltToKyu(c.vai_para || c.graduacao_destino || c.kyu_dan_proximo || c.graduacao_atual);
        const cExamObj = Array.isArray(exames) ? exames.find(e => e && String(e.id) === String(c.exame_id)) : null;
        const cDateBr = normDateBr(c.exame_data || (cExamObj && (cExamObj.data || cExamObj.exame_data)));
        const cDateMs = parseBrMs(cDateBr);

        const studentMatches = poolValues.filter(({ exam }) => {
          const idMatch = Boolean(exam.studentId && cIds.has(String(exam.studentId).trim().toUpperCase()));
          const nameMatch = Boolean(cName && [exam.studentName, exam.studentAbbr].some(n => normText(n) === cName));
          return idMatch || nameMatch;
        });

        const sameKyuMatches = (cKyu !== null)
          ? studentMatches.filter(({ exam }) => exam.kyu === undefined || exam.kyu === null || Number(exam.kyu) === Number(cKyu))
          : studentMatches;

        // Evita aproveitar prova antiga de outro exame muito distante no calendário (> 45 dias)
        const currentWindowMatches = sameKyuMatches.filter(({ exam }) => {
          if (!cDateMs) return true;
          const eDateMs = parseBrMs(normDateBr(exam.date));
          if (!eDateMs) return true;
          return Math.abs(eDateMs - cDateMs) <= 45 * 24 * 60 * 60 * 1000;
        });

        if (currentWindowMatches.length === 0) {
          missingCandidates.push(c.nome);
          return;
        }

        const exactDateMatches = cDateBr
          ? currentWindowMatches.filter(({ exam }) => normDateBr(exam.date) === cDateBr)
          : [];
        const poolToPick = exactDateMatches.length > 0 ? exactDateMatches : currentWindowMatches;

        poolToPick.sort((a, b) => {
          const qDiff = (hasExamQuestionsArray(b.exam) ? 1 : 0) - (hasExamQuestionsArray(a.exam) ? 1 : 0);
          if (qDiff !== 0) return qDiff;
          return Number(b.exam.timestamp || 0) - Number(a.exam.timestamp || 0);
        });

        const chosen = poolToPick[0];
        if (chosen) {
          filteredMap[chosen.codeKey] = chosen.exam;
          matchedCandidatesCount += 1;
        } else {
          missingCandidates.push(c.nome);
        }
      });

      window.TKST_GENERATED_EXAMS_CACHE = { ...filteredMap };
      if (Object.keys(filteredMap).length === 0) {
        try { localStorage.removeItem('tkst_generated_exams'); } catch(e) {}
      } else {
        safeLocalStorageSet('tkst_generated_exams', JSON.stringify(filteredMap));
      }

      return {
        examsCount: Object.keys(filteredMap).length,
        candidatesCount: candList.length,
        matchedCandidatesCount,
        missingCandidates,
        keys: Object.keys(filteredMap),
        examsMap: filteredMap
      };
    },

    // =========================================================================
    // PROVAS CORRIGIDAS POR EXAME & ASSINATURA DO ADMIN (ULTRA-LEVE / LAZY LOAD)
    // =========================================================================
    saveCorrectedExam: function(record, options) {
      if (!record || typeof record !== 'object') return null;
      try {
        const cleanCode = String(record.examCode || '').replace(/^#/, '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10);
        const examDate = String(record.examDate || '').trim() || new Date().toLocaleDateString('pt-BR');
        const dateKey = examDate.replace(/[^0-9]/g, '') || 'nodate';
        const fallbackStudentKey = String(record.studentId || record.studentName || Date.now())
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^0-9A-Za-z_]/g, '').slice(0, 24) || String(Date.now());
        const recordId = `${dateKey}_${cleanCode || ('STD_' + fallbackStudentKey)}`;

        const lightweight = {
          id: recordId,
          examCode: cleanCode,
          examDate: examDate,
          kyu: (record.kyu !== undefined && record.kyu !== null) ? Number(record.kyu) : 6,
          beltLevel: String(record.beltLevel || ''),
          studentId: String(record.studentId || ''),
          studentName: String(record.studentName || 'Aluno TKST'),
          dojoName: String(record.dojoName || 'TKST'),
          score: Number(record.score || 0),
          total: Number(record.total || 10),
          percentage: Math.round((Number(record.score || 0) / Number(record.total || 10)) * 100),
          passed: Number(record.score || 0) >= 7,
          answers: Array.isArray(record.answers) ? record.answers.slice(0, 10) : [],
          expectedKey: Array.isArray(record.expectedKey) ? record.expectedKey.slice(0, 10) : [],
          details: compactQuizDetailsArray(Array.isArray(record.details) ? record.details.slice(0, 15) : []),
          correctedByUsername: String(record.correctedByUsername || 'admin').trim(),
          correctedByName: String(record.correctedByName || record.correctedByUsername || 'Administrador').trim(),
          correctedById: String(record.correctedById || ''),
          correctedAt: record.correctedAt || new Date().toISOString()
        };

        // Ao salvar/recorrigir uma prova, remove eventual tombstone anterior para nao deixar a folha bloqueada
        try {
          const rawDeleted = localStorage.getItem(STORAGE_KEY_DELETED_CORRECTED);
          if (rawDeleted) {
            const parsedDel = JSON.parse(rawDeleted);
            if (Array.isArray(parsedDel) && parsedDel.includes(recordId)) {
              safeLocalStorageSet(STORAGE_KEY_DELETED_CORRECTED, JSON.stringify(parsedDel.filter(id => id !== recordId)));
            }
          }
        } catch(e) {}

        let store = {};
        try {
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) store = parsed;
        } catch(e) { store = {}; }
        store[recordId] = lightweight;
        safeLocalStorageSet(STORAGE_KEY_CORRECTED_EXAMS, JSON.stringify(store));

        const skipCloud = (options && options.skipCloud) || isOfflineExamModeEnabled();
        const cloudPromise = skipCloud
          ? Promise.resolve({ ok: false, status: 0, offline: true })
          : syncCorrectedExamRecordToFirebase(lightweight, 5500);
        try {
          Object.defineProperty(lightweight, '_cloudPromise', { value: cloudPromise, enumerable: false });
        } catch(e) {}
        return lightweight;
      } catch(err) {
        console.warn('Corrected exam save notice:', err);
        return null;
      }
    },

    updateCorrectedExamStudent: async function(recordId, studentInfo) {
      if (!this.isStrictMaster()) return { success: false, message: 'Apenas o login Master pode alterar vínculo.' };
      if (!recordId || !studentInfo || !studentInfo.studentName) return { success: false, message: 'Dados inválidos.' };
      try {
        const cleanRecId = String(recordId).trim();
        let store = {};
        try {
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) store = parsed;
        } catch(e) {}

        const baseRec = store[cleanRecId] || this.getCorrectedExamsLocal().find(r => r && String(r.id) === cleanRecId);
        if (!baseRec) return { success: false, message: 'Registro não encontrado.' };

        const updated = {
          ...baseRec,
          id: cleanRecId,
          studentId: String(studentInfo.studentId || ''),
          studentName: String(studentInfo.studentName).trim(),
          dojoName: String(studentInfo.dojoName || baseRec.dojoName || 'TKST').trim()
        };
        store[cleanRecId] = updated;
        safeLocalStorageSet(STORAGE_KEY_CORRECTED_EXAMS, JSON.stringify(store));

        // Atualiza eventual submissão correspondente em Simulados Realizados
        try {
          const subs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]');
          if (Array.isArray(subs) && subs.length > 0) {
            let changedSub = false;
            const updSubs = subs.map(s => {
              if (!s) return s;
              const sCode = String(s.examCode || '').replace(/^#/, '').trim().toUpperCase();
              const matchCode = updated.examCode && sCode === String(updated.examCode).toUpperCase();
              const matchDate = !updated.examDate || !s.examDate || s.examDate === updated.examDate;
              if (matchCode && matchDate && (!s.studentId || s.studentName === 'Aluno TKST' || s.studentName === baseRec.studentName)) {
                changedSub = true;
                return {
                  ...s,
                  studentId: updated.studentId || s.studentId,
                  studentName: updated.studentName,
                  studentUsername: studentInfo.studentCod || s.studentUsername || 'aluno'
                };
              }
              return s;
            });
            if (changedSub) {
              safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(updSubs));
              this._cachedSubs = null;
            }
          }
        } catch(e) {}

        const fbUrl = getEffectiveFirebaseUrl();
        let cloudOk = true;
        if (fbUrl) {
          const res = await fetch(`${fbUrl}/corrected_exams/${encodeURIComponent(cleanRecId)}.json`, {
            method: 'PUT',
            headers: getClientAuthHeaders(),
            body: JSON.stringify(updated)
          }).catch(() => ({ ok: false }));
          cloudOk = Boolean(res && res.ok);
        }
        return { success: true, record: updated, cloudOk };
      } catch(err) {
        return { success: false, message: err && err.message ? err.message : 'Erro ao vincular aluno.' };
      }
    },

    getCorrectedExamsLocal: function() {
      const map = new Map();
      let deletedIds = [];
      try {
        deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_CORRECTED) || '[]');
        if (!Array.isArray(deletedIds)) deletedIds = [];
      } catch(e) { deletedIds = []; }
      const deletedSet = new Set(deletedIds.map(id => String(id)));

      const isValidActiveRecord = (rec, idKey) => {
        if (!rec || typeof rec !== 'object') return false;
        const rid = String(rec.id || idKey || '');
        if (!rid || deletedSet.has(rid)) return false;
        const ts = rec.correctedAt ? new Date(rec.correctedAt).getTime() : 0;
        if (!ts || isNaN(ts) || ts < CORRECTED_EXAMS_MIN_TS) return false;
        return true;
      };

      // Lê store local e limpa imediatamente quaisquer registros antigos (< corte) ou excluídos
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
        if (parsed && typeof parsed === 'object') {
          const cleanedStore = {};
          let purged = false;
          const entries = Array.isArray(parsed) ? parsed.map(x => [x && x.id, x]) : Object.entries(parsed);
          entries.forEach(([k, item]) => {
            if (isValidActiveRecord(item, k)) {
              const rid = String(item.id || k);
              const normalized = { ...item, id: rid };
              map.set(rid, normalized);
              cleanedStore[rid] = normalized;
            } else {
              purged = true;
            }
          });
          if (purged) {
            safeLocalStorageSet(STORAGE_KEY_CORRECTED_EXAMS, JSON.stringify(cleanedStore));
          }
        }
      } catch(e) {}

      // Complementa apenas com correções assinadas feitas a partir da atualização atual (nunca registros antigos)
      try {
        const subs = this.getAllQuizSubmissions ? this.getAllQuizSubmissions() : [];
        subs.forEach(s => {
          if (!s || !s.correctedByUsername || !s.correctedAt) return;
          const ts = new Date(s.correctedAt).getTime();
          if (!ts || isNaN(ts) || ts < CORRECTED_EXAMS_MIN_TS) return;
          const cleanCode = String(s.examCode || '').replace(/^#/, '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10);
          const d = s.examDate || (s.date ? new Date(s.date).toLocaleDateString('pt-BR') : '');
          const dateKey = String(d || '').replace(/[^0-9]/g, '') || 'nodate';
          const fallbackStudentKey = String(s.studentId || s.studentName || s.id || '')
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^0-9A-Za-z_]/g, '').slice(0, 24);
          const recId = `${dateKey}_${cleanCode || ('STD_' + fallbackStudentKey)}`;
          if (!deletedSet.has(recId) && !map.has(recId)) {
            const subDetails = compactQuizDetailsArray(Array.isArray(s.details) ? s.details : []);
            const derivedAns = subDetails.map(dt => (dt && dt.studentAnswer) ? String(dt.studentAnswer) : '').filter(Boolean);
            const derivedExp = subDetails.map(dt => (dt && dt.correctAnswer) ? String(dt.correctAnswer) : '').filter(Boolean);
            map.set(recId, {
              id: recId,
              examCode: cleanCode,
              examDate: d,
              kyu: (s.beltKyu !== undefined && s.beltKyu !== null) ? Number(s.beltKyu) : (s.studentKyu !== undefined ? Number(s.studentKyu) : 6),
              beltLevel: s.beltLevel || s.studentBelt || '',
              studentId: s.studentId || '',
              studentName: s.studentName || 'Aluno TKST',
              dojoName: 'TKST',
              score: Number(s.score || 0),
              total: Number(s.total || 10),
              percentage: typeof s.percentage === 'number' ? s.percentage : Math.round((Number(s.score || 0) / Number(s.total || 10)) * 100),
              passed: typeof s.passed === 'boolean' ? s.passed : Number(s.score || 0) >= 7,
              answers: derivedAns.length > 0 ? derivedAns : [],
              expectedKey: derivedExp.length > 0 ? derivedExp : [],
              details: subDetails,
              correctedByUsername: s.correctedByUsername || '',
              correctedByName: s.correctedByName || '',
              correctedById: s.correctedById || '',
              correctedAt: s.correctedAt
            });
          }
        });
      } catch(e) {}

      return Array.from(map.values()).sort((a, b) => new Date(b.correctedAt || 0).getTime() - new Date(a.correctedAt || 0).getTime());
    },

    pullCorrectedExamsFromCloud: async function() {
      try {
        if (isOfflineExamModeEnabled()) return [];
        const fbUrl = getEffectiveFirebaseUrl();
        if (fbUrl) {
          let deletedIds = [];
          try {
            deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_CORRECTED) || '[]');
            if (!Array.isArray(deletedIds)) deletedIds = [];
          } catch(e) { deletedIds = []; }
          const deletedSet = new Set(deletedIds.map(id => String(id)));

          // 1. Baixa tombstones de provas corrigidas já excluídas
          try {
            const delRes = await fetch(`${fbUrl}/corrected_exams_deleted.json?_=${Date.now()}`, { cache: 'no-store' });
            if (delRes.ok) {
              const delObj = await delRes.json();
              if (delObj && typeof delObj === 'object') {
                Object.keys(delObj).forEach(dk => {
                  if (delObj[dk]) deletedSet.add(decodeURIComponent(dk));
                });
                safeLocalStorageSet(STORAGE_KEY_DELETED_CORRECTED, JSON.stringify(Array.from(deletedSet)));
              }
            }
          } catch(e) {}

          // 2. Baixa provas corrigidas da nuvem com timeout curto
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(`${fbUrl}/corrected_exams.json?_=${Date.now()}`, {
            cache: 'no-store',
            signal: controller.signal
          });
          clearTimeout(timer);
          if (res.ok) {
            const cloudObj = await res.json();
            if (cloudObj && typeof cloudObj === 'object') {
              let localObj = {};
              try {
                const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
                if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) localObj = parsed;
              } catch(e) { localObj = {}; }

              const isStrictMasterUser = this.isStrictMaster && this.isStrictMaster();

              Object.keys(cloudObj).forEach(k => {
                const cRec = cloudObj[k];
                if (!cRec || typeof cRec !== 'object') return;
                const rid = String(cRec.id || k);
                const cTime = cRec.correctedAt ? new Date(cRec.correctedAt).getTime() : 0;

                // Purga registros anteriores à atualização de hoje ou excluídos
                if (deletedSet.has(rid) || !cTime || isNaN(cTime) || cTime < CORRECTED_EXAMS_MIN_TS) {
                  delete localObj[rid];
                  delete localObj[k];
                  if (isStrictMasterUser) {
                    fetch(`${fbUrl}/corrected_exams/${encodeURIComponent(k)}.json`, { method: 'DELETE', headers: getClientAuthHeaders() }).catch(() => {});
                  }
                  return;
                }

                const lRec = localObj[rid];
                const lTime = lRec && lRec.correctedAt ? new Date(lRec.correctedAt).getTime() : -1;
                if (!lRec || cTime >= lTime) {
                  localObj[rid] = { ...cRec, id: rid };
                }
              });

              // Garante remoção local de qualquer item excluído ou antigo
              Object.keys(localObj).forEach(lk => {
                const rec = localObj[lk];
                const lt = rec && rec.correctedAt ? new Date(rec.correctedAt).getTime() : 0;
                if (deletedSet.has(lk) || !lt || lt < CORRECTED_EXAMS_MIN_TS) {
                  delete localObj[lk];
                }
              });

              safeLocalStorageSet(STORAGE_KEY_CORRECTED_EXAMS, JSON.stringify(localObj));
            }
          }
        }
      } catch(err) {
        console.warn('Pull corrected exams notice:', err);
      }
      return this.getCorrectedExamsLocal();
    },

    deleteCorrectedExam: async function(recordId) {
      if (!this.isStrictMaster()) return { success: false, message: 'Apenas o login Master pode excluir registros de provas corrigidas.' };
      if (!recordId) return { success: false, message: 'ID inválido.' };
      try {
        const cleanRecId = String(recordId).trim();

        // 1. Grava tombstone definitivo para impedir ressurreição por qualquer fallback ou outro dispositivo
        let deletedIds = [];
        try {
          deletedIds = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_CORRECTED) || '[]');
          if (!Array.isArray(deletedIds)) deletedIds = [];
        } catch(e) { deletedIds = []; }
        if (!deletedIds.includes(cleanRecId)) {
          deletedIds.push(cleanRecId);
          safeLocalStorageSet(STORAGE_KEY_DELETED_CORRECTED, JSON.stringify(deletedIds));
        }

        // 2. Remove do store local de provas corrigidas
        let store = {};
        let targetExam = null;
        try {
          const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY_CORRECTED_EXAMS) || '{}');
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) store = parsed;
        } catch(e) {}
        targetExam = store[cleanRecId] || null;
        delete store[cleanRecId];
        safeLocalStorageSet(STORAGE_KEY_CORRECTED_EXAMS, JSON.stringify(store));

        // 3. Remove qualquer registro correspondente no histórico de submissions para não retornar via fallback
        try {
          const subs = JSON.parse(localStorage.getItem(STORAGE_KEY_QUIZ_SUBMISSIONS) || '[]');
          let deletedSubs = JSON.parse(localStorage.getItem(STORAGE_KEY_DELETED_QUIZ_SUBS) || '[]');
          if (!Array.isArray(deletedSubs)) deletedSubs = [];
          let subChanged = false;
          const remainingSubs = (Array.isArray(subs) ? subs : []).filter(s => {
            if (!s) return false;
            const sCode = String(s.examCode || '').replace(/^#/, '').trim().toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 10);
            const sDate = s.examDate || (s.date ? new Date(s.date).toLocaleDateString('pt-BR') : '');
            const sDateKey = String(sDate || '').replace(/[^0-9]/g, '') || 'nodate';
            const fbStd = String(s.studentId || s.studentName || s.id || '')
              .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
              .replace(/[^0-9A-Za-z_]/g, '').slice(0, 24);
            const computedId = `${sDateKey}_${sCode || ('STD_' + fbStd)}`;
            const codeMatches = targetExam && targetExam.examCode && sCode === targetExam.examCode && sDate === targetExam.examDate;
            if (computedId === cleanRecId || codeMatches) {
              if (s.id && !deletedSubs.includes(s.id)) deletedSubs.push(s.id);
              subChanged = true;
              return false;
            }
            return true;
          });
          if (subChanged) {
            this._cachedSubs = null;
            this._cachedSubsRaw = null;
            safeLocalStorageSet(STORAGE_KEY_DELETED_QUIZ_SUBS, JSON.stringify(deletedSubs));
            safeLocalStorageSet(STORAGE_KEY_QUIZ_SUBMISSIONS, JSON.stringify(remainingSubs));
            pushQuizSubmissionsToServer(remainingSubs, deletedSubs);
          }
        } catch(e) {}

        // 4. Apaga do Firebase e registra tombstone na nuvem
        const fbUrl = getEffectiveFirebaseUrl();
        if (fbUrl) {
          const fbHeaders = getClientAuthHeaders();
          await fetch(`${fbUrl}/corrected_exams/${encodeURIComponent(cleanRecId)}.json`, {
            method: 'DELETE',
            headers: fbHeaders
          }).catch(() => {});
          await fetch(`${fbUrl}/corrected_exams_deleted/${encodeURIComponent(cleanRecId)}.json`, {
            method: 'PUT',
            headers: fbHeaders,
            body: JSON.stringify(true)
          }).catch(() => {});
        }
        return { success: true };
      } catch(err) {
        return { success: false, message: err.message || 'Erro ao excluir registro.' };
      }
    }
  };

  // Monitor em tempo real via Firebase polling leve a cada 12 segundos
  setInterval(() => {
    try {
      if (isOfflineExamModeEnabled()) return;
      const fbUrl = getEffectiveFirebaseUrl();
      if (fbUrl) {
        fetch(fbUrl + '/quiz_bank/sync_meta.json', { cache: 'no-store' })
          .then(r => r.json())
          .then(meta => {
            if (meta && meta.senderId && meta.senderId !== CLIENT_SENDER_ID) {
              const lastSeenTs = Number(sessionStorage.getItem('tkst_last_fb_meta_ts') || 0);
              if (meta.timestamp && meta.timestamp > lastSeenTs) {
                sessionStorage.setItem('tkst_last_fb_meta_ts', String(meta.timestamp));
                pullQuizBankFromCloud();
              }
            }
          })
          .catch(() => {});
        fetch(fbUrl + '/sync_state/timestamp.json', { cache: 'no-store' })
          .then(r => r.json())
          .then(tsVal => {
            const remoteTs = Number(tsVal || 0);
            const lastSyncTs = Number(sessionStorage.getItem('tkst_last_ss_ts') || 0);
            if (remoteTs > lastSyncTs) {
              sessionStorage.setItem('tkst_last_ss_ts', String(remoteTs));
              if (lastSyncTs > 0) {
                pullFromCloud(true).catch(() => {});
              }
            }
          })
          .catch(() => {});
      }
    } catch(e) {}
  }, 12000);

  // Background Heartbeat Engine (Executa discretamente a cada 45s apenas em background)
  setInterval(() => {
    try {
      if (isOfflineExamModeEnabled()) return;
      if (window.TKST_AUTH && window.TKST_AUTH.getCurrentUser()) {
        window.TKST_AUTH.recordHeartbeat();
      }
    } catch(e) {}
  }, 45000);

  // Verificação automática de retorno real de conexão a cada 20s quando offline automático ou com fila pendente
  setInterval(() => {
    try {
      const hasPending = getPendingExamCorrections().length > 0 || getPendingQuizSubmissions().length > 0;
      if (!isOfflineExamModeEnabled() && !hasPending) return;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      probeConnectivity(true, 1800).then((onlineOk) => {
        if (onlineOk) {
          try { window.dispatchEvent(new CustomEvent('tkst_connectivity_restored', { detail: { reason: 'interval_probe' } })); } catch(e) {}
          flushPendingQuizSubmissions(true).catch(() => {});
        }
      }).catch(() => {});
    } catch(e) {}
  }, 20000);

  // Sincronização automática em segundo plano no startup (PC <-> Celular para provas geradas)
  setTimeout(() => {
    try {
      if (isOfflineExamModeEnabled()) return;
      flushPendingQuizSubmissions(true).catch(() => {});
      let isOfflinePrepared = false;
      try { isOfflinePrepared = Boolean(localStorage.getItem('tkst_offline_exam_prep_meta_v1')); } catch(e) {}
      if (!isOfflinePrepared && window.TKST_AUTH && typeof window.TKST_AUTH.syncAllGeneratedExams === 'function') {
        window.TKST_AUTH.syncAllGeneratedExams();
      }
    } catch(e) {}
  }, 2500);
})();
