#!/usr/bin/env node
/* ------------------------------------------------------------------
   ВИАЙПИ · свой сервер (без Google и без GitHub).

   Один файл, без внешних библиотек. Нужен только Node.js 18+.
     • отдаёт сайт (папка выше server/);
     • хранит данные в папке data/ (db.json, users.json, sessions.json);
     • вход по логину и паролю (пароли хранятся только в виде scrypt-хэша);
     • роли: персонал (всё) и официант (только просмотр заказов);
     • живая синхронизация между телефонами (SSE);
     • ежедневные копии data/backups/.

   Запуск:      node server/server.js
   Пароль персонала:  node server/server.js --set-staff staff@vip.com
   Настройки (переменные окружения): PORT (по умолчанию 3000), HOST (0.0.0.0),
   DATA_DIR (./data), VIP_STAFF_LOGIN, VIP_STAFF_PASSWORD (только при первом запуске).
------------------------------------------------------------------ */
'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');
var crypto = require('crypto');
var zlib = require('zlib');
var readline = require('readline');

var ROOT = path.resolve(__dirname, '..');
var DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, 'data'));
var PORT = parseInt(process.env.PORT || '3000', 10);
var HOST = process.env.HOST || '0.0.0.0';
var COOKIE = 'vip_sid';
var SESSION_DAYS = 60;
var COLS = ['categories', 'menu', 'orders', 'meta', 'sales'];      /* то, что видит и меняет персонал (sales — продажи для руководителя) */
var VIEW_COLS = ['orders'];                               /* официант видит только заказы */
var MAX_BODY = 12 * 1024 * 1024;
var DEFAULT_STAFF = 'staff@vip.com';

/* ============================== хранилище ============================== */
function ensureDir(d) { try { fs.mkdirSync(d, { recursive: true }); } catch (e) { if (e.code !== 'EEXIST') throw e; } }
ensureDir(DATA_DIR);
ensureDir(path.join(DATA_DIR, 'backups'));

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) {
    if (e.code === 'ENOENT') return fallback;
    /* повреждённый файл не затираем молча — сохраняем рядом и продолжаем с пустым */
    try { fs.renameSync(file, file + '.broken-' + Date.now()); } catch (e2) { }
    console.error('Не удалось прочитать ' + file + ': ' + e.message);
    return fallback;
  }
}
var timers = {};
function writeAtomic(file, obj) {
  var tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, file);
}
function persistLater(key, file, getObj) {
  if (timers[key]) return;
  timers[key] = setTimeout(function () {
    delete timers[key];
    try { writeAtomic(file, getObj()); } catch (e) { console.error('Ошибка записи ' + file + ': ' + e.message); }
  }, 250);
}
function flushAll() {
  Object.keys(timers).forEach(function (k) { clearTimeout(timers[k]); delete timers[k]; });
  try { writeAtomic(F_DB, db); writeAtomic(F_USERS, usersDb); writeAtomic(F_SESS, sessionsToJSON()); } catch (e) { console.error(e.message); }
}

var F_DB = path.join(DATA_DIR, 'db.json');
var F_USERS = path.join(DATA_DIR, 'users.json');
var F_SESS = path.join(DATA_DIR, 'sessions.json');

var db = readJSON(F_DB, {});
COLS.forEach(function (c) { if (!db[c] || typeof db[c] !== 'object' || Array.isArray(db[c])) db[c] = {}; });
var usersDb = readJSON(F_USERS, { users: {} });
if (!usersDb.users) usersDb.users = {};
var sessions = {};            /* sid → { uid, exp } */
(function loadSessions() {
  var s = readJSON(F_SESS, {});
  var now = Date.now();
  Object.keys(s).forEach(function (k) { if (s[k] && s[k].exp > now && usersDb.users[s[k].uid]) sessions[k] = s[k]; });
})();
function sessionsToJSON() { return sessions; }
function saveDb() { persistLater('db', F_DB, function () { return db; }); }
function saveUsers() { persistLater('users', F_USERS, function () { return usersDb; }); }
function saveSessions() { persistLater('sess', F_SESS, sessionsToJSON); }

