/* ------------------------------------------------------------------
   store.js — слой хранения данных.
   • Если в js/firebase-config.js заполнены настройки → Firebase
     (вход по email/паролю + Firestore, синхронизация между устройствами,
     работает и без сети — запишется, когда появится интернет).
   • Если настройки пустые → ЛОКАЛЬНЫЙ режим (localStorage браузера).
   • Если сервер отдаёт window.VIP_BACKEND='self' → СВОЙ СЕРВЕР (папка server/):
     вход по логину и паролю, живая синхронизация (SSE), без Google и без VPN.
------------------------------------------------------------------ */
(function () {
  'use strict';

  var FB_VERSION = '10.14.1';
  var COLS = ['categories', 'menu', 'orders', 'meta', 'sales'];   /* всё, что видит и меняет персонал (sales — журнал продаж руководителя) */
  var ALL = COLS.concat(['users']);                       /* + список официантов (только персонал) */
  var VIEW_COLS = ['orders'];                             /* официант (только просмотр) читает лишь заказы */
  var VIEWER_DOMAIN = '@waiter.vip';                      /* логин «ivan» → почта ivan@waiter.vip (письма не отправляются) */
  var cfg = window.FIREBASE_CONFIG || {};
  var SELF = window.VIP_BACKEND === 'self';                /* свой сервер вместо Firebase */
  var CLOUD = SELF || !!(cfg.apiKey && cfg.projectId);
  var LS_PREFIX = 'vip.';

  var cache = {}, loaded = {}, fromServer = {}, pendingCol = {}, listeners = {};
  var stateListeners = [];
  ALL.forEach(function (c) {
    cache[c] = []; loaded[c] = false; fromServer[c] = false; pendingCol[c] = false; listeners[c] = [];
  });

  var state = {
    mode: CLOUD ? 'cloud' : 'local',
    backend: SELF ? 'self' : (CLOUD ? 'firebase' : 'local'),
    authReady: false,
    user: null,
    role: CLOUD ? null : 'staff',   // 'staff' | 'viewer' | 'disabled' | 'none' | null (ещё определяется)
    profile: null,                  // для официанта: { name, username }
    online: navigator.onLine !== false,
    pending: false,
    error: null,       // 'permission' | 'sync' | 'write' | 'storage' | null
    salesDenied: false, // правила Firestore ещё не разрешают раздел «Продажи» (остальное работает как обычно)
    loadError: false,  // не удалось загрузить Firebase
    serverDown: false  // интернет есть, но сервер Google (Firestore) не отвечает — работаем с данными устройства
  };
  var fb = null;
  var unsubs = [];

  /* ---------- мгновенная связь с приложением кухни ----------
     После КАЖДОГО подтверждённого сервером сохранения/удаления заказа сайт «толкает» Worker кухни (/presync):
     он сразу читает заказы, обновляет банкеты и заготовки в приложении кухни и отмечает, что банкет передан
     (обычно 1–2 секунды). Адрес Worker берётся автоматически из базы кухни (access/w) — ничего вписывать не нужно.
     Любая ошибка здесь молча игнорируется и никак не мешает работе сайта; минутный cron в Worker остаётся страховкой. */
  var KDB = String(window.KITCHEN_DB || 'https://viprestobarfakaz-default-rtdb.firebaseio.com').replace(/\/+$/, '');
  var kw = '', kwLoading = null, pokeAt = 0;
  try { kw = localStorage.getItem('vip.kw') || ''; } catch (e) { kw = ''; }
  function loadKw() {
    if (kwLoading) return kwLoading;
    kwLoading = fetch(KDB + '/access/w.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (w) {
      if (typeof w === 'string' && /^https:\/\/[A-Za-z0-9][A-Za-z0-9.-]{2,100}$/.test(w)) {
        kw = w;
        try { localStorage.setItem('vip.kw', w); } catch (e) { }
      }
    }).catch(function () { }).then(function () { kwLoading = null; });
    return kwLoading;
  }
  function pokeKitchen() {
    if (!CLOUD || SELF || state.online === false || state.role !== 'staff') return;
    var send = function () {
      if (!kw) return;
      try { fetch(kw + '/presync', { method: 'POST', mode: 'no-cors', keepalive: true }).catch(function () { }); } catch (e) { }
    };
    pokeAt = Date.now();
    if (kw) { send(); loadKw(); } else loadKw().then(send);
    setTimeout(send, 2500);   /* второй толчок — на случай, если первый пришёл раньше, чем запись стала видна */
  }

  function clean(o) { return JSON.parse(JSON.stringify(o)); }

  function emitState() {
    stateListeners.slice().forEach(function (fn) {
      try { fn(state); } catch (e) { console.error(e); }
    });
  }
  function emit(col, docs) {
    cache[col] = docs;
    loaded[col] = true;
    listeners[col].slice().forEach(function (fn) {
      try { fn(docs); } catch (e) { console.error(e); }
    });
    if (SELF) scheduleCache(col);
  }

  /* ---------- локальный режим ---------- */
  function lsRead(col) {
    try {
      var v = JSON.parse(localStorage.getItem(LS_PREFIX + col) || '[]');
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }
  function lsWrite(col, arr) {
    try { localStorage.setItem(LS_PREFIX + col, JSON.stringify(arr)); return true; }
    catch (e) { state.error = 'storage'; emitState(); return false; }
  }

  /* ---------- применение операций (оптимистично, сразу в UI) ---------- */
  function applyOps(ops) {
    var byCol = {};
    ops.forEach(function (op) {
      var arr = byCol[op.col] || (byCol[op.col] = cache[op.col].slice());
      var i = -1;
      for (var k = 0; k < arr.length; k++) { if (arr[k].id === op.id) { i = k; break; } }
      if (i >= 0) arr.splice(i, 1);
      if (!op.del) {
        var rec = clean(op.data);
        delete rec.id;
        rec.id = op.id;
        arr.push(rec);
      }
    });
    Object.keys(byCol).forEach(function (c) {
      emit(c, byCol[c]);
      if (!CLOUD) lsWrite(c, byCol[c]);
    });
  }

  function writeError(e) {
    console.error('Ошибка записи', e);
    state.error = (e && e.code === 'permission-denied') ? 'permission' : 'write';
    emitState();
  }

  /* Запись только в «Продажи» — «мягкая»: если правила Firestore ещё не обновлены, это не должно ломать
     ни сохранение заказов, ни общий индикатор ошибок. Разрешает true/false. */
  function salesOnly(ops) { return ops.every(function (op) { return op.col === 'sales'; }); }
  function salesWriteFailed(e) {
    console.warn('Запись в «Продажи» не прошла', e);
    if (e && e.code === 'permission-denied') { state.salesDenied = true; emitState(); }
    return false;
  }
  function batch(ops) {
    if (!ops || !ops.length) return Promise.resolve();
    applyOps(ops);
    if (SELF) return selfBatch(ops);
    if (!CLOUD || !fb) return Promise.resolve(true);
    var soft = salesOnly(ops);
    var F = fb.F, jobs = [];
    for (var i = 0; i < ops.length; i += 400) {
      var b = F.writeBatch(fb.db);
      ops.slice(i, i + 400).forEach(function (op) {
        var ref = F.doc(fb.db, op.col, op.id);
        if (op.del) b.delete(ref);
        else { var rec = clean(op.data); delete rec.id; b.set(ref, rec); }
      });
      jobs.push(b.commit());
    }
    if (soft) return Promise.all(jobs).then(function () { return true; }, salesWriteFailed);
    var touchesOrders = ops.some(function (op) { return op.col === 'orders'; });
    return Promise.all(jobs).then(function (r) { if (touchesOrders) pokeKitchen(); return r; }).catch(writeError);
  }
  function save(col, id, data) { return batch([{ col: col, id: id, data: data }]); }
  function remove(col, id) { return batch([{ col: col, id: id, del: true }]); }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* ---------- подписки ---------- */
  function watch(col, fn) {
    listeners[col].push(fn);
    if (loaded[col]) { try { fn(cache[col]); } catch (e) { console.error(e); } }
    return function () {
      var i = listeners[col].indexOf(fn);
      if (i >= 0) listeners[col].splice(i, 1);
    };
  }
  function onState(fn) { stateListeners.push(fn); return function () { var i = stateListeners.indexOf(fn); if (i >= 0) stateListeners.splice(i, 1); }; }
  function isSynced() {
    if (!CLOUD) return true;
    if (SELF) return self.synced;
    if (state.role === 'viewer') return !!fromServer.orders;
    return !!(fromServer.categories && fromServer.menu && fromServer.meta && (fromServer.sales || state.salesDenied));
  }

  /* ---------- «сервер не отвечает» ---------- */
  var downTimer = null;
  function watchServer() {
    clearTimeout(downTimer);
    downTimer = setTimeout(function check() {
      if (!unsubs.length) return;                                 /* вышли из аккаунта */
      var down = state.online && !isSynced();
      if (down !== state.serverDown) { state.serverDown = down; emitState(); }
      downTimer = setTimeout(check, 10000);
    }, 12000);
  }

  /* ---------- Firebase ---------- */
  function startListeners(cols, uid) {
    if (unsubs.length || !fb) return;
    var F = fb.F;
    watchServer();
    cols.forEach(function (col) {
      var unsub = F.onSnapshot(
        F.collection(fb.db, col),
        { includeMetadataChanges: true },
        function (snap) {
          var md = snap.metadata;
          if (!md.fromCache) { fromServer[col] = true; if (col === 'sales') state.salesDenied = false; if (state.serverDown && isSynced()) state.serverDown = false; }
          pendingCol[col] = md.hasPendingWrites;
          state.pending = ALL.some(function (c) { return pendingCol[c]; });
          if (state.error === 'permission' || state.error === 'sync') state.error = null;
          if (!loaded[col] || snap.docChanges().length) {
            emit(col, snap.docs.map(function (d) {
              var o = d.data(); o.id = d.id; return o;
            }));
          }
          emitState();
        },
        function (err) {
          console.error('Ошибка чтения ' + col, err);
          if (col === 'users') { emit(col, []); emitState(); return; }   /* правила без раздела «официанты» ещё не обновлены — не мешаем работе */
          if (col === 'sales') {                                          /* правила без раздела «Продажи» ещё не обновлены — остальное работает */
            if (err && err.code === 'permission-denied') state.salesDenied = true;
            emit(col, cache[col]); emitState(); return;
          }
          if (err && err.code === 'permission-denied' && state.role === 'viewer') { recheckRole(); return; }   /* доступ отозван? */
          state.error = (err && err.code === 'permission-denied') ? 'permission' : 'sync';
          emit(col, cache[col]);
          emitState();
        }
      );
      unsubs.push(unsub);
    });
    if (uid && state.role === 'viewer') {
      /* следим за собственной карточкой: отключили или удалили — доступ закрывается сразу */
      unsubs.push(F.onSnapshot(F.doc(fb.db, 'users', uid), function (snap) {
        if (snap.metadata && snap.metadata.fromCache && !snap.exists()) return;   /* нет сети — не считаем это отзывом */
        var d = snap.exists() ? snap.data() : null;
        if (!d || d.role !== 'viewer' || d.active === false) { lockOut(d && d.active === false ? 'disabled' : 'none'); return; }
        state.profile = { name: d.name || '', username: d.username || '' };
        emitState();
      }, function () { /* ignore */ }));
    }
  }
  function stopListeners() {
    if (SELF) selfStop();
    unsubs.forEach(function (u) { try { u(); } catch (e) { } });
    unsubs = [];
    ALL.forEach(function (c) {
      emit(c, []);
      loaded[c] = false; fromServer[c] = false; pendingCol[c] = false;
    });
    state.pending = false;
    state.serverDown = false;
    clearTimeout(downTimer);
  }

  /* ---------- роли: персонал / официант (только просмотр) ---------- */
  function roleKey(uid) { return LS_PREFIX + 'role.' + uid; }
  function cachedRole(uid) { try { return localStorage.getItem(roleKey(uid)) || ''; } catch (e) { return ''; } }
  function rememberRole(uid, role) { try { if (role === 'staff' || role === 'viewer') localStorage.setItem(roleKey(uid), role); else localStorage.removeItem(roleKey(uid)); } catch (e) { } }

  /* Официант — тот, у кого есть карточка users/{uid} с role=viewer (создаёт только персонал).
     Персонал — тот, кто может читать meta (правила). Остальные — «нет доступа». */
  function resolveRole(user) {
    var F = fb.F, uid = user.uid;
    function wrap(p) { return p.then(function (v) { return { ok: true, v: v }; }, function (e) { return { ok: false, err: e }; }); }
    var job = Promise.all([wrap(F.getDoc(F.doc(fb.db, 'users', uid))), wrap(F.getDoc(F.doc(fb.db, 'meta', 'settings')))]);
    var timeout = new Promise(function (res) { setTimeout(function () { res('timeout'); }, 9000); });
    return Promise.race([job, timeout]).then(function (r) {
      if (r === 'timeout') return { role: cachedRole(uid) || 'staff', offline: true };
      var u = r[0], m = r[1];
      if (u.ok && u.v.exists() && (u.v.data() || {}).role === 'viewer') {
        var d = u.v.data();
        return { role: d.active === false ? 'disabled' : 'viewer', profile: { name: d.name || '', username: d.username || '' } };
      }
      if (m.ok) return { role: 'staff' };
      if (m.err && m.err.code === 'permission-denied') return { role: 'none' };
      return { role: cachedRole(uid) || 'staff', offline: true };   /* нет сети — берём последнюю известную роль */
    });
  }
  function applyRole(user, r) {
    stopListeners();
    state.role = r.role;
    state.profile = r.profile || null;
    state.error = null;
    if (!r.offline) rememberRole(user.uid, r.role);
    if (r.role === 'staff') { startListeners(ALL); if (!r.offline) setTimeout(pokeKitchen, 2500); }
    else if (r.role === 'viewer') startListeners(VIEW_COLS, user.uid);
  }
  function lockOut(role) {
    stopListeners();
    state.role = role;
    if (fb && fb.auth.currentUser) rememberRole(fb.auth.currentUser.uid, '');
    emitState();
  }
  var rechecking = false;
  function recheckRole() {
    var u = fb && fb.auth.currentUser;
    if (rechecking || !u) return;
    rechecking = true;
    resolveRole(u).then(function (r) {
      rechecking = false;
      if (r.offline || (r.role === 'viewer' && state.role === 'viewer')) return;
      if (!fb.auth.currentUser || fb.auth.currentUser.uid !== u.uid) return;
      applyRole(u, r); emitState();
    }, function () { rechecking = false; });
  }

  function cloudStart() {
    return new Promise(function (resolve) {
      var finished = false;
      function finish() { if (!finished) { finished = true; resolve(); } }
      var timer = setTimeout(function () {
        if (!state.authReady) { state.loadError = true; state.authReady = true; emitState(); }
        finish();
      }, 15000);

      var base = window.VIP_FB_BASE || ('https://www.gstatic.com/firebasejs/' + FB_VERSION + '/');
      Promise.all([
        import(base + 'firebase-app.js'),
        import(base + 'firebase-auth.js'),
        import(base + 'firebase-firestore.js')
      ]).then(function (m) {
        var A = m[0], Au = m[1], F = m[2];
        var app = A.initializeApp(cfg);
        var db;
        try {
          db = F.initializeFirestore(app, {
            localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }),
            /* провайдеры и «умные» фильтры (в т.ч. в России) нередко ломают потоковое соединение —
               SDK сам переключается на обычные запросы (long polling), если поток не устанавливается */
            experimentalAutoDetectLongPolling: true
          });
        } catch (e) {
          console.warn('Офлайн-кэш недоступен, работаем без него', e);
          db = F.getFirestore(app);
        }
        var auth;
        try {
          /* без popup/redirect-модуля библиотека не подгружает apis.google.com — меньше зависимостей от Google;
             вход по email/паролю этого не требует */
          auth = Au.initializeAuth(app, { persistence: [Au.indexedDBLocalPersistence, Au.browserLocalPersistence, Au.browserSessionPersistence].filter(Boolean) });
        } catch (e) { auth = Au.getAuth(app); }
        fb = { A: A, Au: Au, F: F, app: app, db: db, auth: auth };
        state.loadError = false;
        Au.onAuthStateChanged(auth, function (user) {
          clearTimeout(timer);
          state.user = user ? { uid: user.uid, email: user.email || '' } : null;
          if (!user) {
            stopListeners();
            state.role = null; state.profile = null;
            state.authReady = true; emitState(); finish();
            return;
          }
          state.role = null; emitState();   /* роль определяется — приложение пока не открываем */
          resolveRole(user).then(function (r) {
            if (!fb.auth.currentUser || fb.auth.currentUser.uid !== user.uid) return;
            applyRole(user, r);
          }, function () {
            applyRole(user, { role: cachedRole(user.uid) || 'staff', offline: true });
          }).then(function () { state.authReady = true; emitState(); finish(); });
        }, function (err) {
          console.error(err);
          clearTimeout(timer);
          state.loadError = true; state.authReady = true; emitState(); finish();
        });
      }).catch(function (e) {
        console.error('Не удалось загрузить Firebase', e);
        clearTimeout(timer);
        state.loadError = true; state.authReady = true; emitState(); finish();
      });
    });
  }

  function init() {
    window.addEventListener('online', function () { state.online = true; emitState(); if (SELF) selfOnline(); else setTimeout(pokeKitchen, 1500); });
    window.addEventListener('offline', function () { state.online = false; emitState(); });
    if (!CLOUD) {
      COLS.forEach(function (c) { emit(c, lsRead(c)); });
      window.addEventListener('storage', function (ev) {
        if (!ev.key || ev.key.indexOf(LS_PREFIX) !== 0) return;
        var c = ev.key.slice(LS_PREFIX.length);
        if (COLS.indexOf(c) >= 0) emit(c, lsRead(c));
      });
      state.authReady = true;
      emitState();
      return Promise.resolve();
    }
    return SELF ? selfStart() : cloudStart();
  }

  /* =====================================================================
     СВОЙ СЕРВЕР (VIP_BACKEND = 'self')
     Те же роли и тот же интерфейс, что и с Firebase, но данные идут на наш сервер:
       вход — POST api/login (cookie), данные — SSE api/events, запись — POST api/batch.
     Без сети: данные берутся из кэша устройства, а правки ждут в очереди
     (localStorage) и отправляются сами, когда связь вернётся.
  ===================================================================== */
  var self = {
    clientId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
    es: null, sseUp: false, synced: false, lastMsg: 0,
    queue: [], flushing: false, retryTimer: null, retryN: 0,
    downTimer: null, watchdog: null, probing: false,
    persistOn: false, cacheTimer: null, cacheDirty: {}
  };
  var SELF_USER = 'vip.self.user', SELF_OUT = 'vip.self.signedout';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function cacheKey(uid, col) { return LS_PREFIX + 'c.' + uid + '.' + col; }
  function queueKey(uid) { return LS_PREFIX + 'q.' + uid; }

  function api(method, url, body, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      var t = ctl ? setTimeout(function () { ctl.abort(); }, timeoutMs || 20000) : null;
      var opts = { method: method, credentials: 'same-origin', cache: 'no-store', headers: { 'X-VIP': '1', 'X-Client': self.clientId } };
      if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
      if (ctl) opts.signal = ctl.signal;
      fetch(url, opts).then(function (r) {
        clearTimeout(t);
        return r.text().then(function (txt) {
          var j = null;
          try { j = txt ? JSON.parse(txt) : {}; } catch (e) { j = null; }
          if (j === null) { reject({ status: 0, network: true }); return; }   /* не наш ответ (например, страница Wi-Fi) */
          if (r.ok) resolve(j); else reject({ status: r.status, body: j });
        });
      }, function () { clearTimeout(t); reject({ status: 0, network: true }); });
    });
  }
  function apiErr(e) {
    if (!e || e.network || !e.status) return { code: 'auth/network-request-failed' };
    var b = e.body || {}, k = b.error;
    if (e.status === 401 && k === 'auth') { selfAuthLost(); return { code: 'auth/requires-recent-login' }; }
    if (k === 'bad-credentials') return { code: 'auth/invalid-credential' };
    if (k === 'too-many') return { code: 'vip/too-many', wait: b.wait };
    if (k === 'login-taken') return { code: 'vip/login-taken' };
    if (k === 'bad-login') return { code: 'vip/bad-login' };
    if (k === 'weak-password') return { code: 'auth/weak-password' };
    if (k === 'forbidden' || k === 'disabled' || k === 'csrf') return { code: 'permission-denied' };
    return { code: 'vip/server' };
  }

  /* ---- кэш на устройстве ---- */
  function scheduleCache(col) {
    if (!self.persistOn || !state.user) return;
    self.cacheDirty[col] = true;
    if (self.cacheTimer) return;
    self.cacheTimer = setTimeout(function () {
      self.cacheTimer = null;
      if (!self.persistOn || !state.user) return;
      var uid = state.user.uid, d = self.cacheDirty;
      self.cacheDirty = {};
      Object.keys(d).forEach(function (c) { lsSet(cacheKey(uid, c), JSON.stringify(cache[c])); });
    }, 500);
  }
  function colsFor(role) { return role === 'staff' ? ALL : VIEW_COLS; }
  function sameDocs(a, b) {
    if (a.length !== b.length) return false;
    function key(arr) { return JSON.stringify(arr.slice().sort(function (x, y) { return x.id < y.id ? -1 : x.id > y.id ? 1 : 0; })); }
    return key(a) === key(b);
  }
  function readQueue(uid) {
    try { var q = JSON.parse(lsGet(queueKey(uid)) || '[]'); return Array.isArray(q) ? q : []; } catch (e) { return []; }
  }
  function persistQueue() {
    if (!state.user) return;
    if (self.queue.length) { if (!lsSet(queueKey(state.user.uid), JSON.stringify(self.queue))) { state.error = 'storage'; emitState(); } }
    else lsDel(queueKey(state.user.uid));
  }
  /* поверх серверных данных накладываем то, что мы ещё не отправили */
  function overlayQueue(col, docs) {
    var out = docs.slice(), touched = false;
    self.queue.forEach(function (job) {
      job.forEach(function (op) {
        if (op.col !== col) return;
        touched = true;
        for (var i = 0; i < out.length; i++) if (out[i].id === op.id) { out.splice(i, 1); break; }
        if (!op.del) { var rec = clean(op.data || {}); rec.id = op.id; out.push(rec); }
      });
    });
    return touched ? out : docs;
  }
  function pendingKeys() {
    var k = {};
    self.queue.forEach(function (job) { job.forEach(function (op) { k[op.col + '/' + op.id] = 1; }); });
    return k;
  }
  function loadCached(uid, role) {
    colsFor(role).forEach(function (c) {
      var raw = lsGet(cacheKey(uid, c));
      if (raw == null) return;
      try { var arr = JSON.parse(raw); if (Array.isArray(arr)) emit(c, overlayQueue(c, arr)); } catch (e) { }
    });
  }

  /* ---- сессия ---- */
  function beginSession(u, offline) {
    state.user = { uid: u.id, email: u.login };
    state.role = u.active === false ? 'disabled' : u.role;
    state.profile = u.role === 'viewer' ? { name: u.name || '', username: u.login } : null;
    state.error = null;
    lsSet(SELF_USER, JSON.stringify({ id: u.id, login: u.login, name: u.name || '', role: u.role, active: u.active !== false }));
    self.persistOn = true;
    self.queue = readQueue(u.id);
    state.pending = self.queue.length > 0;
    if (state.role === 'disabled') return;
    loadCached(u.id, u.role);
    connectSSE();
    armDown();
    if (!self.watchdog) self.watchdog = setInterval(selfWatch, 15000);
  }
  function selfStop() {
    self.persistOn = false;
    clearTimeout(self.cacheTimer); self.cacheTimer = null; self.cacheDirty = {};
    closeSSE();
    clearTimeout(self.retryTimer); self.retryTimer = null;
    clearTimeout(self.downTimer); self.downTimer = null;
    clearInterval(self.watchdog); self.watchdog = null;
    self.synced = false; self.sseUp = false; self.flushing = false;
  }
  function selfAuthLost() {
    if (!state.user) return;
    lsDel(SELF_USER);
    stopListeners();
    state.user = null; state.role = null; state.profile = null; state.pending = false;
    emitState();
  }
  function selfStart() {
    return new Promise(function (resolve) {
      function done() { state.authReady = true; emitState(); resolve(); }
      if (lsGet(SELF_OUT)) {                             /* вышли без сети — сервер ещё считает нас вошедшими */
        api('POST', 'api/logout', {}, 6000).then(function () { lsDel(SELF_OUT); }, function () { });
        state.user = null; state.role = null; return done();
      }
      var cached = null;
      try { cached = JSON.parse(lsGet(SELF_USER) || 'null'); } catch (e) { cached = null; }
      api('GET', 'api/session', undefined, 9000).then(function (r) {
        beginSession(r.user); done();
      }, function (e) {
        if (e && e.status === 401) { lsDel(SELF_USER); state.user = null; state.role = null; return done(); }
        if (cached && cached.id) { beginSession(cached, true); return done(); }   /* связи нет — открываем с данными устройства */
        state.loadError = true; done();
      });
    });
  }
  function selfSignIn(login, pass) {
    return api('POST', 'api/login', { login: login, password: pass }).then(function (r) {
      lsDel(SELF_OUT);
      state.loadError = false;
      beginSession(r.user);
      emitState();
    }, function (e) { throw apiErr(e); });
  }
  function selfSignOut() {
    lsSet(SELF_OUT, '1');
    api('POST', 'api/logout', {}, 6000).then(function () { lsDel(SELF_OUT); }, function () { });
    if (state.user) ALL.forEach(function (c) { lsDel(cacheKey(state.user.uid, c)); });
    lsDel(SELF_USER);
    stopListeners();
    state.user = null; state.role = null; state.profile = null; state.error = null; state.pending = false;
    emitState();
    return Promise.resolve();
  }

  /* ---- живая связь ---- */
  function closeSSE() {
    if (self.es) { try { self.es.close(); } catch (e) { } self.es = null; }
    self.sseUp = false;
  }
  function armDown() {
    if (self.downTimer) return;
    self.downTimer = setTimeout(function () {
      self.downTimer = null;
      if (!self.sseUp && state.online && state.user && !state.serverDown) { state.serverDown = true; emitState(); }
    }, 10000);
  }
  function markUp() {
    self.sseUp = true; self.lastMsg = Date.now();
    clearTimeout(self.downTimer); self.downTimer = null;
    if (state.serverDown) { state.serverDown = false; emitState(); }
  }
  function connectSSE() {
    closeSSE();
    if (!state.user || state.role === 'disabled' || typeof EventSource === 'undefined') return;
    var es = new EventSource('api/events');
    self.es = es;
    function on(name, fn) {
      es.addEventListener(name, function (ev) {
        if (self.es !== es) return;
        var data = null;
        try { data = JSON.parse(ev.data); } catch (e) { return; }
        self.lastMsg = Date.now();
        fn(data);
      });
    }
    es.onopen = function () { if (self.es === es) { self.lastMsg = Date.now(); } };
    on('init', function (p) { markUp(); onInit(p); });
    on('change', onChange);
    on('users', function (p) { if (state.role === 'staff') emit('users', p.users || []); });
    on('ping', function () { markUp(); });
    on('kick', function (p) {
      if (p && p.reason === 'signedout') { selfAuthLost(); return; }          /* вышли на другом устройстве / сменили пароль */
      lockOut(p && p.reason === 'disabled' ? 'disabled' : 'none');
    });
    es.onerror = function () {
      if (self.es !== es) return;
      self.sseUp = false; armDown();
      if (es.readyState === 2) setTimeout(probeSession, 1500);   /* браузер закрыл поток — вероятно, вход устарел */
    };
  }
  function probeSession() {
    if (self.probing || !state.user) return;
    self.probing = true;
    api('GET', 'api/session', undefined, 8000).then(function (r) {
      self.probing = false;
      if (!state.user) return;
      beginSessionKeepData(r.user);
    }, function (e) {
      self.probing = false;
      if (e && e.status === 401) selfAuthLost();
      else setTimeout(probeSession, 4000);
    });
  }
  function beginSessionKeepData(u) {
    if (u.active === false) { lockOut('disabled'); return; }
    connectSSE();
  }
  function selfWatch() {
    if (!state.user || !self.es) return;
    if (self.sseUp && Date.now() - self.lastMsg > 50000) { connectSSE(); armDown(); }   /* связь «зависла» (телефон засыпал) */
    else if (!self.sseUp && self.es.readyState === 2) probeSession();
  }
  function selfOnline() {
    if (!state.user) return;
    if (!self.sseUp) connectSSE();
    flushQueue();
  }
  document.addEventListener('visibilitychange', function () {
    if (!SELF || document.visibilityState !== 'visible' || !state.user) return;
    if (!self.sseUp || Date.now() - self.lastMsg > 30000) { connectSSE(); armDown(); }
    flushQueue();
  });

  function onInit(p) {
    var u = p.user || {};
    if (u.active === false) { lockOut('disabled'); return; }
    state.user = { uid: u.id, email: u.login };
    state.role = u.role;
    state.profile = u.role === 'viewer' ? { name: u.name || '', username: u.login } : null;
    lsSet(SELF_USER, JSON.stringify({ id: u.id, login: u.login, name: u.name || '', role: u.role, active: true }));
    var cols = p.cols || {};
    ALL.forEach(function (c) {
      if (!Object.prototype.hasOwnProperty.call(cols, c)) {
        if (loaded[c] && colsFor(u.role).indexOf(c) < 0) { emit(c, []); loaded[c] = false; }
        return;
      }
      var docs = overlayQueue(c, cols[c] || []);
      if (!loaded[c] || !sameDocs(docs, cache[c])) emit(c, docs);
      fromServer[c] = true;
    });
    self.synced = true;
    state.serverDown = false;
    if (state.error === 'permission' || state.error === 'sync' || state.error === 'write') state.error = null;
    state.pending = self.queue.length > 0;
    state.authReady = true;
    emitState();
    flushQueue();
  }
  function onChange(p) {
    if (!p || (p.origin && p.origin === self.clientId)) return;      /* своё мы уже показали сразу */
    var dirty = pendingKeys(), byCol = {};
    (p.changes || []).forEach(function (ch) {
      if (colsFor(state.role).indexOf(ch.col) < 0) return;
      if (dirty[ch.col + '/' + ch.id]) return;                       /* наша неотправленная правка важнее */
      var arr = byCol[ch.col] || (byCol[ch.col] = cache[ch.col].slice());
      for (var i = 0; i < arr.length; i++) if (arr[i].id === ch.id) { arr.splice(i, 1); break; }
      if (ch.doc) arr.push(ch.doc);
    });
    Object.keys(byCol).forEach(function (c) { emit(c, byCol[c]); });
  }

  /* ---- запись: очередь, повторы ---- */
  function selfBatch(ops) {
    if (!state.user) return Promise.resolve();
    var clone = clean(ops);
    for (var i = 0; i < clone.length; i += 400) self.queue.push(clone.slice(i, i + 400));
    persistQueue();
    state.pending = true;
    emitState();
    flushQueue();
    return Promise.resolve();
  }
  function flushQueue() {
    if (self.flushing || !self.queue.length || !state.user) return;
    self.flushing = true;
    var job = self.queue[0];
    api('POST', 'api/batch', { ops: job }).then(function () {
      self.flushing = false; self.retryN = 0;
      if (self.queue[0] === job) self.queue.shift();
      persistQueue();
      state.pending = self.queue.length > 0;
      if (state.error === 'write') state.error = null;
      emitState();
      flushQueue();
    }, function (e) {
      self.flushing = false;
      if (!state.user) return;
      if (e && e.status === 401) { selfAuthLost(); return; }
      if (e && e.status && e.status < 500 && e.status !== 429 && e.status !== 408) {
        /* сервер отказал насовсем (нет прав / неверные данные): убираем из очереди и сверяемся с сервером */
        if (self.queue[0] === job) self.queue.shift();
        persistQueue();
        state.pending = self.queue.length > 0;
        writeError({ code: e.status === 403 ? 'permission-denied' : 'write' });
        connectSSE();
        flushQueue();
        return;
      }
      self.retryN++;
      clearTimeout(self.retryTimer);
      self.retryTimer = setTimeout(flushQueue, Math.min(30000, 2000 * self.retryN));
    });
  }

  /* ---- официанты и пароль ---- */
  function selfCreateViewer(username, name, password) {
    var login = String(username).trim().toLowerCase();
    return api('POST', 'api/users', { username: login, name: String(name || '').trim(), password: password })
      .then(function (r) { return { uid: r.uid, username: r.username || login }; }, function (e) { throw apiErr(e); });
  }
  function selfSetActive(uid, active) {
    var arr = cache.users.map(function (u) { if (u.id !== uid) return u; var c = clean(u); c.active = !!active; return c; });
    emit('users', arr);
    return api('PATCH', 'api/users/' + encodeURIComponent(uid), { active: !!active })
      .then(function () { }, function (e) { connectSSE(); throw apiErr(e); });
  }
  function selfRemoveViewer(uid) {
    emit('users', cache.users.filter(function (u) { return u.id !== uid; }));
    return api('DELETE', 'api/users/' + encodeURIComponent(uid))
      .then(function () { }, function (e) { connectSSE(); throw apiErr(e); });
  }
  function selfChangePassword(oldPass, newPass) {
    return api('POST', 'api/password', { oldPassword: oldPass, newPassword: newPass })
      .then(function () { }, function (e) {
        var x = apiErr(e);
        if (x.code === 'auth/invalid-credential') x = { code: 'auth/wrong-password' };
        throw x;
      });
  }

  /* ---- восстановление из резервной копии (работает в любом режиме) ---- */
  function importBackup(data) {
    if (!data || typeof data !== 'object') return Promise.reject({ code: 'vip/bad-backup' });
    var ops = [], counts = {};
    ['categories', 'menu', 'orders', 'sales'].forEach(function (c) {
      if (!Array.isArray(data[c])) return;
      counts[c] = 0;
      data[c].forEach(function (d) {
        if (!d || typeof d !== 'object' || d.id == null) return;
        var id = String(d.id);
        if (!/^[A-Za-z0-9_\-.:]{1,80}$/.test(id) || id === '__proto__' || id === 'constructor' || id === 'prototype') return;
        var rec = clean(d); delete rec.id;
        ops.push({ col: c, id: id, data: rec }); counts[c]++;
      });
    });
    if (!ops.length) return Promise.reject({ code: 'vip/bad-backup' });
    return batch(ops).then(function () { return counts; });
  }
  /* ---------- вход ---------- */
  function signIn(email, pass) {
    if (SELF) return selfSignIn(email, pass);
    if (!fb) return Promise.reject({ code: 'auth/network-request-failed' });
    return fb.Au.signInWithEmailAndPassword(fb.auth, email, pass);
  }
  function signOut() {
    if (SELF) return selfSignOut();
    if (!fb) return Promise.resolve();
    return fb.Au.signOut(fb.auth);
  }
  /* ---------- официанты: создаёт и отключает только персонал ---------- */
  function loginToEmail(login) {
    var l = String(login || '').trim().toLowerCase();
    if (SELF) return l;                              /* на своём сервере логин — как есть */
    return l.indexOf('@') >= 0 ? l : l + VIEWER_DOMAIN;
  }
  function noop() { }
  function createViewer(username, name, password) {
    if (SELF) return selfCreateViewer(username, name, password);
    if (!fb) return Promise.reject({ code: 'auth/network-request-failed' });
    var A = fb.A, Au = fb.Au, F = fb.F;
    var login = String(username).trim().toLowerCase(), email = loginToEmail(login);
    /* второе «приложение» Firebase: создаём учётку в нём, чтобы не выйти из своей */
    var app2 = A.initializeApp(cfg, 'vip-new-' + Date.now().toString(36));
    var auth2 = Au.initializeAuth(app2, { persistence: Au.inMemoryPersistence });
    function cleanup() { return Au.signOut(auth2).catch(noop).then(function () { return A.deleteApp(app2); }).catch(noop); }
    return Au.createUserWithEmailAndPassword(auth2, email, password)
      .catch(function (e) {
        if (e && e.code === 'auth/email-already-in-use') {   /* логин уже был: вернём доступ, только если пароль тот же */
          return Au.signInWithEmailAndPassword(auth2, email, password).catch(function () { throw { code: 'vip/login-taken' }; });
        }
        throw e;
      })
      .then(function (cred) {
        var uid = cred.user.uid;
        var rec = { role: 'viewer', active: true, username: login, name: String(name || '').trim(), createdAt: Date.now() };
        return F.setDoc(F.doc(fb.db, 'users', uid), rec).then(function () { return { uid: uid, username: login }; });
      })
      .then(function (r) { return cleanup().then(function () { return r; }); }, function (e) { return cleanup().then(function () { throw e; }); });
  }
  function setViewerActive(uid, active) {
    if (SELF) return selfSetActive(uid, active);
    var cur = cache.users.filter(function (u) { return u.id === uid; })[0];
    if (!cur) return Promise.resolve();
    var rec = clean(cur); delete rec.id; rec.active = !!active;
    return save('users', uid, rec);
  }
  function removeViewer(uid) { return SELF ? selfRemoveViewer(uid) : remove('users', uid); }
  function changePassword(oldPass, newPass) {
    if (SELF) return selfChangePassword(oldPass, newPass);
    var u = fb && fb.auth.currentUser;
    if (!u) return Promise.reject({ code: 'auth/network-request-failed' });
    var Au = fb.Au;
    return Au.reauthenticateWithCredential(u, Au.EmailAuthProvider.credential(u.email, oldPass)).then(function () { return Au.updatePassword(u, newPass); });
  }

  function authErrorText(err) {
    var code = (err && err.code) || '';
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-email':
      case 'auth/missing-password':
        return SELF ? 'Неверный логин или пароль.' : 'Неверный email или пароль.';
      case 'auth/too-many-requests':
        return 'Слишком много попыток. Подождите немного и повторите.';
      case 'vip/too-many':
        return 'Слишком много попыток входа. Подождите' + (err.wait ? ' ' + err.wait + ' с' : ' немного') + ' и повторите.';
      case 'vip/bad-login':
        return 'Логин: 3–40 символов — латиница, цифры, точка, дефис или подчёркивание.';
      case 'vip/bad-backup':
        return 'Этот файл не похож на резервную копию приложения.';
      case 'vip/server':
        return 'Сервер не принял запрос. Повторите чуть позже.';
      case 'auth/network-request-failed':
        return 'Нет соединения с интернетом.';
      case 'auth/user-disabled':
        return 'Этот пользователь отключён.';
      case 'auth/email-already-in-use':
      case 'vip/login-taken':
        return 'Такой логин уже занят. Выберите другой.';
      case 'auth/weak-password':
        return 'Пароль слишком простой — нужно не меньше 6 символов.';
      case 'auth/requires-recent-login':
        return 'Войдите заново и повторите.';
      case 'permission-denied':
        return 'Нет прав на это действие.';
      case 'auth/admin-restricted-operation':
        return 'В Firebase отключена регистрация. Включите её: Authentication → Settings → User actions → «Enable create (sign-up)». Без этого официантов создать нельзя.';
      case 'auth/operation-not-allowed':
      case 'auth/configuration-not-found':
        return 'В Firebase не включён вход по Email/паролю (Authentication → Sign-in method).';
      case 'auth/api-key-not-valid.-please-pass-a-valid-api-key.':
      case 'auth/invalid-api-key':
        return 'Неверный apiKey в js/firebase-config.js.';
      default:
        return 'Не удалось войти' + (code ? ' (' + code + ')' : '') + '.';
    }
  }

  window.VIPStore = {
    mode: state.mode,
    state: state,
    init: init,
    watch: watch,
    get: function (c) { return cache[c]; },
    isLoaded: function (c) { return !!loaded[c]; },
    isSynced: isSynced,
    save: save,
    remove: remove,
    batch: batch,
    newId: newId,
    signIn: signIn,
    signOut: signOut,
    loginToEmail: loginToEmail,
    createViewer: createViewer,
    setViewerActive: setViewerActive,
    removeViewer: removeViewer,
    changePassword: changePassword,
    importBackup: importBackup,
    onState: onState,
    authErrorText: authErrorText
  };
})();
