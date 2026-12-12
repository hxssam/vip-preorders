/* ------------------------------------------------------------------
   ВИАЙПИ РЕСТОБАР — приём предварительных заказов
   Журнал · Новый заказ (бланк) · Меню · Печать в PDF
------------------------------------------------------------------ */
(function () {
  'use strict';

  const Store = window.VIPStore;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const viewEl = $('#view');

  /* =============================== иконки =============================== */
  const ICON = {
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    list: '<path d="M9 5h11M9 12h11M9 19h11"/><path d="M4 5h.01M4 12h.01M4 19h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    warn: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5"/><path d="M12 3v12"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    back: '<path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    cloud: '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6"/>',
    chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
    chevl: '<path d="M15 18l-6-6 6-6"/>',
    chevr: '<path d="M9 18l6-6-6-6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    play: '<path d="M7 4.5v15l12-7.5Z"/>',
    dice: '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
    zin: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v6M8 11h6"/>',
    zout: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8 11h6"/>'
  };
  const ic = (n, cls) =>
    '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[n] || '') + '</svg>';

  /* ============================== утилиты =============================== */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    const n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.'));
    return isFinite(n) ? n : 0;
  };
  const round2 = n => Math.round(n * 100) / 100;
  const fmt = n => round2(num(n)).toLocaleString('ru-RU', { maximumFractionDigits: 2 });
  const money = n => fmt(n) + ' ₽';
  const p2 = n => String(n).padStart(2, '0');
  const pad = (n, l) => String(num(n) | 0).padStart(l || 4, '0');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  const parseISO = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  const toISO = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const addDays = (iso, n) => { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); };
  const fmtDate = s => { const d = parseISO(s); return d ? p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear() : ''; };
  const weekday = s => { const d = parseISO(s); return d ? d.toLocaleDateString('ru-RU', { weekday: 'long' }) : ''; };
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const fmtDateLong = s => { const d = parseISO(s); return d ? d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.?$/, '') : ''; };
  const fmtShort = s => { const d = parseISO(s); return d ? d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' }) : ''; };
  const dayLabel = s => {
    if (!s) return 'Без даты';
    const t = todayISO();
    if (s === t) return 'Сегодня';
    if (s === addDays(t, 1)) return 'Завтра';
    if (s === addDays(t, -1)) return 'Вчера';
    return cap(weekday(s));
  };
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } };
  const lsDel = k => { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } };
  const clone = o => JSON.parse(JSON.stringify(o));

  const APP_VERSION = '2026-12-12a';   /* держать в одном значении с version.json */
  const BUILD_DATE = '2026-11-25';     /* часы устройства «раньше» этой даты считаются неверными */
  const AUTO_DEFAULT = 3;              /* автоудаление: дней после даты заказа */

  const STATUS = { new: 'Новый', confirmed: 'Подтверждён', done: 'Выполнен', cancelled: 'Отменён' };
  const stPill = s => '<span class="st st-' + (STATUS[s] ? s : 'new') + '">' + esc(STATUS[s] || STATUS.new) + '</span>';

  /* ============================ состояние ============================== */
  const S = {
    cats: [], menu: [], orders: [], meta: [], sales: [],
    sm: '', salesOkUntil: 0,
    view: '', appShown: false, pendingRoute: false, seedChecked: false, bannerOff: false,
    draft: null, dirty: false, lastHash: '',
    f: { q: '', range: 'all', status: '', limit: 24 },
    mCat: 'all', mQ: '',
    pCat: 'all', pQ: '', pTimes: {},
    deferred: false
  };

  const catsSorted = () => S.cats.slice().sort((a, b) => (num(a.sort) - num(b.sort)) || String(a.name).localeCompare(String(b.name), 'ru'));
  const catName = id => { const c = S.cats.find(x => x.id === id); return c ? c.name : 'Без категории'; };
  function menuSorted() {
    const order = {};
    catsSorted().forEach((c, i) => { order[c.id] = i; });
    const o = id => (order[id] == null ? 999 : order[id]);
    return S.menu.slice().sort((a, b) => (o(a.cat) - o(b.cat)) || (num(a.sort) - num(b.sort)) || String(a.name).localeCompare(String(b.name), 'ru'));
  }
  const nextNo = () => S.orders.reduce((m, o) => Math.max(m, num(o.no)), 0) + 1;
  const userLabel = () => (Store.state.user && Store.state.user.email) || 'local';

  /* ============================ расчёты ================================ */
  const lineSum = l => round2(num(l.qty) * num(l.price));
  const totals = lines => {
    let q = 0, s = 0;
    lines.forEach(l => { q += num(l.qty); s += lineSum(l); });
    return { qty: round2(q), sum: round2(s) };
  };
  /* «Подача» — время, к которому гость хочет получить блюдо (ЧЧ:ММ). Старые значения-цифры (1, 2…) игнорируются. */
  function normServe(v) {
    const m = /^\s*(\d{1,2})\s*[:.\-]\s*(\d{2})\s*$/.exec(String(v == null ? '' : v));
    if (!m) return '';
    const h = +m[1], mi = +m[2];
    return h > 23 || mi > 59 ? '' : String(h).padStart(2, '0') + ':' + m[2];
  }
  /* ввод времени «как на кассе»: набираете 1930 → 19:30 (24 часа, без AM/PM и системных пикеров) */
  function typeTime(raw) {
    let d = String(raw == null ? '' : raw).replace(/\D/g, '').slice(0, 4);
    if (d.length >= 2 && +d.slice(0, 2) > 23) d = d[0] === '2' ? '2' + d.slice(2) : ('0' + d).slice(0, 4);   /* 930 → 09:30; 24 → 2 */
    return d.length > 2 ? d.slice(0, 2) + ':' + d.slice(2) : d;
  }
  /* итоговое значение при выходе из поля: {v:'19:00'} | {v:'', bad:true} */
  function finishTime(raw) {
    const t = typeTime(raw);
    if (!t) return { v: '' };
    let h, m;
    if (t.length === 1) return { v: '', bad: true };   /* «8» — это 08:00 или 20:00? не гадаем: просим ввести полностью */
    if (t.length <= 2) { h = +t; m = 0; }
    else { h = +t.slice(0, 2); const ms = t.slice(3); m = ms.length === 1 ? (+ms <= 5 ? +ms * 10 : +ms) : +ms; }
    if (h > 23 || m > 59) return { v: '', bad: true };
    return { v: String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') };
  }
  const TIME_ERR = 'Введите время полностью, например 19:30 (от 00:00 до 23:59)';
  const serveOf = l => normServe(l && l.serve != null ? l.serve : (l ? l.course : ''));
  const serveMin = l => { const t = serveOf(l); return t ? (+t.slice(0, 2)) * 60 + (+t.slice(3)) : 99999; };
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11) ? a : ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) ? b : c;
  const posWord = n => plural(n, 'позиция', 'позиции', 'позиций');
  /* позиции с названием, но без времени подачи */
  const noTimeLines = lines => (lines || []).filter(l => String(l.name || '').trim() && !serveOf(l));
  /* Порядок в бланке: 1) время подачи (раньше — выше); 2) при одинаковом времени — по меню: категории друг за другом
     (холодные закуски, салаты, горячее…), внутри категории — как в меню; 3) остальное — в порядке ввода.
     Место блюда в меню запоминается в самой строке заказа (mr), поэтому у официантов, у которых меню нет, бланк тот же. */
  const NO_RANK = 99999;
  const nameKey = v => String(v == null ? '' : v).trim().toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ');
  function menuRanks() {
    const byId = {}, byName = {};
    menuSorted().forEach((m, i) => { byId[m.id] = i; const k = nameKey(m.name); if (k && byName[k] == null) byName[k] = i; });
    return { byId, byName };
  }
  function liveRank(l, mr) {
    if (l.mid && mr.byId[l.mid] != null) return mr.byId[l.mid];
    const k = nameKey(l.name);
    return k && mr.byName[k] != null ? mr.byName[k] : null;
  }
  const savedRank = l => (l && l.mr != null && l.mr !== '' && isFinite(+l.mr) && +l.mr >= 0 ? +l.mr : null);
  /* preferSaved: бланк показываем так, как он был сохранён; при сохранении берём свежий порядок меню */
  function lineRank(l, mr, preferSaved) {
    const a = savedRank(l), b = liveRank(l, mr);
    const r = preferSaved ? (a != null ? a : b) : (b != null ? b : a);
    return r == null ? NO_RANK : r;
  }
  function sortedLines(lines) {
    const mr = menuRanks();
    return lines.map((l, i) => ({ l, i, t: serveMin(l), r: lineRank(l, mr, true) }))
      .sort((a, b) => (a.t - b.t) || (a.r - b.r) || (a.i - b.i)).map(x => x.l);
  }
  function normOrder(o) {
    return Object.assign({ no: 0, date: '', time: '', name: '', phone: '', table: '', guests: '', prepay: 0, notes: '', status: 'new', accepted: '', acceptedBy: '' },
      o, { lines: Array.isArray(o.lines) ? o.lines : [] });
  }

  /* ======================= БЛАНК (HTML листа A4) ======================== */
  const CONSENT = 'Даю согласие на обработку, хранение и передачу третьим лицам личных данных в целях осуществления необходимых мер безопасности и требований заведения';
  const MIN_ROWS = 20;

  const nb = s => esc(s) || '&nbsp;';

  function sheetHTML(src, opts) {
    const o = normOrder(src);
    const lines = sortedLines(o.lines).filter(l => String(l.name || '').trim());
    const tot = totals(lines);
    const prepay = num(o.prepay);

    let used = 0;
    lines.forEach(l => { used += Math.max(1, Math.ceil(String(l.name || '').length / 62)) + (l.note ? 0.45 : 0); });
    const emptyRows = Math.max(0, MIN_ROWS - Math.ceil(used));

    const rows = lines.map(l => {
      const q = num(l.qty);
      return '<tr><td class="c tm">' + esc(serveOf(l)) + '</td>' +
        '<td class="n"><div class="nm">' + esc(l.name) + '</div>' + (l.note ? '<div class="nt">' + esc(l.note) + '</div>' : '') + '</td>' +
        '<td class="c">' + esc(fmt(q)) + '</td>' +
        '<td class="p">' + esc(money(lineSum(l))) + (q !== 1 ? '<span class="pu">' + esc(fmt(q)) + ' × ' + esc(fmt(l.price)) + '</span>' : '') + '</td></tr>';
    }).join('') + '<tr><td></td><td></td><td></td><td></td></tr>'.repeat(emptyRows);

    const dateTxt = o.date ? fmtDate(o.date) + ' · ' + weekday(o.date) : '';
    const noTxt = o.no ? pad(o.no) : '';

    return '<div class="sheet' + (opts && opts.fit ? ' pf' : '') + '">' +
      '<img class="sh-wm" src="assets/logo-print.png" alt="">' +
      '<div class="sh-head"><img class="sh-logo" src="assets/logo-print.png" alt="ВИАЙПИ">' +
      '<div class="sh-title">Бланк предварительного заказа<br>рестобара «ВИАЙПИ»</div>' +
      '<div class="sh-no">' + (noTxt ? '<small>Заказ №</small><b>' + esc(noTxt) + '</b>' : '') + '</div></div>' +
      '<div class="sh-fields">' +
      '<div class="sh-row"><div class="f"><label>Дата</label><span class="v">' + nb(dateTxt) + '</span></div></div>' +
      '<div class="sh-row"><div class="f"><label>ФИО</label><span class="v">' + nb(o.name) + '</span></div></div>' +
      '<div class="sh-row"><div class="f"><label>№ телефона</label><span class="v">' + nb(o.phone) + '</span></div>' +
      '<div class="f w-stol"><label>Стол №</label><span class="v">' + nb(o.table) + '</span></div></div>' +
      '<div class="sh-row"><div class="f w-gost"><label>Кол-во гостей</label><span class="v">' + nb(o.guests) + '</span></div>' +
      '<div class="f w-time"><label>Время заказа</label><span class="v">' + nb(o.time) + '</span></div>' +
      '<div class="f"><label>Предоплата</label><span class="v">' + (prepay > 0 ? esc(money(prepay)) : '&nbsp;') + '</span></div></div>' +
      '</div>' +
      '<table class="sh-table"><colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"></colgroup>' +
      '<thead><tr><th>Подача</th><th>Наименование</th><th>Кол-во</th><th>Цена</th></tr></thead><tbody>' + rows +
      '<tr class="tot"><td class="lbl" colspan="2">Итого</td><td class="c">' + (lines.length ? esc(fmt(tot.qty)) : '') + '</td><td class="p">' + (lines.length ? esc(money(tot.sum)) : '') + '</td></tr>' +
      '</tbody></table>' +
      '<div class="sh-notes"><label>Примечания / пожелания гостей</label><div class="v">' + esc(o.notes) + '</div></div>' +
      (prepay > 0 ? '<p class="sh-sum2">Предоплата: <b>' + esc(money(prepay)) + '</b> &nbsp;·&nbsp; К доплате: <b>' + esc(money(Math.max(0, tot.sum - prepay))) + '</b></p>' : '') +
      '<div class="sh-foot">' +
      '<div class="f"><label>Итог:</label><span class="v">' + (lines.length ? esc(money(tot.sum)) : '&nbsp;') + '</span></div>' +
      '<div class="f"><label>Дата принятия</label><span class="v">' + nb(fmtDate(o.accepted)) + '</span></div>' +
      '<div class="f"><label>Принял</label><span class="v">' + nb(o.acceptedBy) + '</span></div></div>' +
      '<p class="sh-consent">' + esc(CONSENT) + ' <span class="sig"></span></p>' +
      '</div>';
  }

  /* ====================== бланк → картинка (WhatsApp, Telegram, ВК) ====================== */
  function sheetModel(src) {
    const o = normOrder(src);
    const lines = sortedLines(o.lines).filter(l => String(l.name || '').trim());
    const tot = totals(lines), prepay = num(o.prepay);
    return {
      no: o.no ? pad(o.no) : '',
      date: o.date ? fmtDate(o.date) + ' · ' + weekday(o.date) : '',
      name: String(o.name || ''), phone: String(o.phone || ''), table: String(o.table || ''),
      guests: String(o.guests || ''), time: String(o.time || ''), prepay: prepay > 0 ? money(prepay) : '',
      rows: lines.map(l => {
        const q = num(l.qty);
        return { serve: serveOf(l), name: String(l.name), note: String(l.note || ''), qty: fmt(q), price: money(lineSum(l)), unit: q !== 1 ? fmt(q) + ' × ' + fmt(l.price) : '' };
      }),
      totQty: lines.length ? fmt(tot.qty) : '', totSum: lines.length ? money(tot.sum) : '',
      notes: String(o.notes || ''),
      sum2: prepay > 0 ? [['Предоплата: ', 0], [money(prepay), 1], ['  ·  К доплате: ', 0], [money(Math.max(0, tot.sum - prepay)), 1]] : null,
      footTotal: lines.length ? money(tot.sum) : '', accepted: o.accepted ? fmtDate(o.accepted) : '', acceptedBy: String(o.acceptedBy || '')
    };
  }
  function shareFileName(n) {
    return ('Бланк_' + pad(n.no) + (n.name ? '_' + n.name : '')).replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 60) + '.png';
  }
  function openShare(o) {
    const n = normOrder(o);
    const title = 'Бланк предварительного заказа №' + pad(n.no);
    const summary = [title, n.name, n.date ? fmtDate(n.date) + (n.time ? ' ' + n.time : '') : '', n.table ? 'Стол ' + n.table : ''].filter(Boolean).join(' · ');
    const m = openModal('<h3>Поделиться бланком</h3>' +
      '<div class="share-prev" id="shPrev"><span class="share-wait">Готовлю изображение…</span></div>' +
      '<div class="share-btns" id="shBtns"></div><p class="share-hint" id="shHint"></p>' +
      '<div class="modal-actions"><button type="button" class="btn" id="shClose">Закрыть</button></div>', 'share');
    $('#shClose', m).onclick = closeModal;
    if (!window.VIPShare) { $('#shPrev', m).textContent = 'Модуль изображения не загружен — обновите страницу.'; return; }
    window.VIPShare.render(sheetModel(n)).then(res => {
      if (!$('#shPrev')) return;                                  /* окно уже закрыли */
      const blob = res.blob, url = URL.createObjectURL(blob), fname = shareFileName(n);
      const file = typeof File === 'function' ? new File([blob], fname, { type: 'image/png' }) : null;
      let canNative = false;
      try { canNative = !!(file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canNative = false; }
      const canCopy = !!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem);
      const touch = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
      $('#shPrev').innerHTML = '<img alt="Бланк заказа" src="' + url + '">';
      $('#shBtns').innerHTML =
        (canNative ? '<button type="button" class="btn primary big" id="shNative">' + ic('share') + '<span>Поделиться…</span></button>' : '') +
        '<div class="row"><button type="button" class="btn" id="shDl">' + ic('download') + '<span>Скачать PNG</span></button>' +
        (canCopy ? '<button type="button" class="btn" id="shCopy">' + ic('copy') + '<span>Копировать</span></button>' : '') + '</div>' +
        (!touch ? '<div class="row msg-row">' +
          '<a class="btn msgr" style="--c:#25d366" id="shWa" href="https://web.whatsapp.com/" target="_blank" rel="noopener"><i></i>WhatsApp</a>' +
          '<a class="btn msgr" style="--c:#2aabee" id="shTg" href="https://web.telegram.org/a/" target="_blank" rel="noopener"><i></i>Telegram</a>' +
          '<a class="btn msgr" style="--c:#0077ff" id="shVk" href="https://vk.com/im" target="_blank" rel="noopener"><i></i>ВКонтакте</a></div>' : '');
      $('#shHint').textContent = touch
        ? (canNative ? 'Нажмите «Поделиться» и выберите WhatsApp, Telegram или ВК — бланк уйдёт картинкой.' : 'Скачайте изображение и отправьте его из галереи.')
        : 'Кнопки мессенджеров открывают чат, а изображение копируется автоматически: в чате нажмите ⌘V (Ctrl+V).';
      const copyImg = quiet => {
        if (!canCopy) return Promise.resolve(false);
        return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
          .then(() => { if (!quiet) toast('Изображение скопировано — вставьте его в чат (⌘V / Ctrl+V)', 'ok'); return true; })
          .catch(() => { if (!quiet) toast('Не удалось скопировать. Нажмите «Скачать PNG».', 'err'); return false; });
      };
      if (canNative) $('#shNative').onclick = () => {
        navigator.share({ files: [file], title: title, text: summary }).catch(err => {
          if (err && err.name !== 'AbortError') toast('Не удалось открыть «Поделиться». Нажмите «Скачать PNG».', 'err');
        });
      };
      $('#shDl').onclick = () => {
        const a = document.createElement('a');
        a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
        toast('Изображение сохранено', 'ok');
      };
      if (canCopy) $('#shCopy').onclick = () => copyImg(false);
      ['#shWa', '#shTg', '#shVk'].forEach(sel => { const el = $(sel); if (el) el.addEventListener('click', () => { copyImg(true).then(ok => { if (ok) toast('Изображение скопировано — вставьте в чат (⌘V / Ctrl+V)', 'ok'); }); }); });
    }).catch(() => { const p = $('#shPrev'); if (p) p.textContent = 'Не удалось создать изображение. Обновите страницу и попробуйте снова.'; });
  }

  /* ========================= увеличение бланка ========================== */
  /* Полноэкранный просмотр: бланк рисуется векторно (текст чёткий при любом масштабе).
     Щипок двумя пальцами, двойное касание, колесо мыши, перетаскивание; «Назад» на телефоне закрывает окно. */
  function openZoom(o, fromList) {
    closeZoom(true);
    const n = normOrder(o);
    const el = document.createElement('div');
    el.className = 'zoom';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Бланк заказа № ' + pad(n.no));
    el.innerHTML =
      '<div class="zoom-bar">' +
      '<button type="button" class="zbtn" data-z="close" aria-label="Закрыть">' + ic('x') + '</button>' +
      '<div class="zoom-title"><b>№ ' + esc(pad(n.no)) + '</b><span>' + esc(n.name || 'Без имени') + '</span></div>' +
      '<div class="zoom-tools">' +
      '<button type="button" class="zbtn" data-z="out" aria-label="Уменьшить">' + ic('zout') + '</button>' +
      '<button type="button" class="zpct" data-z="fit" id="zPct" title="Вписать в экран" aria-label="Вписать в экран">100%</button>' +
      '<button type="button" class="zbtn" data-z="in" aria-label="Увеличить">' + ic('zin') + '</button>' +
      '</div></div>' +
      '<div class="zoom-stage" id="zStage"><div class="zoom-pan" id="zPan">' + sheetHTML(n) + '</div></div>' +
      '<div class="zoom-foot">' +
      (fromList ? '<button type="button" class="btn" data-z="open">' + ic('file') + '<span>Открыть заказ</span></button>' : '') +
      '<button type="button" class="btn" data-z="dl" disabled>' + ic('download') + '<span>Скачать</span></button>' +
      '<button type="button" class="btn primary" data-z="share" disabled>' + ic('share') + '<span>Поделиться</span></button>' +
      '</div>' +
      '<div class="zoom-tip" id="zTip">Двойное касание — приблизить · двумя пальцами — масштаб</div>';
    document.body.appendChild(el);
    document.body.classList.add('zoom-open');

    const stage = $('#zStage', el), pan = $('#zPan', el), pct = $('#zPct', el), sheet = pan.firstElementChild;
    const st = { s: 1, x: 0, y: 0, fit: 1, max: 4 };
    let W = 0, H = 0, sw = 794, sh = 1123;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const clampPos = () => {
      const cw = sw * st.s, ch = sh * st.s;
      st.x = cw <= W ? (W - cw) / 2 : clamp(st.x, W - cw, 0);
      st.y = ch <= H ? (H - ch) / 2 : clamp(st.y, H - ch, 0);
    };
    let raf = 0;
    const apply = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        pan.style.transform = 'translate(' + st.x.toFixed(2) + 'px,' + st.y.toFixed(2) + 'px) scale(' + st.s.toFixed(4) + ')';
        pct.textContent = Math.round(st.s / st.fit * 100) + '%';
      });
    };
    const measure = keep => {
      const rel = keep ? st.s / st.fit : 1;
      W = stage.clientWidth; H = stage.clientHeight;
      sw = sheet.offsetWidth || 794; sh = sheet.offsetHeight || 1123;
      const f = Math.min((W - 16) / sw, (H - 16) / sh);
      st.fit = isFinite(f) && f > 0 ? f : 1;
      st.max = Math.max(4, st.fit * 6);
      st.s = clamp(st.fit * rel, st.fit, st.max);
      if (!keep) { st.x = 0; st.y = 0; }
      clampPos(); apply();
    };
    const zoomAt = (cx, cy, ns) => {
      ns = clamp(ns, st.fit, st.max);
      const k = ns / st.s;
      st.x = cx - (cx - st.x) * k; st.y = cy - (cy - st.y) * k; st.s = ns;
      clampPos(); apply();
    };
    const rectOf = () => stage.getBoundingClientRect();
    const dblTarget = () => Math.min(st.max, Math.max(st.fit * 2.5, 1.2));
    const toggleAt = (cx, cy) => zoomAt(cx, cy, st.s < st.fit * 1.5 ? dblTarget() : st.fit);

    /* ---- жесты ---- */
    const ptrs = new Map();
    let drag = null, pinch = null, lastTap = null;
    const hideTip = () => { const t = $('#zTip', el); if (t) t.classList.add('off'); };
    stage.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      hideTip();
      if (ptrs.size === 1) drag = { x0: e.clientX, y0: e.clientY, tx: st.x, ty: st.y, moved: false, t: Date.now() };
      else if (ptrs.size === 2) {
        const a = Array.from(ptrs.values()), r = rectOf();
        const mx = (a[0].x + a[1].x) / 2 - r.left, my = (a[0].y + a[1].y) / 2 - r.top;
        pinch = { d0: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, s0: st.s, cx: (mx - st.x) / st.s, cy: (my - st.y) / st.s };
        drag = null;
      }
    });
    stage.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size >= 2 && pinch) {
        const a = Array.from(ptrs.values()), r = rectOf();
        const d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1;
        const mx = (a[0].x + a[1].x) / 2 - r.left, my = (a[0].y + a[1].y) / 2 - r.top;
        st.s = clamp(pinch.s0 * d / pinch.d0, st.fit * 0.85, st.max * 1.15);
        st.x = mx - pinch.cx * st.s; st.y = my - pinch.cy * st.s;
        clampPos(); apply();
      } else if (drag) {
        const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
        if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;
        if (drag.moved) { st.x = drag.tx + dx; st.y = drag.ty + dy; clampPos(); apply(); }
      }
    });
    const endPtr = e => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (pinch && ptrs.size < 2) {
        pinch = null;
        st.s = clamp(st.s, st.fit, st.max); clampPos(); apply();     /* возвращаем масштаб в допустимые границы */
        if (ptrs.size === 1) { const q = Array.from(ptrs.values())[0]; drag = { x0: q.x, y0: q.y, tx: st.x, ty: st.y, moved: true, t: 0 }; }
        return;
      }
      if (ptrs.size === 0 && drag) {
        const tap = !drag.moved && Date.now() - drag.t < 500 && e.type === 'pointerup';
        drag = null;
        if (tap) {
          const r = rectOf(), now = Date.now(), px = e.clientX - r.left, py = e.clientY - r.top;
          if (lastTap && now - lastTap.t < 320 && Math.hypot(px - lastTap.x, py - lastTap.y) < 32) { lastTap = null; toggleAt(px, py); }
          else lastTap = { t: now, x: px, y: py };
        }
      }
    };
    stage.addEventListener('pointerup', endPtr);
    stage.addEventListener('pointercancel', endPtr);
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      const r = rectOf(), dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(e.clientX - r.left, e.clientY - r.top, st.s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0018)));
      hideTip();
    }, { passive: false });

    /* ---- кнопки ---- */
    const byBtn = f => zoomAt(W / 2, H / 2, st.s * f);
    const fname = shareFileName(n), title = 'Бланк предварительного заказа №' + pad(n.no);
    const summary = [title, n.name, n.date ? fmtDate(n.date) + (n.time ? ' ' + n.time : '') : '', n.table ? 'Стол ' + n.table : ''].filter(Boolean).join(' · ');
    let blob = null, file = null;
    const bDl = $('[data-z="dl"]', el), bSh = $('[data-z="share"]', el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-z]');
      if (!b || b.disabled) return;
      const a = b.dataset.z;
      if (a === 'close') closeZoom();
      else if (a === 'in') byBtn(1.5);
      else if (a === 'out') byBtn(1 / 1.5);
      else if (a === 'fit') zoomAt(W / 2, H / 2, st.fit);
      else if (a === 'open') {
        const h = '#/view/' + encodeURIComponent(o.id);
        if (history.state && history.state.vipZoom) { S.afterZoom = h; closeZoom(); }
        else { closeZoom(true); location.hash = h; }
      } else if (a === 'dl') {
        if (!blob) { openShare(o); return; }
        const u = URL.createObjectURL(blob), l = document.createElement('a');
        l.href = u; l.download = fname; document.body.appendChild(l); l.click(); l.remove();
        setTimeout(() => URL.revokeObjectURL(u), 60000);
        toast('Изображение сохранено', 'ok');
      } else if (a === 'share') {
        let can = false;
        try { can = !!(blob && file && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (err) { can = false; }
        if (!can) { openShare(o); return; }
        navigator.share({ files: [file], title: title, text: summary }).catch(err => {
          if (err && err.name !== 'AbortError') toast('Не удалось открыть «Поделиться». Нажмите «Скачать».', 'err');
        });
      }
    });
    const ready = () => { if (S.zoom && S.zoom.el === el) { bDl.disabled = false; bSh.disabled = false; } };
    (window.VIPShare ? window.VIPShare.render(sheetModel(n)) : Promise.reject(new Error('no share')))
      .then(res => {
        blob = res.blob;
        try { file = new File([blob], fname, { type: 'image/png' }); } catch (err) { file = null; }
        ready();
      }).catch(ready);

    const onKey = e => {
      if ($('.modal')) return;
      const k = e.key;
      if (k === '+' || k === '=') { byBtn(1.4); e.preventDefault(); }
      else if (k === '-' || k === '_') { byBtn(1 / 1.4); e.preventDefault(); }
      else if (k === '0') { zoomAt(W / 2, H / 2, st.fit); e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
        const d = 70;
        if (k === 'ArrowLeft') st.x += d; else if (k === 'ArrowRight') st.x -= d; else if (k === 'ArrowUp') st.y += d; else st.y -= d;
        clampPos(); apply(); e.preventDefault();
      }
    };
    const onResize = () => measure(true);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    S.zoom = { el: el, onKey: onKey, onResize: onResize };
    try { history.pushState({ vipZoom: 1 }, '', location.href); } catch (err) { /* ignore */ }
    measure(false);
    setTimeout(() => { measure(true); }, 120);                       /* шрифты/логотип могли поменять высоту бланка */
    setTimeout(hideTip, 4200);
    const closeBtn = $('[data-z="close"]', el); if (closeBtn) closeBtn.focus({ preventScroll: true });
  }
  function closeZoom(silent) {
    const z = S.zoom;
    if (!z) return;
    S.zoom = null;
    document.removeEventListener('keydown', z.onKey);
    window.removeEventListener('resize', z.onResize);
    z.el.remove();
    document.body.classList.remove('zoom-open');
    if (!silent && history.state && history.state.vipZoom) { try { history.back(); } catch (e) { /* ignore */ } }
  }
  window.addEventListener('popstate', () => {
    if (S.zoom) closeZoom(true);
    if (S.afterZoom) { const h = S.afterZoom; S.afterZoom = ''; location.hash = h; }
  });

  /* ============================== печать ================================ */
  /* Область печати A4 (поля 10 мм сверху/снизу и 12 мм по бокам). Высоту берём с запасом,
     чтобы бланк ВСЕГДА умещался на одном листе (в т.ч. в Safari с колонтитулами). */
  const PRINT_W_MM = 186, PRINT_H_MM = 262;
  function fitSheetToPage(root) {
    const wrap = $('.pf-wrap', root), sheet = $('.sheet', root);
    if (!wrap || !sheet) return 1;
    const MM = 96 / 25.4, W = PRINT_W_MM * MM, H = PRINT_H_MM * MM;
    root.classList.add('measuring');
    const hAt = k => { sheet.style.transform = 'none'; sheet.style.width = (W / k) + 'px'; return sheet.offsetHeight * k; };
    let s = 1;
    if (hAt(1) > H) {
      /* подбираем самый крупный масштаб, при котором бланк целиком умещается по высоте */
      let lo = 0.2, hi = 1;
      for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (hAt(mid) <= H) lo = mid; else hi = mid; }
      s = lo;
    }
    sheet.style.width = (W / s) + 'px';
    sheet.style.transformOrigin = '0 0';
    sheet.style.transform = 'scale(' + s + ')';
    wrap.style.width = W + 'px';
    wrap.style.height = Math.min(H, Math.ceil(sheet.offsetHeight * s)) + 'px';
    root.classList.remove('measuring');
    return s;
  }
  function printOrder(o) {
    const root = $('#printRoot');
    root.innerHTML = '<div class="pf-wrap">' + sheetHTML(o, { fit: true }) + '</div>';
    const prev = document.title;
    document.title = 'Бланк №' + pad(o.no) + ' — ' + (o.name || 'гость') + ' — ' + fmtDate(o.date);
    const restore = () => { document.title = prev; window.removeEventListener('afterprint', restore); };
    window.addEventListener('afterprint', restore);
    const imgs = $$('img', root).map(im => im.complete ? Promise.resolve() : new Promise(r => { im.onload = im.onerror = r; }));
    const fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready.catch(() => { }) : Promise.resolve();
    Promise.all(imgs.concat([fonts])).then(() => {
      fitSheetToPage(root);
      setTimeout(() => window.print(), 80);
    });
  }

  /* =========================== мелкие компоненты ======================= */
  function dismissToast(el) { el.classList.remove('in'); setTimeout(() => el.remove(), 320); }
  function clearErrToasts() { $$('#toasts .toast.err').forEach(dismissToast); }   /* устаревшие ошибки не висят после успешного действия */
  function toast(msg, kind, ms) {
    if (kind === 'ok') clearErrToasts();
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => dismissToast(el), ms || (kind === 'err' ? 6000 : 2400));
  }
  function openModal(html, cls) {
    closeModal();
    const root = $('#modalRoot');
    root.innerHTML = '<div class="scrim"></div><div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.classList.add('modal-open');
    $('.scrim', root).addEventListener('click', closeModal);
    return $('.modal', root);
  }
  function closeModal() {
    const root = $('#modalRoot');
    if (root) root.innerHTML = '';
    document.body.classList.remove('modal-open');
  }
  function confirmBox(o) {
    return new Promise(res => {
      const m = openModal('<h3>' + esc(o.title) + '</h3><p class="modal-text">' + esc(o.text || '') + '</p>' +
        '<div class="modal-actions"><button type="button" class="btn" data-no>Отмена</button><button type="button" class="btn ' + (o.danger ? 'danger-solid' : 'primary') + '" data-yes>' + esc(o.ok || 'Да') + '</button></div>', 'sm');
      $('[data-no]', m).onclick = () => { closeModal(); res(false); };
      $('[data-yes]', m).onclick = () => { closeModal(); res(true); };
      $('[data-yes]', m).focus();
    });
  }
  const emptyHTML = (title, text, extra) =>
    '<div class="empty">' + ic('file') + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (extra || '') + '</div>';
  const loadingHTML = () => '<section class="page"><div class="ogrid"><div class="skeleton"></div><div class="skeleton"></div></div></section>';
  const notFoundHTML = () => '<section class="page">' + emptyHTML('Заказ не найден', 'Возможно, он был удалён.', '<a class="btn primary" href="#/orders">' + ic('back') + 'К журналу</a>') + '</section>';

  /* ====================== роли: персонал / официант ======================
     Официант — аккаунт «только просмотр»: видит журнал и бланки, но не может ничего создавать,
     менять и удалять. Это проверяют правила Firestore (firestore.rules); кнопки скрыты лишь для удобства. */
  const isViewer = () => Store.state.role === 'viewer';
  const isStaff = () => Store.state.role === 'staff';
  const canManage = () => Store.state.mode === 'cloud' && isStaff();

  /* ============================== журнал ================================ */
  function filteredOrders() {
    const q = S.f.q.trim().toLowerCase();
    const today = todayISO();
    const list = S.orders.filter(o => {
      if (S.f.status && o.status !== S.f.status) return false;
      if (S.f.range === 'today' && o.date !== today) return false;
      if (S.f.range === 'upcoming' && !(o.date >= today)) return false;
      if (S.f.range === 'past' && !(o.date < today)) return false;
      if (q) {
        const hay = [o.name, o.phone, o.table, '№' + pad(o.no), String(o.no), o.acceptedBy, o.notes,
          (o.lines || []).map(l => l.name).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    /* порядок журнала: сверху ближайшее по дате — сегодня, завтра, дальше по возрастанию; ниже прошедшие (самые свежие первыми);
       заказы без даты — в самом конце. Внутри одного дня — по времени, раньше выше. */
    const grp = o => !o.date ? 2 : (o.date >= today ? 0 : 1);
    list.sort((a, b) => {
      const ga = grp(a), gb = grp(b);
      if (ga !== gb) return ga - gb;
      if (a.date !== b.date) return ga === 1 ? (a.date < b.date ? 1 : -1) : (a.date < b.date ? -1 : 1);
      const ta = a.time || '00:00', tb = b.time || '00:00';
      if (ta !== tb) return ta < tb ? -1 : 1;
      return num(a.no) - num(b.no);
    });
    return list;
  }

  function renderOrders() {
    S.view = 'orders';
    S.draft = null;
    viewEl.innerHTML =
      '<section class="page">' +
      '<div class="page-head"><div><p class="eyebrow">' + (isViewer() ? 'Только просмотр' : 'Журнал') + '</p><h1>Заказы и брони</h1></div>' +
      (isViewer() ? '' : '<a class="btn primary" href="#/new">' + ic('plus') + 'Новый заказ</a>') + '</div>' +
      (isViewer() ? '' : '<button type="button" class="auto-note" id="autoNote"></button>') +
      '<div class="stats" id="oStats"></div>' +
      '<div class="toolbar">' +
      '<label class="search">' + ic('search') + '<input id="oSearch" type="search" placeholder="Поиск: ФИО, телефон, стол, №, блюдо…" value="' + esc(S.f.q) + '" autocomplete="off"></label>' +
      '<div class="chips" id="oRange">' + [['all', 'Все'], ['today', 'Сегодня'], ['upcoming', 'Ближайшие'], ['past', 'Прошедшие']]
        .map(r => '<button type="button" class="chip ' + (S.f.range === r[0] ? 'on' : '') + '" data-r="' + r[0] + '">' + r[1] + '</button>').join('') + '</div>' +
      '<select id="oStatus" class="select" aria-label="Статус"><option value="">Все статусы</option>' +
      Object.keys(STATUS).map(k => '<option value="' + k + '"' + (S.f.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>').join('') + '</select>' +
      '</div><div id="oList"></div></section>';

    if (!isViewer()) { refreshAutoNote(); $('#autoNote').onclick = openAutoSettings; }
    $('#oSearch').addEventListener('input', e => { S.f.q = e.target.value; S.f.limit = 24; renderOrdersBody(); });
    $('#oStatus').addEventListener('change', e => { S.f.status = e.target.value; S.f.limit = 24; renderOrdersBody(); });
    $('#oRange').addEventListener('click', e => {
      const b = e.target.closest('[data-r]');
      if (!b) return;
      S.f.range = b.dataset.r; S.f.limit = 24;
      $$('#oRange .chip').forEach(c => c.classList.toggle('on', c === b));
      renderOrdersBody();
    });
    $('#oList').addEventListener('click', e => {
      if (e.target.closest('#oMore')) { S.f.limit += 24; renderOrdersBody(); return; }
      const card = e.target.closest('.ocard');
      if (!card) return;
      const id = card.dataset.id;
      if (e.target.closest('.thumb')) {                              /* миниатюра → увеличенный просмотр */
        const oz = S.orders.find(x => x.id === id);
        if (oz) { openZoom(oz, true); return; }
      }
      const act = e.target.closest('[data-act]');
      if (act) {
        e.stopPropagation();
        const o = S.orders.find(x => x.id === id);
        if (!o) return;
        if (act.dataset.act === 'print') printOrder(o);
        else if (act.dataset.act === 'edit') location.hash = '#/edit/' + encodeURIComponent(id);
        return;
      }
      location.hash = '#/view/' + encodeURIComponent(id);
    });
    renderOrdersBody();
  }

  function renderStats() {
    const box = $('#oStats');
    if (!box) return;
    const today = todayISO();
    const act = S.orders.filter(o => o.status !== 'cancelled');
    const t = act.filter(o => o.date === today);
    const up = act.filter(o => o.date > today);
    const sum = a => a.reduce((s, o) => s + num(o.total), 0);
    box.innerHTML =
      '<div class="stat"><span>Сегодня</span><b>' + t.length + '</b><em>' + esc(money(sum(t))) + '</em></div>' +
      '<div class="stat"><span>Ближайшие</span><b>' + up.length + '</b><em>' + esc(money(sum(up))) + '</em></div>' +
      '<div class="stat"><span>Всего заказов</span><b>' + S.orders.length + '</b><em>в журнале</em></div>';
  }

  /* ===================== связь с кухней: «банкет получен и проверен» =====================
     Worker кухни после каждого сохранения заказа забирает его в приложение кухни и пишет статус в документ meta/kitchen
     (m[id] = { st: 'got' | 'ok' | 'chg', t, by, u }):
       got — банкет передан кухне и ждёт, пока шеф-повар нажмёт «Получил и проверил»;
       ok  — шеф нажал кнопку (t — время, by — кто);
       chg — заказ изменили ПОСЛЕ проверки: шеф увидит правки и подтвердит заново.
     u — версия заказа (updatedAt), которую кухня уже видела: так видно, дошли ли до кухни самые свежие правки.
     Пока документа meta/kitchen нет (кухня ещё не обновлена), статус не показывается — ложных тревог не бывает. */
  const KIT_GRACE = 150000;      /* столько даём на передачу после сохранения, прежде чем тревожить */
  function kitHM(t) { const d = new Date(Number(t) || 0); return isFinite(d) && t ? p2(d.getHours()) + ':' + p2(d.getMinutes()) : ''; }
  function kitWhen(t) {
    if (!t) return '';
    const d = new Date(Number(t));
    const day = toISO(d) === todayISO() ? 'сегодня' : p2(d.getDate()) + '.' + p2(d.getMonth() + 1);
    return day + ' в ' + kitHM(t);
  }
  function kitInfo(o) {
    if (!o || isViewer() || o.status === 'cancelled' || !isISO(o.date)) return null;
    if (o.date < addDays(todayISO(), -1)) return null;                  /* кухня берёт заказы со вчерашнего дня */
    const doc = S.meta.find(m => m.id === 'kitchen');
    if (!doc) return null;
    const k = doc.m && typeof doc.m === 'object' ? doc.m[o.id] : null;
    const ver = num(o.updatedAt) || num(o.createdAt) || 0;
    const young = ver > 0 && Date.now() - ver < KIT_GRACE;
    const offline = Store.state.online === false || !!Store.state.pending;
    const stale = !!k && ver > num(k.u);                                /* кухня ещё не видела самую свежую версию заказа */
    if (!k || stale) {
      if (offline) return { k: 'wait', short: 'Ждёт сети — уйдёт на кухню само', title: 'Ждёт сети — заказ уйдёт на кухню сам', sub: 'Как только появится интернет, заказ передастся и здесь появится статус.' };
      if (young) return k
        ? { k: 'upd', short: 'Изменения уходят на кухню…', title: 'Изменения уходят на кухню…', sub: 'Это займёт несколько секунд.' }
        : { k: 'send', short: 'Отправляется на кухню…', title: 'Отправляется на кухню…', sub: 'Это займёт несколько секунд.' };
      return { k: 'miss', short: k ? 'Правки не дошли до кухни' : 'Пока не передан на кухню', title: k ? 'Последние правки пока не дошли до кухни' : 'Заказ пока не передан на кухню',
        sub: 'Проверьте интернет. Если статус не меняется больше пары минут — сообщите на кухню.' };
    }
    const by = String(k.by || '').trim();
    if (k.st === 'ok') return { k: 'ok', short: 'Кухня получила и проверила', title: 'Кухня получила и проверила банкет', sub: kitWhen(k.t) + (by ? ' · ' + by : '') };
    if (k.st === 'chg') return { k: 'chg', short: 'Изменён · кухня проверит заново', title: 'Заказ изменён после проверки кухни',
      sub: 'Кухня видит правки и подтвердит заново' + (k.t ? ' · правки ' + kitWhen(k.t) : '') };
    return { k: 'got', short: 'Передан кухне · ждёт подтверждения', title: 'Передан на кухню — ждём подтверждения',
      sub: 'Шеф-повар ещё не отметил, что получил и проверил банкет' + (k.t ? ' · передан ' + kitWhen(k.t) : '') };
  }
  const KIT_IC = { send: 'clock', upd: 'clock', wait: 'clock', miss: 'warn', got: 'send', ok: 'check', chg: 'edit' };
  function kitInner(o, bar) {
    const i = kitInfo(o);
    if (!i) return { sig: '', html: '' };
    const sig = i.k + '|' + (bar ? i.title + '|' + i.sub : i.short);
    const html = bar
      ? '<div class="kit-bar kit-' + i.k + '" role="status">' + ic(KIT_IC[i.k]) + '<span><b>' + esc(i.title) + '</b>' + (i.sub ? '<em>' + esc(i.sub) + '</em>' : '') + '</span></div>'
      : '<span class="kit-chip kit-' + i.k + '" title="' + esc(i.title + (i.sub ? ' — ' + i.sub : '')) + '">' + ic(KIT_IC[i.k]) + '<span>' + esc(i.short) + '</span></span>';
    return { sig, html };
  }
  /* место под статус есть всегда (даже пустое) — поэтому он появляется и меняется на месте, без перерисовки страницы */
  function kitSlot(o, bar) {
    const r = kitInner(o, bar);
    return '<div class="kit-slot' + (bar ? ' is-bar' : '') + '" data-kit="' + esc(o.id) + '" data-bar="' + (bar ? 1 : 0) + '" data-sig="' + esc(r.sig) + '">' + r.html + '</div>';
  }
  function kitPaint() {
    $$('.kit-slot[data-kit]').forEach(el => {
      const o = S.orders.find(x => x.id === el.dataset.kit);
      const r = o ? kitInner(o, el.dataset.bar === '1') : { sig: '', html: '' };
      if (el.dataset.sig === r.sig) return;
      el.dataset.sig = r.sig;
      el.innerHTML = r.html;
    });
  }

  function cardHTML(o) {
    const n = normOrder(o);
    const meta = [
      n.time ? '<span>' + ic('clock') + esc(n.time) + '</span>' : '',
      n.table ? '<span>' + ic('grid') + 'Стол ' + esc(n.table) + '</span>' : '',
      n.guests ? '<span>' + ic('users') + esc(n.guests) + ' гост.</span>' : '',
      n.phone ? '<span>' + ic('phone') + esc(n.phone) + '</span>' : '',
      noTimeLines(n.lines).length ? '<span class="nt-meta" title="Есть позиции без времени подачи">' + ic('clock') + 'без времени: ' + noTimeLines(n.lines).length + '</span>' : ''
    ].join('');
    return '<article class="ocard ' + (n.status === 'cancelled' ? 'is-cancelled' : '') + '" data-id="' + esc(o.id) + '">' +
      '<div class="thumb"><div class="thumb-scale">' + sheetHTML(n) + '</div></div>' +
      '<div class="ocard-body">' +
      '<div class="ocard-top"><span class="no">№ ' + esc(pad(n.no)) + '</span>' + stPill(n.status) + '</div>' +
      '<h3>' + esc(n.name || 'Без имени') + '</h3>' +
      '<div class="meta"><span>' + ic('calendar') + esc(fmtShort(n.date)) + '</span>' + meta + '</div>' + kitSlot(o, false) +
      '<div class="ocard-bottom"><div><div class="sum">' + esc(money(num(o.total) || totals(n.lines).sum)) + '</div>' +
      '<span class="by">' + (n.acceptedBy ? 'Принял: ' + esc(n.acceptedBy) : '&nbsp;') + '</span></div>' +
      '<div class="ocard-actions"><button type="button" class="icon-btn" data-act="print" title="Печать / PDF" aria-label="Печать">' + ic('printer') + '</button>' +
      (isViewer() ? '' : '<button type="button" class="icon-btn" data-act="edit" title="Изменить" aria-label="Изменить">' + ic('edit') + '</button>') + '</div></div>' +
      '</div></article>';
  }

  function renderOrdersBody() {
    renderStats();
    const box = $('#oList');
    if (!box) return;
    if (!Store.isLoaded('orders')) { box.innerHTML = '<div class="ogrid"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>'; return; }
    const all = filteredOrders();
    if (!all.length) {
      box.innerHTML = S.orders.length
        ? emptyHTML('Ничего не найдено', 'Измените поиск или фильтры.')
        : (isViewer() ? emptyHTML('Заказов пока нет', 'Когда появятся новые заказы, они сразу отобразятся здесь.')
          : emptyHTML('Заказов пока нет', 'Создайте первый бланк — он сразу появится здесь.', '<a class="btn primary" href="#/new">' + ic('plus') + 'Новый заказ</a>'));
      return;
    }
    const shown = all.slice(0, S.f.limit);
    let html = '', last = null, open = false;
    shown.forEach(o => {
      if (o.date !== last) {
        if (open) html += '</div>';
        html += '<div class="dh"><span>' + esc(dayLabel(o.date)) + '</span><em>' + esc(fmtDateLong(o.date)) + '</em></div><div class="ogrid">';
        open = true; last = o.date;
      }
      html += cardHTML(o);
    });
    if (open) html += '</div>';
    if (all.length > shown.length) html += '<div class="more-wrap"><button type="button" class="btn" id="oMore">Показать ещё (' + (all.length - shown.length) + ')</button></div>';
    box.innerHTML = html;
  }

  /* ============================== ПРОДАЖИ ================================
     Журнал продаж (коллекция sales) — по одной записи на заказ: { date, total, status, no, name, guests }.
     • Запись всегда СВЕРЯЕТСЯ с заказом: изменили состав, цену, дату или статус — сумма в продажах обновится сама.
     • Автоудаление бланка запись НЕ трогает (перед удалением она записывается): продажи за месяц и год сохраняются.
     • Заказ, удалённый вручную (ошибочный/тестовый), уходит из продаж; «Отменён» в сумму не входит.
     • На экране «живой» заказ всегда главнее записи, поэтому цифры точные даже до завершения синхронизации. */
  const isISO = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const SALE_KEYS = ['date', 'total', 'status', 'no', 'name', 'guests'];
  function saleOf(o) {
    const n = normOrder(o);
    return {
      date: isISO(n.date) ? n.date : '', total: round2(num(o.total) || totals(n.lines).sum), status: STATUS[n.status] ? n.status : 'new',
      no: num(n.no) | 0, name: String(n.name || '').trim().slice(0, 120), guests: String(n.guests || '').trim().slice(0, 12), updatedAt: Date.now()
    };
  }
  const sameSale = (a, b) => !!a && SALE_KEYS.every(k => String(a[k] == null ? '' : a[k]) === String(b[k] == null ? '' : b[k]));
  /* что нужно дописать/исправить в журнале продаж, чтобы он совпал с заказами */
  function pendingSalesOps(orders) {
    const cur = {};
    S.sales.forEach(e => { cur[e.id] = e; });
    const ops = [];
    orders.forEach(o => { const e = saleOf(o); if (!sameSale(cur[o.id], e)) ops.push({ col: 'sales', id: o.id, data: e }); });
    return ops;
  }
  let salesTimer = null;
  function scheduleSalesSync() { clearTimeout(salesTimer); salesTimer = setTimeout(syncSales, 900); }
  function syncSales() {
    if (!S.appShown || !isStaff() || Store.state.salesDenied) return;
    if (!Store.isLoaded('orders') || !Store.isLoaded('sales')) return;
    if (Store.state.mode === 'cloud' && !Store.isSynced()) return;     /* не пишем по устаревшему кэшу */
    const ops = pendingSalesOps(S.orders);
    if (ops.length) Store.batch(ops);
  }
  /* строки для экрана: записи журнала, поверх них — живые заказы */
  function salesRows() {
    const by = {};
    S.sales.forEach(e => { by[e.id] = { id: e.id, date: e.date || '', total: num(e.total), status: e.status || 'new', no: num(e.no), name: e.name || '', guests: e.guests || '', live: false }; });
    S.orders.forEach(o => { const e = saleOf(o); by[o.id] = { id: o.id, date: e.date, total: e.total, status: e.status, no: e.no, name: e.name, guests: e.guests, live: true }; });
    return Object.keys(by).map(k => by[k]);
  }
  function salesAgg() {
    const rows = salesRows(), months = {};
    rows.forEach(r => {
      if (!isISO(r.date)) return;
      const k = r.date.slice(0, 7), m = months[k] || (months[k] = { sum: 0, n: 0, cx: 0 });
      if (r.status === 'cancelled') m.cx++;
      else { m.sum = round2(m.sum + r.total); m.n++; }
    });
    return { rows: rows, months: months };
  }
  const MON_FULL = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  const MON_DAT = ['январю', 'февралю', 'марту', 'апрелю', 'маю', 'июню', 'июлю', 'августу', 'сентябрю', 'октябрю', 'ноябрю', 'декабрю'];   /* «к ноябрю» */
  const MON_SHORT = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const monthLabel = k => cap(MON_FULL[+k.slice(5, 7) - 1]) + ' ' + k.slice(0, 4);
  const shiftMonth = (k, d) => { const y = +k.slice(0, 4), m = +k.slice(5, 7) - 1 + d, dt = new Date(y + Math.floor(m / 12), ((m % 12) + 12) % 12, 1); return dt.getFullYear() + '-' + p2(dt.getMonth() + 1); };
  const compactRub = v => v >= 1e6 ? (Math.round(v / 1e5) / 10).toLocaleString('ru-RU') + ' млн' : v >= 1e3 ? Math.round(v / 1e3).toLocaleString('ru-RU') + ' тыс' : String(Math.round(v));
  const guestsWord = n => (n % 10 === 1 && n % 100 !== 11) ? 'гость' : ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) ? 'гостя' : 'гостей';
  const banquetsWord = n => (n % 10 === 1 && n % 100 !== 11) ? 'банкет' : ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) ? 'банкета' : 'банкетов';

  /* ---- PIN руководителя (необязательный): защита от случайного просмотра на общем устройстве ---- */
  function sha256hex(str) {
    const K = [], H = [];
    for (let c = 2, n = 0; n < 64; c++) {
      let pr = true; for (let d = 2; d * d <= c; d++) if (c % d === 0) { pr = false; break; }
      if (!pr) continue;
      if (n < 8) H[n] = (Math.pow(c, 0.5) % 1) * 4294967296 | 0;
      K[n++] = (Math.pow(c, 1 / 3) % 1) * 4294967296 | 0;
    }
    const b = Array.prototype.slice.call(new TextEncoder().encode(str)), bl = b.length * 8;
    b.push(0x80); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (bl >>> (i * 8)) & 255);
    const rr = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < b.length; o += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (b[o + i * 4] << 24) | (b[o + i * 4 + 1] << 16) | (b[o + i * 4 + 2] << 8) | b[o + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, bb, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + bb) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => ('00000000' + (x >>> 0).toString(16)).slice(-8)).join('');
  }
  const salesLock = () => S.meta.find(m => m.id === 'sales_lock' && m.hash) || null;
  const pinHash = (salt, pin) => sha256hex(salt + ':' + pin);
  const salesLocked = () => !!salesLock() && !(S.salesOkUntil > Date.now());
  const salesTouch = () => { if (salesLock()) S.salesOkUntil = Date.now() + 5 * 60 * 1000; };
  const randSalt = () => { try { const a = new Uint32Array(4); crypto.getRandomValues(a); return Array.prototype.map.call(a, x => x.toString(16)).join(''); } catch (e) { return Date.now().toString(16) + Math.random().toString(16).slice(2); } };

  function renderSales() {
    S.view = 'sales';
    S.draft = null;
    if (!S.sm) S.sm = (S.trustedDay || todayISO()).slice(0, 7);
    viewEl.innerHTML =
      '<section class="page sales-page">' +
      '<div class="page-head"><div><p class="eyebrow">Для руководителя</p><h1>Продажи</h1></div>' +
      '<div class="head-actions" id="sHead"></div></div>' +
      '<div id="sBody"></div></section>';
    renderSalesBody();
  }

  function renderSalesBody() {
    const body = $('#sBody');
    if (!body || S.view !== 'sales') return;
    const head = $('#sHead');
    const lock = salesLock();
    if (salesLocked()) {
      if (head) head.innerHTML = '';
      if ($('#pinIn', body)) return;     /* экран ввода уже открыт — не сбиваем набор */
      body.innerHTML = '<div class="card sales-lock"><div class="sl-ic">' + ic('lock') + '</div><h2>Раздел защищён PIN-кодом</h2>' +
        '<p class="sub">Продажи видит только руководитель. Введите PIN.</p>' +
        '<form id="pinForm" autocomplete="off"><input id="pinIn" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" placeholder="• • • •" aria-label="PIN-код" autocomplete="off">' +
        '<p class="login-err" id="pinErr" role="alert"></p><button class="btn primary" type="submit">Открыть</button></form></div>';
      const f = $('#pinForm', body);
      f.onsubmit = e => {
        e.preventDefault();
        const v = $('#pinIn', body).value.trim();
        if (lock && pinHash(lock.salt, v) === lock.hash) { S.salesOkUntil = Date.now() + 5 * 60 * 1000; renderSalesBody(); return; }
        $('#pinErr', body).textContent = 'Неверный PIN.'; $('#pinIn', body).value = ''; $('#pinIn', body).focus();
      };
      setTimeout(() => { const i = $('#pinIn'); if (i) i.focus(); }, 60);
      return;
    }
    salesTouch();
    if (head) {
      head.innerHTML = '<button type="button" class="btn" id="sPin">' + ic('lock') + '<span>' + (lock ? 'PIN: вкл.' : 'Защитить PIN-кодом') + '</span></button>' +
        (lock ? '<button type="button" class="btn" id="sLock">' + ic('x') + '<span>Закрыть</span></button>' : '');
      $('#sPin', head).onclick = openPinModal;
      const lk = $('#sLock', head); if (lk) lk.onclick = () => { S.salesOkUntil = 0; renderSalesBody(); };
    }
    const agg = salesAgg(), months = agg.months;
    const cur = S.sm, year = cur.slice(0, 4);
    const m = months[cur] || { sum: 0, n: 0, cx: 0 };
    const prev = months[shiftMonth(cur, -1)];
    let yearSum = 0, yearN = 0;
    for (let i = 1; i <= 12; i++) { const y = months[year + '-' + p2(i)]; if (y) { yearSum = round2(yearSum + y.sum); yearN += y.n; } }
    const avg = m.n ? Math.round(m.sum / m.n) : 0;
    let delta = '';
    if (prev && prev.sum > 0) {
      const pc = Math.round((m.sum - prev.sum) / prev.sum * 100);
      delta = '<em class="' + (pc > 0 ? 'up' : pc < 0 ? 'down' : '') + '">' + (pc > 0 ? '▲ +' : pc < 0 ? '▼ ' : '') + pc + '% к ' + MON_DAT[+shiftMonth(cur, -1).slice(5, 7) - 1] + '</em>';
    }
    /* график по месяцам выбранного года */
    let max = 0;
    for (let i = 1; i <= 12; i++) { const y = months[year + '-' + p2(i)]; if (y && y.sum > max) max = y.sum; }
    let bars = '';
    for (let i = 1; i <= 12; i++) {
      const k = year + '-' + p2(i), y = months[k], v = y ? y.sum : 0, h = max > 0 ? Math.max(v > 0 ? 6 : 0, Math.round(v / max * 100)) : 0;
      bars += '<button type="button" class="sbar ' + (k === cur ? 'on' : '') + (v > 0 ? '' : ' zero') + '" data-m="' + k + '" aria-label="' + esc(monthLabel(k) + ': ' + money(v)) + '">' +
        '<i class="sb-v">' + (v > 0 ? esc(compactRub(v)) : '') + '</i><span class="sb-col"><u style="height:' + h + '%"></u></span><b>' + MON_SHORT[i - 1] + '</b></button>';
    }
    const list = agg.rows.filter(r => isISO(r.date) && r.date.slice(0, 7) === cur)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0) || (b.no - a.no));
    let rowsHtml = '', lastD = null;
    list.forEach(r => {
      if (r.date !== lastD) { rowsHtml += '<div class="dh sm"><span>' + esc(cap(fmtShort(r.date))) + '</span></div>'; lastD = r.date; }
      const cx = r.status === 'cancelled';
      const tag = cx ? '<span class="sr-tag cx">Отменён — не входит в сумму</span>' : (r.live ? '' : '<span class="sr-tag arch" title="Бланк удалён автоматически, продажа сохранена">архив · бланк удалён</span>');
      const g = num(r.guests) > 0 ? ' · ' + esc(r.guests) + ' ' + guestsWord(num(r.guests)) : '';
      const inner = '<div class="sr-main"><span class="sr-no">№ ' + esc(pad(r.no)) + '</span><b class="sr-name">' + esc(r.name || 'Без имени') + '</b></div>' +
        '<div class="sr-sub">' + esc(STATUS[r.status] || STATUS.new) + g + ' ' + tag + '</div><div class="sr-sum">' + esc(money(r.total)) + '</div>';
      rowsHtml += r.live ? '<a class="srow ' + (cx ? 'cx' : '') + '" href="#/view/' + encodeURIComponent(r.id) + '">' + inner + '</a>' : '<div class="srow arch ' + (cx ? 'cx' : '') + '">' + inner + '</div>';
    });
    const denied = Store.state.salesDenied;
    body.innerHTML =
      (denied ? '<div class="card sales-warn" role="alert"><b>Журнал продаж ещё не подключён к облаку.</b><p>Обновите правила Firestore: Firebase Console → Firestore Database → Rules → вставьте файл <code>firestore.rules</code> из архива → Publish. ' +
        'До этого цифры считаются по заказам, которые сейчас в журнале, а <b>автоудаление приостановлено</b>, чтобы не потерять продажи.</p></div>' : '') +
      '<div class="sales-kpis">' +
      '<div class="stat big"><div class="mnav"><button type="button" class="icon-btn" id="mPrev" aria-label="Предыдущий месяц">' + ic('chevl') + '</button>' +
      '<span>' + esc(monthLabel(cur)) + '</span><button type="button" class="icon-btn" id="mNext" aria-label="Следующий месяц">' + ic('chevr') + '</button></div>' +
      '<b>' + esc(money(m.sum)) + '</b><em>Продажи за месяц</em>' + delta + '</div>' +
      '<div class="stat big"><div class="mnav y"><span>' + esc(year) + ' год</span></div><b>' + esc(money(yearSum)) + '</b><em>Продажи за год · ' + yearN + ' ' + banquetsWord(yearN) + '</em></div>' +
      '<div class="stat"><span>Банкетов в месяце</span><b>' + m.n + '</b><em>' + (m.cx ? 'отменено: ' + m.cx : 'без отмен') + '</em></div>' +
      '<div class="stat"><span>Средний чек</span><b>' + esc(fmt(avg)) + ' ₽</b><em>за банкет</em></div></div>' +
      '<div class="card"><div class="card-h"><h2>Год ' + esc(year) + ' по месяцам</h2></div><div class="sbars" id="sBars">' + bars + '</div></div>' +
      '<div class="card"><div class="card-h"><h2>' + esc(monthLabel(cur)) + ' — заказы</h2></div>' +
      (list.length ? '<div class="slist">' + rowsHtml + '</div>' : '<p class="sub">В этом месяце заказов нет.</p>') +
      '<p class="sales-note">Сумма берётся из самого заказа: изменили позиции, цену, дату или статус — продажи обновятся сами. ' +
      'Отменённые заказы в сумму не входят. Когда бланк удаляется автоматически, продажа остаётся в архиве. Если заказ удалить вручную, он исчезает и из продаж.</p></div>';
    $('#mPrev', body).onclick = () => { S.sm = shiftMonth(S.sm, -1); renderSalesBody(); };
    $('#mNext', body).onclick = () => { S.sm = shiftMonth(S.sm, 1); renderSalesBody(); };
    $$('#sBars [data-m]', body).forEach(b => { b.onclick = () => { S.sm = b.dataset.m; renderSalesBody(); }; });
  }

  function openPinModal() {
    const lock = salesLock();
    const m = openModal('<h3>PIN-код раздела «Продажи»</h3>' +
      '<p class="modal-text">PIN защищает раздел от случайного просмотра на общем устройстве. Это защита интерфейса: пользуйтесь им вместе с отдельным аккаунтом руководителя.</p>' +
      '<form id="pinSet" autocomplete="off">' +
      (lock ? '<label class="fld"><span>Текущий PIN</span><input name="old" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>' : '') +
      '<label class="fld"><span>' + (lock ? 'Новый PIN' : 'PIN') + ' <i>4–8 цифр</i></span><input name="n1" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>' +
      '<label class="fld"><span>Повторите PIN</span><input name="n2" type="password" inputmode="numeric" maxlength="8" autocomplete="off"></label>' +
      '<p class="login-err" id="pinSetErr" role="alert"></p>' +
      '<div class="modal-actions">' + (lock ? '<button type="button" class="btn" id="pinOff">Отключить PIN</button>' : '') +
      '<button type="button" class="btn" data-no>Отмена</button><button type="submit" class="btn primary">Сохранить</button></div></form>', 'sm');
    const f = $('#pinSet', m), err = $('#pinSetErr', m);
    $('[data-no]', m).onclick = closeModal;
    const okOld = () => { if (!lock) return true; const o = String(f.elements.old.value).trim(); return pinHash(lock.salt, o) === lock.hash; };
    const off = $('#pinOff', m);
    if (off) off.onclick = () => {
      if (!okOld()) { err.textContent = 'Текущий PIN неверный.'; return; }
      Store.remove('meta', 'sales_lock'); S.salesOkUntil = 0;
      closeModal(); toast('PIN отключён', 'ok'); renderSalesBody();
    };
    f.onsubmit = e => {
      e.preventDefault();
      const a = String(f.elements.n1.value).trim(), b = String(f.elements.n2.value).trim();
      if (!okOld()) { err.textContent = 'Текущий PIN неверный.'; return; }
      if (!/^\d{4,8}$/.test(a)) { err.textContent = 'PIN — от 4 до 8 цифр.'; return; }
      if (a !== b) { err.textContent = 'PIN-коды не совпадают.'; return; }
      const salt = randSalt();
      Store.save('meta', 'sales_lock', { salt: salt, hash: pinHash(salt, a), updatedAt: Date.now() });
      S.salesOkUntil = Date.now() + 5 * 60 * 1000;
      closeModal(); toast('PIN сохранён', 'ok'); renderSalesBody();
    };
    setTimeout(() => (f.elements.old || f.elements.n1).focus(), 80);
  }

  /* ============================ просмотр бланка ========================= */
  function noTimeBar(n, id) {
    const miss = noTimeLines(n.lines);
    if (!miss.length || isViewer()) return '';
    const names = miss.slice(0, 3).map(l => esc(String(l.name).trim())).join(', ') + (miss.length > 3 ? ' и ещё ' + (miss.length - 3) : '');
    return '<div class="nt-bar" role="status">' + ic('clock') + '<span>Без времени подачи: <b>' + miss.length + '</b> — ' + names + '</span>' +
      '<a class="btn sm" href="#/edit/' + encodeURIComponent(id) + '">Указать время</a></div>';
  }
  function renderView(id) {
    S.view = 'view'; S.draft = null;
    if (!Store.isLoaded('orders')) { viewEl.innerHTML = loadingHTML(); S.pendingRoute = true; return; }
    const o = S.orders.find(x => x.id === id);
    if (!o) { viewEl.innerHTML = notFoundHTML(); return; }
    const n = normOrder(o);
    viewEl.innerHTML =
      '<section class="page' + (S.quiet ? ' quiet' : '') + '">' +
      '<div class="view-bar"><a class="btn ghost" href="#/orders">' + ic('back') + '<span>Журнал</span></a>' +
      '<div class="view-title"><h1>Заказ № ' + esc(pad(n.no)) + '</h1><span id="vSt">' + stPill(n.status) + '</span></div>' +
      '<div class="view-actions">' +
      (isViewer() ? '' :
        '<select id="vStatus" class="select" aria-label="Статус заказа">' + Object.keys(STATUS).map(k => '<option value="' + k + '"' + (n.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>').join('') + '</select>' +
        '<a class="btn" href="#/edit/' + encodeURIComponent(o.id) + '">' + ic('edit') + '<span>Изменить</span></a>' +
        '<button type="button" class="btn" id="vDup">' + ic('copy') + '<span>Дублировать</span></button>' +
        '<button type="button" class="btn danger" id="vDel">' + ic('trash') + '<span>Удалить</span></button>') +
      '<button type="button" class="btn primary" id="vPrint">' + ic('printer') + '<span>Печать / PDF</span></button>' +
      '<button type="button" class="btn wide" id="vShare">' + ic('share') + '<span>Поделиться</span></button>' +
      '</div></div>' +
      noTimeBar(n, o.id) + kitSlot(o, true) +
      '<div class="paper-stage" id="vStage" title="Нажмите, чтобы увеличить"><button type="button" class="paper-zoom" id="vZoom" aria-label="Увеличить бланк">' + ic('zin') + '<span>Увеличить</span></button>' +
      '<div class="paper-fit"><div class="paper-scale">' + sheetHTML(n) + '</div></div></div>' +
      '<p class="hint">Нажмите на бланк, чтобы рассмотреть его крупно. Для PDF нажмите <b>«Печать / PDF»</b> и в окне печати выберите принтер <b>«Сохранить как PDF»</b>.</p>' +
      '<p class="audit">Создал: ' + esc(n.createdBy || '—') + (n.createdAt ? ' · ' + esc(new Date(n.createdAt).toLocaleString('ru-RU')) : '') +
      (n.updatedAt && n.updatedAt !== n.createdAt ? ' · изменён ' + esc(new Date(n.updatedAt).toLocaleString('ru-RU')) : '') +
      (deleteOn(n) ? ' · автоудаление: ' + esc(fmtDate(deleteOn(n))) : '') + '</p>' +
      '</section>';

    $('#vStage').onclick = () => openZoom(o, false);
    $('#vPrint').onclick = () => printOrder(o);
    $('#vShare').onclick = () => openShare(o);
    if (isViewer()) { fitPapers(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPapers).catch(() => { }); return; }
    $('#vStatus').onchange = e => {
      Store.save('orders', o.id, Object.assign({}, o, { status: e.target.value, updatedAt: Date.now() }));
      toast('Статус: ' + STATUS[e.target.value], 'ok');
    };
    $('#vDup').onclick = () => duplicateOrder(o);
    $('#vDel').onclick = async () => {
      const ok = await confirmBox({ title: 'Удалить заказ?', text: 'Заказ № ' + pad(n.no) + ' (' + (n.name || 'без имени') + ') будет удалён без возможности восстановления и уберётся из продаж.', ok: 'Удалить', danger: true });
      if (!ok) return;
      Store.remove('orders', o.id);
      Store.remove('sales', o.id);   /* удалили заказ вручную (ошибочный/тестовый) — продажа тоже снимается; автоудаление её, наоборот, сохраняет */
      toast('Заказ удалён', 'ok');
      location.hash = '#/orders';
    };
    fitPapers();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPapers).catch(() => { });
  }

  function fitPapers() {
    $$('.paper-fit').forEach(f => {
      const sc = f.firstElementChild, sheet = sc && sc.firstElementChild;
      if (!sheet) return;
      sc.style.transform = 'none';
      const w = sheet.offsetWidth, h = sheet.offsetHeight;
      const avail = Math.max(240, f.parentElement.clientWidth - 24);
      const s = Math.min(1, avail / w);
      sc.style.transform = 'scale(' + s + ')';
      f.style.width = Math.round(w * s) + 'px';
      f.style.height = Math.round(h * s) + 'px';
    });
  }

  function duplicateOrder(o) {
    const d = Object.assign(newDraft(), {
      name: o.name || '', phone: o.phone || '', table: o.table || '', guests: String(o.guests || ''),
      notes: o.notes || '', date: o.date || todayISO(), time: o.time || '',
      lines: (o.lines || []).map(l => Object.assign({}, l, { id: uid() }))
    });
    lsSet('vip.draft', JSON.stringify(d));
    location.hash = '#/new';
    toast('Создана копия — проверьте данные и сохраните', 'ok');
  }

  /* ============================== редактор ============================== */
  function newDraft() {
    return { id: '', no: nextNo(), date: todayISO(), time: '', name: '', phone: '', table: '', guests: '', prepay: '', lines: [], notes: '', status: 'new', accepted: todayISO(), acceptedBy: lsGet('vip.staff') || '', createdAt: 0, createdBy: '' };
  }
  function uniqueIds(lines) {
    const seen = {};
    lines.forEach(l => { if (!l.id || seen[l.id]) l.id = uid(); seen[l.id] = 1; });
    return lines;
  }
  function draftFromOrder(o) {
    const n = normOrder(o);
    return Object.assign({}, n, {
      id: o.id, guests: String(n.guests == null ? '' : n.guests), prepay: num(n.prepay) ? String(num(n.prepay)) : '',
      lines: uniqueIds(n.lines.map(l => ({ id: l.id || '', serve: serveOf(l), name: l.name || '', qty: num(l.qty) || 1, price: num(l.price), note: l.note || '', mid: l.mid || '', mr: savedRank(l) })))
    });
  }
  function loadDraft() {
    try {
      const d = JSON.parse(lsGet('vip.draft') || 'null');
      if (d && typeof d === 'object' && Array.isArray(d.lines)) return Object.assign(newDraft(), d, { id: '', lines: uniqueIds(d.lines.map(l => Object.assign({}, l, { serve: serveOf(l) }))) });
    } catch (e) { /* ignore */ }
    return null;
  }
  let draftTimer = null;
  function markDirty() {
    S.dirty = true;
    if (S.draft && !S.draft.id) {
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => { if (S.draft && !S.draft.id) lsSet('vip.draft', JSON.stringify(S.draft)); }, 350);
    }
  }
  function staffNames() {
    const set = {};
    S.orders.forEach(o => { if (o.acceptedBy) set[o.acceptedBy] = 1; });
    const mine = lsGet('vip.staff'); if (mine) set[mine] = 1;
    return Object.keys(set);
  }

  function editorHTML(d, isNew) {
    return '<section class="page editor"><div class="ed-grid"><div class="ed-main">' +
      '<div class="page-head tight"><div><p class="eyebrow">' + (isNew ? 'Новый заказ' : 'Редактирование') + '</p>' +
      '<h1>Бланк заказа <span class="no-chip">№ ' + esc(pad(d.no)) + '</span></h1></div>' +
      (isNew ? '<button type="button" class="btn ghost sm" id="clearDraft">Очистить форму</button>' : '') + '</div>' +
      '<form id="edForm" autocomplete="off" novalidate>' +

      '<div class="card"><div class="card-h"><h2>Гость</h2></div><div class="grid g-2">' +
      '<label class="fld span-2"><span>ФИО<i>*</i></span><input data-d="name" type="text" value="' + esc(d.name) + '" placeholder="Фамилия Имя Отчество" autocapitalize="words"></label>' +
      '<label class="fld"><span>№ телефона</span><input data-d="phone" type="tel" inputmode="tel" value="' + esc(d.phone) + '" placeholder="+7 (___) ___-__-__"></label>' +
      '<label class="fld"><span>Стол №</span><input data-d="table" type="text" value="' + esc(d.table) + '" placeholder="например, 5 или VIP"></label>' +
      '</div></div>' +

      '<div class="card"><div class="card-h"><h2>Бронь</h2></div><div class="grid g-4">' +
      '<label class="fld"><span>Дата<i>*</i></span><input data-d="date" type="date" value="' + esc(d.date) + '"></label>' +
      '<label class="fld"><span>Время заказа</span><input data-d="time" type="time" value="' + esc(d.time) + '"></label>' +
      '<label class="fld"><span>Кол-во гостей</span><input data-d="guests" type="number" inputmode="numeric" min="0" step="1" value="' + esc(d.guests) + '" placeholder="0"></label>' +
      '<label class="fld"><span>Предоплата</span><div class="with-unit"><input data-d="prepay" type="number" inputmode="decimal" min="0" step="1" value="' + esc(d.prepay) + '" placeholder="0"><em>₽</em></div></label>' +
      '</div></div>' +

      '<div class="card"><div class="card-h"><h2>Позиции заказа</h2><div class="head-actions">' +
      '<button type="button" class="btn sm warn" id="noTime" hidden></button>' +
      '<button type="button" class="btn sm" id="sortTime" title="Расставить как в бланке: по времени подачи, затем по меню (салаты вместе, горячее вместе…)">' + ic('clock') + 'Упорядочить</button>' +
      '<button type="button" class="btn sm" id="addCustom">' + ic('plus') + 'Своя позиция</button>' +
      '<button type="button" class="btn sm primary only-drawer" data-open-picker>' + ic('book') + 'Из меню</button></div></div>' +
      '<div id="lines"></div>' +
      '<div class="lines-total"><span class="cnt" id="tCnt"></span><span class="big" id="tSum"></span></div>' +
      '<div class="pay-sum" id="paySum"></div></div>' +

      '<div class="card"><div class="card-h"><h2>Примечания</h2></div>' +
      '<label class="fld"><span>Пожелания гостей, особые условия</span><textarea data-d="notes" rows="3" placeholder="Например: торт к 20:00, без острого, детский стул…">' + esc(d.notes) + '</textarea></label></div>' +

      '<div class="card"><div class="card-h"><h2>Приём заказа</h2></div><div class="grid g-3">' +
      '<label class="fld"><span>Принял</span><input data-d="acceptedBy" type="text" list="staffList" value="' + esc(d.acceptedBy) + '" placeholder="Имя сотрудника"><datalist id="staffList">' + staffNames().map(n => '<option value="' + esc(n) + '">').join('') + '</datalist></label>' +
      '<label class="fld"><span>Дата принятия</span><input data-d="accepted" type="date" value="' + esc(d.accepted) + '"></label>' +
      '<label class="fld"><span>Статус</span><select data-d="status">' + Object.keys(STATUS).map(k => '<option value="' + k + '"' + (d.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>').join('') + '</select></label>' +
      '</div></div>' +
      '</form>' +

      '<div class="ed-danger"><button type="button" class="btn danger" id="edDelete">' + ic('trash') + '<span>' + (isNew ? 'Удалить этот бланк' : 'Удалить заказ') + '</span></button></div>' +

      '<div class="ed-bar"><div class="bar-sum"><small>Итого</small><b id="barSum"></b></div><div class="bar-btns">' +
      '<button type="button" class="btn sm only-drawer" data-open-picker>' + ic('book') + 'Меню</button>' +
      '<a class="btn bar-cancel" href="#/orders">Отмена</a>' +
      '<button type="button" class="btn" id="saveBtn" aria-label="Сохранить">' + ic('check') + '<span class="lbl">Сохранить</span></button>' +
      '<button type="button" class="btn primary" id="savePrintBtn">' + ic('printer') + '<span class="lbl-long">Сохранить и печать</span><span class="lbl-short">Печать</span></button></div></div>' +
      '</div>' +

      '<aside class="picker" id="picker" aria-label="Меню ресторана">' +
      '<div class="picker-h"><h2>Меню</h2><button type="button" class="icon-btn only-drawer" id="closePicker" aria-label="Закрыть">' + ic('x') + '</button></div>' +
      '<label class="search">' + ic('search') + '<input id="pQ" type="search" placeholder="Найти блюдо…" autocomplete="off"></label>' +
      '<p class="pick-hint">Впишите время подачи у блюда и нажмите <b>+</b></p>' +
      '<div class="chips scroll" id="pCats"></div>' +
      '<div class="pitems" id="pItems"></div></aside>' +
      '</div></section><div class="picker-scrim" id="pScrim" hidden></div>';
  }

  function renderEditor(id) {
    S.view = 'editor';
    const isNew = !id;
    let d;
    if (id) {
      if (!Store.isLoaded('orders')) { viewEl.innerHTML = loadingHTML(); S.pendingRoute = true; S.draft = null; return; }
      const o = S.orders.find(x => x.id === id);
      if (!o) { viewEl.innerHTML = notFoundHTML(); S.draft = null; return; }
      d = draftFromOrder(o);
    } else {
      d = loadDraft() || newDraft();
    }
    S.draft = d; S.dirty = false; S.pCat = 'all'; S.pQ = ''; S.pTimes = {};
    viewEl.innerHTML = editorHTML(d, isNew);
    bindEditor();
    renderLines();
    renderPickerChips();
    renderPickerItems();
    updateTotals();
    syncNoTime();
  }

  function lineHTML(l, i, flash) {
    return '<div class="line' + (flash ? ' flash' : '') + (serveOf(l) ? '' : ' nt') + '" data-i="' + i + '" data-lid="' + esc(l.id) + '">' +
      '<label class="ln-c"><span>Подача</span><input data-f="serve" class="tm-in" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ЧЧ:ММ" value="' + esc(serveOf(l)) + '" aria-label="Время подачи"></label>' +
      '<label class="ln-n"><span>Наименование</span><input data-f="name" type="text" value="' + esc(l.name) + '" placeholder="Название блюда"></label>' +
      '<div class="ln-q"><span>Кол-во</span><div class="stepper"><button type="button" data-step="-1" aria-label="Меньше">−</button>' +
      '<input data-f="qty" type="number" inputmode="decimal" min="0" step="1" value="' + esc(l.qty) + '" aria-label="Количество"><button type="button" data-step="1" aria-label="Больше">+</button></div></div>' +
      '<label class="ln-p"><span>Цена, ₽</span><input data-f="price" type="number" inputmode="decimal" min="0" step="1" value="' + esc(l.price) + '"></label>' +
      '<div class="ln-s"><span>Сумма</span><b data-sum>' + esc(money(lineSum(l))) + '</b></div>' +
      '<button type="button" class="icon-btn danger ln-x" data-del aria-label="Удалить позицию">' + ic('trash') + '</button>' +
      '<input class="ln-note" data-f="note" type="text" value="' + esc(l.note || '') + '" placeholder="Комментарий к позиции (например: отварные, без лука)">' +
      '</div>';
  }
  function renderLines(flashId) {
    const box = $('#lines');
    if (!box || !S.draft) return;
    flushTime(box);
    const d = S.draft;
    if (!d.lines.length) {
      box.innerHTML = '<div class="lines-empty">' + ic('utensils') + '<div>Пока нет позиций.<br>Выберите блюда из меню — они появятся здесь.</div></div>';
      return;
    }
    box.innerHTML = d.lines.map((l, i) => lineHTML(l, i, l.id === flashId)).join('');
  }
  /* добавить/обновить одну строку без перерисовки всего списка (быстро даже при 40+ позициях) */
  function appendLineRow(L) {
    const box = $('#lines');
    const i = S.draft.lines.indexOf(L);
    if (!box || i < 0 || box.querySelector('.lines-empty') || box.children.length !== S.draft.lines.length - 1) { renderLines(L.id); return; }
    box.insertAdjacentHTML('beforeend', lineHTML(L, i, true));
  }
  function bumpLineRow(L) {
    const box = $('#lines');
    const i = S.draft.lines.indexOf(L);
    const row = box && box.children[i];
    if (!row || row.dataset.i !== String(i)) { renderLines(L.id); return; }
    $('[data-f="qty"]', row).value = L.qty;
    refreshLineSum(row, L);
    row.classList.remove('flash'); void row.offsetWidth; row.classList.add('flash');
  }
  function sortLines() {
    S.draft.lines = sortedLines(S.draft.lines);
  }
  /* порядок строк как в бланке; вызывается, когда вы закончили выбирать блюда (клавиатура и ввод не прерываются) */
  function resortLines() {
    if (!S.draft || !$('#lines')) return;
    const a = document.activeElement;
    if (a && a.closest && a.closest('#lines')) return;
    const before = S.draft.lines.map(l => l.id).join();
    sortLines();
    if (S.draft.lines.map(l => l.id).join() !== before) { renderLines(); markDirty(); }
  }
  function updateTotals() {
    const d = S.draft;
    if (!d) return;
    const t = totals(d.lines);
    const pre = num(d.prepay);
    const set = (sel, txt) => { const el = $(sel); if (el) el.textContent = txt; };
    set('#tSum', money(t.sum));
    set('#barSum', money(t.sum));
    set('#tCnt', 'Позиций: ' + d.lines.filter(l => String(l.name).trim()).length + ' · порций: ' + fmt(t.qty));
    const pay = $('#paySum');
    if (pay) pay.innerHTML = pre > 0 ? '<span>Предоплата: <b>' + esc(money(pre)) + '</b></span><span>К доплате: <b>' + esc(money(Math.max(0, t.sum - pre))) + '</b></span>' : '';
  }
  function refreshLineSum(row, l) {
    const el = row && $('[data-sum]', row);
    if (el) el.textContent = money(lineSum(l));
  }
  /* подсветка строк без времени + счётчик «Без времени: N» (классы и текст — без перерисовки списка) */
  function syncNoTime() {
    const box = $('#lines'), chip = $('#noTime');
    if (!box || !S.draft) return;
    const byId = {};
    S.draft.lines.forEach(l => { byId[l.id] = l; });
    $$('.line', box).forEach(r => { const l = byId[r.dataset.lid]; if (l) r.classList.toggle('nt', !serveOf(l)); });
    const n = noTimeLines(S.draft.lines).length;
    if (chip) {
      chip.hidden = !n;
      if (n) chip.innerHTML = ic('clock') + '<span>Без времени: ' + n + '</span>';
    }
  }
  function focusFirstNoTime() {
    closePicker();
    const row = $$('#lines .line.nt').find(r => { const l = S.draft.lines.find(x => x.id === r.dataset.lid); return l && String(l.name || '').trim(); }) || $('#lines .line.nt');
    const inp = row && $('[data-f="serve"]', row);
    if (!inp) return;
    inp.scrollIntoView({ block: 'center', behavior: 'smooth' });
    setTimeout(() => inp.focus({ preventScroll: true }), 250);
  }
  /* строка черновика по id её DOM-строки (не по номеру: после удаления/перестановки номера сдвигаются,
     а «хвост» события от убранной строки не должен попасть в соседнюю) */
  const draftLine = el => {
    const row = el && el.closest && el.closest('.line');
    const id = row && row.dataset.lid;
    return id && S.draft ? (S.draft.lines.find(l => l.id === id) || null) : null;
  };

  /* общий обработчик полей .tm-in внутри контейнера: набор, выход из поля, выделение при входе */
  function bindTimeInputs(box, onValue) {
    if (!box) return;
    box.addEventListener('input', e => {
      const t = e.target;
      if (!t.classList || !t.classList.contains('tm-in')) return;
      t._fresh = false;
      const v = typeTime(t.value);
      if (v !== t.value) t.value = v;
      t.classList.remove('err');
      if (!v) onValue(t, '');
      else if (/^\d\d:\d\d$/.test(v) && !finishTime(v).bad) onValue(t, v);
    });
    box.addEventListener('focusout', e => {
      const t = e.target;
      if (!t.classList || !t.classList.contains('tm-in')) return;
      commitTime(t, onValue);
    });
    box.addEventListener('focusin', e => {
      const t = e.target;
      if (!t.classList || !t.classList.contains('tm-in')) return;
      t._fresh = true;   /* выделить всё, но только если пользователь ещё ничего не успел набрать */
      setTimeout(() => { if (t._fresh && document.activeElement === t) { try { t.select(); } catch (x) { /* ignore */ } } }, 0);
    });
    box.addEventListener('keydown', e => {
      if (e.target._fresh) e.target._fresh = false;
      if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('tm-in')) { e.preventDefault(); e.target.blur(); }
    });
  }
  function commitTime(t, onValue) {
    const r = finishTime(t.value);
    if (!r.bad) t.value = r.v;   /* неверное время не стираем — оно подсвечено красным, чтобы его исправили */
    t.classList.toggle('err', !!r.bad);
    if (r.bad) toast(TIME_ERR, 'err');
    onValue(t, r.v);
  }
  /* время в строке заказа */
  function onLineTime(t, v) {
    const L = draftLine(t);   /* строго по id: убранная строка не должна переписать соседнюю */
    if (!L || serveOf(L) === v) return;
    L.serve = v; markDirty();
    updatePickBadges();   /* внутри — syncNoTime */
  }
  /* время в строке меню: запоминается для этого блюда и подставляется при добавлении */
  function onPickTime(t, v) {
    const row = t.closest('.pitem');
    if (!row) return;
    const mid = row.dataset.id;
    if (v) S.pTimes[mid] = v; else delete S.pTimes[mid];
  }
  /* недописанное время (клавиатура открыта) фиксируется, прежде чем список будет перерисован */
  function flushTime(box) {
    const a = document.activeElement;
    if (a && a.classList && a.classList.contains('tm-in') && box && box.contains(a)) commitTime(a, a.closest('#lines') ? onLineTime : onPickTime);
  }
  /* что уже в заказе по каждому блюду меню: количество и времена подачи */
  function pickInfo() {
    const by = {};
    if (!S.draft) return by;
    S.draft.lines.forEach(l => {
      if (!l.mid) return;
      const o = by[l.mid] || (by[l.mid] = { qty: 0, t: {} });
      const q = num(l.qty); o.qty += q;
      const k = serveOf(l); o.t[k] = (o.t[k] || 0) + q;
    });
    Object.keys(by).forEach(m => {
      const keys = Object.keys(by[m].t).sort((a, b) => (a === '' ? 1 : b === '' ? -1 : a < b ? -1 : 1));
      by[m].txt = keys.map(k => (k || 'без времени') + ' ×' + fmt(by[m].t[k])).join(' · ');
    });
    return by;
  }
  /* обновляет бейджи «×N» и строку «в заказе: 20:30 ×2» на месте — без перерисовки списка и потери фокуса */
  function updatePickBadges() {
    const box = $('#pItems');
    if (box) {
      const by = pickInfo();
      $$('.pitem', box).forEach(row => {
        const info = by[row.dataset.id], has = !!(info && info.qty > 0);
        let b = $('.pi-badge', row);
        if (has) { if (!b) { b = document.createElement('i'); b.className = 'pi-badge'; row.appendChild(b); } b.textContent = '×' + fmt(info.qty); }
        else if (b) b.remove();
        const main = $('.pi-main', row);
        let n = main && $('.pi-in', main);
        if (has && main) { if (!n) { n = document.createElement('span'); n.className = 'pi-in'; main.appendChild(n); } n.textContent = 'в заказе: ' + info.txt; n.classList.toggle('nt', !!info.t['']); }
        else if (n) n.remove();
      });
    }
    syncNoTime();
  }
  function bindEditor() {
    const form = $('#edForm');
    form.addEventListener('submit', e => e.preventDefault());
    const onField = e => {
      const t = e.target, k = t.dataset && t.dataset.d;
      if (!k || !S.draft) return;
      S.draft[k] = t.value;
      t.classList.remove('err');
      markDirty();
      if (k === 'prepay') updateTotals();
    };
    form.addEventListener('input', onField);
    form.addEventListener('change', onField);

    const lines = $('#lines');
    lines.addEventListener('input', e => {
      const t = e.target, f = t.dataset.f;
      if (!f || !S.draft) return;
      const L = draftLine(t);
      if (!L) return;
      if (f === 'serve') return;   /* время обрабатывается отдельно (маска ЧЧ:ММ) */
      L[f] = t.value;
      markDirty();
      if (f === 'name') syncNoTime();   /* счётчик «Без времени» учитывает только строки с названием */
      if (f === 'qty' || f === 'price') { refreshLineSum(t.closest('.line'), L); updateTotals(); if (f === 'qty') updatePickBadges(); }
    });
    lines.addEventListener('change', e => {
      const t = e.target, f = t.dataset.f;
      if (!f || !S.draft) return;
      const L = draftLine(t);
      if (!L) return;
      if (f === 'serve') return;
      if (f === 'qty' && !(num(t.value) > 0)) {
        L.qty = 1; t.value = '1'; refreshLineSum(t.closest('.line'), L); updateTotals(); updatePickBadges();
      }
    });
    /* время подачи: маска ЧЧ:ММ, строки НЕ прыгают — порядок меняет только кнопка «Упорядочить» и сохранение */
    bindTimeInputs(lines, onLineTime);
    lines.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b || !S.draft) return;
      const L = draftLine(b);
      if (!L) return;
      if (b.hasAttribute('data-del')) {
        const ae = document.activeElement;
        if (ae && ae.closest && ae.closest('#lines')) { try { ae.blur(); } catch (x) { /* ignore */ } }   /* дописанное время уйдёт в свою строку до удаления */
        const idx = S.draft.lines.indexOf(L);
        if (idx >= 0) S.draft.lines.splice(idx, 1);
        renderLines(); updateTotals(); updatePickBadges(); markDirty();   /* updatePickBadges → syncNoTime */
      } else if (b.dataset.step) {
        L.qty = Math.max(1, round2(num(L.qty) + num(b.dataset.step)));
        const row = b.closest('.line');
        $('[data-f="qty"]', row).value = L.qty;
        refreshLineSum(row, L); updateTotals(); updatePickBadges(); markDirty();
      }
    });

    $('#addCustom').onclick = () => {
      const L = { id: uid(), serve: '', name: '', qty: 1, price: '', note: '', mid: '' };
      S.draft.lines.push(L);
      appendLineRow(L); updateTotals(); updatePickBadges(); markDirty();
      const inp = $('.line[data-i="' + (S.draft.lines.length - 1) + '"] [data-f="name"]');
      if (inp) { inp.focus(); inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    };
    const cd = $('#clearDraft');
    if (cd) cd.onclick = async () => {
      const ok = await confirmBox({ title: 'Очистить форму?', text: 'Все введённые данные нового заказа будут удалены.', ok: 'Очистить', danger: true });
      if (!ok) return;
      lsDel('vip.draft'); S.dirty = false; renderEditor('');
    };
    $('#edDelete').onclick = async () => {
      const d = S.draft;
      if (!d) return;
      const isNew = !d.id;
      const empty = isNew && !S.dirty && !d.lines.length && !String(d.name || '').trim();
      if (!empty) {
        const ok = await confirmBox(isNew
          ? { title: 'Удалить этот бланк?', text: 'Всё, что вы уже ввели в новый бланк, будет удалено. В журнал он не попадёт.', ok: 'Удалить', danger: true }
          : { title: 'Удалить заказ?', text: 'Заказ № ' + pad(d.no) + ' (' + (String(d.name || '').trim() || 'без имени') + ') будет удалён без возможности восстановления и уберётся из продаж.', ok: 'Удалить', danger: true });
        if (!ok) return;
      }
      clearTimeout(draftTimer);
      if (isNew) lsDel('vip.draft'); else { Store.remove('orders', d.id); Store.remove('sales', d.id); }
      S.dirty = false; S.draft = null;
      if (!empty) toast(isNew ? 'Бланк удалён' : 'Заказ удалён', 'ok');
      location.hash = '#/orders';
    };
    $('#noTime').onclick = focusFirstNoTime;
    $('#saveBtn').onclick = () => saveOrder(false);
    $('#savePrintBtn').onclick = () => saveOrder(true);

    /* меню справа */
    $$('[data-open-picker]').forEach(b => { b.onclick = openPicker; });
    const closeAndSort = () => { closePicker(); resortLines(); };
    $('#closePicker').onclick = closeAndSort;
    $('#pScrim').onclick = closeAndSort;
    let qTimer = 0;
    $('#pQ').addEventListener('input', e => { S.pQ = e.target.value; clearTimeout(qTimer); qTimer = setTimeout(renderPickerItems, 70); });
    bindTimeInputs($('#picker'), onPickTime);
    $('#picker').addEventListener('focusout', e => {
      const t = e.target;
      if (!t.classList || !t.classList.contains('pi-time')) return;
      if (S.pickStale) setTimeout(() => { if (S.pickStale) renderPickerItems(); }, 450);
    });
    $('#sortTime').onclick = () => {
      const before = S.draft.lines.map(l => l.id).join();
      sortLines();
      const moved = S.draft.lines.map(l => l.id).join() !== before;
      if (moved) { renderLines(); markDirty(); }
      toast(moved ? 'Расставлено: по времени подачи, затем по меню' : 'Уже расставлено', 'ok');
    };
    $('#pCats').addEventListener('click', e => {
      const b = e.target.closest('[data-c]');
      if (!b) return;
      S.pCat = b.dataset.c;
      renderPickerChips(); renderPickerItems();
    });
    $('#pItems').addEventListener('click', e => {
      const row = e.target.closest('.pitem');
      if (!row || e.target.closest('.pi-time')) return;
      addMenuItem(row.dataset.id, row);
    });
  }

  function openPicker() { const p = $('#picker'); if (p) p.classList.add('open'); const s = $('#pScrim'); if (s) s.hidden = false; }
  function closePicker() { const p = $('#picker'); if (p) p.classList.remove('open'); const s = $('#pScrim'); if (s) s.hidden = true; }

  function renderPickerChips() {
    const box = $('#pCats');
    if (!box) return;
    const cats = catsSorted();
    if (S.pCat !== 'all' && !cats.some(c => c.id === S.pCat)) S.pCat = 'all';
    box.innerHTML = '<button type="button" class="chip ' + (S.pCat === 'all' ? 'on' : '') + '" data-c="all">Все</button>' +
      cats.map(c => '<button type="button" class="chip ' + (S.pCat === c.id ? 'on' : '') + '" data-c="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('');
  }
  function renderPickerItems() {
    const box = $('#pItems');
    if (!box) return;
    const act = document.activeElement;
    if (act && act.classList && act.classList.contains('pi-time') && box.contains(act)) { S.pickStale = true; return; }   /* пока вводите время — список не трогаем */
    S.pickStale = false;
    const keep = box.scrollTop;
    const q = S.pQ.trim().toLowerCase();
    let items = menuSorted();
    if (S.pCat !== 'all') items = items.filter(i => i.cat === S.pCat);
    if (q) items = items.filter(i => (i.name + ' ' + (i.desc || '')).toLowerCase().indexOf(q) >= 0);
    if (!items.length) {
      box.innerHTML = '<div class="pi-empty">' + (S.menu.length ? 'Ничего не найдено' : 'Меню пока пустое — добавьте блюда в разделе «Меню».') + '</div>';
      return;
    }
    const by = pickInfo();
    let html = '', last = null;
    items.forEach(i => {
      if (S.pCat === 'all' && i.cat !== last) { html += '<div class="pgroup">' + esc(catName(i.cat)) + '</div>'; last = i.cat; }
      const off = i.active === false;
      html += '<div class="pitem' + (off ? ' off' : '') + '" data-id="' + esc(i.id) + '">' +
        '<button type="button" class="pi-main"><b>' + esc(i.name) + '</b><small>' + esc(i.weight || '') + (off ? ' <span class="pi-stop">· стоп</span>' : '') + '</small>' + (by[i.id] ? '<span class="pi-in' + (by[i.id].t[''] ? ' nt' : '') + '">в заказе: ' + esc(by[i.id].txt) + '</span>' : '') + '</button>' +
        '<input class="tm-in pi-time" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ЧЧ:ММ" value="' + esc(S.pTimes[i.id] || '') + '" aria-label="Время подачи: ' + esc(i.name) + '">' +
        '<span class="pi-price">' + esc(money(i.price)) + '</span><button type="button" class="pi-add" aria-label="Добавить в заказ">' + ic('plus') + '</button>' +
        (by[i.id] && by[i.id].qty > 0 ? '<i class="pi-badge">×' + esc(fmt(by[i.id].qty)) + '</i>' : '') + '</div>';
    });
    box.innerHTML = html;
    box.scrollTop = keep;
  }

  /* блюдо нельзя добавить без времени: поле подсвечивается и ждёт ввода (никаких «общих» или скрытых времён) */
  function needTime(ti, name) {
    if (ti) {
      ti.classList.add('err'); ti.classList.remove('shake'); void ti.offsetWidth; ti.classList.add('shake');
      try { ti.focus(); ti.select(); } catch (e) { /* ignore */ }
    }
    toast('Сначала впишите время подачи' + (name ? ' — «' + name + '»' : ''), 'err', 3500);
  }
  function addMenuItem(mid, pickRow) {
    const it = S.menu.find(m => m.id === mid);
    if (!it || !S.draft) return;
    let own = S.pTimes[mid] || '';
    const ti = pickRow && pickRow.querySelector('.pi-time');
    if (ti) {   /* подхватить время, которое ещё не «закоммичено» (клавиатура открыта) */
      const r = finishTime(ti.value);
      if (r.bad) { if (!ti.classList.contains('err')) toast(TIME_ERR, 'err'); ti.classList.add('err'); try { ti.focus(); } catch (e) { /* ignore */ } return; }
      ti.value = r.v; ti.classList.remove('err');
      own = r.v;
      if (r.v) S.pTimes[mid] = r.v; else delete S.pTimes[mid];
      if (document.activeElement === ti) ti.blur();   /* закрыть клавиатуру */
    }
    if (!own) { needTime(ti, it.name); return; }
    const serve = own;
    const ex = S.draft.lines.find(l => l.mid === mid && serveOf(l) === serve && !String(l.note || '').trim());
    let L;
    if (ex) { ex.qty = round2(num(ex.qty) + 1); L = ex; }
    else {
      L = { id: uid(), serve: serve, name: it.name, qty: 1, price: num(it.price), note: '', mid: mid };
      S.draft.lines.push(L);
    }
    markDirty(); clearErrToasts();
    if (ex) bumpLineRow(L); else appendLineRow(L);
    updateTotals(); updatePickBadges();
    const row = $$('.line').find((r, i) => S.draft.lines[i] && S.draft.lines[i].id === L.id);
    if (row && window.matchMedia('(min-width: 1100px)').matches) row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function saveOrder(doPrint) {
    const d = S.draft;
    if (!d) return;
    const act = document.activeElement;
    if (act && act.classList && act.classList.contains('tm-in')) act.blur();   /* зафиксировать недописанное время */
    const badT = $('#lines .tm-in.err');
    if (badT) { toast('Исправьте время подачи — ' + TIME_ERR.toLowerCase(), 'err'); badT.focus(); badT.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const errs = [];
    if (!String(d.name).trim()) errs.push(['name', 'Укажите ФИО гостя']);
    if (!d.date) errs.push(['date', 'Укажите дату']);
    if (errs.length) {
      toast(errs[0][1], 'err');
      const el = $('[data-d="' + errs[0][0] + '"]');
      if (el) { el.classList.add('err'); el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return;
    }
    /* бланк без времени подачи сохранить нельзя — у каждого блюда должно быть своё время */
    const missing = noTimeLines(d.lines);
    if (missing.length) { askNoTime(missing, doPrint); return; }
    const isNew = !d.id;
    const id = d.id || Store.newId();
    const mrk = menuRanks();
    const lines = sortedLines(d.lines).filter(l => String(l.name).trim()).map(l => {
      const o = {
        id: l.id || uid(), serve: serveOf(l), name: String(l.name).trim(),
        qty: num(l.qty) > 0 ? num(l.qty) : 1, price: Math.max(0, num(l.price)), note: String(l.note || '').trim(), mid: l.mid || ''
      };
      const r = lineRank(l, mrk, false);
      if (r !== NO_RANK) o.mr = r;           /* место в меню — для порядка в бланке (и у официантов, у которых меню нет) */
      return o;
    });
    if (lines.some(l => !l.serve)) { askNoTime(noTimeLines(d.lines), doPrint); return; }   /* страховка: сюда попасть нельзя */
    const rec = {
      no: isNew ? nextNo() : (d.no || nextNo()),
      date: d.date, time: d.time || '', name: String(d.name).trim(), phone: String(d.phone || '').trim(),
      table: String(d.table || '').trim(), guests: String(d.guests || '').trim(), prepay: Math.max(0, num(d.prepay)),
      lines: lines, notes: String(d.notes || '').trim(), status: d.status || 'new',
      accepted: d.accepted || todayISO(), acceptedBy: String(d.acceptedBy || '').trim(),
      total: totals(lines).sum, createdAt: d.createdAt || Date.now(), createdBy: d.createdBy || userLabel(), updatedAt: Date.now()
    };
    if (rec.acceptedBy) lsSet('vip.staff', rec.acceptedBy);
    Store.save('orders', id, rec);
    S.dirty = false;
    lsDel('vip.draft');
    S.draft = null;
    toast('Заказ сохранён', 'ok');
    const dOn = deleteOn(rec);
    if (dOn && dOn <= todayISO()) setTimeout(() => toast('Дата заказа старше ' + autoDays() + ' ' + daysWord(autoDays()) + ' — при следующем запуске он будет удалён автоматически', 'err'), 700);
    location.hash = '#/view/' + encodeURIComponent(id);
    if (doPrint) setTimeout(() => printOrder(Object.assign({ id: id }, rec)), 400);
  }

  /* перед сохранением: есть позиции без времени подачи — сохранить с ними нельзя: укажите время или проставьте одно всем */
  function askNoTime(missing, doPrint) {
    const n = missing.length;
    const list = missing.slice(0, 6).map(l => '<li>' + esc(String(l.name).trim()) + (num(l.qty) !== 1 ? ' <i>×' + esc(fmt(l.qty)) + '</i>' : '') + '</li>').join('') +
      (n > 6 ? '<li class="more">и ещё ' + (n - 6) + '</li>' : '');
    const m = openModal('<h3>Нет времени подачи</h3>' +
      '<p class="modal-text">Без времени: <b>' + n + '</b> ' + posWord(n) + '. Бланк не сохранится, пока у каждого блюда не указано время подачи.</p>' +
      '<ul class="nt-list">' + list + '</ul>' +
      '<div class="nt-fill"><label class="fld"><span>Одно время для всех</span><input class="tm-in" id="ntTime" type="text" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="ЧЧ:ММ" aria-label="Одно время для всех позиций без времени"></label>' +
      '<button type="button" class="btn" data-fill>Проставить и сохранить</button></div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-fix>Указать время</button></div>', 'sm nt-modal');
    const inp = $('#ntTime', m);
    bindTimeInputs(m, () => { });
    $('[data-fix]', m).onclick = () => { closeModal(); focusFirstNoTime(); };
    const fill = () => {
      const r = finishTime(inp.value);
      if (r.bad || !r.v) { inp.classList.add('err'); toast(TIME_ERR, 'err'); inp.focus(); return; }
      if (!S.draft) { closeModal(); return; }
      S.draft.lines.forEach(l => { if (!serveOf(l)) l.serve = r.v; });
      markDirty(); closeModal(); renderLines(); updatePickBadges();
      saveOrder(doPrint);
    };
    $('[data-fill]', m).onclick = fill;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fill(); } });
    $('[data-fix]', m).focus();
  }

  /* ============================== меню ================================== */
  function renderMenu() {
    S.view = 'menu'; S.draft = null;
    viewEl.innerHTML =
      '<section class="page"><div class="page-head"><div><p class="eyebrow">Управление</p><h1>Меню</h1></div>' +
      '<div class="head-actions"><button type="button" class="btn" id="addCat">' + ic('plus') + 'Категория</button>' +
      '<button type="button" class="btn primary" id="addItem">' + ic('plus') + 'Позиция</button></div></div>' +
      '<div class="menu-layout"><aside class="cats" id="mCats"></aside><div class="menu-main">' +
      '<div class="toolbar"><label class="search">' + ic('search') + '<input id="mSearch" type="search" placeholder="Поиск по меню…" value="' + esc(S.mQ) + '" autocomplete="off"></label></div>' +
      '<div id="mList"></div></div></div></section>';

    $('#addItem').onclick = () => itemModal(null);
    $('#addCat').onclick = () => catModal(null);
    $('#mSearch').addEventListener('input', e => { S.mQ = e.target.value; renderMList(); });

    const cats = $('#mCats');
    const pick = el => {
      const b = el.closest('[data-c]');
      if (!b) return;
      const edit = el.closest('[data-cat-edit]');
      if (edit) { const c = S.cats.find(x => x.id === edit.dataset.catEdit); if (c) catModal(c); return; }
      S.mCat = b.dataset.c; renderMenuBody();
    };
    cats.addEventListener('click', e => pick(e.target));
    cats.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.cat-btn')) { e.preventDefault(); pick(e.target); } });

    const list = $('#mList');
    list.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      if (b.dataset.act === 'seed') { doSeed(); return; }
      if (b.dataset.act === 'add-here') { itemModal(null); return; }
      const row = b.closest('.mrow');
      const it = row && S.menu.find(x => x.id === row.dataset.id);
      if (!it) return;
      if (b.dataset.act === 'toggle') {
        Store.save('menu', it.id, Object.assign({}, it, { active: it.active === false, updatedAt: Date.now() }));
        toast(it.active === false ? 'В продаже: ' + it.name : 'Стоп-лист: ' + it.name, 'ok');
      } else if (b.dataset.act === 'edit') itemModal(it);
      else if (b.dataset.act === 'del') delItem(it);
    });
    list.addEventListener('change', e => {
      if (!e.target.classList.contains('in-price')) return;
      const row = e.target.closest('.mrow');
      const it = row && S.menu.find(x => x.id === row.dataset.id);
      if (!it) return;
      const v = Math.max(0, num(e.target.value));
      e.target.value = v;
      Store.save('menu', it.id, Object.assign({}, it, { price: v, updatedAt: Date.now() }));
      toast('Цена обновлена: ' + it.name + ' — ' + fmt(v) + ' ₽', 'ok');
    });
    renderMenuBody();
  }
  function renderMenuBody() { renderCats(); renderMList(); }

  function renderCats() {
    const box = $('#mCats');
    if (!box) return;
    const cats = catsSorted();
    if (S.mCat !== 'all' && !cats.some(c => c.id === S.mCat)) S.mCat = 'all';
    const cnt = id => S.menu.filter(i => i.cat === id).length;
    box.innerHTML = '<div class="cat-btn ' + (S.mCat === 'all' ? 'on' : '') + '" data-c="all" role="button" tabindex="0"><span class="nm">Все позиции</span><span class="cn">' + S.menu.length + '</span></div>' +
      cats.map(c => '<div class="cat-btn ' + (S.mCat === c.id ? 'on' : '') + '" data-c="' + esc(c.id) + '" role="button" tabindex="0"><span class="nm">' + esc(c.name) + '</span><span class="cn">' + cnt(c.id) + '</span>' +
        '<button type="button" class="icon-btn" data-cat-edit="' + esc(c.id) + '" aria-label="Изменить категорию">' + ic('edit') + '</button></div>').join('');
  }

  function rowHTML(i) {
    const off = i.active === false;
    return '<div class="mrow' + (off ? ' off' : '') + '" data-id="' + esc(i.id) + '">' +
      '<div class="mr-name"><b>' + esc(i.name) + '</b>' + (i.desc ? '<small>' + esc(i.desc) + '</small>' : '') + '</div>' +
      '<div class="mr-w">' + esc(i.weight || '') + '</div>' +
      '<label class="mr-price"><input class="in-price" type="number" inputmode="decimal" min="0" step="1" value="' + esc(i.price) + '" aria-label="Цена"><em>₽</em></label>' +
      '<button type="button" class="switch" data-act="toggle" aria-pressed="' + (off ? 'false' : 'true') + '" title="' + (off ? 'В стоп-листе' : 'В продаже') + '"><span></span></button>' +
      '<button type="button" class="icon-btn m-edit" data-act="edit" aria-label="Изменить">' + ic('edit') + '</button>' +
      '<button type="button" class="icon-btn danger m-del" data-act="del" aria-label="Удалить">' + ic('trash') + '</button>' +
      '<div class="m-actions"><button type="button" class="btn sm" data-act="edit">Изменить</button><button type="button" class="btn sm danger" data-act="del">Удалить</button></div>' +
      '</div>';
  }
  function renderMList() {
    const box = $('#mList');
    if (!box) return;
    if (!Store.isLoaded('menu') || !Store.isLoaded('categories')) { box.innerHTML = '<div class="skeleton"></div>'; return; }
    if (!S.cats.length && !S.menu.length) {
      box.innerHTML = emptyHTML('Меню пустое', 'Загрузите готовое меню ВИАЙПИ или добавьте категории и блюда вручную.',
        '<button type="button" class="btn primary" data-act="seed">' + ic('download') + 'Загрузить меню ВИАЙПИ</button>');
      return;
    }
    const q = S.mQ.trim().toLowerCase();
    let items = menuSorted();
    if (S.mCat !== 'all') items = items.filter(i => i.cat === S.mCat);
    if (q) items = items.filter(i => (i.name + ' ' + (i.desc || '') + ' ' + (i.weight || '')).toLowerCase().indexOf(q) >= 0);
    if (!items.length) {
      box.innerHTML = emptyHTML(q ? 'Ничего не найдено' : 'В этой категории пока пусто', q ? 'Попробуйте другой запрос.' : 'Добавьте первое блюдо.',
        q ? '' : '<button type="button" class="btn primary" data-act="add-here">' + ic('plus') + 'Добавить позицию</button>');
      return;
    }
    if (S.mCat !== 'all') { box.innerHTML = '<div class="mlist">' + items.map(rowHTML).join('') + '</div>'; return; }
    let html = '', last = null, open = false;
    items.forEach(i => {
      if (i.cat !== last) {
        if (open) html += '</div></div>';
        html += '<div class="mgroup"><h2>' + esc(catName(i.cat)) + '</h2><div class="mlist">';
        open = true; last = i.cat;
      }
      html += rowHTML(i);
    });
    if (open) html += '</div></div>';
    box.innerHTML = html;
  }

  function itemModal(item) {
    const cats = catsSorted();
    if (!cats.length) { toast('Сначала создайте категорию', 'err'); catModal(null); return; }
    const it = item || { name: '', cat: (S.mCat !== 'all' && cats.some(c => c.id === S.mCat)) ? S.mCat : cats[0].id, price: '', weight: '', desc: '', active: true };
    const m = openModal('<h3>' + (item ? 'Изменить позицию' : 'Новая позиция') + '</h3>' +
      '<form id="itemForm" novalidate><div class="grid g-2">' +
      '<label class="fld span-2"><span>Название<i>*</i></span><input name="name" type="text" value="' + esc(it.name) + '" autocomplete="off"></label>' +
      '<label class="fld"><span>Категория</span><select name="cat">' + cats.map(c => '<option value="' + esc(c.id) + '"' + (c.id === it.cat ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' +
      '<label class="fld"><span>Цена, ₽<i>*</i></span><input name="price" type="number" inputmode="decimal" min="0" step="1" value="' + esc(it.price) + '"></label>' +
      '<label class="fld span-2"><span>Вес / выход</span><input name="weight" type="text" value="' + esc(it.weight || '') + '" placeholder="например, 255 гр" autocomplete="off"></label>' +
      '<label class="fld span-2"><span>Описание / состав</span><textarea name="desc" rows="3">' + esc(it.desc || '') + '</textarea></label>' +
      '</div><div class="check"><button type="button" class="switch" id="itActive" aria-pressed="' + (it.active !== false) + '"><span></span></button><span>В продаже <small style="color:var(--muted)">(выключите — стоп-лист)</small></span></div>' +
      '<div class="modal-actions">' + (item ? '<button type="button" class="btn danger left" id="itDel">Удалить</button>' : '') +
      '<button type="button" class="btn" id="itCancel">Отмена</button><button type="submit" class="btn primary">Сохранить</button></div></form>', '');
    const f = $('#itemForm', m);
    const g = n => f.elements[n].value;
    $('#itActive', m).onclick = e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); };
    $('#itCancel', m).onclick = closeModal;
    if (item) $('#itDel', m).onclick = () => { closeModal(); delItem(item); };
    f.addEventListener('submit', e => {
      e.preventDefault();
      const name = g('name').trim();
      if (!name) { f.elements.name.classList.add('err'); f.elements.name.focus(); return; }
      if (g('price').trim() === '') { f.elements.price.classList.add('err'); f.elements.price.focus(); return; }
      const maxSort = S.menu.reduce((mx, x) => Math.max(mx, num(x.sort)), 0);
      const rec = {
        name: name, cat: g('cat'), price: Math.max(0, num(g('price'))), weight: g('weight').trim(), desc: g('desc').trim(),
        active: $('#itActive', m).getAttribute('aria-pressed') === 'true',
        sort: item ? num(item.sort) : maxSort + 1, updatedAt: Date.now()
      };
      if (item && item.cat !== rec.cat) rec.sort = maxSort + 1;
      Store.save('menu', item ? item.id : Store.newId(), rec);
      closeModal();
      toast(item ? 'Позиция обновлена' : 'Позиция добавлена', 'ok');
    });
    setTimeout(() => { if (f.isConnected && !f.contains(document.activeElement)) f.elements.name.focus(); }, 50);
  }

  async function delItem(it) {
    const ok = await confirmBox({ title: 'Удалить позицию?', text: '«' + it.name + '» будет удалена из меню. Старые заказы не изменятся.', ok: 'Удалить', danger: true });
    if (!ok) return;
    Store.remove('menu', it.id);
    toast('Позиция удалена', 'ok');
  }

  function catModal(cat) {
    const m = openModal('<h3>' + (cat ? 'Изменить категорию' : 'Новая категория') + '</h3>' +
      '<form id="catForm" novalidate><label class="fld"><span>Название<i>*</i></span><input name="name" type="text" value="' + esc(cat ? cat.name : '') + '" autocomplete="off" placeholder="например, Напитки"></label>' +
      '<div class="modal-actions">' + (cat ? '<button type="button" class="btn danger left" id="cDel">Удалить</button>' : '') +
      '<button type="button" class="btn" id="cCancel">Отмена</button><button type="submit" class="btn primary">Сохранить</button></div></form>', 'sm');
    const f = $('#catForm', m);
    $('#cCancel', m).onclick = closeModal;
    if (cat) $('#cDel', m).onclick = async () => {
      closeModal();
      const items = S.menu.filter(i => i.cat === cat.id);
      const ok = await confirmBox({
        title: 'Удалить категорию?',
        text: items.length ? 'Категория «' + cat.name + '» и все её позиции (' + items.length + ') будут удалены.' : 'Категория «' + cat.name + '» будет удалена.',
        ok: 'Удалить', danger: true
      });
      if (!ok) return;
      Store.batch(items.map(i => ({ col: 'menu', id: i.id, del: true })).concat([{ col: 'categories', id: cat.id, del: true }]));
      if (S.mCat === cat.id) S.mCat = 'all';
      toast('Категория удалена', 'ok');
    };
    f.addEventListener('submit', e => {
      e.preventDefault();
      const name = f.elements.name.value.trim();
      if (!name) { f.elements.name.classList.add('err'); f.elements.name.focus(); return; }
      if (cat) Store.save('categories', cat.id, Object.assign({}, cat, { name: name }));
      else {
        const id = Store.newId();
        Store.save('categories', id, { name: name, sort: S.cats.reduce((mx, c) => Math.max(mx, num(c.sort)), 0) + 1 });
        S.mCat = id;
      }
      closeModal();
      toast(cat ? 'Категория обновлена' : 'Категория добавлена', 'ok');
    });
    setTimeout(() => { if (f.isConnected && !f.contains(document.activeElement)) f.elements.name.focus(); }, 50);
  }

  /* ======================= загрузка исходного меню ====================== */
  /* Наборы (напитки и т. п.): добавляются только недостающие позиции, ваши правки не трогаются */
  function packOps(pack, state) {
    const ops = [];
    pack.categories.forEach(c => { if (!state.haveC.has(c.id)) { state.haveC.add(c.id); ops.push({ col: 'categories', id: c.id, data: { name: c.name, sort: ++state.cSort } }); } });
    pack.items.forEach((r, i) => {
      const id = pack.prefix + String(i + 1).padStart(3, '0');
      if (state.haveM.has(id)) return;
      state.haveM.add(id);
      ops.push({ col: 'menu', id: id, data: { name: r[1], cat: r[0], price: r[2], weight: r[3], desc: r[4] || '', active: true, sort: ++state.mSort, updatedAt: state.now } });
    });
    ops.push({ col: 'meta', id: 'pack_' + pack.id, data: { done: true, at: state.now } });
    return ops;
  }
  function packState(cats, menu) {
    return {
      now: Date.now(), haveC: new Set(cats.map(c => c.id)), haveM: new Set(menu.map(m => m.id)),
      cSort: Math.max(0, ...cats.map(c => +c.sort || 0)), mSort: Math.max(0, ...menu.map(m => +m.sort || 0))
    };
  }
  function doSeed() {
    const seed = window.VIP_SEED;
    if (!seed) return Promise.resolve();
    const now = Date.now(), ops = [];
    seed.categories.forEach((c, i) => ops.push({ col: 'categories', id: c.id, data: { name: c.name, sort: i + 1 } }));
    seed.items.forEach((r, i) => ops.push({
      col: 'menu', id: 's' + String(i + 1).padStart(3, '0'),
      data: { name: r[1], cat: r[0], price: r[2], weight: r[3], desc: r[4] || '', active: true, sort: i + 1, updatedAt: now }
    }));
    ops.push({ col: 'meta', id: 'seed', data: { done: true, at: now } });
    const st = packState(seed.categories.map((c, i) => ({ id: c.id, sort: i + 1 })), seed.items.map((r, i) => ({ id: 's' + String(i + 1).padStart(3, '0'), sort: i + 1 })));
    (window.VIP_PACKS || []).forEach(p => packOps(p, st).forEach(op => ops.push(op)));
    toast('Меню ВИАЙПИ загружено', 'ok');
    return Store.batch(ops);
  }
  function topUpPacks() {
    const todo = (window.VIP_PACKS || []).filter(p => !Store.get('meta').some(m => m.id === 'pack_' + p.id && m.done));
    if (!todo.length) return;
    const st = packState(S.cats, S.menu), ops = [];
    todo.forEach(p => packOps(p, st).forEach(op => ops.push(op)));
    toast('В меню добавлено: ' + todo.map(p => p.title.toLowerCase()).join(', '), 'ok');
    return Store.batch(ops);
  }
  function maybeSeed() {
    if (S.seedChecked || !isStaff()) return;
    if (!Store.isLoaded('categories') || !Store.isLoaded('menu') || !Store.isLoaded('meta')) return;
    if (!Store.isSynced()) return;
    S.seedChecked = true;
    const done = Store.get('meta').some(m => m.id === 'seed' && m.done);
    if (done) { topUpPacks(); return; }
    if (S.cats.length || S.menu.length) {
      /* меню уже собрано вручную — исходное не навязываем, только отмечаем наборы как «пройденные» */
      const now = Date.now();
      Store.batch([{ col: 'meta', id: 'seed', data: { done: true, at: now } }].concat((window.VIP_PACKS || []).map(p => ({ col: 'meta', id: 'pack_' + p.id, data: { done: true, at: now } }))));
      return;
    }
    doSeed();
  }

  /* ===================== автоудаление старых заказов ===================== */
  /* Заказ хранится до (дата заказа + N дней) включительно, на следующий день удаляется. N меняется в настройках (0 = выключено). */
  function autoDays() {
    const m = S.meta.find(x => x.id === 'settings');
    const v = m && m.autoDeleteDays != null ? Math.floor(num(m.autoDeleteDays)) : AUTO_DEFAULT;
    return v >= 0 && v <= 365 ? v : AUTO_DEFAULT;
  }
  const deleteOn = o => (o && /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') && autoDays() > 0) ? addDays(o.date, autoDays() + 1) : '';
  const daysWord = n => (n % 10 === 1 && n % 100 !== 11) ? 'день' : ([2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)) ? 'дня' : 'дней';
  const autoText = () => { const d = autoDays(); return d > 0 ? 'Заказы удаляются автоматически через ' + d + ' ' + daysWord(d) + ' после даты' : 'Автоудаление заказов выключено'; };
  const busyOrderId = () => { const r = parseRoute(); return (r.name === 'edit' || r.name === 'view') ? r.id : ''; };

  /* «сегодня» берём не из часов телефона, а из заголовка Date ответа сервера — неверная дата на устройстве ничего не удалит */
  function trustedToday() {
    return new Promise(res => {
      let done = false;
      const fin = v => { if (!done) { done = true; res(v); } };
      setTimeout(() => fin(null), 5000);
      try {
        fetch(location.pathname + '?clock=' + Date.now(), { method: 'HEAD', cache: 'no-store' })
          .then(r => { const t = Date.parse(r.headers.get('Date') || ''); fin(isFinite(t) ? toISO(new Date(t)) : null); })
          .catch(() => fin(null));
      } catch (e) { fin(null); }
    });
  }
  let cleaning = false, cleanTimer = null;
  function scheduleCleanup(force) { clearTimeout(cleanTimer); cleanTimer = setTimeout(() => autoCleanup(!!force), force ? 200 : 1500); }
  async function autoCleanup(force) {
    if (cleaning || !S.appShown || !isStaff() || autoDays() <= 0) return;
    if (!Store.isLoaded('orders') || !Store.isLoaded('meta') || !Store.isLoaded('sales')) return;
    if (Store.state.salesDenied) return;   /* журнал продаж недоступен (правила Firestore не обновлены) — ничего не удаляем, чтобы не потерять продажи */
    if (Store.state.mode === 'cloud' && !Store.isSynced()) return;
    if ($('.modal')) { scheduleCleanup(force); return; }
    cleaning = true;
    try {
      const today = await trustedToday();
      if (today) S.trustedDay = today;   /* «сегодня» по серверу — им же считается превью в настройках */
      if (!today || today < BUILD_DATE) return;
      const key = today + ':' + autoDays();
      if (!force && S.cleanedOn === key) return;
      const busy = busyOrderId();
      const old = S.orders.filter(o => { const d = deleteOn(o); return d && d <= today && o.id !== busy; });
      S.cleanedOn = key;
      if (!old.length) return;
      if (old.length > 8) {
        const ok = await confirmBox({ title: 'Удалить старые заказы?', text: 'Найдено заказов старше ' + autoDays() + ' ' + daysWord(autoDays()) + ' после даты: ' + old.length + '. Удалить их из журнала? (Резервную копию можно скачать в меню профиля.)', ok: 'Удалить ' + old.length, danger: true });
        if (!ok) return;
      }
      /* продажа записывается в журнал продаж В ТОМ ЖЕ пакете, что и удаление бланка: бланка уже не будет, а сумма в продажах останется */
      await Store.batch(pendingSalesOps(old).concat(old.map(o => ({ col: 'orders', id: o.id, del: true }))));
      toast('Автоудаление: удалено старых заказов — ' + old.length, 'ok');
    } catch (e) { console.error('Автоудаление', e); } finally { cleaning = false; }
  }
  function openAutoSettings() {
    const m = openModal('<h3>Автоудаление заказов</h3>' +
      '<p class="modal-text">Заказ остаётся в журнале до даты заказа <b>+ N дней</b> включительно, а на следующий день удаляется автоматически. <b>0</b> — не удалять.</p>' +
      '<label class="fld"><span>Дней после даты заказа</span><input id="adDays" type="number" inputmode="numeric" min="0" max="365" step="1" value="' + autoDays() + '"></label>' +
      '<p class="modal-text" id="adInfo"></p>' +
      '<div class="modal-actions"><button type="button" class="btn" data-no>Отмена</button><button type="button" class="btn primary" data-yes>Сохранить</button></div>', 'sm');
    const inp = $('#adDays', m), info = $('#adInfo', m);
    const val = () => { const v = String(inp.value).trim(); return /^\d{1,3}$/.test(v) && +v <= 365 ? +v : null; };
    const preview = () => {
      const v = val();
      if (v == null) { info.textContent = 'Введите число от 0 до 365.'; return; }
      if (v === 0) { info.textContent = 'Автоудаление будет выключено.'; return; }
      const t = S.trustedDay || todayISO();
      const n = S.orders.filter(o => /^\d{4}-\d{2}-\d{2}$/.test(o.date || '') && addDays(o.date, v + 1) <= t).length;
      info.textContent = n ? 'Сразу после сохранения будет удалено заказов: ' + n + '.' : 'Сейчас под удаление ничего не попадает.';
    };
    inp.addEventListener('input', preview); preview();
    $('[data-no]', m).onclick = closeModal;
    $('[data-yes]', m).onclick = () => {
      const v = val();
      if (v == null) { inp.classList.add('err'); inp.focus(); return; }
      closeModal();
      Store.save('meta', 'settings', { autoDeleteDays: v, updatedAt: Date.now() });
      toast(v ? 'Автоудаление: через ' + v + ' ' + daysWord(v) + ' после даты' : 'Автоудаление выключено', 'ok');
      refreshAutoNote();
      scheduleCleanup(true);
    };
    inp.focus(); inp.select();
  }
  function refreshAutoNote() {
    const el = $('#autoNote');
    if (el) el.innerHTML = ic('trash') + '<span>' + esc(autoText()) + '</span><u>Изменить</u>';
  }

  /* ============ обновление приложения: новая версия → кнопка «Обновить» ============ */
  function checkVersion() {
    try {
      fetch('version.json?_=' + Date.now(), { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(j => { if (j && j.version && j.version !== APP_VERSION) showUpdateBar(j.version); })
        .catch(() => { });
    } catch (e) { /* ignore */ }
  }
  function showUpdateBar(ver) {
    if ($('#updBar')) return;
    const el = document.createElement('div');
    el.id = 'updBar'; el.className = 'upd-bar'; el.setAttribute('role', 'status');
    el.innerHTML = '<span>Вышла новая версия приложения</span><button type="button" class="btn sm primary">Обновить</button>';
    document.body.appendChild(el);
    $('button', el).onclick = () => { location.replace(location.pathname + '?v=' + encodeURIComponent(ver) + (location.hash || '')); };
  }

  /* ========================= официанты (только просмотр) ===================== */
  const TR = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'c', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya' };
  const toLogin = name => String(name || '').toLowerCase().split('').map(ch => (TR[ch] != null ? TR[ch] : ch)).join('').replace(/[^a-z0-9._-]+/g, '').slice(0, 20);
  const LOGIN_RE = /^[a-z0-9._-]{3,24}$/;
  function genPassword() {
    const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint32Array(8);
    (window.crypto || window.msCrypto).getRandomValues(r);
    return Array.from(r, x => A[x % A.length]).join('');
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
    return new Promise((res, rej) => {
      const ta = document.createElement('textarea');
      ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } finally { ta.remove(); }
    });
  }
  function openWaiters() {
    const m = openModal('<h3>Официанты</h3>' +
      '<p class="modal-text">Эти аккаунты могут только <b>смотреть</b> заказы. Создавать, менять и удалять заказы, открывать меню и настройки они не могут.</p>' +
      '<div id="wList" class="wt-list"></div><div id="wBox"></div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>Готово</button></div>', 'sm wt-modal');
    const list = $('#wList', m), box = $('#wBox', m);
    const rows = () => Store.get('users').filter(u => u.role === 'viewer').sort((a, b) => String(a.name || a.username).localeCompare(String(b.name || b.username), 'ru'));
    const drawList = () => {
      const us = rows();
      list.innerHTML = us.length ? us.map(u => {
        const on = u.active !== false;
        return '<div class="wt-row' + (on ? '' : ' off') + '" data-uid="' + esc(u.id) + '">' +
          '<span class="wt-av">' + esc(String(u.name || u.username || '?').trim().charAt(0).toUpperCase()) + '</span>' +
          '<span class="wt-info"><b>' + esc(u.name || u.username) + '</b><small>логин: ' + esc(u.username) + (on ? '' : ' · отключён') + '</small></span>' +
          '<button type="button" class="icon-btn" data-wa="toggle" title="' + (on ? 'Отключить доступ' : 'Включить доступ') + '" aria-label="' + (on ? 'Отключить доступ' : 'Включить доступ') + '">' + ic(on ? 'pause' : 'play') + '</button>' +
          '<button type="button" class="icon-btn danger" data-wa="del" title="Удалить" aria-label="Удалить">' + ic('trash') + '</button></div>';
      }).join('') : '<p class="wt-empty">Пока нет ни одного официанта.</p>';
    };
    let unwatch = null;
    unwatch = Store.watch('users', () => { if (!document.body.contains(m)) { if (unwatch) unwatch(); return; } drawList(); });
    const showAddBtn = () => { box.innerHTML = '<button type="button" class="btn wt-add" data-wa="new">' + ic('plus') + 'Добавить официанта</button>'; };
    showAddBtn();

    const showForm = () => {
      box.innerHTML = '<form id="wForm" class="wt-form" novalidate autocomplete="off">' +
        '<label class="fld"><span>Имя</span><input name="name" type="text" maxlength="40" placeholder="Например: Иван" autocomplete="off"></label>' +
        '<label class="fld"><span>Логин <i>латиницей</i></span><input name="login" type="text" maxlength="24" placeholder="ivan" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></label>' +
        '<div class="fld"><span>Пароль <i>от 6 символов</i></span><div class="wt-pass"><input name="pass" type="text" maxlength="40" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Пароль">' +
        '<button type="button" class="btn" data-wa="gen" title="Сгенерировать пароль">' + ic('dice') + '<span>Сгенерировать</span></button></div></div>' +
        '<p class="login-err" id="wErr" role="alert"></p>' +
        '<div class="wt-form-actions"><button type="button" class="btn" data-wa="cancel">Отмена</button><button type="submit" class="btn primary" id="wCreate">Создать</button></div></form>';
      const f = $('#wForm', box);
      let loginTouched = false;
      f.elements.pass.value = genPassword();
      f.elements.name.addEventListener('input', () => { if (!loginTouched) f.elements.login.value = toLogin(f.elements.name.value); });
      f.elements.login.addEventListener('input', () => { loginTouched = true; });
      f.addEventListener('submit', async e => {
        e.preventDefault();
        const name = f.elements.name.value.trim(), login = f.elements.login.value.trim().toLowerCase(), pass = f.elements.pass.value.trim();
        const err = $('#wErr', f), btn = $('#wCreate', f);
        const bad = (msg, el) => { err.textContent = msg; if (el) { el.classList.add('err'); el.focus(); } };
        $$('.err', f).forEach(x => x.classList.remove('err'));
        if (!name) return bad('Укажите имя официанта.', f.elements.name);
        if (!LOGIN_RE.test(login)) return bad('Логин: 3–24 символа, только латинские буквы, цифры и . _ -', f.elements.login);
        if (rows().some(u => u.username === login)) return bad('Такой логин уже есть в списке.', f.elements.login);
        if (pass.length < 6) return bad('Пароль — не меньше 6 символов.', f.elements.pass);
        err.textContent = ''; btn.disabled = true; btn.textContent = 'Создаём…';
        try {
          await Store.createViewer(login, name, pass);
          showCreds(name, login, pass);
        } catch (ex) {
          btn.disabled = false; btn.textContent = 'Создать';
          if (ex && ex.code === 'permission-denied') err.textContent = 'Нет прав: обновите правила Firestore (файл firestore.rules, см. README).';
          else err.textContent = Store.authErrorText(ex);
        }
      });
      f.elements.name.focus();
    };
    const showCreds = (name, login, pass) => {
      const url = location.origin + location.pathname.replace(/index\.html$/, '');
      const text = 'ВИАЙПИ РЕСТОБАР · заказы (просмотр)\nСсылка: ' + url + '\nЛогин: ' + login + '\nПароль: ' + pass;
      box.innerHTML = '<div class="wt-creds"><div class="wt-ok">' + ic('check') + '<b>Готово: ' + esc(name) + '</b></div>' +
        '<p class="modal-text">Передайте официанту. Пароль нигде больше не отображается — сохраните его сейчас.</p>' +
        '<dl><dt>Ссылка</dt><dd>' + esc(url) + '</dd><dt>Логин</dt><dd><b>' + esc(login) + '</b></dd><dt>Пароль</dt><dd><b>' + esc(pass) + '</b></dd></dl>' +
        '<div class="wt-form-actions"><button type="button" class="btn" data-wa="copy">' + ic('copy') + '<span>Копировать</span></button>' +
        (navigator.share ? '<button type="button" class="btn" data-wa="share">' + ic('share') + '<span>Отправить</span></button>' : '') +
        '<button type="button" class="btn primary" data-wa="again">' + ic('plus') + '<span>Ещё один</span></button></div></div>';
      box.dataset.text = text;
    };

    m.addEventListener('click', async e => {
      const b = e.target.closest('[data-wa],[data-close]');
      if (!b) return;
      if (b.dataset.close != null) { closeModal(); return; }
      const a = b.dataset.wa;
      if (a === 'new' || a === 'again') showForm();
      else if (a === 'cancel') showAddBtn();
      else if (a === 'gen') { const f = $('#wForm', box); if (f) { f.elements.pass.value = genPassword(); f.elements.pass.classList.remove('err'); } }
      else if (a === 'copy') copyText(box.dataset.text || '').then(() => toast('Скопировано', 'ok'), () => toast('Не удалось скопировать', 'err'));
      else if (a === 'share') navigator.share({ text: box.dataset.text || '' }).catch(() => { });
      else if (a === 'toggle' || a === 'del') {
        const row = b.closest('.wt-row'), u = row && Store.get('users').find(x => x.id === row.dataset.uid);
        if (!u) return;
        if (a === 'toggle') {
          const on = u.active !== false;
          await Store.setViewerActive(u.id, !on);
          toast(on ? 'Доступ отключён: ' + (u.name || u.username) : 'Доступ включён: ' + (u.name || u.username), 'ok');
        } else {
          const ok = await confirmBox({ title: 'Удалить официанта?', text: (u.name || u.username) + ' (логин ' + u.username + ') сразу потеряет доступ к заказам.', ok: 'Удалить', danger: true });
          if (ok) { await Store.removeViewer(u.id); toast('Официант удалён', 'ok'); }
          openWaiters();   /* confirmBox закрыл окно — открываем список снова */
        }
      }
    });
  }

  /* смена собственного пароля (для официанта) */
  function openPassword() {
    const m = openModal('<h3>Сменить пароль</h3>' +
      '<form id="pwForm" novalidate autocomplete="off" class="wt-form">' +
      '<label class="fld"><span>Текущий пароль</span><input name="old" type="password" autocomplete="current-password"></label>' +
      '<label class="fld"><span>Новый пароль <i>от 6 символов</i></span><input name="n1" type="password" autocomplete="new-password"></label>' +
      '<label class="fld"><span>Повторите новый пароль</span><input name="n2" type="password" autocomplete="new-password"></label>' +
      '<p class="login-err" id="pwErr" role="alert"></p>' +
      '<div class="wt-form-actions"><button type="button" class="btn" data-no>Отмена</button><button type="submit" class="btn primary" id="pwOk">Сохранить</button></div></form>', 'sm');
    const f = $('#pwForm', m), err = $('#pwErr', m);
    $('[data-no]', m).onclick = closeModal;
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const o = f.elements.old.value, a = f.elements.n1.value, b = f.elements.n2.value;
      if (!o) { err.textContent = 'Введите текущий пароль.'; return; }
      if (a.length < 6) { err.textContent = 'Новый пароль — не меньше 6 символов.'; return; }
      if (a !== b) { err.textContent = 'Новые пароли не совпадают.'; return; }
      err.textContent = ''; $('#pwOk', m).disabled = true;
      try { await Store.changePassword(o, a); closeModal(); toast('Пароль изменён', 'ok'); }
      catch (ex) { $('#pwOk', m).disabled = false; err.textContent = (ex && /wrong-password|invalid-credential/.test(ex.code || '')) ? 'Текущий пароль неверный.' : Store.authErrorText(ex); }
    });
    f.elements.old.focus();
  }

  /* ======================== шапка, вход, состояние ====================== */
  const NAV = [['orders', 'list', 'Журнал'], ['new', 'plus', 'Новый заказ'], ['menu', 'book', 'Меню'], ['sales', 'chart', 'Продажи']];
  function setupChrome() {
    $$('[data-nav]').forEach(a => {
      const n = NAV.find(x => x[0] === a.dataset.nav);
      a.innerHTML = ic(n[1]) + '<span>' + n[2] + '</span>';
    });
    $('#userBtn').innerHTML = ic('user');
    $('#userBtn').onclick = e => { e.stopPropagation(); togglePopover(); };
    $('#syncPill').onclick = showSyncInfo;
  }
  function setNav(name) { $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === name)); }

  function togglePopover() {
    const ex = $('.popover');
    if (ex) { ex.remove(); return; }
    const st = Store.state;
    const el = document.createElement('div');
    el.className = 'popover';
    const viewer = isViewer(), pr = st.profile || {};
    const who = viewer ? ((pr.name || pr.username || 'Официант') + (pr.username ? ' · @' + pr.username : '')) : (st.mode === 'cloud' ? ((st.user && st.user.email) || '') : 'Локальный (без входа)');
    el.innerHTML = '<div class="who"><small>' + (viewer ? 'Официант · только просмотр' : st.mode === 'cloud' ? 'Вы вошли как' : 'Режим') + '</small><b>' + esc(who) + '</b></div>' +
      (viewer ? '<button type="button" data-a="pass">' + ic('lock') + 'Сменить пароль</button>' :
        '<button type="button" data-a="backup">' + ic('download') + 'Резервная копия (JSON)</button>' +
        '<button type="button" data-a="restore">' + ic('upload') + 'Восстановить из копии</button>' +
        '<button type="button" data-a="auto">' + ic('trash') + (autoDays() > 0 ? 'Автоудаление: ' + autoDays() + ' ' + daysWord(autoDays()) : 'Автоудаление: выкл.') + '</button>' +
        (canManage() ? '<button type="button" data-a="waiters">' + ic('users') + 'Официанты (просмотр)</button>' : '')) +
      (st.mode === 'cloud' ? '<button type="button" data-a="logout">' + ic('logout') + 'Выйти</button>' : '') +
      '<div class="ver">Версия ' + esc(APP_VERSION) + '</div>';
    $('.top-right').appendChild(el);
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-a]');
      if (!b) return;
      el.remove();
      if (b.dataset.a === 'backup') exportBackup();
      if (b.dataset.a === 'restore') pickBackup();
      if (b.dataset.a === 'auto') openAutoSettings();
      if (b.dataset.a === 'waiters') openWaiters();
      if (b.dataset.a === 'pass') openPassword();
      if (b.dataset.a === 'logout') Store.signOut();
    });
    setTimeout(() => {
      const off = ev => {
        if (el.contains(ev.target) && !ev.target.closest('[data-a]')) return;
        el.remove();
        document.removeEventListener('click', off);
      };
      document.addEventListener('click', off);
    }, 0);
  }
  function pickBackup() {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = '.json,application/json'; inp.hidden = true;
    document.body.appendChild(inp);
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0];
      setTimeout(() => inp.remove(), 0);
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        let data = null;
        try { data = JSON.parse(String(rd.result)); } catch (e) { data = null; }
        const n = data && ['categories', 'menu', 'orders', 'sales'].reduce((a, c) => a + (Array.isArray(data[c]) ? data[c].length : 0), 0);
        if (!data || !n) { toast('Этот файл не похож на резервную копию приложения.', 'err'); return; }
        const m = openModal('<h3>Восстановить из копии?</h3><p class="modal-text">В файле: ' + n + ' записей (меню, категории, заказы, продажи). Они будут добавлены к текущим данным; записи с теми же номерами заменятся версиями из файла.</p><div class="modal-actions"><button type="button" class="btn" id="rsNo">Отмена</button><button type="button" class="btn primary" id="rsYes">Восстановить</button></div>', 'sm');
        $('#rsNo', m).onclick = closeModal;
        $('#rsYes', m).onclick = () => {
          $('#rsYes', m).disabled = true;
          Store.importBackup(data).then(c => { closeModal(); toast('Восстановлено: ' + Object.keys(c).map(k => c[k]).reduce((a, b) => a + b, 0) + ' записей', 'ok'); }, ex => { closeModal(); toast(Store.authErrorText(ex), 'err'); });
        };
      };
      rd.onerror = () => toast('Не удалось прочитать файл.', 'err');
      rd.readAsText(f);
    });
    inp.click();
  }
  function exportBackup() {
    const data = { app: 'vip-restobar', exportedAt: new Date().toISOString(), categories: S.cats, menu: S.menu, orders: S.orders, sales: S.sales };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vip-backup-' + todayISO() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
    toast('Резервная копия скачана', 'ok');
  }

  function syncInfo() {
    const st = Store.state;
    if (st.mode === 'local') return { cls: 'local', txt: 'Локально', title: 'Локальный режим', text: 'Данные сохраняются только в этом браузере, на этом устройстве. Чтобы заказы и меню были онлайн и на всех телефонах, подключите Firebase — шаги описаны в README.md (раздел «Подключение Firebase»).' };
    if (st.error === 'permission' && st.backend === 'self') return { cls: 'bad', txt: 'Нет прав', title: 'Нет прав', text: 'У этой учётной записи нет права на это действие.' };
    if (st.error === 'permission') return { cls: 'bad', txt: 'Нет доступа', title: 'Нет доступа к базе', text: 'Проверьте правила Firestore и список разрешённых email в файле firestore.rules (см. README).' };
    const srv = st.backend === 'self' ? 'на сервер' : 'в облако';
    if (!st.online) return { cls: 'bad', txt: 'Нет сети', title: 'Нет соединения', text: 'Можно продолжать работать: изменения сохранятся на устройстве и отправятся ' + srv + ', как только появится интернет.' };
    if (st.serverDown && st.backend === 'self') return { cls: 'bad', txt: 'Нет связи', title: 'Нет связи с сервером', text: 'Интернет есть, но сервер ресторана не отвечает. Приложение показывает данные, сохранённые на этом устройстве; всё, что вы создадите, отправится само, когда связь появится. Если так долго — проверьте, что сервер включён, или сообщите администратору.' };
    if (st.serverDown) return { cls: 'bad', txt: 'Нет связи', title: 'Нет связи с сервером', text: 'Интернет есть, но сервер данных (Google Firebase) не отвечает. Приложение показывает данные, сохранённые на этом устройстве; всё, что вы создадите, отправится само, когда связь появится. Если вы без VPN — Google может блокироваться вашим оператором: нажмите «Проверить связь».', check: true };
    if (st.pending) return { cls: 'warn', txt: 'Синхронизация…', title: 'Синхронизация', text: 'Изменения отправляются ' + srv + '.' };
    return { cls: 'ok', txt: 'Онлайн', title: 'Онлайн', text: st.backend === 'self' ? 'Все данные сохранены на сервере ресторана и доступны на всех устройствах.' : 'Все данные сохранены в облаке и доступны на всех ваших устройствах.' };
  }
  function renderSync() {
    const i = syncInfo(), el = $('#syncPill');
    if (!el) return;
    el.className = 'pill ' + i.cls;
    el.innerHTML = '<i></i><span>' + esc(i.txt) + '</span>';
    el.title = i.title;
  }
  function showSyncInfo() {
    const i = syncInfo();
    const m = openModal('<h3>' + esc(i.title) + '</h3><p class="modal-text">' + esc(i.text) + '</p><div class="modal-actions">' +
      (Store.state.backend === 'firebase' ? '<a class="btn left" href="net-check.html" target="_blank" rel="noopener">' + ic('cloud') + '<span>Проверить связь</span></a>' : '') +
      '<button type="button" class="btn primary" id="siOk">Понятно</button></div>', 'sm');
    $('#siOk', m).onclick = closeModal;
  }
  let lastErr = null;
  function errorToast(st) {
    if (st.error && st.error !== lastErr) {
      lastErr = st.error;
      toast({
        permission: st.backend === 'self' ? 'Нет прав на это действие.' : 'Нет доступа к базе данных. Проверьте правила Firestore и список email в firestore.rules (см. README).',
        sync: st.backend === 'self' ? 'Не удалось получить данные с сервера.' : 'Не удалось получить данные из облака.',
        write: st.backend === 'self' ? 'Сервер не принял изменения. Данные обновлены с сервера.' : 'Не удалось сохранить изменения в облаке. Проверьте соединение.',
        storage: 'Не удалось записать в память браузера (возможно, она заполнена).'
      }[st.error] || 'Ошибка', 'err');
    } else if (!st.error) lastErr = null;
  }
  function renderBanner() {
    const b = $('#banner');
    if (Store.state.mode === 'local' && !S.bannerOff) {
      b.innerHTML = '<div class="banner">' + ic('cloud') + '<p>Локальный режим: данные хранятся только на этом устройстве. Чтобы всё сохранялось онлайн, подключите Firebase — см. README.md.</p><button type="button" id="bannerX" aria-label="Закрыть">' + ic('x') + '</button></div>';
      $('#bannerX').onclick = () => { S.bannerOff = true; b.innerHTML = ''; };
    } else b.innerHTML = '';
  }

  function showLogin() {
    $('#app').hidden = true;
    const el = $('#login');
    el.hidden = false;
    if (el.dataset.built === 'login') { const pf = $('#loginForm'); if (pf) { pf.elements.pass.value = ''; const lb = $('#loginBtn'); lb.disabled = false; lb.textContent = 'Войти'; } return; }
    el.dataset.built = 'login';
    el.innerHTML = '<div class="login-card"><img src="assets/logo-gold.png" alt="ВИАЙПИ"><h1>ВИАЙПИ</h1><p class="sub">Искусство отдыха · заказы</p>' +
      '<form id="loginForm" novalidate>' +
      '<label class="fld"><span>Логин или email</span><input name="email" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required></label>' +
      '<label class="fld"><span>Пароль</span><input name="pass" type="password" autocomplete="current-password" required></label>' +
      '<p class="login-err" id="loginErr" role="alert"></p>' +
      '<button type="submit" class="btn primary" id="loginBtn">Войти</button></form></div>';
    const f = $('#loginForm');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const login = f.elements.email.value.trim(), pass = f.elements.pass.value;
      const err = $('#loginErr'), btn = $('#loginBtn');
      if (!login || !pass) { err.textContent = 'Введите логин (или email) и пароль.'; return; }
      err.textContent = ''; btn.disabled = true;
      Store.signIn(Store.loginToEmail(login), pass).then(() => { btn.textContent = 'Входим…'; }, ex => { err.textContent = Store.authErrorText(ex); btn.disabled = false; });
    });
  }
  function showNoAccess(role) {
    $('#app').hidden = true;
    const el = $('#login');
    el.hidden = false;
    if (el.dataset.built === 'noaccess:' + role) return;
    el.dataset.built = 'noaccess:' + role;
    const email = (Store.state.user && Store.state.user.email) || '';
    el.innerHTML = '<div class="login-card"><img src="assets/logo-gold.png" alt="ВИАЙПИ"><h1>ВИАЙПИ</h1>' +
      '<p class="sub">' + (role === 'disabled' ? 'Доступ приостановлен' : 'Нет доступа') + '</p>' +
      '<p class="na-text">' + (role === 'disabled' ? 'Ваш доступ отключён администратором.' : 'У этой учётной записи нет доступа к заказам.') + ' Обратитесь к администратору.</p>' +
      (email ? '<p class="na-mail">' + esc(email.replace(/@waiter\.vip$/, '')) + '</p>' : '') +
      '<button type="button" class="btn primary" id="naOut">Выйти</button></div>';
    $('#naOut').onclick = () => Store.signOut();
  }
  function showFatal() {
    $('#app').hidden = true;
    const el = $('#login');
    el.hidden = false;
    el.dataset.built = 'fatal';
    const self = Store.state.backend === 'self';
    if (self) {
      el.innerHTML = '<div class="fatal"><h1>Нет соединения</h1><p>Не удаётся связаться с сервером ВИАЙПИ. Проверьте интернет (Wi-Fi или мобильную сеть) и повторите. Если вы уже входили на этом устройстве, приложение откроется с сохранёнными данными, как только связь появится.</p>' +
        '<div class="fatal-btns"><button type="button" class="btn primary" id="retry">Повторить</button></div></div>';
      $('#retry').onclick = () => location.reload();
      return;
    }
    el.innerHTML = '<div class="fatal"><h1>Нет соединения</h1><p>Не удалось загрузить сервисы Google (Firebase). Проверьте интернет. Если вы без VPN — Google может быть недоступен у вашего оператора: нажмите «Проверить связь», она покажет, что именно блокируется.</p>' +
      '<div class="fatal-btns"><button type="button" class="btn primary" id="retry">Повторить</button><a class="btn" href="net-check.html">Проверить связь</a></div></div>';
    $('#retry').onclick = () => location.reload();
  }
  function showApp() {
    $('#login').hidden = true;
    $('#app').hidden = false;
    if (S.appShown) return;
    S.appShown = true;
    renderBanner();
    route();
  }

  function onState(st) {
    renderSync();
    errorToast(st);
    if (st.mode === 'cloud') {
      if (!st.authReady) return;
      if (st.loadError) { showFatal(); return; }
      if (!st.user) {
        if (S.appShown) { S.appShown = false; S.seedChecked = false; S.cleanedOn = ''; closeModal(); closeZoom(true); }
        document.body.classList.remove('viewer');
        showLogin();
      } else if (st.role === null) {
        /* роль ещё определяется — экран входа остаётся */
      } else if (st.role === 'none' || st.role === 'disabled') {
        if (S.appShown) { S.appShown = false; closeModal(); closeZoom(true); }
        document.body.classList.remove('viewer');
        showNoAccess(st.role);
      } else {
        document.body.classList.toggle('viewer', st.role === 'viewer');
        if (!S.appShown) showApp();
      }
    } else if (!S.appShown) showApp();
    maybeSeed();
  }

  /* ============================== роутер ================================ */
  function parseRoute() {
    const h = (location.hash || '').replace(/^#\/?/, '');
    const p = h.split('/');
    let id = '';
    try { id = p[1] ? decodeURIComponent(p[1]) : ''; } catch (e) { id = p[1] || ''; }
    return { name: p[0] || 'orders', id: id };
  }
  function onHash() {
    if (S.view === 'editor' && S.dirty) {
      if (!window.confirm('Есть несохранённые изменения. Выйти без сохранения?')) {
        history.replaceState(null, '', S.lastHash || '#/orders');
        return;
      }
      S.dirty = false;
    }
    route();
  }
  function route() {
    if (!S.appShown) return;
    const r = parseRoute();
    if (isViewer() && r.name !== 'orders' && r.name !== 'view') { location.replace('#/orders'); return; }   /* официанту — только журнал и просмотр */
    S.lastHash = location.hash || '#/orders';
    S.pendingRoute = false;
    closeModal();
    switch (r.name) {
      case 'orders': renderOrders(); setNav('orders'); break;
      case 'new': renderEditor(''); setNav('new'); break;
      case 'edit': renderEditor(r.id); setNav('orders'); break;
      case 'view': renderView(r.id); setNav('orders'); break;
      case 'menu': renderMenu(); setNav('menu'); break;
      case 'sales': renderSales(); setNav('sales'); break;
      default: location.replace('#/orders'); return;
    }
    document.body.dataset.view = S.view;
    window.scrollTo(0, 0);
  }

  /* ===================== обновление при изменении данных ================ */
  function refresh(col) {
    if (!S.appShown) return;
    if (S.pendingRoute && Store.isLoaded('orders')) { route(); return; }
    const a = document.activeElement;
    if (S.view === 'menu' && a && a.classList && a.classList.contains('in-price')) { S.deferred = true; return; }
    switch (S.view) {
      case 'orders': if (col === 'orders') renderOrdersBody(); break;
      case 'menu': if (col === 'menu' || col === 'categories') renderMenuBody(); break;
      case 'sales': if (col === 'orders' || col === 'sales' || col === 'meta') renderSalesBody(); break;
      case 'view':
        if (col === 'orders') { S.quiet = true; renderView(parseRoute().id); S.quiet = false; }
        break;
      case 'editor':
        if ((col === 'menu' || col === 'categories') && S.draft) { renderPickerChips(); renderPickerItems(); }
        break;
      default: break;
    }
  }

  /* ======================= офлайн-кэш (Service Worker) ======================= */
  /* Приложение и библиотека Firebase сохраняются на устройстве: дальше оно открывается мгновенно
     и без интернета (и когда зарубежные серверы недоступны). Обновление приходит само. */
  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (navigator.webdriver && !/[?&]sw=1/.test(location.search)) return;    /* автотесты работают без кэша */
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    const go = () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Офлайн-кэш не включился', e));
    setTimeout(go, 600);   /* не ждём событие load: зависший шрифт Google задерживал бы его очень долго */
  }

  /* ================================ старт ================================ */
  function boot() {
    setupChrome();
    Store.watch('categories', d => { S.cats = d; refresh('categories'); });
    Store.watch('menu', d => { S.menu = d; refresh('menu'); maybeSeed(); });
    Store.watch('orders', d => { S.orders = d; refresh('orders'); scheduleCleanup(); scheduleSalesSync(); });
    Store.watch('sales', d => { S.sales = d; refresh('sales'); scheduleCleanup(); scheduleSalesSync(); });
    Store.watch('meta', d => { S.meta = d; maybeSeed(); refreshAutoNote(); scheduleCleanup(); kitPaint(); });
    Store.onState(st => { onState(st); if (S.deferred) maybeFlushDeferred(); maybeSeed(); scheduleCleanup(); scheduleSalesSync(); kitPaint(); if (S.view === 'sales' && S.salesDenied !== !!st.salesDenied) { S.salesDenied = !!st.salesDenied; renderSalesBody(); } });

    window.addEventListener('hashchange', onHash);
    /* веб-шрифты грузятся фоном и могут прийти позже — подгоняем бланки по факту */
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => { clearTimeout(boot.f); boot.f = setTimeout(fitPapers, 60); });
    /* если сервер отвечает долго — подсказка вместо «вечного» логотипа */
    setTimeout(() => {
      const sp = $('#splash');
      if (sp && !sp.classList.contains('gone') && !sp.querySelector('.splash-hint')) sp.insertAdjacentHTML('beforeend', '<p class="splash-hint">Подключаюсь к серверу…' + (Store.state.backend === 'self' ? '' : '<br><a href="net-check.html">Проверить связь</a>') + '</p>');
    }, 7000);
    registerSW();
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { checkVersion(); scheduleCleanup(); } });
    setInterval(() => { scheduleCleanup(); }, 30 * 60 * 1000);
    setInterval(kitPaint, 15000);   /* «отправляется…» → «пока не передан», если кухня долго не отвечает */
    window.addEventListener('resize', () => { clearTimeout(boot.t); boot.t = setTimeout(fitPapers, 80); });
    window.addEventListener('beforeunload', e => { if (S.view === 'editor' && S.dirty) { e.preventDefault(); e.returnValue = ''; } });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if ($('.modal')) closeModal();
      else if (S.zoom) closeZoom();
      else closePicker();
    });
    document.addEventListener('focusout', () => { if (S.deferred) setTimeout(maybeFlushDeferred, 90); });

    Store.init().then(() => {
      const sp = $('#splash');
      if (sp) { sp.classList.add('gone'); setTimeout(() => sp.remove(), 520); }
      onState(Store.state);
      checkVersion();
    });
  }
  function maybeFlushDeferred() {
    const a = document.activeElement;
    if (a && a.classList && a.classList.contains('in-price')) return;
    S.deferred = false;
    refresh('menu');
  }

  window.VIPApp = { S: S, sheetHTML: sheetHTML, printOrder: printOrder, fitSheetToPage: fitSheetToPage, route: route };
  boot();
})();