function dailyBackup() {
  try {
    var d = new Date();
    var name = 'db-' + d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) + '.json';
    var dir = path.join(DATA_DIR, 'backups');
    if (!fs.existsSync(path.join(dir, name))) {
      writeAtomic(path.join(dir, name), db);
      var files = fs.readdirSync(dir).filter(function (f) { return /^db-\d{4}-\d{2}-\d{2}\.json$/.test(f); }).sort();
      while (files.length > 30) { try { fs.unlinkSync(path.join(dir, files.shift())); } catch (e) { break; } }
    }
  } catch (e) { console.error('Копия не создана: ' + e.message); }
}

/* ============================== пароли ============================== */
function hashPass(pass, saltHex) {
  var salt = saltHex ? Buffer.from(saltHex, 'hex') : crypto.randomBytes(16);
  var h = crypto.scryptSync(String(pass), salt, 64, { N: 16384, r: 8, p: 1 });
  return { salt: salt.toString('hex'), hash: h.toString('hex') };
}
function checkPass(user, pass) {
  var h = crypto.scryptSync(String(pass), Buffer.from(user.salt, 'hex'), 64, { N: 16384, r: 8, p: 1 });
  var a = Buffer.from(user.hash, 'hex');
  return a.length === h.length && crypto.timingSafeEqual(a, h);
}
function normLogin(s) { return String(s || '').trim().toLowerCase(); }
function newUid() { return crypto.randomBytes(9).toString('hex'); }
function findByLogin(login) {
  var l = normLogin(login);
  var ids = Object.keys(usersDb.users);
  for (var i = 0; i < ids.length; i++) if (usersDb.users[ids[i]].login === l) return usersDb.users[ids[i]];
  return null;
}
function setStaff(login, pass) {
  login = normLogin(login) || DEFAULT_STAFF;
  var u = findByLogin(login);
  var h = hashPass(pass);
  if (u) { u.salt = h.salt; u.hash = h.hash; u.role = 'staff'; u.active = true; }
  else { var id = newUid(); usersDb.users[id] = { id: id, login: login, name: '', role: 'staff', active: true, salt: h.salt, hash: h.hash, createdAt: Date.now() }; }
  /* смена пароля — старые входы недействительны */
  var uid = (u || findByLogin(login)).id;
  dropSessions(uid, '');
  saveUsers();
}
function staffCount() { return Object.keys(usersDb.users).filter(function (k) { return usersDb.users[k].role === 'staff'; }).length; }

/* ============================== утилиты http ============================== */
function parseCookies(req) {
  var out = {}, h = req.headers.cookie || '';
  h.split(';').forEach(function (p) { var i = p.indexOf('='); if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); });
  return out;
}
function isHttps(req) { return !!req.socket.encrypted || (isLoopback(req.socket.remoteAddress || '') && String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https'); }
function cookieHeader(req, sid, maxAge) {
  return COOKIE + '=' + sid + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + maxAge + (isHttps(req) ? '; Secure' : '');
}
function isLoopback(a) { return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1'; }
function clientIp(req) {
  var ra = req.socket.remoteAddress || '';
  var xf = req.headers['x-forwarded-for'];
  /* заголовку веры нет, если запрос пришёл не от нашего прокси (Caddy/nginx на этом же сервере) */
  if (xf && isLoopback(ra)) return String(xf).split(',')[0].trim() || ra;
  return ra;
}
function sendJSON(res, code, obj, headers) {
  var body = JSON.stringify(obj);
  var h = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(body) };
  if (headers) Object.keys(headers).forEach(function (k) { h[k] = headers[k]; });
  res.writeHead(code, h);
  res.end(body);
}
function readBody(req, res, cb) {
  var size = 0, chunks = [], dead = false;
  req.on('data', function (c) {
    if (dead) return;
    size += c.length;
    if (size > MAX_BODY) { dead = true; sendJSON(res, 413, { error: 'too-large' }); req.destroy(); return; }
    chunks.push(c);
  });
  req.on('end', function () {
    if (dead) return;
    var data = null;
    try { data = chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}; }
    catch (e) { sendJSON(res, 400, { error: 'bad-json' }); return; }
    cb(data);
  });
  req.on('error', function () { });
}
function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function sessionOf(req) {
  var sid = parseCookies(req)[COOKIE];
  if (!sid) return null;
  if (!has(sessions, sid)) return null;
  var s = sessions[sid];
  if (!s || !(s.exp > Date.now())) { delete sessions[sid]; return null; }
  var u = has(usersDb.users, s.uid) ? usersDb.users[s.uid] : null;
  if (!u) { delete sessions[sid]; return null; }
  return { sid: sid, user: u };
}
function publicUser(u) { return { id: u.id, login: u.login, name: u.name || '', role: u.role, active: u.active !== false }; }

/* ============================== вход: защита от подбора ============================== */
var fails = {};   /* ключ → { n, until } */
/* ключ — «адрес|логин»; общий ключ «*|логин» страхует от подмены адреса (мягче: не больше 2 минут) */
function failKey(req, login) { return clientIp(req) + '|' + login; }
function lockLeft(key) {
  var best = 0, now = Date.now();
  [key, '*|' + key.split('|').slice(1).join('|')].forEach(function (k) {
    var f = fails[k];
    if (f && f.until > now) best = Math.max(best, Math.ceil((f.until - now) / 1000));
  });
  return best;
}
function bump(k, limit, cap) {
  var f = fails[k] || (fails[k] = { n: 0, until: 0 });
  f.n++; f.t = Date.now();
  if (f.n >= limit) f.until = Date.now() + Math.min(cap, 30 * Math.pow(2, f.n - limit)) * 1000;
}
function noteFail(key) { bump(key, 6, 900); bump('*|' + key.split('|').slice(1).join('|'), 20, 120); }
function clearFail(key) { delete fails[key]; }
setInterval(function () { var now = Date.now(); Object.keys(fails).forEach(function (k) { if (now - (fails[k].t || 0) > 3600e3) delete fails[k]; }); }, 600e3).unref();

/* ============================== живая связь (SSE) ============================== */
var clients = [];   /* { res, uid, role } */
function docsOf(col) { var o = db[col]; return Object.keys(o).map(function (id) { var d = o[id]; d.id = id; return d; }); }
function viewersList() {
  return Object.keys(usersDb.users).filter(function (k) { return usersDb.users[k].role === 'viewer'; }).map(function (k) {
    var u = usersDb.users[k];
    return { id: u.id, role: 'viewer', active: u.active !== false, name: u.name || '', username: u.login, createdAt: u.createdAt || 0 };
  });
}
function initPayload(u) {
  var cols = {};
  (u.role === 'staff' ? COLS : VIEW_COLS).forEach(function (c) { cols[c] = docsOf(c); });
  if (u.role === 'staff') cols.users = viewersList();
  return { user: publicUser(u), cols: cols, t: Date.now() };
}
function sse(res, event, data) {
  try { res.write('event: ' + event + '\ndata: ' + JSON.stringify(data) + '\n\n'); } catch (e) { }
}
function broadcast(changes, origin) {
  /* changes: [{col, id, doc|null}] */
  clients.forEach(function (c) {
    var u = usersDb.users[c.uid];
    if (!u || u.active === false) return;
    var list = changes.filter(function (ch) { return u.role === 'staff' ? true : (VIEW_COLS.indexOf(ch.col) >= 0); });
    if (list.length) sse(c.res, 'change', { changes: list, origin: origin || '' });
  });
}
function kickSessions(sids, reason) {
  var set = {}; sids.forEach(function (k) { set[k] = 1; });
  clients.slice().forEach(function (c) {
    if (!set[c.sid]) return;
    sse(c.res, 'kick', { reason: reason });
    try { c.res.end(); } catch (e) { }
  });
  clients = clients.filter(function (c) { return !set[c.sid]; });
}
function dropSessions(uid, exceptSid) {
  var gone = [];
  Object.keys(sessions).forEach(function (k) { if (sessions[k].uid === uid && k !== exceptSid) { gone.push(k); delete sessions[k]; } });
  if (gone.length) kickSessions(gone, 'signedout');
  saveSessions();
}
function kickUser(uid, reason) {
  clients.slice().forEach(function (c) {
    if (c.uid !== uid) return;
    sse(c.res, 'kick', { reason: reason });
    try { c.res.end(); } catch (e) { }
  });
  clients = clients.filter(function (c) { return c.uid !== uid; });
}
setInterval(function () { clients.forEach(function (c) { sse(c.res, 'ping', 1); }); }, 20000).unref();

/* ============================== API ============================== */
function csrfOk(req) { return req.headers['x-vip'] === '1'; }
function needUser(req, res, role) {
  var s = sessionOf(req);
  if (!s) { sendJSON(res, 401, { error: 'auth' }); return null; }
  if (s.user.active === false) { sendJSON(res, 403, { error: 'disabled' }); return null; }
  if (role && s.user.role !== role) { sendJSON(res, 403, { error: 'forbidden' }); return null; }
  return s;
}
function validId(id) { return typeof id === 'string' && /^[A-Za-z0-9_\-.:]{1,80}$/.test(id) && id !== '__proto__' && id !== 'constructor' && id !== 'prototype'; }
function validLogin(l) { return /^[a-z0-9_.\-@]{3,40}$/.test(l); }

function api(req, res, url) {
  var p = url.pathname, m = req.method;

  if (p === '/api/ping') return sendJSON(res, 200, { ok: true, t: Date.now() });

  if (p === '/api/session' && m === 'GET') {
    var s = sessionOf(req);
    if (!s) return sendJSON(res, 401, { error: 'auth', setup: staffCount() === 0 });
    return sendJSON(res, 200, { user: publicUser(s.user) });
  }

  if (p === '/api/login' && m === 'POST') {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    return readBody(req, res, function (b) {
      var login = normLogin(b.login), key = failKey(req, login);
      var left = lockLeft(key);
      if (left) return sendJSON(res, 429, { error: 'too-many', wait: left });
      var u = findByLogin(login);
      /* одинаковая работа для неизвестного логина — чтобы не выдавать, какие логины существуют */
      var ok = false;
      if (u) { try { ok = checkPass(u, String(b.password || '')); } catch (e) { ok = false; } }
      else { try { hashPass('x', '00'.repeat(16)); } catch (e) { } }
      if (!ok) { noteFail(key); return sendJSON(res, 401, { error: 'bad-credentials' }); }
      clearFail(key);
      var sid = crypto.randomBytes(32).toString('hex');
      sessions[sid] = { uid: u.id, exp: Date.now() + SESSION_DAYS * 86400e3 };
      saveSessions();
      sendJSON(res, 200, { user: publicUser(u) }, { 'Set-Cookie': cookieHeader(req, sid, SESSION_DAYS * 86400) });
    });
  }

  if (p === '/api/logout' && m === 'POST') {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    var s2 = sessionOf(req);
    if (s2) { delete sessions[s2.sid]; kickSessions([s2.sid], 'signedout'); saveSessions(); }
    return sendJSON(res, 200, { ok: true }, { 'Set-Cookie': cookieHeader(req, '', 0) });
  }

  if (p === '/api/events' && m === 'GET') {
    var s3 = sessionOf(req);
    if (!s3) return sendJSON(res, 401, { error: 'auth' });
    var u3 = s3.user;
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    res.write('retry: 3000\n\n');
    if (u3.active === false) { sse(res, 'kick', { reason: 'disabled' }); return res.end(); }
    sse(res, 'init', initPayload(u3));
    var c = { res: res, uid: u3.id, sid: s3.sid };
    clients.push(c);
    req.on('close', function () { clients = clients.filter(function (x) { return x !== c; }); });
    return;
  }

  if (p === '/api/batch' && m === 'POST') {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    var s4 = needUser(req, res, 'staff'); if (!s4) return;
    return readBody(req, res, function (b) {
      var ops = b && b.ops;
      if (!Array.isArray(ops) || ops.length > 500) return sendJSON(res, 400, { error: 'bad-ops' });
      for (var i = 0; i < ops.length; i++) {
        var o = ops[i];
        if (!o || COLS.indexOf(o.col) < 0 || !validId(o.id)) return sendJSON(res, 400, { error: 'bad-op' });
        if (!o.del && (!o.data || typeof o.data !== 'object' || Array.isArray(o.data))) return sendJSON(res, 400, { error: 'bad-op' });
      }
      var changes = [];
      ops.forEach(function (o) {
        if (o.del) { delete db[o.col][o.id]; changes.push({ col: o.col, id: o.id, doc: null }); }
        else {
          var rec = o.data; delete rec.id;
          db[o.col][o.id] = rec;
          var out = {}; Object.keys(rec).forEach(function (k) { out[k] = rec[k]; }); out.id = o.id;
          changes.push({ col: o.col, id: o.id, doc: out });
        }
      });
      saveDb();
      broadcast(changes, String(req.headers['x-client'] || ''));
      sendJSON(res, 200, { ok: true, n: ops.length });
    });
  }

  /* ---- официанты (только персонал) ---- */
  if (p === '/api/users' && m === 'POST') {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    var s5 = needUser(req, res, 'staff'); if (!s5) return;
    return readBody(req, res, function (b) {
      var login = normLogin(b.username), pass = String(b.password || '');
      if (!validLogin(login)) return sendJSON(res, 400, { error: 'bad-login' });
      if (pass.length < 6) return sendJSON(res, 400, { error: 'weak-password' });
      if (findByLogin(login)) return sendJSON(res, 409, { error: 'login-taken' });
      var h = hashPass(pass), id = newUid();
      usersDb.users[id] = { id: id, login: login, name: String(b.name || '').trim().slice(0, 80), role: 'viewer', active: true, salt: h.salt, hash: h.hash, createdAt: Date.now() };
      saveUsers();
      broadcastUsers();
      sendJSON(res, 200, { uid: id, username: login });
    });
  }
  var mu = /^\/api\/users\/([A-Za-z0-9_\-]{1,40})$/.exec(p);
  if (mu && (m === 'PATCH' || m === 'DELETE')) {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    var s6 = needUser(req, res, 'staff'); if (!s6) return;
    var target = has(usersDb.users, mu[1]) ? usersDb.users[mu[1]] : null;
    if (!target || target.role !== 'viewer') return sendJSON(res, 404, { error: 'not-found' });
    if (m === 'DELETE') {
      delete usersDb.users[target.id];
      kickUser(target.id, 'removed');       /* сначала сообщаем причину, потом закрываем входы */
      dropSessions(target.id, '');
      saveUsers();
      broadcastUsers();
      return sendJSON(res, 200, { ok: true });
    }
    return readBody(req, res, function (b) {
      if (typeof b.active === 'boolean') {
        target.active = b.active;
        if (!b.active) kickUser(target.id, 'disabled');
      }
      if (typeof b.name === 'string') target.name = b.name.trim().slice(0, 80);
      saveUsers(); broadcastUsers();
      sendJSON(res, 200, { ok: true });
    });
  }

  if (p === '/api/password' && m === 'POST') {
    if (!csrfOk(req)) return sendJSON(res, 403, { error: 'csrf' });
    var s7 = needUser(req, res); if (!s7) return;
    return readBody(req, res, function (b) {
      var key = failKey(req, s7.user.login);
      if (lockLeft(key)) return sendJSON(res, 429, { error: 'too-many', wait: lockLeft(key) });
      if (!checkPass(s7.user, String(b.oldPassword || ''))) { noteFail(key); return sendJSON(res, 401, { error: 'bad-credentials' }); }
      var np = String(b.newPassword || '');
      if (np.length < 6) return sendJSON(res, 400, { error: 'weak-password' });
      var h = hashPass(np);
      s7.user.salt = h.salt; s7.user.hash = h.hash;
      /* остальные устройства разлогиниваются, это — остаётся */
      dropSessions(s7.user.id, s7.sid);
      saveUsers();
      sendJSON(res, 200, { ok: true });
    });
  }

  sendJSON(res, 404, { error: 'not-found' });
}
function broadcastUsers() {
  clients.forEach(function (c) {
    var u = usersDb.users[c.uid];
    if (u && u.role === 'staff') sse(c.res, 'users', { users: viewersList() });
  });
}

/* Резервная копия приложения: { app:'vip-restobar', categories:[], menu:[], orders:[] } */
function importBackup(b) {
  if (!b || typeof b !== 'object') return null;
  var counts = {}, any = false, changes = [];
  ['categories', 'menu', 'orders', 'sales'].forEach(function (c) {
    if (!Array.isArray(b[c])) return;
    any = true; counts[c] = 0;
    b[c].forEach(function (d) {
      if (!d || typeof d !== 'object' || !validId(String(d.id))) return;
      var rec = JSON.parse(JSON.stringify(d)); var id = String(rec.id); delete rec.id;
      db[c][id] = rec; counts[c]++;
      var out = JSON.parse(JSON.stringify(rec)); out.id = id;
      changes.push({ col: c, id: id, doc: out });
    });
  });
  if (!any) return null;
  saveDb();
  broadcast(changes, '');
  return counts;
}

/* ============================== статические файлы ============================== */
var TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.txt': 'text/plain; charset=utf-8'
};
var COMPRESS = { '.html': 1, '.js': 1, '.css': 1, '.json': 1, '.webmanifest': 1, '.svg': 1, '.txt': 1 };
var PUBLIC_TOP = { 'index.html': 1, 'net-check.html': 1, 'sw.js': 1, 'manifest.webmanifest': 1, 'version.json': 1, 'css': 1, 'js': 1, 'assets': 1 };
var gzCache = {};

var VIRTUAL_CONFIG = "/* создано сервером: приложение работает со своим сервером, а не с Firebase */\n" +
  "window.VIP_BACKEND = 'self';\nwindow.FIREBASE_CONFIG = {};\n";

function serveStatic(req, res, url) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  var rel;
  try { rel = decodeURIComponent(url.pathname); } catch (e) { res.writeHead(400); return res.end(); }
  if (rel.indexOf('\0') >= 0) { res.writeHead(400); return res.end(); }
  if (rel === '/' || rel === '') rel = '/index.html';
  var ext = path.extname(rel).toLowerCase();

  var buf, mtime, etag;
  if (rel === '/js/firebase-config.js') {
    buf = Buffer.from(VIRTUAL_CONFIG, 'utf8'); mtime = 0;
    etag = '"cfg-self"';
  } else {
    var parts = rel.split('/').filter(Boolean);
    if (!parts.length || !has(PUBLIC_TOP, parts[0]) || parts.some(function (x) { return x === '..' || x.charAt(0) === '.'; })) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found');
    }
    var file = path.join(ROOT, parts.join(path.sep));
    if (file.indexOf(ROOT + path.sep) !== 0) { res.writeHead(404); return res.end(); }
    var st;
    try { st = fs.statSync(file); } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
    if (!st.isFile()) { res.writeHead(404); return res.end(); }
    mtime = st.mtimeMs;
    etag = '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"';
    buf = null;
    var h0 = { 'ETag': etag };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h0); return res.end(); }
    try { buf = fs.readFileSync(file); } catch (e) { res.writeHead(404); return res.end(); }
  }
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, { ETag: etag }); return res.end(); }

  var headers = {
    'Content-Type': TYPES[ext] || 'application/octet-stream',
    'ETag': etag,
    'Cache-Control': 'no-cache',               /* каждый раз проверяем версию (304, если не менялась) */
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin'
  };
  if (ext === '.html') headers['X-Frame-Options'] = 'SAMEORIGIN';
  if (rel === '/sw.js') headers['Service-Worker-Allowed'] = '/';
  var out = buf;
  if (COMPRESS[ext] && /\bgzip\b/.test(req.headers['accept-encoding'] || '') && buf.length > 600) {
    var k = rel + '|' + etag;
    if (!gzCache[k]) { if (Object.keys(gzCache).length > 120) gzCache = {}; gzCache[k] = zlib.gzipSync(buf, { level: 9 }); }
    out = gzCache[k];
    headers['Content-Encoding'] = 'gzip';
    headers['Vary'] = 'Accept-Encoding';
  }
  headers['Content-Length'] = out.length;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') return res.end();
  res.end(out);
}

/* ============================== сервер ============================== */
var server = http.createServer(function (req, res) {
  var url;
  try { url = new URL(req.url, 'http://x'); } catch (e) { res.writeHead(400); return res.end(); }
  try {
    if (url.pathname.indexOf('/api/') === 0) return api(req, res, url);
    serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) { try { sendJSON(res, 500, { error: 'server' }); } catch (e2) { } }
    else { try { res.end(); } catch (e3) { } }
  }
});
server.keepAliveTimeout = 65000;
server.headersTimeout = 70000;

/* ============================== командная строка ============================== */
function ask(question, hidden, cb) {
  var rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  if (hidden) {
    rl._writeToOutput = function (s) { if (s.indexOf(question) === 0) rl.output.write(s); else rl.output.write(/[\r\n]/.test(s) ? s : '*'); };
  }
  rl.question(question, function (a) { rl.close(); if (hidden) process.stdout.write('\n'); cb(a); });
}
function cli() {
  var args = process.argv.slice(2);
  var i = args.indexOf('--set-staff');
  if (i >= 0) {
    var login = args[i + 1] && args[i + 1].charAt(0) !== '-' ? args[i + 1] : DEFAULT_STAFF;
    var envPass = process.env.VIP_STAFF_PASSWORD;
    var done = function (pass) {
      if (!pass || pass.length < 6) { console.error('Пароль должен быть не короче 6 символов.'); process.exit(1); }
      setStaff(login, pass); flushAll();
      console.log('Готово: пароль для «' + normLogin(login) + '» установлен.');
      process.exit(0);
    };
    if (envPass) return done(envPass);
    return ask('Новый пароль персонала: ', true, done);
  }
  var j = args.indexOf('--import');
  if (j >= 0) {
    var f = args[j + 1];
    if (!f) { console.error('Укажите файл: node server/server.js --import vip-backup.json'); process.exit(1); }
    var data = readJSON(path.resolve(f), null);
    var r = importBackup(data);
    if (!r) { console.error('Файл не похож на резервную копию приложения.'); process.exit(1); }
    flushAll();
    console.log('Импортировано: ' + Object.keys(r).map(function (k) { return k + ' — ' + r[k]; }).join(', '));
    process.exit(0);
  }
  if (args.indexOf('--help') >= 0 || args.indexOf('-h') >= 0) {
    console.log('node server/server.js                       — запустить сервер\n' +
      'node server/server.js --set-staff [логин]    — задать пароль персонала (по умолчанию ' + DEFAULT_STAFF + ')\n' +
      'node server/server.js --import файл.json     — загрузить резервную копию приложения');
    process.exit(0);
  }
  return false;
}
if (cli() !== false) { /* команды завершают процесс сами */ }

function start() {
  /* первый запуск: пароль персонала из окружения */
  if (staffCount() === 0 && process.env.VIP_STAFF_PASSWORD) {
    setStaff(process.env.VIP_STAFF_LOGIN || DEFAULT_STAFF, process.env.VIP_STAFF_PASSWORD);
    console.log('Создан аккаунт персонала: ' + normLogin(process.env.VIP_STAFF_LOGIN || DEFAULT_STAFF));
  }
  if (staffCount() === 0) {
    console.log('\n!!! Пароль персонала ещё не задан. Выполните:\n    node server/server.js --set-staff ' + DEFAULT_STAFF + '\n');
  }
  dailyBackup();
  setInterval(dailyBackup, 6 * 3600e3).unref();
  server.listen(PORT, HOST, function () {
    console.log('ВИАЙПИ-сервер запущен  (данные: ' + DATA_DIR + ')');
    console.log('  на этом компьютере:  http://localhost' + (PORT === 80 ? '' : ':' + PORT));
    if (HOST === '0.0.0.0') {
      try {
        var nets = require('os').networkInterfaces();
        Object.keys(nets).forEach(function (n) {
          (nets[n] || []).forEach(function (a) {
            if (a.family === 'IPv4' && !a.internal) console.log('  с телефонов в этой сети:  http://' + a.address + (PORT === 80 ? '' : ':' + PORT));
          });
        });
      } catch (e) { }
    }
  });
}
if (process.argv.slice(2).every(function (a) { return a.charAt(0) !== '-'; }) || process.argv.indexOf('--serve') >= 0) start();

function shutdown() { try { flushAll(); } catch (e) { } process.exit(0); }
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('uncaughtException', function (e) { console.error('Ошибка:', e); });
