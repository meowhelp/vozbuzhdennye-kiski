'use strict';

/* ============================================================
   ВОЗБУЖДЁННЫЕ КИСКИ — клиент форума (vanilla JS, без сборки)
   Данные хранятся в Supabase (PostgreSQL) и доступны через RPC.
   ============================================================ */
(() => {
  const CFG = window.KISKI_CONFIG || {};
  const TOKEN_KEY = 'kiski_token_v1';
  const ROBLOX_URL = 'https://www.roblox.com/games/13636013760/Bobruisk-RP';
  const GAME_IMG = 'assets/bobruisk-rp.jpg';

  const CATS = {
    news: { name: 'Новости клана', short: 'Новости', icon: '📣' },
    recruit: { name: 'Набор в клан', short: 'Набор', icon: '🐾' },
    fleet: { name: 'Автопарк 911', short: 'Автопарк', icon: '🏎️' },
    events: { name: 'Сборы и ивенты', short: 'Сборы', icon: '📅' },
    talk: { name: 'Флудилка', short: 'Флудилка', icon: '💬' },
    help: { name: 'Помощь новичкам', short: 'Помощь', icon: '🧭' },
  };
  const CAT_ORDER = ['news', 'recruit', 'fleet', 'events', 'talk', 'help'];
  const ROLES = ['Лидер клана', 'Зам лидера', 'Офицер автопарка', 'Офицер', 'Механик', 'Рекрутер', 'Боец', 'Новобранец'];
  const MODELS = ['911 Carrera', '911 Carrera S', '911 Carrera 4S', '911 Targa 4S', '911 Turbo S', '911 Turbo 50 Years', '911 GT3', '911 GT3 RS', '911 Dakar', '911 Sport Classic'];
  const SHADES = [
    { name: 'Неоновая роза', color: '#ff2e93' },
    { name: 'Розовый кварц', color: '#ff7eb6' },
    { name: 'Пудровая сакура', color: '#ffb3d9' },
    { name: 'Фуксия', color: '#e83e8c' },
    { name: 'Барби', color: '#ff5fa2' },
    { name: 'Тёмная роза', color: '#c2256f' },
    { name: 'Зефир', color: '#ffc2df' },
    { name: 'Кислотный розовый', color: '#ff4fa3' },
  ];
  const STATUSES = ['В строю', 'В гараже', 'На тюнинге'];
  const ROLE_ORDER = ROLES;

  const ICONS = {
    heart: '<path d="M12 20.3s-7.2-4.4-9.4-8.4C1 8.8 2.5 5.3 5.8 4.9c2-.2 3.6 1 4.6 2.4.6.8 1.6.8 2.2 0 1-1.4 2.6-2.6 4.6-2.4 3.3.4 4.8 3.9 3.2 7-2.2 4-9.4 8.4-9.4 8.4Z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 9 9 0 0 1-3.8-.8L3 21l1.9-5A8.3 8.3 0 1 1 21 11.5Z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    pin: '<path d="M9 3h6l-1 6 3 4H7l3-4-1-6Z"/><path d="M12 13v8"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    plus: '<path d="M12 5v14M5 12h12"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="m13.5 7.5 3 3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/>',
    left: '<path d="m15 18-6-6 6-6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3 14.5 21l-4.5-7-7-4.5L21 3Z"/>',
    logout: '<path d="M9 4H5v16h4"/><path d="M14 8l4 4-4 4M18 12H9"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.4 3.2 7.7 7.5 9 4.3-1.3 7.5-4.6 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.6-4M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.6 4M20 20v-4h-4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8 3 3-2 2-2-2-2 2 2 2-3 3-2-2"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    alert: '<path d="M12 4 2.8 20h18.4L12 4Z"/><path d="M12 10v4M12 17v.5"/>',
    car: '<path d="M4 16v-3.2L6.4 7h11.2L20 12.8V16"/><path d="M3 16h18v3h-3v-2H6v2H3v-3Z"/><circle cx="7.5" cy="15" r="1" fill="currentColor" stroke="none"/><circle cx="16.5" cy="15" r="1" fill="currentColor" stroke="none"/>',
    paw: '<circle cx="7" cy="9" r="1.8"/><circle cx="12" cy="6.5" r="1.8"/><circle cx="17" cy="9" r="1.8"/><path d="M12 11c-2.6 0-5 2.2-5 4.5 0 1.6 1.2 2.5 2.7 2.5.9 0 1.6-.4 2.3-.4s1.4.4 2.3.4c1.5 0 2.7-.9 2.7-2.5 0-2.3-2.4-4.5-5-4.5Z"/>',
  };
  function icon(name, cls = '') {
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  /* ---------- Утилиты ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC[c]); }
  function safeUrl(u) { return /^https?:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()); }
  function plural(n, forms) {
    const a = Math.abs(Number(n)) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }
  function hashNum(str) {
    let h = 0; const s = String(str);
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }
  function shade(hex, p) {
    const n = parseInt(String(hex).replace('#', ''), 16);
    if (isNaN(n)) return hex;
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = p < 0 ? 0 : 255, a = Math.abs(p);
    r = Math.round((t - r) * a + r); g = Math.round((t - g) * a + g); b = Math.round((t - b) * a + b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  function storeGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function storeSet(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }

  const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function fmtDate(iso) {
    const d = new Date(iso); if (isNaN(d.getTime())) return '';
    return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  function fmtDateTime(iso) {
    const d = new Date(iso); if (isNaN(d.getTime())) return '';
    return `${fmtDate(iso)}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function timeAgo(iso) {
    const t = new Date(iso).getTime(); if (!isFinite(t)) return '';
    const diff = Math.max(0, Date.now() - t), m = Math.floor(diff / 60000);
    if (m < 1) return 'только что';
    if (m < 60) return `${m} ${plural(m, ['минуту', 'минуты', 'минут'])} назад`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} ${plural(h, ['час', 'часа', 'часов'])} назад`;
    const d = Math.floor(h / 24);
    if (d === 1) return 'вчера';
    if (d < 7) return `${d} ${plural(d, ['день', 'дня', 'дней'])} назад`;
    return fmtDate(iso);
  }
  function snippet(text, n = 150) {
    const s = String(text || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
  }
  function statusClass(status) {
    return status === 'В строю' ? 'st-v-stroyu' : status === 'На тюнинге' ? 'st-na-tyuninge' : 'st-v-garazhe';
  }

  /* ---------- Porsche 911 (inline SVG) ---------- */
  let svgUid = 0;
  function wheel(cx, cy, rTire, rRim) {
    const rim = '#f3d3e3', spokes = [0, 72, 144, 216, 288].map((a) =>
      `<path d="M ${cx} ${cy - 6} L ${cx} ${cy - (rRim - 5)}" transform="rotate(${a} ${cx} ${cy})"/>`).join('');
    const caliperX = cx + rRim - 9, calR = rRim - 8;
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="${rTire}" fill="#0c0810" stroke="#271b2a" stroke-width="3"/>
      <circle cx="${cx}" cy="${cy}" r="${rTire - 6}" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${rRim}" fill="#1a1020" stroke="${rim}" stroke-width="3.2"/>
      <path d="M ${caliperX} ${cy - calR * 0.45} A ${calR} ${calR} 0 0 1 ${caliperX} ${cy + calR * 0.45}" fill="none" stroke="#ff2e93" stroke-width="4" stroke-linecap="round"/>
      <g stroke="${rim}" stroke-width="4.6" stroke-linecap="round">${spokes}</g>
      <circle cx="${cx}" cy="${cy}" r="5.4" fill="#ff2e93" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.2"/>
    </g>`;
  }
  function carSvg(color, extraClass = '') {
    const u = ++svgUid;
    const light = shade(color, 0.34), dark = shade(color, -0.36), deeper = shade(color, -0.52);
    return `<svg class="car-svg ${extraClass}" viewBox="0 0 660 240" role="img" aria-label="Porsche 911" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cb${u}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${light}"/><stop offset=".42" stop-color="${color}"/><stop offset="1" stop-color="${dark}"/>
        </linearGradient>
        <linearGradient id="cg${u}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#54314c"/><stop offset=".5" stop-color="#170d1b"/><stop offset="1" stop-color="#31182e"/>
        </linearGradient>
        <radialGradient id="csh${u}" cx=".5" cy=".5" r=".5">
          <stop offset="0" stop-color="#000" stop-opacity=".72"/><stop offset="1" stop-color="#000" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="332" cy="217" rx="286" ry="17" fill="url(#csh${u})"/>
      <circle cx="498" cy="174" r="56" fill="#0a0610"/>
      <circle cx="150" cy="174" r="50" fill="#0a0610"/>
      <!-- кузов -->
      <path d="M32 186 C26 172 32 152 54 142 C88 132 124 124 162 116 C186 107 206 78 246 62 C276 52 318 50 354 57 C394 67 440 86 488 96 C512 100 540 100 568 90 C592 90 614 102 630 124 C640 138 642 158 634 176 L553 184 A56 56 0 0 0 443 184 L199 184 A50 50 0 0 0 101 184 L48 186 C40 186 34 186 32 186 Z" fill="url(#cb${u})"/>
      <!-- блики и линии кузова -->
      <path d="M68 139 C100 131 132 124 160 118" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M250 63 C282 54 318 53 352 60 C384 67 408 76 430 86" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M168 121 C240 116 380 110 486 100" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>
      <path d="M204 184 L438 184" stroke="${deeper}" stroke-width="5" stroke-linecap="round"/>
      <path d="M214 176 L428 176" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="2" stroke-linecap="round"/>
      <path d="M606 158 C618 158 628 154 636 146" fill="none" stroke="#000" stroke-opacity=".24" stroke-width="3" stroke-linecap="round"/>
      <!-- боковой воздухозаборник -->
      <path d="M404 129 C424 127 444 122 460 114 C453 129 435 139 412 142 Z" fill="#000" stroke-opacity=".22"/>
      <!-- стекло -->
      <path d="M168 116 C192 108 212 88 250 74 C280 64 316 62 350 69 C390 79 428 93 458 101 C360 104 250 112 168 116 Z" fill="url(#cg${u})" stroke="#0b0710" stroke-opacity=".4" stroke-width="1.5"/>
      <path d="M196 110 C208 98 222 84 246 76 L262 74 C238 84 220 98 208 110 Z" fill="#fff" opacity=".13"/>
      <path d="M338 72 C356 74 372 79 390 85 L384 94 C368 86 352 80 336 78 Z" fill="#fff" opacity=".07"/>
      <path d="M300 65 L314 107 L328 106 L318 64 Z" fill="url(#cb${u})" stroke="#000" stroke-opacity=".2" stroke-width="1"/>
      <!-- зеркало и ручка двери -->
      <path d="M188 115 C192 105 206 102 218 106 L214 116 C205 115 197 117 193 121 Z" fill="${deeper}"/>
      <path d="M196 108 C201 105 207 105 212 107" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="272" y="122" width="25" height="5.5" rx="2.75" fill="${deeper}"/>
      <path d="M258 108 C266 132 266 158 260 180" fill="none" stroke="#000" stroke-opacity=".32" stroke-width="2.2"/>
      <!-- фары -->
      <ellipse cx="78" cy="137" rx="15.5" ry="10" fill="#fff4fa" stroke="#dba9c1" stroke-width="1.5" transform="rotate(-17 78 136)"/>
      <ellipse cx="73" cy="136" rx="6.5" ry="4.2" fill="#ffffff" transform="rotate(-17 73 136)"/>
      <!-- задний фонарь -->
      <path d="M580 99 C599 101 614 110 624 125" fill="none" stroke="${light}" stroke-width="13" stroke-linecap="round" opacity=".38"/>
      <path d="M580 99 C599 101 614 110 624 125" fill="none" stroke="#ffe3f1" stroke-width="4.2" stroke-linecap="round"/>
      <!-- бамперы и мелочи -->
      <rect x="42" y="166" width="42" height="7" rx="3.5" fill="#0b0710" opacity=".5" transform="rotate(-5 63 169)"/>
      <rect x="596" y="150" width="28" height="5.5" rx="2.75" fill="#0b0710" opacity=".42" transform="rotate(-7 610 153)"/>
      <rect x="619" y="168" width="15" height="7.5" rx="3.5" fill="#0b0710" stroke="#6b4764" stroke-width="1.4" transform="rotate(9 626 172)"/>
      <!-- колёса -->
      ${wheel(498, 174, 40, 25)}
      ${wheel(150, 174, 37, 22)}
    </svg>`;
  }

  /* ---------- Состояние ---------- */
  const S = {
    ready: false, loading: true, error: null,
    token: storeGet(TOKEN_KEY), me: null,
    users: {}, threads: [], replies: [], cars: [],
    route: { name: 'home', query: {} },
    authTab: 'login',
  };
  let pendingAction = null;
  const viewed = new Set();

  function me() { return S.users[S.me] || null; }
  function isAdmin() { const u = me(); return !!(u && u.admin); }
  function getUser(id) {
    return S.users[id] || {
      id, nick: 'Бывший участник', role: '', bio: '', status: '', roblox_nick: '', avatar: '', banner: '',
      admin: false, banned: false, created_at: null, last_seen: null, _ghost: true,
    };
  }
  function userThreads(id) { return S.threads.filter((t) => t.author_id === id); }
  function userReplies(id) { return S.replies.filter((r) => r.author_id === id); }
  function getUserCar(id) { return S.cars.find((c) => c.owner_id === id) || null; }
  function repliesOf(tid) {
    return S.replies.filter((r) => r.thread_id === tid).slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  }
  function totalLikes() {
    return S.threads.reduce((a, t) => a + (t.like_count || 0), 0) + S.replies.reduce((a, r) => a + (r.like_count || 0), 0);
  }
  function likesReceived(uid) {
    let n = 0;
    S.threads.forEach((t) => { if (t.author_id === uid) n += t.like_count || 0; });
    S.replies.forEach((r) => { if (r.author_id === uid) n += r.like_count || 0; });
    return n;
  }
  function sortedThreadsByActivity(list) {
    return list.slice().sort((a, b) => {
      if (!!b.pinned !== !!a.pinned) return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0);
      return new Date(b.last_activity_at) - new Date(a.last_activity_at);
    });
  }
  function visibleUsers() {
    return Object.values(S.users).filter((u) => !u.banned || isAdmin());
  }

  /* ---------- API ---------- */
  async function rpc(name, args = {}) {
    let res;
    try {
      res = await fetch(`${CFG.SUPABASE_URL}/rest/v1/rpc/${name}`, {
        method: 'POST',
        headers: { apikey: CFG.SUPABASE_KEY, Authorization: `Bearer ${CFG.SUPABASE_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
      });
    } catch (e) {
      throw new Error('Нет связи с сервером. Проверь интернет и попробуй ещё раз.');
    }
    let data = null;
    try { data = await res.json(); } catch (e) {}
    if (!res.ok) {
      const msg = data && (data.message || data.hint || data.error || data.details);
      throw new Error(msg ? `Ошибка сервера: ${msg}` : `Ошибка сервера (${res.status}). Попробуй ещё раз.`);
    }
    return data;
  }
  async function call(name, args = {}) {
    const res = await rpc(name, args);
    if (res && res.ok === false) throw new Error(res.error || 'Не получилось выполнить действие.');
    return res || {};
  }
  async function refresh(opts = {}) {
    try {
      const data = await rpc('bk_bootstrap', { p_token: S.token || null });
      if (S.token && !data.session) { S.token = ''; storeSet(TOKEN_KEY, ''); }
      S.users = data.users || {};
      S.threads = data.threads || [];
      S.replies = data.replies || [];
      S.cars = data.cars || [];
      S.me = data.session || null;
      S.ready = true; S.error = null;
    } catch (e) {
      if (!S.ready) { S.error = e.message || 'Не удалось загрузить форум.'; }
      else if (!opts.silent) toast(e.message || 'Не удалось обновить данные.', 'error');
    } finally {
      S.loading = false;
    }
    renderAuthArea();
    render({ keepScroll: !!opts.keepScroll });
  }

  /* ---------- Тосты и модальные окна ---------- */
  function toast(message, kind = 'ok') {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${kind}`;
    el.innerHTML = `${icon(kind === 'ok' ? 'check' : kind === 'error' ? 'alert' : 'info')}<span>${esc(message)}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 300); }, 4300);
  }
  let modalOnClose = null;
  let confirmResolver = null;
  function openModal(html, opts = {}) {
    modalOnClose = opts.onClose || null;
    const root = document.getElementById('modal-root');
    root.innerHTML = `<div class="modal-backdrop" data-action="modal-backdrop"><div class="modal ${opts.className || ''}" role="dialog" aria-modal="true">${html}</div></div>`;
    document.body.classList.add('modal-open');
    if (!opts.noFocus) {
      setTimeout(() => {
        const f = root.querySelector('.modal input:not([type=hidden]):not([readonly]), .modal textarea, .modal select');
        if (f) { try { f.focus({ preventScroll: true }); if (f.setSelectionRange && f.value) f.setSelectionRange(f.value.length, f.value.length); } catch (e) {} }
      }, 70);
    }
  }
  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root || !root.innerHTML) return;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    const cb = modalOnClose; modalOnClose = null;
    if (confirmResolver) { const r = confirmResolver; confirmResolver = null; r(false); }
    if (cb) { try { cb(); } catch (e) { console.error(e); } }
  }
  function confirmDialog({ title, text, ok = 'Подтвердить', cancel = 'Отмена', danger = true }) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      openModal(`
        <div class="modal-body">
          <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
          <h3 class="modal-title">${esc(title)}</h3>
          <p class="modal-sub" style="margin-bottom:0">${esc(text)}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="confirm-no">${esc(cancel)}</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-action="confirm-yes">${esc(ok)}</button>
          </div>
        </div>`, { className: 'modal-sm', noFocus: true });
    });
  }
  function setFormError(form, msg) {
    const el = form.querySelector('.form-error');
    if (el) { el.textContent = msg; el.hidden = !msg; }
  }
  function setBusy(btn, on) {
    if (!btn) return;
    if (on) { btn.dataset.html = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner-sm"></span> Подождите…'; }
    else { btn.disabled = false; if (btn.dataset.html) { btn.innerHTML = btn.dataset.html; delete btn.dataset.html; } }
  }
  function closeMenu() {
    const bar = document.getElementById('topbar'); if (bar) bar.classList.remove('menu-open');
    const btn = document.getElementById('menu-btn'); if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  /* ---------- Аватары и бейджи ---------- */
  function avatarHtml(user, size = 'md', link = true) {
    const u = user || {};
    const initial = esc(Array.from(String(u.nick || '?'))[0] || '?').toUpperCase();
    const hue = 292 + (hashNum(u.id || u.nick || 'x') % 58);
    const bg = `background:linear-gradient(135deg, hsl(${hue} 86% 69%), hsl(${(hue + 26) % 360} 72% 46%))`;
    const img = u.avatar && safeUrl(u.avatar) ? `<img src="${esc(u.avatar)}" alt="" loading="lazy" onerror="this.remove()">` : '';
    const inner = `<span class="avatar-fallback" style="${bg}">${initial}</span>${img}`;
    const cls = `avatar avatar-${size}`;
    if (!link) return `<span class="${cls}" aria-hidden="true">${inner}</span>`;
    return `<a class="${cls}" href="#/user/${esc(u.id)}" title="${esc(u.nick || '')}">${inner}</a>`;
  }
  function catName(key) { return (CATS[key] && CATS[key].name) || key || 'Разное'; }
  function catIcon(key) { return (CATS[key] && CATS[key].icon) || '💬'; }
  function catChip(key, extra = '') {
    return `<a class="cat-chip ${extra}" href="${forumHash({ cat: key })}">${catIcon(key)} ${esc(catName(key))}</a>`;
  }
  function userBadges(user, withOp = false, isOp = false) {
    const parts = [];
    if (user.admin) parts.push(`<span class="badge badge-admin">${icon('shield')} Админ</span>`);
    if (user.role) parts.push(`<span class="badge badge-role">${esc(user.role)}</span>`);
    if (user.banned) parts.push(`<span class="badge badge-banned">Заблокирован</span>`);
    if (withOp && isOp) parts.push(`<span class="badge badge-op">Автор темы</span>`);
    return parts.join('');
  }

  /* ---------- Роутер ---------- */
  function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }
  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const qi = raw.indexOf('?');
    const pathPart = qi >= 0 ? raw.slice(0, qi) : raw;
    const qs = qi >= 0 ? raw.slice(qi + 1) : '';
    const segs = pathPart.split('/').filter(Boolean).map(safeDecode);
    const query = {};
    try { new URLSearchParams(qs).forEach((v, k) => { query[k] = v; }); } catch (e) {}
    if (!segs.length) return { name: 'home', query };
    switch (segs[0]) {
      case 'forum': return { name: 'forum', query };
      case 'thread': if (segs[1]) return { name: 'thread', id: segs[1], query }; break;
      case 'fleet': return { name: 'fleet', query };
      case 'roster': return { name: 'roster', query };
      case 'recruit': return { name: 'recruit', query };
      case 'user': if (segs[1]) return { name: 'user', id: segs[1], query }; break;
    }
    return { name: 'notfound', query };
  }
  function go(hash) {
    if (location.hash === hash) onRoute();
    else location.hash = hash;
  }
  function forumHash(opts = {}) {
    const p = new URLSearchParams();
    if (opts.cat) p.set('cat', opts.cat);
    if (opts.q) p.set('q', opts.q);
    if (opts.sort && opts.sort !== 'active') p.set('sort', opts.sort);
    const qs = p.toString();
    return '#/forum' + (qs ? '?' + qs : '');
  }
  function onRoute() {
    S.route = parseHash();
    closeMenu();
    render();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (S.route.name === 'thread') bumpView(S.route.id);
  }
  async function bumpView(id) {
    if (viewed.has(id)) return;
    const t = S.threads.find((x) => x.id === id);
    if (!t) return;
    viewed.add(id);
    try {
      const r = await rpc('bk_bump_view', { p_thread_id: id });
      if (r && r.ok) {
        t.views = r.views;
        if (S.route.name === 'thread' && S.route.id === id) {
          const el = document.querySelector('[data-views]');
          if (el) el.textContent = r.views;
        }
      }
    } catch (e) {}
  }
  function updateNav() {
    const map = { home: '#/', forum: '#/forum', thread: '#/forum', fleet: '#/fleet', roster: '#/roster', recruit: '#/recruit' };
    const cur = map[S.route.name] || '';
    document.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === cur));
  }

  /* ---------- Отрисовка ---------- */
  function renderAuthArea() {
    const desk = document.getElementById('auth-area');
    const mob = document.getElementById('mobile-auth');
    if (!desk || !mob) return;
    const u = me();
    if (u) {
      desk.innerHTML = `
        <button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>
        <a class="user-chip" href="#/user/${esc(u.id)}" title="Мой профиль">
          ${avatarHtml(u, 'sm', false)}
          <span><span class="u-nick">${esc(u.nick)}</span><span class="u-role">${esc(u.role)}${u.admin ? ' · админ' : ''}</span></span>
        </a>
        <button class="icon-btn" type="button" data-action="logout" title="Выйти из аккаунта" aria-label="Выйти из аккаунта">${icon('logout')}</button>`;
      mob.innerHTML = `
        <a class="user-chip" href="#/user/${esc(u.id)}">
          ${avatarHtml(u, 'sm', false)}
          <span><span class="u-nick">${esc(u.nick)}</span><span class="u-role">${esc(u.role)}</span></span>
        </a>
        <button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="logout">${icon('logout')} Выйти</button>`;
    } else {
      desk.innerHTML = `
        <button class="btn btn-ghost btn-sm" type="button" data-action="open-auth" data-tab="login">Войти</button>
        <button class="btn btn-primary btn-sm" type="button" data-action="open-auth" data-tab="register">Регистрация</button>`;
      mob.innerHTML = `
        <button class="btn btn-ghost" type="button" data-action="open-auth" data-tab="login">Войти</button>
        <button class="btn btn-primary" type="button" data-action="open-auth" data-tab="register">Регистрация</button>`;
    }
  }
  function render(opts = {}) {
    const app = document.getElementById('app');
    if (!app) return;
    let html;
    if (!S.ready) {
      html = S.error
        ? `<div class="boot-screen"><h2>Не получилось загрузить форум</h2><p>${esc(S.error)}</p><button class="btn btn-primary" type="button" data-action="retry">${icon('refresh')} Попробовать снова</button></div>`
        : `<div class="boot-screen"><div class="boot-spinner"></div><p>Загружаем клан…</p></div>`;
    } else {
      html = renderRoute(S.route);
    }
    const y = window.scrollY;
    app.innerHTML = html;
    updateNav();
    if (opts.keepScroll) window.scrollTo({ top: y, left: 0, behavior: 'instant' });
  }
  function renderRoute(route) {
    switch (route.name) {
      case 'home': return viewHome();
      case 'forum': return viewForum(route.query || {});
      case 'thread': return viewThread(route.id);
      case 'fleet': return viewFleet(route.query || {});
      case 'roster': return viewRoster(route.query || {});
      case 'recruit': return viewRecruit();
      case 'user': return viewUser(route.id);
      default: return viewNotFound();
    }
  }
  function emptyState({ emoji = '🐾', title = 'Пусто', text = '', action = '' }) {
    return `<div class="empty"><div class="empty-emoji">${emoji}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action || ''}</div>`;
  }
  function viewNotFound(title = 'Страница не найдена', text = 'Похоже, эта киска убежала вместе со страницей. Вернись на главную или открой форум.') {
    return `<div class="container"><div class="boot-screen" style="min-height:56vh">
      <div class="empty-emoji" style="font-size:52px">🐈‍⬛</div>
      <h2>${esc(title)}</h2><p>${esc(text)}</p>
      <div class="hero-actions" style="margin:6px 0 0;justify-content:center"><a class="btn btn-primary" href="#/">На главную</a><a class="btn btn-ghost" href="#/forum">На форум</a></div>
    </div></div>`;
  }

  /* ---------- Карточки ---------- */
  function threadCard(t, compact = false) {
    const a = getUser(t.author_id);
    const badges = [];
    if (t.pinned) badges.push(`<span class="badge badge-pin">${icon('pin')} Закреплено</span>`);
    if (t.locked) badges.push(`<span class="badge badge-lock">${icon('lock')} Закрыто</span>`);
    badges.push(catChip(t.category));
    return `<article class="thread-card ${compact ? 'compact' : ''} ${t.pinned ? 'is-pinned' : ''}">
      <div style="min-width:0">
        <div class="tc-badges">${badges.join('')}</div>
        <h3><a href="#/thread/${esc(t.id)}">${esc(t.title)}</a></h3>
        ${compact ? '' : `<p class="tc-snippet">${esc(snippet(t.body, 170))}</p>`}
        <div class="tc-meta">
          <a href="#/user/${esc(a.id)}">${esc(a.nick)}</a>
          <span class="dot"></span>
          <span title="${esc(fmtDateTime(t.created_at))}">${timeAgo(t.created_at)}</span>
          ${compact
            ? `<span class="dot"></span><span class="mi">${icon('chat')} ${t.reply_count}</span>`
            : `<span class="dot"></span><span class="mi">${icon('clock')} Активность: ${timeAgo(t.last_activity_at)}</span>`}
        </div>
      </div>
      <div class="tc-side">
        <div>
          <div class="tc-count"><b>${t.reply_count}</b><span>${plural(t.reply_count, ['ответ', 'ответа', 'ответов'])}</span></div>
          <div class="tc-count"><b>${t.like_count}</b><span>${plural(t.like_count, ['лайк', 'лайка', 'лайков'])}</span></div>
        </div>
        <a class="tc-arrow" href="#/thread/${esc(t.id)}" aria-label="Открыть тему «${esc(t.title)}»">${icon('right')}</a>
      </div>
    </article>`;
  }
  function carCard(c) {
    const owner = getUser(c.owner_id);
    const u = me();
    const canEdit = !!u && (u.admin || u.id === c.owner_id);
    return `<article class="car-card" style="--car-color:${esc(c.color)}">
      <div class="car-stage">
        <span class="car-model-tag">${esc(c.model)}</span>
        <span class="car-status ${statusClass(c.status)}"><i></i>${esc(c.status)}</span>
        ${carSvg(c.color)}
      </div>
      <div class="car-info">
        <div class="car-owner">
          ${avatarHtml(owner, 'sm')}
          <div><a class="car-owner-name" href="#/user/${esc(owner.id)}">${esc(owner.nick)}</a><span class="car-owner-role">${esc(owner.role)}</span></div>
        </div>
        <div class="car-plate-row">
          <span class="plate">${esc(c.plate)}</span>
          <span class="shade-chip"><i style="background:${esc(c.color)};box-shadow:0 0 10px ${esc(c.color)}"></i>${esc(c.shade)}</span>
        </div>
        <div class="car-bottom">
          <span class="car-spec">${esc(c.spec)}</span>
          ${canEdit ? `<div class="car-actions">
            <button class="icon-btn sm" type="button" data-action="edit-car" data-id="${esc(c.id)}" title="Редактировать 911" aria-label="Редактировать 911">${icon('edit')}</button>
            <button class="icon-btn sm danger" type="button" data-action="delete-car" data-id="${esc(c.id)}" title="Удалить 911" aria-label="Удалить 911">${icon('trash')}</button>
          </div>` : ''}
        </div>
      </div>
    </article>`;
  }
  function statsCard() {
    const uc = visibleUsers().length;
    const likes = totalLikes();
    return `<div class="side-card">
      <h3>${icon('info')} Форум в цифрах</h3>
      <div class="mini-stats">
        <div class="mini-stat"><b>${S.threads.length}</b><span>${plural(S.threads.length, ['тема', 'темы', 'тем'])}</span></div>
        <div class="mini-stat"><b>${S.replies.length}</b><span>${plural(S.replies.length, ['ответ', 'ответа', 'ответов'])}</span></div>
        <div class="mini-stat"><b>${likes}</b><span>${plural(likes, ['лайк', 'лайка', 'лайков'])}</span></div>
        <div class="mini-stat"><b>${uc}</b><span>${plural(uc, ['участник', 'участника', 'участников'])}</span></div>
      </div>
    </div>`;
  }
  function forumSidebar(activeCat = '') {
    const cats = CAT_ORDER.map((k) => {
      const n = S.threads.filter((t) => t.category === k).length;
      return `<a class="side-cat ${activeCat === k ? 'active' : ''}" href="${forumHash({ cat: k })}"><span class="cat-emoji">${CATS[k].icon}</span><span>${esc(CATS[k].name)}</span><span class="count">${n}</span></a>`;
    }).join('');
    return `
      <div class="side-card">
        <h3>${icon('chat')} Разделы форума</h3>
        <div class="side-cats">${cats}</div>
      </div>
      <div class="side-card">
        <h3>${icon('shield')} Правила форума</h3>
        <ul class="rules-list">
          <li>${icon('check')}<span>Уважаем друг друга — без оскорблений и травли.</span></li>
          <li>${icon('check')}<span>Без спама, флуда и рекламы не по теме.</span></li>
          <li>${icon('check')}<span>Заявки в клан — только в разделе «Набор в клан».</span></li>
          <li>${icon('check')}<span>Создавай темы в подходящем разделе — модераторы помогут.</span></li>
        </ul>
      </div>
      <div class="side-card">
        <h3>${icon('paw')} Нужна помощь?</h3>
        <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 13px">Не знаешь, с чего начать в Bobruisk RP или как подать заявку? Загляни в раздел «Помощь новичкам» — там уже есть ответы.</p>
        <a class="btn btn-outline btn-sm btn-full" href="#/forum?cat=help">${icon('flag')} К гайду новичка</a>
      </div>`;
  }

  /* ---------- Главная ---------- */
  function viewHome() {
    const members = visibleUsers();
    const latest = S.threads.slice().sort((a, b) => new Date(b.last_activity_at) - new Date(a.last_activity_at)).slice(0, 4);
    const homeCars = S.cars.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).slice(0, 3);
    const tickerTexts = ['Porsche 911', 'Только розовые', 'Bobruisk RP', 'ВОЗБУЖДЁННЫЕ КИСКИ', 'Чёрный + розовый', 'Pink power', 'Сборы каждую неделю', 'Мяу-мяу, поехали'];
    const ticker = tickerTexts.concat(tickerTexts).map((x) => `<span class="ticker-item">${esc(x)}<i>✦</i></span>`).join('');
    return `
    <div class="container">
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow-badge"><span class="pulse-dot"></span> Официальный форум клана · Bobruisk RP</div>
          <h1 class="hero-title">ВОЗБУЖДЁННЫЕ<br><span class="grad">КИСКИ</span></h1>
          <p class="hero-lead">Чёрно-розовый клан для тех, кто заводится с пол-оборота. Общайся на форуме, собирайся с нами в <strong>Bobruisk RP</strong> и забирай свой розовый <strong>Porsche 911</strong>.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" type="button" data-action="recruit-cta">${icon('flag')} Вступить в клан</button>
            <a class="btn btn-ghost btn-lg" href="#/forum">${icon('chat')} Открыть форум</a>
          </div>
          <div class="hero-stats">
            <div class="stat"><b>${members.length}</b><span>${plural(members.length, ['участник', 'участника', 'участников'])}</span></div>
            <div class="stat"><b>${S.threads.length}</b><span>${plural(S.threads.length, ['тема', 'темы', 'тем'])}</span></div>
            <div class="stat"><b>${S.replies.length}</b><span>${plural(S.replies.length, ['ответ', 'ответа', 'ответов'])}</span></div>
            <div class="stat"><b>${S.cars.length}</b><span>розовых 911</span></div>
          </div>
        </div>
        <div class="hero-stage" aria-hidden="true">
          <div class="stage-glow"></div>
          <div class="stage-ring"></div>
          <div class="stage-car">${carSvg('#ff2e93')}</div>
          <div class="float-chip chip-1"><span class="chip-dot"></span><div><b>Porsche 911</b><small>Turbo S · Неоновая роза</small></div></div>
          <div class="float-chip chip-2"><span class="chip-ic">${icon('paw')}</span><div><b>Все 911 — розовые</b><small>8 оттенков на выбор</small></div></div>
          <div class="float-chip chip-3"><span class="chip-ic">🎮</span><div><b>Bobruisk RP</b><small>наша игровая база</small></div></div>
        </div>
      </section>
    </div>
    <div class="ticker" aria-hidden="true"><div class="ticker-track">${ticker}</div></div>

    <section class="section">
      <div class="container">
        <div class="section-head center">
          <span class="eyebrow">Кто мы такие</span>
          <h2>Клан, который <span class="grad">заводится с пол-оборота</span></h2>
          <p>«ВОЗБУЖДЁННЫЕ КИСКИ» — дружный чёрно-розовый клан в Bobruisk RP. Мы любим красивый стиль, быстрые машины и живое общение — и всегда рады новым котикам.</p>
        </div>
        <div class="feature-grid">
          <article class="feature-card">
            <span class="feature-num">01</span>
            <div class="feature-ic">${icon('car')}</div>
            <h3>Розовый Porsche 911 у каждого</h3>
            <p>Автопарк клана — это только Porsche 911 и только розовые оттенки: от неоновой розы до пудровой сакуры. Выбирай свой в гараже.</p>
            <a class="feature-link" href="#/fleet">Смотреть автопарк ${icon('right')}</a>
          </article>
          <article class="feature-card">
            <span class="feature-num">02</span>
            <div class="feature-ic">${icon('paw')}</div>
            <h3>Чёрный + розовый — наша визитка</h3>
            <p>Строгий чёрный и дерзкий розовый: так выглядит и сам клан, и его форум. Стильно, узнаваемо и всегда с характером.</p>
            <a class="feature-link" href="#/roster">Познакомиться с составом ${icon('right')}</a>
          </article>
          <article class="feature-card">
            <span class="feature-num">03</span>
            <div class="feature-ic">${icon('shield')}</div>
            <h3>Живём в Bobruisk RP</h3>
            <p>Сборы, ночные покатушки, фотосессии и помощь новичкам. Вместе играть веселее — а с розовым 911 ещё и красивее.</p>
            <a class="feature-link" href="#/recruit">Как вступить в клан ${icon('right')}</a>
          </article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="game-card">
          <div class="game-media">
            <img src="${GAME_IMG}" alt="Bobruisk RP — обложка игры в Roblox" loading="lazy">
            <div class="game-badges"><span class="game-badge pink">RP</span><span class="game-badge">BETA v0.88</span><span class="game-badge">Roblox</span></div>
            <div class="game-caption">Bobruisk RP <span>· DevStudioRBX</span></div>
          </div>
          <div class="game-body">
            <span class="eyebrow">Наша игровая база</span>
            <h2>Bobruisk RP</h2>
            <p>Ролевая песочница в Roblox от студии DevStudioRBX: собственный вымышленный мир, авторские системы и атмосфера города. Именно здесь мы собираемся на клановые сборы, катаемся колонной и устраиваем фотосессии.</p>
            <ul class="game-facts">
              <li><span>Разработчик</span><b>DevStudioRBX</b></li>
              <li><span>Жанр</span><b>RP-песочница</b></li>
              <li><span>Платформа</span><b>Roblox</b></li>
              <li><span>Версия</span><b>BETA v0.88</b></li>
            </ul>
            <div class="game-actions">
              <a class="btn btn-primary" href="${ROBLOX_URL}" target="_blank" rel="noopener">${icon('ext')} Играть в Bobruisk RP</a>
              <a class="btn btn-ghost" href="#/forum?cat=help">Гайд для новичков</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Автопарк клана</span>
            <h2>Розовые <span class="grad">Porsche 911</span></h2>
            <p>У каждого участника — свой 911 в одном из восьми розовых оттенков. Никаких исключений: только 911 и только розовый.</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/fleet">Весь автопарк ${icon('right')}</a>
        </div>
        <div class="fleet-grid">${homeCars.map(carCard).join('')}</div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head split">
          <div>
            <span class="eyebrow">Живое общение</span>
            <h2>Что происходит <span class="grad">на форуме</span></h2>
            <p>Свежие темы, заявки, сборы и планы клана. Присоединяйся к разговору — или начни свою тему.</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/forum">Все темы ${icon('right')}</a>
        </div>
        <div class="home-forum">
          <div class="thread-list">
            ${latest.length ? latest.map((t) => threadCard(t, true)).join('') : emptyState({ emoji: '💬', title: 'Пока ни одной темы', text: 'Стань первой, кто начнёт разговор на форуме клана!', action: `<button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Создать тему</button>` })}
          </div>
          <aside>
            ${statsCard()}
            <div class="side-card">
              <h3>${icon('chat')} Разделы</h3>
              <div class="side-cats">
                ${CAT_ORDER.map((k) => `<a class="side-cat" href="${forumHash({ cat: k })}"><span class="cat-emoji">${CATS[k].icon}</span><span>${esc(CATS[k].name)}</span><span class="count">${S.threads.filter((t) => t.category === k).length}</span></a>`).join('')}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="join-card">
          <div>
            <span class="eyebrow">Набор открыт</span>
            <h2 style="font-family:var(--font-display);font-size:clamp(1.5rem,2.8vw,2.1rem);font-weight:800;line-height:1.18;margin:0 0 12px">Готова завестись <span class="grad">с пол-оборота?</span></h2>
            <p style="color:#dccbd9;font-size:15.5px;line-height:1.7;margin:0 0 24px;max-width:470px">Три шага — и ты уже в клане: с доступом к форуму, сборам и собственным розовым Porsche 911.</p>
            <div class="hero-actions" style="margin-bottom:0">
              <button class="btn btn-primary btn-lg" type="button" data-action="recruit-cta">${icon('flag')} Подать заявку</button>
              <a class="btn btn-ghost btn-lg" href="#/roster">Посмотреть состав</a>
            </div>
          </div>
          <ol class="join-steps">
            <li><b>01</b><div><h4>Зарегистрируйся на форуме</h4><p>Создай аккаунт за минуту — он сохранится и будет доступен с любого устройства.</p></div></li>
            <li><b>02</b><div><h4>Оставь заявку</h4><p>Расскажи о себе в разделе «Набор в клан» по готовому шаблону.</p></div></li>
            <li><b>03</b><div><h4>Забери свой 911</h4><p>После одобрения выбирай оттенок розового и добавляй Porsche 911 в клановый автопарк.</p></div></li>
          </ol>
        </div>
      </div>
    </section>`;
  }

  /* ---------- Форум ---------- */
  function viewForum(query) {
    const q = String(query.q || '').trim();
    const sort = ['active', 'new', 'popular'].includes(query.sort) ? query.sort : 'active';
    const cat = CATS[query.cat] ? query.cat : '';
    const ql = q.toLowerCase();
    let list = S.threads.filter((t) => {
      if (cat && t.category !== cat) return false;
      if (!ql) return true;
      const a = getUser(t.author_id);
      return `${t.title} ${t.body} ${a.nick}`.toLowerCase().includes(ql);
    });
    if (sort === 'new') list.sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (new Date(b.created_at) - new Date(a.created_at)));
    else if (sort === 'popular') list.sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (b.like_count - a.like_count) || (b.reply_count - a.reply_count));
    else list = sortedThreadsByActivity(list);

    const countIn = (k) => S.threads.filter((t) => t.category === k).length;
    const infoParts = [];
    if (q) infoParts.push(`По запросу <strong>«${esc(q)}»</strong>`);
    infoParts.push(`Найдено <strong>${list.length}</strong> ${plural(list.length, ['тема', 'темы', 'тем'])}${cat ? ` в разделе «${esc(catName(cat))}»` : ''}`);
    if (q) infoParts.push(`<a class="clear-q" href="${forumHash({ cat, sort })}">сбросить поиск</a>`);

    const empty = S.threads.length === 0
      ? emptyState({ emoji: '🐾', title: 'Пока ни одной темы', text: 'Стань первой, кто начнёт разговор на форуме клана!', action: `<button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Создать тему</button>` })
      : emptyState({ emoji: '🔍', title: 'Ничего не нашлось', text: 'Попробуй изменить запрос или выбрать другой раздел.', action: `<a class="btn btn-ghost btn-sm" href="${forumHash({ sort })}">Сбросить фильтры</a>` });

    return `<div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Общение клана</span>
          <h1>Форум <span class="grad">кисок</span></h1>
          <p>Темы, заявки, сборы и просто тёплое общение. Всё, что ты напишешь здесь, сохраняется и доступно всем участникам с любого устройства.</p>
        </div>
        <div class="page-head-actions">
          <button class="btn btn-primary" type="button" data-action="new-thread">${icon('plus')} Создать тему</button>
        </div>
      </div>
      <div class="forum-layout">
        <div style="min-width:0">
          <form class="forum-toolbar" data-form="forum-search" role="search">
            ${cat ? `<input type="hidden" name="cat" value="${esc(cat)}">` : ''}
            <input type="hidden" name="sort" value="${esc(sort)}">
            <div class="search-box">
              ${icon('search')}
              <input type="search" name="q" value="${esc(q)}" placeholder="Что ищем? Например: «сбор» или «911»" maxlength="80" autocomplete="off" aria-label="Поиск по темам">
              <button class="search-submit" type="submit" aria-label="Найти">${icon('search')}</button>
            </div>
            <div class="select-wrap">
              <select class="select" data-action="forum-sort" aria-label="Сортировка тем">
                <option value="active" ${sort === 'active' ? 'selected' : ''}>По активности</option>
                <option value="new" ${sort === 'new' ? 'selected' : ''}>Сначала новые</option>
                <option value="popular" ${sort === 'popular' ? 'selected' : ''}>Самые популярные</option>
              </select>
            </div>
          </form>
          <div class="cat-pills">
            <a class="pill ${!cat ? 'active' : ''}" href="${forumHash({ q, sort })}">Все темы <span class="n">${S.threads.length}</span></a>
            ${CAT_ORDER.map((k) => `<a class="pill ${cat === k ? 'active' : ''}" href="${forumHash({ cat: k, q, sort })}">${CATS[k].icon} ${esc(CATS[k].short)} <span class="n">${countIn(k)}</span></a>`).join('')}
          </div>
          <div class="results-info">${infoParts.join(' · ')}</div>
          ${list.length ? `<div class="thread-list">${list.map((t) => threadCard(t, false)).join('')}</div>` : empty}
        </div>
        <aside class="forum-side">${forumSidebar(cat)}</aside>
      </div>
    </div>`;
  }

  /* ---------- Страница темы ---------- */
  function replyCard(r, t) {
    const a = getUser(r.author_id);
    const u = me(), admin = isAdmin();
    const mine = !!u && (admin || u.id === r.author_id);
    const liked = !!u && (r.liked_by || []).includes(u.id);
    const edited = r.updated_at && (new Date(r.updated_at) - new Date(r.created_at) > 60000);
    return `<article class="reply-card" id="reply-${esc(r.id)}">
      <div class="reply-head">
        ${avatarHtml(a, 'sm')}
        <a class="reply-author" href="#/user/${esc(a.id)}">${esc(a.nick)}</a>
        ${a.role ? `<span class="badge badge-role">${esc(a.role)}</span>` : ''}
        ${t && a.id === t.author_id ? '<span class="badge badge-op">Автор темы</span>' : ''}
        <span class="reply-time" title="${esc(fmtDateTime(r.created_at))}">${timeAgo(r.created_at)}</span>
        ${mine ? `<div class="reply-tools">
          <button class="icon-btn sm" type="button" data-action="edit-reply" data-id="${esc(r.id)}" title="Редактировать ответ" aria-label="Редактировать ответ">${icon('edit')}</button>
          <button class="icon-btn sm danger" type="button" data-action="delete-reply" data-id="${esc(r.id)}" title="Удалить ответ" aria-label="Удалить ответ">${icon('trash')}</button>
        </div>` : ''}
      </div>
      <div class="reply-body">${esc(r.body)}</div>
      <div class="reply-foot">
        <button class="like-btn sm ${liked ? 'liked' : ''}" type="button" data-action="like-reply" data-id="${esc(r.id)}" aria-pressed="${liked}">${icon('heart')} <span>${r.like_count}</span></button>
        ${edited ? '<span class="edited-mark">изменено</span>' : ''}
      </div>
    </article>`;
  }
  function replyComposer(t) {
    const u = me();
    if (!u) {
      return `<div class="login-prompt">
        <div><h3>Хочешь ответить?</h3><p>Войди в аккаунт или зарегистрируйся — это займёт меньше минуты.</p></div>
        <div class="login-prompt-actions">
          <button class="btn btn-ghost btn-sm" type="button" data-action="open-auth" data-tab="login">Войти</button>
          <button class="btn btn-primary btn-sm" type="button" data-action="open-auth" data-tab="register">Регистрация</button>
        </div>
      </div>`;
    }
    if (t.locked && !isAdmin()) {
      return `<div class="locked-note">${icon('lock')} Тема закрыта — новые ответы недоступны.</div>`;
    }
    return `<form class="reply-form" data-form="reply" data-id="${esc(t.id)}">
      <div class="reply-form-inner">
        ${avatarHtml(u, 'sm', false)}
        <div>
          <textarea class="textarea" name="body" rows="3" maxlength="3000" placeholder="Написать ответ…" required aria-label="Текст ответа"></textarea>
          <div class="form-error" hidden style="margin:10px 0 0"></div>
          <div class="reply-form-foot">
            <span class="hint">${t.locked ? 'Тема закрыта, но ты можешь ответить как администратор.' : 'Уважай собеседников. Максимум 3000 символов.'}</span>
            <button class="btn btn-primary btn-sm" type="submit">${icon('send')} Ответить</button>
          </div>
        </div>
      </div>
    </form>`;
  }
  function viewThread(id) {
    const t = S.threads.find((x) => x.id === id);
    if (!t) return viewNotFound('Такой темы нет', 'Возможно, её удалили или ссылка устарела. Загляни в другие разделы форума.');
    const a = getUser(t.author_id);
    const u = me(), admin = isAdmin();
    const canEdit = !!u && (admin || u.id === t.author_id) && (!t.locked || admin);
    const canDelete = !!u && (admin || u.id === t.author_id);
    const liked = !!u && (t.liked_by || []).includes(u.id);
    const rs = repliesOf(t.id);
    const edited = t.updated_at && (new Date(t.updated_at) - new Date(t.created_at) > 60000);
    const authorTopics = userThreads(a.id).filter((x) => x.id !== t.id).sort((x, y) => new Date(y.created_at) - new Date(x.created_at)).slice(0, 4);
    return `<div class="container">
      <nav class="breadcrumbs" aria-label="Навигация">
        <a href="#/forum">Форум</a><span class="sep">/</span>
        <a href="${forumHash({ cat: t.category })}">${catIcon(t.category)} ${esc(catName(t.category))}</a><span class="sep">/</span>
        <span class="cur">Тема</span>
      </nav>
      <div class="thread-layout">
        <div style="min-width:0">
          <article class="post-card">
            <div class="post-top">
              ${avatarHtml(a, 'md')}
              <div class="post-author">
                <div class="post-author-line"><a class="post-author-name" href="#/user/${esc(a.id)}">${esc(a.nick)}</a>${userBadges(a)}</div>
                <span class="post-date" title="${esc(fmtDateTime(t.created_at))}">${fmtDateTime(t.created_at)}${edited ? ' · изменено' : ''}</span>
              </div>
              <div class="post-tools-right">
                ${canEdit ? `<button class="tool-btn" type="button" data-action="edit-thread" data-id="${esc(t.id)}">${icon('edit')} Редактировать</button>` : ''}
                ${admin ? `<button class="tool-btn ${t.pinned ? 'active' : ''}" type="button" data-action="toggle-pin" data-id="${esc(t.id)}">${icon('pin')} ${t.pinned ? 'Открепить' : 'Закрепить'}</button>
                <button class="tool-btn ${t.locked ? 'active' : ''}" type="button" data-action="toggle-lock" data-id="${esc(t.id)}">${icon('lock')} ${t.locked ? 'Открыть' : 'Закрыть'}</button>` : ''}
                ${canDelete ? `<button class="tool-btn danger" type="button" data-action="delete-thread" data-id="${esc(t.id)}">${icon('trash')} Удалить</button>` : ''}
              </div>
            </div>
            <div class="tc-badges" style="margin-bottom:12px">
              ${t.pinned ? `<span class="badge badge-pin">${icon('pin')} Закреплено</span>` : ''}
              ${t.locked ? `<span class="badge badge-lock">${icon('lock')} Закрыто</span>` : ''}
              ${catChip(t.category, 'lg')}
            </div>
            <h1 class="thread-title">${esc(t.title)}</h1>
            <div class="post-body">${esc(t.body)}</div>
            <div class="post-actions">
              <button class="like-btn ${liked ? 'liked' : ''}" type="button" data-action="like-thread" data-id="${esc(t.id)}" aria-pressed="${liked}">${icon('heart')} <span>Нравится</span> · <span>${t.like_count}</span></button>
              <span class="post-meta-item">${icon('eye')} <span data-views>${t.views}</span>&nbsp;${plural(t.views, ['просмотр', 'просмотра', 'просмотров'])}</span>
              <span class="post-meta-item">${icon('chat')} ${rs.length} ${plural(rs.length, ['ответ', 'ответа', 'ответов'])}</span>
            </div>
          </article>

          <div class="replies-head"><h2>${icon('chat')} Ответы <span class="replies-count">${rs.length}</span></h2></div>
          ${rs.length
            ? `<div class="replies">${rs.map((r) => replyCard(r, t)).join('')}</div>`
            : emptyState({ emoji: '💬', title: 'Пока тихо', text: 'Никто ещё не ответил. Будь первой (или первым), кто поддержит разговор!' })}
          ${replyComposer(t)}
        </div>
        <aside class="thread-side">
          <div class="side-card">
            <div class="side-author">
              ${avatarHtml(a, 'lg')}
              <a class="side-author-name" href="#/user/${esc(a.id)}">${esc(a.nick)}</a>
              <span class="side-author-role">${esc(a.role || 'Участник клана')}</span>
              ${a.status ? `<span class="side-author-status">${esc(a.status)}</span>` : ''}
              ${a.bio ? `<span class="side-author-bio">${esc(snippet(a.bio, 110))}</span>` : ''}
              <span class="side-author-meta">В клане с ${esc(fmtDate(a.created_at))}</span>
              <a class="btn btn-ghost btn-sm btn-full" href="#/user/${esc(a.id)}" style="margin-top:6px">${icon('user')} Профиль автора</a>
            </div>
          </div>
          ${authorTopics.length ? `<div class="side-card"><h3>${icon('chat')} Другие темы автора</h3><div class="author-topics">${authorTopics.map((x) => `<a class="author-topic" href="#/thread/${esc(x.id)}">${esc(snippet(x.title, 62))}</a>`).join('')}</div></div>` : ''}
          <div class="side-card">
            <h3>${icon('info')} О теме</h3>
            <div class="info-rows">
              <div class="info-row"><span>Раздел</span><b>${esc(catName(t.category))}</b></div>
              <div class="info-row"><span>Создана</span><b>${esc(fmtDate(t.created_at))}</b></div>
              <div class="info-row"><span>Активность</span><b>${timeAgo(t.last_activity_at)}</b></div>
              <div class="info-row"><span>Лайки</span><b>${t.like_count}</b></div>
            </div>
          </div>
        </aside>
      </div>
    </div>`;
  }

  /* ---------- Автопарк ---------- */
  function carModalTarget() {
    const u = me();
    if (!u) return null;
    const own = getUserCar(u.id);
    return own || { isNew: true, owner_id: u.id, model: MODELS[4], shade: SHADES[0].name, color: SHADES[0].color, plate: '', spec: '3.0 Twin-Turbo • 450 л.с.', status: 'В строю' };
  }
  function fleetCta(cls = 'btn btn-primary') {
    const u = me();
    const own = u ? getUserCar(u.id) : null;
    if (!u) return `<button class="${cls}" type="button" data-action="add-car">${icon('plus')} Добавить свой 911</button>`;
    if (own) return `<button class="${cls}" type="button" data-action="edit-car" data-id="${esc(own.id)}">${icon('edit')} Мой Porsche 911</button>`;
    return `<button class="${cls}" type="button" data-action="add-car">${icon('plus')} Добавить свой 911</button>`;
  }
  function viewFleet(query = {}) {
    const shadeFilter = SHADES.some((s) => s.name === query.shade) ? query.shade : '';
    const sort = ['new', 'owner', 'model'].includes(query.sort) ? query.sort : 'new';
    let list = S.cars.filter((c) => !shadeFilter || c.shade === shadeFilter);
    if (sort === 'owner') list = list.slice().sort((a, b) => String(getUser(a.owner_id).nick).localeCompare(String(getUser(b.owner_id).nick), 'ru'));
    else if (sort === 'model') list = list.slice().sort((a, b) => a.model.localeCompare(b.model, 'ru'));
    else list = list.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const usedShades = new Set(S.cars.map((c) => c.shade)).size;
    const usedModels = new Set(S.cars.map((c) => c.model)).size;
    const owners = new Set(S.cars.map((c) => c.owner_id)).size;
    const own = me() ? getUserCar(S.me) : null;
    const palette = SHADES.map((s) => {
      const n = S.cars.filter((c) => c.shade === s.name).length;
      const active = shadeFilter === s.name;
      return `<a class="swatch" href="${fleetHash({ shade: active ? '' : s.name, sort })}" style="${active ? 'border-color:#ff2e93;background:rgba(255,46,147,.16);color:#fff' : ''}" title="Показать только «${esc(s.name)}»"><i style="background:${s.color};box-shadow:0 0 10px ${s.color}"></i>${esc(s.name)} <b style="opacity:.6">${n}</b></a>`;
    }).join('');
    const empty = S.cars.length === 0
      ? emptyState({ emoji: '🏎️', title: 'Автопарк пока пуст', text: 'Добавь первый розовый Porsche 911 в клановый гараж — это займёт минуту.', action: `<button class="btn btn-primary btn-sm" type="button" data-action="add-car">${icon('plus')} Добавить 911</button>` })
      : emptyState({ emoji: '🔎', title: 'Нет 911 в этом оттенке', text: 'Попробуй выбрать другой розовый оттенок или покажи все машины.', action: `<a class="btn btn-ghost btn-sm" href="${fleetHash({ sort })}">Показать все 911</a>` });
    return `<div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Только Porsche 911 · только розовые</span>
          <h1>Автопарк <span class="grad">кисок</span></h1>
          <p>Фирменный гараж клана: у каждого участника — свой Porsche 911 в одном из восьми розовых оттенков. Номера уникальны, а цвет выбирается из палитры ниже.</p>
        </div>
        <div class="page-head-actions">${fleetCta()}</div>
      </div>
      <div class="fleet-page">
        <div class="stats-strip">
          <div class="stat-card"><div class="stat-ic">${icon('car')}</div><div><b>${S.cars.length}</b><span>${plural(S.cars.length, ['розовый 911', 'розовых 911', 'розовых 911'])} в гараже</span></div></div>
          <div class="stat-card"><div class="stat-ic">🎨</div><div><b>${usedShades} / ${SHADES.length}</b><span>оттенков розового в деле</span></div></div>
          <div class="stat-card"><div class="stat-ic">🏁</div><div><b>${usedModels}</b><span>${plural(usedModels, ['модель', 'модели', 'моделей'])} 911</span></div></div>
          <div class="stat-card"><div class="stat-ic">${icon('users')}</div><div><b>${owners}</b><span>${plural(owners, ['владелец', 'владельца', 'владельцев'])}</span></div></div>
        </div>
        <div class="palette"><span class="palette-title">Розовая палитра</span>${palette}</div>
        <div class="fleet-toolbar">
          <span class="fleet-note">${icon('info')} Один участник — один Porsche 911. ${own ? 'Свой автомобиль можно редактировать в любой момент.' : (me() ? 'Твой гараж пока пуст — самое время выбрать 911.' : 'Войди в аккаунт, чтобы добавить свой 911.')}</span>
          <div class="select-wrap">
            <select class="select" data-action="fleet-sort" aria-label="Сортировка автопарка" style="height:40px;border-radius:12px;font-size:13px">
              <option value="new" ${sort === 'new' ? 'selected' : ''}>Сначала новые</option>
              <option value="owner" ${sort === 'owner' ? 'selected' : ''}>По имени владельца</option>
              <option value="model" ${sort === 'model' ? 'selected' : ''}>По модели 911</option>
            </select>
          </div>
        </div>
        ${shadeFilter ? `<div class="results-info">Показаны только 911 в оттенке <strong>«${esc(shadeFilter)}»</strong> · <a class="clear-q" href="${fleetHash({ sort })}">показать все</a> · найдено <strong>${list.length}</strong></div>` : ''}
        ${list.length ? `<div class="fleet-grid wide">${list.map(carCard).join('')}</div>` : empty}
      </div>
    </div>`;
  }
  function fleetHash(opts = {}) {
    const p = new URLSearchParams();
    if (opts.shade) p.set('shade', opts.shade);
    if (opts.sort && opts.sort !== 'new') p.set('sort', opts.sort);
    const qs = p.toString();
    return '#/fleet' + (qs ? '?' + qs : '');
  }

  /* ---------- Состав ---------- */
  function viewRoster(query = {}) {
    const roleFilter = ROLES.includes(query.role) ? query.role : '';
    const all = visibleUsers();
    const list = all.filter((u) => !roleFilter || u.role === roleFilter).sort((a, b) => {
      const ra = ROLES.indexOf(a.role), rb = ROLES.indexOf(b.role);
      const na = ra === -1 ? 99 : ra, nb = rb === -1 ? 99 : rb;
      if (na !== nb) return na - nb;
      if (!!b.admin !== !!a.admin) return (b.admin ? 1 : 0) - (a.admin ? 1 : 0);
      return String(a.nick).localeCompare(String(b.nick), 'ru');
    });
    const pills = [`<a class="pill ${!roleFilter ? 'active' : ''}" href="#/roster">Все <span class="n">${all.length}</span></a>`]
      .concat(ROLES.map((r) => `<a class="pill ${roleFilter === r ? 'active' : ''}" href="#/roster?role=${encodeURIComponent(r)}">${esc(r)} <span class="n">${all.filter((u) => u.role === r).length}</span></a>`)).join('');
    const cards = list.map((u) => {
      const car = getUserCar(u.id);
      const bannerStyle = u.banner && safeUrl(u.banner) ? ` style="background-image:linear-gradient(180deg, rgba(16,9,21,.25), rgba(16,9,21,.72)), url('${esc(u.banner)}')"` : '';
      const threads = userThreads(u.id).length, replies = userReplies(u.id).length;
      return `<article class="member-card">
        <div class="member-banner"${bannerStyle}></div>
        <div class="member-body">
          <div class="member-avatar">${avatarHtml(u, 'lg')}</div>
          <h3 class="member-name"><a href="#/user/${esc(u.id)}">${esc(u.nick)}</a></h3>
          <div class="member-badges">${userBadges(u)} ${!u.role ? '<span class="badge badge-role">Участник клана</span>' : ''}</div>
          ${u.status ? `<p class="member-status">${esc(u.status)}</p>` : ''}
          <p class="member-bio">${esc(u.bio || 'Скромно молчит, но точно что-то замышляет. Загляни в профиль!')}</p>
          ${car ? `<div class="member-car"><i style="background:${esc(car.color)};box-shadow:0 0 8px ${esc(car.color)}"></i><span>${esc(car.model)} · ${esc(car.shade)}</span></div>` : '<div class="member-car empty-car"><span>🚗 Porsche 911 ещё не выбран</span></div>'}
          <div class="member-foot">
            <span>${threads} ${plural(threads, ['тема', 'темы', 'тем'])} · ${replies} ${plural(replies, ['ответ', 'ответа', 'ответов'])}</span>
            <a href="#/user/${esc(u.id)}">Профиль ${icon('right')}</a>
          </div>
        </div>
      </article>`;
    }).join('');
    return `<div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Наша стая</span>
          <h1>Состав <span class="grad">клана</span></h1>
          <p>Лидер, офицеры, механики и бойцы — все, кто носит чёрно-розовые цвета «ВОЗБУЖДЁННЫХ КИСОК». Нажми на карточку, чтобы открыть профиль участника.</p>
        </div>
        <div class="page-head-actions">
          <button class="btn btn-primary" type="button" data-action="recruit-cta">${icon('flag')} Хочу к вам</button>
        </div>
      </div>
      <div class="cat-pills">${pills}</div>
      <div class="roster-grid">
        ${list.length ? cards : emptyState({ emoji: '🐈', title: 'В этой роли пока никого', text: 'Выбери другую роль или покажи весь состав клана.', action: '<a class="btn btn-ghost btn-sm" href="#/roster">Весь состав</a>' })}
      </div>
    </div>`;
  }

  /* ---------- Набор в клан ---------- */
  function viewRecruit() {
    const u = me();
    const recruitThreads = sortedThreadsByActivity(S.threads.filter((t) => t.category === 'recruit')).slice(0, 3);
    const cta = u
      ? `<button class="btn btn-primary btn-lg" type="button" data-action="apply-clan">${icon('flag')} Подать заявку</button>`
      : `<button class="btn btn-primary btn-lg" type="button" data-action="open-auth" data-tab="register" data-after="apply-clan">${icon('flag')} Зарегистрироваться и подать заявку</button>`;
    return `<div class="container">
      <section class="recruit-hero">
        <div>
          <div class="eyebrow-badge"><span class="pulse-dot"></span> Набор в клан открыт · Bobruisk RP</div>
          <h1>Стань <span class="grad">возбуждённой киской</span></h1>
          <p class="recruit-lead">Ищем активных, весёлых и стильных ребят для чёрно-розовой стаи. Обещаем: скучно не будет — будут сборы, ночные покатушки на розовых 911, фотки и куча общения на форуме.</p>
          <div class="hero-actions" style="margin-bottom:18px">
            ${cta}
            <a class="btn btn-ghost btn-lg" href="#/forum?cat=recruit">${icon('chat')} Смотреть заявки</a>
          </div>
          ${u ? `<div class="joined-banner">${icon('check')} Ты уже в игре, <b>${esc(u.nick)}</b>! Осталось оформить заявку — шаблон уже подготовлен.</div>` : ''}
        </div>
        <aside class="perks-card">
          <h3>${icon('paw')} Что ты получаешь в клане</h3>
          <ul class="perks">
            <li><span class="perk-ic">🏎️</span><div><b>Свой розовый Porsche 911</b><span>Персональная карточка в автопарке клана и один из восьми розовых оттенков.</span></div></li>
            <li><span class="perk-ic">🐾</span><div><b>Дружную стаю</b><span>Свои люди в Bobruisk RP, с которыми можно кататься, тусить и болтать на форуме.</span></div></li>
            <li><span class="perk-ic">📅</span><div><b>Клановые сборы и ивенты</b><span>Колонны, фотосессии, гонки и совместные вылазки — анонсы в разделе «Сборы и ивенты».</span></div></li>
            <li><span class="perk-ic">💬</span><div><b>Голос на форуме</b><span>Темы, ответы, лайки и профиль — всё сохраняется и доступно с любого устройства.</span></div></li>
          </ul>
        </aside>
      </section>

      <section class="section">
        <div class="container" style="padding:0">
          <div class="section-head">
            <span class="eyebrow">Как попасть в клан</span>
            <h2>Три шага до <span class="grad">розового 911</span></h2>
          </div>
          <div class="steps-grid">
            <article class="step-card"><span class="step-num">01</span><h3>Зарегистрируйся на форуме</h3><p>Придумай ник и пароль. Аккаунт хранится на сервере форума, так что зайти можно с любого устройства.</p></article>
            <article class="step-card"><span class="step-num">02</span><h3>Заполни заявку</h3><p>Нажми «Подать заявку» — откроется тема в разделе «Набор в клан» с готовым шаблоном. Расскажи о себе и своём опыте в Bobruisk RP.</p></article>
            <article class="step-card"><span class="step-num">03</span><h3>Получи роль и выбери 911</h3><p>После одобрения заявки лидер или офицер выдаст роль. Загляни в «Автопарк», выбери модель Porsche 911 и свой оттенок розового.</p></article>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container" style="padding:0">
          <div class="section-head">
            <span class="eyebrow">Кого мы ждём</span>
            <h2>Ты точно <span class="grad">нам подойдёшь</span>, если…</h2>
          </div>
          <ul class="check-list">
            <li>${icon('check')}<span>У тебя есть аккаунт в Roblox и тебе уже есть 13 лет (по правилам Roblox).</span></li>
            <li>${icon('check')}<span>Ты играешь или планируешь играть в Bobruisk RP и любишь ролевые игры.</span></li>
            <li>${icon('check')}<span>Тебе нравится чёрно-розовая эстетика и ты хочешь Porsche 911 именно розового оттенка.</span></li>
            <li>${icon('check')}<span>Ты общаешься уважительно: без токсичности, травли и спама.</span></li>
            <li>${icon('check')}<span>Ты готов иногда выбираться на клановые сборы и покатушки колонной.</span></li>
            <li>${icon('check')}<span>Ты не против, что в названии клана есть щепотка двусмысленности 😼</span></li>
          </ul>
        </div>
      </section>

      <section class="section">
        <div class="container" style="padding:0">
          <div class="section-head">
            <span class="eyebrow">Частые вопросы</span>
            <h2>Вопросы и <span class="grad">ответы</span></h2>
          </div>
          <div class="faq">
            <details open><summary>Почему у всех именно розовые Porsche 911?</summary><p>Это визитная карточка клана: чёрный и розовый — наши цвета, а Porsche 911 — наша машина. В автопарке на сайте сервер принимает только модели 911 и только восемь розовых оттенков, так что у всех кисок реально розовые 911.</p></details>
            <details><summary>Нужно ли иметь машину в самой игре, чтобы вступить?</summary><p>Нет. Для вступления достаточно заявки на форуме. Карточка в разделе «Автопарк» — это твой клановый 911 на сайте: выбери модель, оттенок и номер. А как обзавестись транспортом внутри Bobruisk RP, подскажут офицеры и раздел «Помощь новичкам».</p></details>
            <details><summary>А вступление платное?</summary><p>Нет, вступление в клан бесплатное. Мы не продаём роли и не просим Robux за место в составе.</p></details>
            <details><summary>Как быстро рассмотрят заявку?</summary><p>Обычно в течение пары дней. Лидер или офицер ответит прямо в теме заявки на форуме и выдаст роль в профиле. Чтобы ускорить процесс, заполни шаблон подробно и не спамь заявками.</p></details>
            <details><summary>Что делать после одобрения?</summary><p>Проверь новую роль в профиле, добавь свой Porsche 911 в «Автопарк», загляни в раздел «Сборы и ивенты» и поздоровайся с остальными во «Флудилке». Добро пожаловать в стаю!</p></details>
            <details><summary>Можно ли потом сменить оттенок или модель 911?</summary><p>Да, свою карточку в автопарке можно редактировать сколько угодно: модель, оттенок из палитры, номер и статус. Главное — номер должен оставаться уникальным, а машина по-прежнему Porsche 911.</p></details>
          </div>
        </div>
      </section>

      ${recruitThreads.length ? `<section class="section">
        <div class="container" style="padding:0">
          <div class="section-head split">
            <div><span class="eyebrow">Свежие заявки</span><h2>Кто уже <span class="grad">вступает</span></h2></div>
            <a class="btn btn-ghost btn-sm" href="#/forum?cat=recruit">Все заявки ${icon('right')}</a>
          </div>
          <div class="thread-list">${recruitThreads.map((t) => threadCard(t, true)).join('')}</div>
        </div>
      </section>` : ''}

      <section class="section recruit-bottom">
        <div class="container" style="padding:0">
          <div class="join-card">
            <div>
              <span class="eyebrow">Ну что, поехали?</span>
              <h2 style="font-family:var(--font-display);font-size:clamp(1.5rem,2.8vw,2.1rem);font-weight:800;line-height:1.18;margin:0 0 12px">Твой розовый 911 <span class="grad">уже скучает</span></h2>
              <p style="color:#dccbd9;font-size:15.5px;line-height:1.7;margin:0 0 22px;max-width:470px">Заполни заявку прямо сейчас — это займёт пару минут. Шаблон уже готов, просто расскажи о себе.</p>
              ${u ? `<button class="btn btn-primary btn-lg" type="button" data-action="apply-clan">${icon('flag')} Подать заявку</button>` : `<button class="btn btn-primary btn-lg" type="button" data-action="open-auth" data-tab="register" data-after="apply-clan">${icon('flag')} Вступить в клан</button>`}
            </div>
            <ul class="perks" style="gap:12px">
              <li><span class="perk-ic">💗</span><div><b>Бесплатно и без Robux</b><span>Никаких взносов — только желание быть частью стаи.</span></div></li>
              <li><span class="perk-ic">⚡</span><div><b>Ответ в теме заявки</b><span>Офицеры ответят на форуме и подскажут дальнейшие шаги.</span></div></li>
              <li><span class="perk-ic">🐾</span><div><b>Помощь новичкам</b><span>Гайды по Bobruisk RP и форуму уже ждут в разделе «Помощь».</span></div></li>
            </ul>
          </div>
        </div>
      </section>
    </div>`;
  }

  /* ---------- Профиль ---------- */
  function adminCard(target) {
    if (!isAdmin()) return '';
    const self = target.id === S.me;
    return `<div class="admin-card">
      <h3>${icon('shield')} Управление участником</h3>
      <p>Действия администрации клана. Изменения сразу сохраняются на сервере.</p>
      <div class="admin-actions">
        <form class="field-row" data-form="admin-role" data-id="${esc(target.id)}" style="margin:0">
          <select class="select" name="role" aria-label="Роль участника">
            ${!target.role ? `<option value="" selected disabled>Без роли</option>` : ''}
            ${ROLES.map((r) => `<option value="${esc(r)}" ${target.role === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">${icon('check')} Роль</button>
        </form>
        <div class="field-row">
          <button class="btn ${target.banned ? 'btn-ghost' : 'btn-danger'}" type="button" data-action="admin-ban" data-id="${esc(target.id)}" ${self ? 'disabled title="Нельзя заблокировать себя"' : ''}>${icon(target.banned ? 'check' : 'ban')} ${target.banned ? 'Разблокировать' : 'Заблокировать'}</button>
          <button class="btn btn-ghost" type="button" data-action="admin-reset-pw" data-id="${esc(target.id)}">${icon('key')} Сбросить пароль</button>
        </div>
      </div>
    </div>`;
  }
  function viewUser(id) {
    const u = S.users[id];
    if (!u) return viewNotFound('Участник не найден', 'Возможно, такого профиля нет или ссылка устарела. Загляни в состав клана — там все наши киски.');
    const self = S.me === id, admin = isAdmin();
    if (u.banned && !admin) return viewNotFound('Профиль недоступен', 'Этот участник заблокирован администрацией клана.');
    const car = getUserCar(id);
    const threads = sortedThreadsByActivity(userThreads(id));
    const replies = userReplies(id).slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 8);
    const likedTotal = likesReceived(id);
    const bannerStyle = u.banner && safeUrl(u.banner) ? ` style="background-image:linear-gradient(180deg, rgba(16,9,21,.18), rgba(17,11,22,.72)), url('${esc(u.banner)}')"` : '';
    const carBlock = car
      ? carCard(car)
      : `<div class="side-card" style="text-align:center">
          <div style="font-size:34px;line-height:1;margin-bottom:8px">🏎️</div>
          <h3 style="justify-content:center;margin-bottom:6px">Porsche 911 ещё не выбран</h3>
          <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 13px">${self ? 'Самое время добавить свой розовый 911 в автопарк клана.' : 'Участник пока не добавил свой 911 в клановый гараж.'}</p>
          ${self ? `<button class="btn btn-primary btn-sm" type="button" data-action="add-car">${icon('plus')} Добавить 911</button>` : ''}
        </div>`;
    return `<div class="container">
      <nav class="breadcrumbs" aria-label="Навигация">
        <a href="#/roster">Состав клана</a><span class="sep">/</span><span class="cur">${esc(u.nick)}</span>
      </nav>
      <div class="profile-page">
        <div class="profile-head">
          <div class="profile-banner"${bannerStyle}></div>
          <div class="profile-main">
            <div class="profile-avatar">${avatarHtml(u, 'xl', false)}</div>
            <div class="profile-id">
              <h1 class="profile-name">${esc(u.nick)}</h1>
              <div class="profile-badges">${userBadges(u)} ${!u.role ? '<span class="badge badge-role">Участник клана</span>' : ''}</div>
              ${u.status ? `<p class="profile-status">${esc(u.status)}</p>` : (self ? '<p class="profile-status" style="color:var(--muted-2)">Статус не указан — добавь пару слов о себе!</p>' : '')}
            </div>
            <div class="profile-actions">
              ${self ? `<button class="btn btn-primary btn-sm" type="button" data-action="edit-profile">${icon('edit')} Редактировать профиль</button>
              <button class="btn btn-ghost btn-sm" type="button" data-action="change-password">${icon('key')} Пароль</button>` : (admin ? `<a class="btn btn-ghost btn-sm" href="#/forum">${icon('chat')} На форум</a>` : '')}
            </div>
          </div>
        </div>
        <div class="profile-layout">
          <div style="min-width:0">
            <div class="profile-bio ${u.bio ? '' : 'empty-bio'}">${u.bio ? esc(u.bio) : (self ? 'Здесь пока пусто. Расскажи о себе в «Редактировать профиль»: любимая модель 911, оттенок розового, чем занимаешься в Bobruisk RP.' : 'Участник ещё не рассказал о себе.')}</div>
            <div class="profile-stats">
              <div class="pstat"><b>${threads.length}</b><span>${plural(threads.length, ['тема', 'темы', 'тем'])} на форуме</span></div>
              <div class="pstat"><b>${userReplies(id).length}</b><span>${plural(userReplies(id).length, ['ответ', 'ответа', 'ответов'])}</span></div>
              <div class="pstat"><b>${likedTotal}</b><span>${plural(likedTotal, ['лайк', 'лайка', 'лайков'])} получено</span></div>
            </div>
            <div class="content-block">
              <div class="block-head"><h2 class="block-title">${icon('chat')} Темы участника <span class="block-count">${threads.length}</span></h2></div>
              ${threads.length
                ? `<div class="thread-list">${threads.map((t) => threadCard(t, true)).join('')}</div>`
                : emptyState({ emoji: '📝', title: 'Тем пока нет', text: self ? 'Создай первую тему — например, заявку в клан или вопрос новичка.' : 'Участник ещё не создавал тем на форуме.', action: self ? `<button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Создать тему</button>` : '' })}
            </div>
            <div class="content-block">
              <div class="block-head"><h2 class="block-title">${icon('send')} Ответы участника <span class="block-count">${userReplies(id).length}</span></h2></div>
              ${replies.length
                ? `<div class="reply-list">${replies.map((r) => {
                  const t = S.threads.find((x) => x.id === r.thread_id);
                  return `<div class="user-reply-item">
                    ${t ? `<a class="user-reply-topic" href="#/thread/${esc(t.id)}?reply=${esc(r.id)}">${icon('chat')} ${esc(snippet(t.title, 64))}</a>` : '<span class="user-reply-topic">Тема удалена</span>'}
                    <p class="user-reply-body">${esc(r.body)}</p>
                    <div class="user-reply-meta"><span>${timeAgo(r.created_at)}</span><span>♥ ${r.like_count}</span></div>
                  </div>`;
                }).join('')}</div>`
                : emptyState({ emoji: '💬', title: 'Ответов пока нет', text: self ? 'Загляни на форум и поддержи разговор в любой теме.' : 'Участник пока не отвечал в темах.' })}
            </div>
          </div>
          <aside>
            ${adminCard(u)}
            ${carBlock}
            <div class="side-card">
              <h3>${icon('info')} Досье киски</h3>
              <div class="info-rows">
                <div class="info-row"><span>Роль в клане</span><b>${esc(u.role || 'Участник клана')}</b></div>
                <div class="info-row"><span>Ник в Roblox</span><b>${esc(u.roblox_nick || 'не указан')}</b></div>
                <div class="info-row"><span>В клане с</span><b>${esc(fmtDate(u.created_at))}</b></div>
                <div class="info-row"><span>Был(а) в сети</span><b>${u.last_seen ? timeAgo(u.last_seen) : 'давно'}</b></div>
                <div class="info-row"><span>Porsche 911</span><b>${car ? esc(car.model) : 'нет'}</b></div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Модалка авторизации ---------- */
  function runAfterAuth() {
    const fn = pendingAction; pendingAction = null;
    if (typeof fn === 'function') { try { fn(); } catch (e) { console.error(e); } }
  }
  function openAuth(tab = 'login', after = null) {
    if (after) pendingAction = after;
    const isLogin = tab !== 'register';
    openModal(`
      <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
      <div class="auth-art">
        <div>
          <svg class="logo-svg" aria-hidden="true"><use href="#logo-mark"/></svg>
          <h3>Добро пожаловать<br>в стаю 🐾</h3>
          <p>Аккаунт нужен, чтобы создавать темы, отвечать, ставить лайки и хранить свой розовый Porsche 911 в автопарке клана.</p>
          <ul>
            <li>${icon('chat')} Темы, ответы и лайки</li>
            <li>${icon('car')} Личный Porsche 911 в гараже</li>
            <li>${icon('shield')} Всё сохраняется на сервере</li>
          </ul>
        </div>
        <span class="auth-art-lyric">pink · black · 911</span>
      </div>
      <div class="auth-pane">
        <div class="auth-tabs" role="tablist">
          <button class="auth-tab ${isLogin ? 'active' : ''}" type="button" role="tab" data-action="auth-tab" data-tab="login">Вход</button>
          <button class="auth-tab ${!isLogin ? 'active' : ''}" type="button" role="tab" data-action="auth-tab" data-tab="register">Регистрация</button>
        </div>
        <form data-form="login" novalidate ${isLogin ? '' : 'hidden'}>
          <h3 class="modal-title">С возвращением!</h3>
          <p class="modal-sub">Войди в аккаунт, чтобы продолжить общение на форуме.</p>
          <div class="form-error" hidden></div>
          <div class="field"><label for="login-nick">Ник</label><input class="input" id="login-nick" name="nick" maxlength="24" autocomplete="username" placeholder="Например, Мурка" required></div>
          <div class="field"><label for="login-pass">Пароль</label><input class="input" id="login-pass" name="password" type="password" maxlength="72" autocomplete="current-password" placeholder="Твой пароль" required></div>
          <button class="btn btn-primary btn-full btn-lg" type="submit">${icon('logout')} Войти</button>
          <p class="form-note">Впервые здесь? <a href="#" data-action="auth-tab" data-tab="register">Зарегистрируйся за минуту</a> — и добро пожаловать в клан.</p>
        </form>
        <form data-form="register" novalidate ${isLogin ? 'hidden' : ''}>
          <h3 class="modal-title">Стань кисой клана</h3>
          <p class="modal-sub">Придумай ник и пароль. Ник потом можно поменять в профиле.</p>
          <div class="form-error" hidden></div>
          <div class="field"><label for="reg-nick">Ник на форуме <span class="sub">2–24 символа</span></label><input class="input" id="reg-nick" name="nick" maxlength="24" autocomplete="username" placeholder="Например, Розовый_Тайфун" required></div>
          <div class="form-split">
            <div class="field"><label for="reg-pass">Пароль <span class="sub">от 6 символов</span></label><input class="input" id="reg-pass" name="password" type="password" maxlength="72" autocomplete="new-password" placeholder="Придумай пароль" required></div>
            <div class="field"><label for="reg-pass2">Повтори пароль</label><input class="input" id="reg-pass2" name="password2" type="password" maxlength="72" autocomplete="new-password" placeholder="Ещё раз" required></div>
          </div>
          <div class="field"><label for="reg-roblox">Ник в Roblox <span class="sub">необязательно</span></label><input class="input" id="reg-roblox" name="roblox" maxlength="24" autocomplete="off" placeholder="Твой ник в Roblox"></div>
          <button class="btn btn-primary btn-full btn-lg" type="submit">${icon('paw')} Зарегистрироваться</button>
          <p class="form-note">Уже есть аккаунт? <a href="#" data-action="auth-tab" data-tab="login">Войди здесь</a>. Пароль никому не сообщай — администрация его не спрашивает.</p>
        </form>
      </div>`, { className: 'auth-modal', onClose: () => { if (!S.me) pendingAction = null; } });
  }
  function switchAuthTab(tab) {
    const modal = document.querySelector('.modal.auth-modal');
    if (!modal) return;
    const login = tab !== 'register';
    modal.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === (login ? 'login' : 'register')));
    const fLogin = modal.querySelector('form[data-form="login"]');
    const fReg = modal.querySelector('form[data-form="register"]');
    if (fLogin) fLogin.hidden = !login;
    if (fReg) fReg.hidden = login;
    const first = modal.querySelector(`form[data-form="${login ? 'login' : 'register'}"] input`);
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  async function submitAuth(form, kind) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const nick = String(fd.get('nick') || '').trim();
    const password = String(fd.get('password') || '');
    setFormError(form, '');
    if (nick.length < 2) return setFormError(form, 'Ник должен быть от 2 до 24 символов.');
    if (kind === 'register') {
      if (password.length < 6) return setFormError(form, 'Пароль должен быть от 6 до 72 символов.');
      if (password !== String(fd.get('password2') || '')) return setFormError(form, 'Пароли не совпадают. Проверь и попробуй ещё раз.');
    } else if (!password) return setFormError(form, 'Введи пароль.');
    setBusy(btn, true);
    try {
      const res = kind === 'register'
        ? await call('bk_register', { p_nick: nick, p_password: password, p_roblox: String(fd.get('roblox') || '').trim() })
        : await call('bk_login', { p_nick: nick, p_password: password });
      S.token = res.token || ''; storeSet(TOKEN_KEY, S.token);
      await refresh({ keepScroll: true });
      const who = me();
      closeModal();
      toast(kind === 'register' ? `Добро пожаловать в стаю, ${who ? who.nick : nick}! 🐾` : `С возвращением, ${who ? who.nick : nick}!`, 'ok');
      runAfterAuth();
    } catch (e) {
      setFormError(form, e.message || 'Не получилось. Попробуй ещё раз.');
      setBusy(btn, false);
    }
  }
  async function doLogout() {
    const t = S.token;
    S.token = ''; storeSet(TOKEN_KEY, ''); pendingAction = null;
    try { if (t) await rpc('bk_logout', { p_token: t }); } catch (e) {}
    await refresh({ keepScroll: true });
    toast('Ты вышла из аккаунта. Возвращайся скорее! 🐾', 'info');
  }

  /* ---------- Загрузка картинок ---------- */
  async function uploadImage(file, prefix) {
    if (!file) return '';
    if (!/^image\/(jpeg|png|webp|gif|avif)$/i.test(file.type)) throw new Error('Можно загрузить только картинку: JPG, PNG, WebP, GIF или AVIF.');
    if (file.size > 4 * 1024 * 1024) throw new Error('Картинка больше 4 МБ — выбери файл поменьше.');
    const rawExt = (String(file.name || '').split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5);
    const ext = rawExt || 'png';
    const rand = Math.random().toString(36).slice(2, 10);
    const path = `${prefix}/${prefix}_${Date.now()}_${rand}.${ext}`;
    let res;
    try {
      res = await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/kiski-images/${path}`, {
        method: 'POST',
        headers: { apikey: CFG.SUPABASE_KEY, Authorization: `Bearer ${CFG.SUPABASE_KEY}`, 'Content-Type': file.type, 'x-upsert': 'true' },
        body: file,
      });
    } catch (e) { throw new Error('Нет связи с сервером — не удалось загрузить картинку.'); }
    if (!res.ok) {
      let m = '';
      try { const j = await res.json(); m = j.message || j.error || ''; } catch (e) {}
      throw new Error('Не удалось загрузить картинку' + (m ? `: ${m}` : '. Попробуй ещё раз.'));
    }
    return `${CFG.SUPABASE_URL}/storage/v1/object/public/kiski-images/${path}`;
  }

  /* ---------- Профиль: редактирование и пароль ---------- */
  function openProfileModal() {
    const u = me();
    if (!u) { openAuth('login', openProfileModal); return; }
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">Редактировать профиль</h3>
        <p class="modal-sub">Расскажи о себе стае. Всё сохранится на сервере и будет видно другим участникам.</p>
        <form data-form="profile" novalidate>
          <div class="form-error" hidden></div>
          <div class="form-split">
            <div class="field"><label for="pf-nick">Ник на форуме</label><input class="input" id="pf-nick" name="nick" maxlength="24" value="${esc(u.nick)}" required></div>
            <div class="field"><label for="pf-roblox">Ник в Roblox</label><input class="input" id="pf-roblox" name="roblox_nick" maxlength="24" value="${esc(u.roblox_nick || '')}" placeholder="Необязательно"></div>
          </div>
          <div class="field"><label for="pf-status">Статус <span class="sub">до 160 символов</span></label><input class="input" id="pf-status" name="status" maxlength="160" value="${esc(u.status || '')}" placeholder="Например: гоняю на неоновой розе 🏎️"></div>
          <div class="field"><label for="pf-bio">О себе <span class="sub">до 500 символов</span></label><textarea class="textarea" id="pf-bio" name="bio" maxlength="500" placeholder="Любимая модель 911, оттенок розового, чем занимаешься в Bobruisk RP…">${esc(u.bio || '')}</textarea></div>
          <div class="field"><label for="pf-avatar">Аватар <span class="sub">ссылка или файл до 4 МБ</span></label>
            <div class="upload-row">
              <input class="input" id="pf-avatar" name="avatar" type="url" maxlength="600" value="${esc(u.avatar || '')}" placeholder="https://… или загрузи файл">
              <label class="btn btn-ghost btn-sm" title="Загрузить аватар">${icon('plus')} Файл<input type="file" accept="image/*" data-upload-field="avatar" hidden></label>
            </div>
          </div>
          <div class="field"><label for="pf-banner">Баннер профиля <span class="sub">ссылка или файл до 4 МБ</span></label>
            <div class="upload-row">
              <input class="input" id="pf-banner" name="banner" type="url" maxlength="600" value="${esc(u.banner || '')}" placeholder="https://… или загрузи файл">
              <label class="btn btn-ghost btn-sm" title="Загрузить баннер">${icon('plus')} Файл<input type="file" accept="image/*" data-upload-field="banner" hidden></label>
            </div>
          </div>
          <p class="form-note" style="margin:0 0 6px">Роль в клане меняет только администрация — она отображается в профиле и рядом с твоими сообщениями.</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('check')} Сохранить профиль</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitProfile(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const nick = String(fd.get('nick') || '').trim();
    if (nick.length < 2) return setFormError(form, 'Ник должен быть от 2 до 24 символов.');
    const fields = {
      nick,
      status: String(fd.get('status') || '').trim(),
      bio: String(fd.get('bio') || '').trim(),
      roblox_nick: String(fd.get('roblox_nick') || '').trim(),
      avatar: String(fd.get('avatar') || '').trim(),
      banner: String(fd.get('banner') || '').trim(),
    };
    setBusy(btn, true);
    try {
      await call('bk_update_profile', { p_token: S.token, p_fields: fields });
      await refresh({ keepScroll: true });
      closeModal();
      toast('Профиль сохранён ✨', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  function openPasswordModal() {
    if (!me()) { openAuth('login', openPasswordModal); return; }
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">Смена пароля</h3>
        <p class="modal-sub">После смены пароля все остальные сессии аккаунта будут завершены — это защитит его, если пароль кто-то узнал.</p>
        <form data-form="password" novalidate>
          <div class="form-error" hidden></div>
          <div class="field"><label for="cp-old">Текущий пароль</label><input class="input" id="cp-old" name="old" type="password" maxlength="72" autocomplete="current-password" required></div>
          <div class="field"><label for="cp-new">Новый пароль <span class="sub">от 6 символов</span></label><input class="input" id="cp-new" name="new" type="password" maxlength="72" autocomplete="new-password" required></div>
          <div class="field"><label for="cp-new2">Повтори новый пароль</label><input class="input" id="cp-new2" name="new2" type="password" maxlength="72" autocomplete="new-password" required></div>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('key')} Сменить пароль</button>
          </div>
        </form>
      </div>`, { className: 'modal-sm' });
  }
  async function submitPassword(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const oldPw = String(fd.get('old') || ''), newPw = String(fd.get('new') || ''), new2 = String(fd.get('new2') || '');
    if (newPw.length < 6) return setFormError(form, 'Новый пароль должен быть от 6 до 72 символов.');
    if (newPw !== new2) return setFormError(form, 'Новые пароли не совпадают.');
    setBusy(btn, true);
    try {
      await call('bk_change_password', { p_token: S.token, p_old: oldPw, p_new: newPw });
      closeModal();
      toast('Пароль изменён. Теперь его знаешь только ты 🔐', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  /* ---------- Темы: создание и редактирование ---------- */
  const RECRUIT_TEMPLATE = `🐾 Заявка в клан «ВОЗБУЖДЁННЫЕ КИСКИ»\n\n1. Ник в Roblox:\n2. Сколько тебе лет:\n3. Любимая машина в Bobruisk RP:\n4. Опыт в ролевых играх:\n5. Почему хочешь вступить именно к нам:\n6. Готов(а) ездить на розовом Porsche 911 и выбираться на сборы:\n7. Откуда о нас узнал(а):\n\nДополнительно о себе:`;
  function openThreadModal(opts = {}) {
    const u = me();
    if (!u) { openAuth('login', () => openThreadModal(opts)); return; }
    const t = opts.threadId ? S.threads.find((x) => x.id === opts.threadId) : null;
    if (opts.threadId && !t) { toast('Тема не найдена — возможно, её уже удалили.', 'error'); return; }
    if (t && !isAdmin() && t.author_id !== u.id) { toast('Можно редактировать только свои темы.', 'error'); return; }
    const isEdit = !!t;
    const recruit = !t && (opts.category === 'recruit' || opts.template === 'recruit');
    const category = t ? t.category : (CATS[opts.category] ? opts.category : (recruit ? 'recruit' : 'talk'));
    const title = t ? t.title : (recruit ? `Заявка в клан — ${u.nick}` : '');
    const body = t ? t.body : (recruit ? RECRUIT_TEMPLATE : '');
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isEdit ? 'Редактировать тему' : (recruit ? 'Заявка в клан' : 'Новая тема на форуме')}</h3>
        <p class="modal-sub">${isEdit ? 'Изменения увидят все участники — тему можно отредактировать в любой момент, пока она не закрыта.' : (recruit ? 'Шаблон уже подготовлен — просто заполни его и при желании дополни своими словами. Лидер или офицер ответит в этой теме.' : 'Задай вопрос, поделись новостью или позови кисок на сбор. Пиши понятно и по делу.')}</p>
        <form data-form="thread" data-id="${t ? esc(t.id) : ''}" novalidate>
          <div class="form-error" hidden></div>
          <div class="field"><label for="th-cat">Раздел форума</label>
            <select class="select" id="th-cat" name="category" ${recruit ? '' : ''}>
              ${CAT_ORDER.map((k) => `<option value="${esc(k)}" ${category === k ? 'selected' : ''}>${CATS[k].icon} ${esc(CATS[k].name)}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label for="th-title">Заголовок <span class="sub">6–120 символов</span></label><input class="input" id="th-title" name="title" maxlength="120" value="${esc(title)}" placeholder="Коротко о чём тема" required></div>
          <div class="field"><label for="th-body">Текст темы <span class="sub">10–6000 символов</span></label><textarea class="textarea" id="th-body" name="body" rows="9" maxlength="6000" style="min-height:210px" placeholder="Расскажи подробнее…" required>${esc(body)}</textarea></div>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon(isEdit ? 'check' : 'send')} ${isEdit ? 'Сохранить изменения' : 'Опубликовать тему'}</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitThread(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const editId = form.dataset.id || '';
    setFormError(form, '');
    const category = String(fd.get('category') || '');
    const title = String(fd.get('title') || '').trim();
    const body = String(fd.get('body') || '').trim();
    if (!CATS[category]) return setFormError(form, 'Выбери раздел форума.');
    if (title.length < 6 || title.length > 120) return setFormError(form, 'Заголовок должен быть от 6 до 120 символов.');
    if (body.length < 10 || body.length > 6000) return setFormError(form, 'Текст темы должен быть от 10 до 6000 символов.');
    setBusy(btn, true);
    try {
      if (editId) {
        await call('bk_update_thread', { p_token: S.token, p_id: editId, p_title: title, p_body: body, p_category: category });
        await refresh({ keepScroll: true });
        closeModal();
        toast('Тема обновлена ✏️', 'ok');
      } else {
        const res = await call('bk_create_thread', { p_token: S.token, p_category: category, p_title: title, p_body: body });
        await refresh({ keepScroll: true });
        closeModal();
        toast('Тема опубликована! 🐾', 'ok');
        if (res && res.id) go(`#/thread/${res.id}`);
      }
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  function openReplyEditModal(id) {
    const u = me();
    if (!u) { openAuth('login', () => openReplyEditModal(id)); return; }
    const r = S.replies.find((x) => x.id === id);
    if (!r) { toast('Ответ не найден — возможно, его уже удалили.', 'error'); return; }
    if (!isAdmin() && r.author_id !== u.id) { toast('Можно редактировать только свои ответы.', 'error'); return; }
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">Редактировать ответ</h3>
        <p class="modal-sub">Исправь опечатки или дополни мысль. Рядом с ответом появится пометка «изменено».</p>
        <form data-form="reply-edit" data-id="${esc(r.id)}" novalidate>
          <div class="form-error" hidden></div>
          <div class="field"><textarea class="textarea" name="body" rows="6" maxlength="3000" style="min-height:150px" required>${esc(r.body)}</textarea></div>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('check')} Сохранить ответ</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitReplyEdit(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const body = String(fd.get('body') || '').trim();
    setFormError(form, '');
    if (body.length < 2 || body.length > 3000) return setFormError(form, 'Ответ должен быть от 2 до 3000 символов.');
    setBusy(btn, true);
    try {
      await call('bk_update_reply', { p_token: S.token, p_id: form.dataset.id, p_body: body });
      await refresh({ keepScroll: true });
      closeModal();
      toast('Ответ обновлён ✏️', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  /* ---------- Автомобиль ---------- */
  function openCarModal(carId = null) {
    const u = me();
    if (!u) { openAuth('login', () => openCarModal(carId)); return; }
    let car = carId ? S.cars.find((c) => c.id === carId) : null;
    if (carId && !car) { toast('Автомобиль не найден.', 'error'); return; }
    if (!car) {
      const own = getUserCar(u.id);
      if (own) car = own;
    }
    if (car && car.owner_id !== u.id && !u.admin) { toast('Можно редактировать только свой автомобиль.', 'error'); return; }
    const isEdit = !!car;
    const owner = car ? getUser(car.owner_id) : u;
    const d = {
      model: car && MODELS.includes(car.model) ? car.model : MODELS[4],
      shade: car && SHADES.some((s) => s.name === car.shade) ? car.shade : SHADES[0].name,
      plate: car ? car.plate : '',
      spec: car ? car.spec : '3.0 Twin-Turbo • 450 л.с.',
      status: car && STATUSES.includes(car.status) ? car.status : STATUSES[0],
    };
    const color = (SHADES.find((s) => s.name === d.shade) || SHADES[0]).color;
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isEdit ? 'Porsche 911' : 'Новый Porsche 911'}</h3>
        <p class="modal-sub">${isEdit
          ? (car.owner_id === u.id ? 'Настрой свою машину: модель, розовый оттенок, номер и статус. Изменения сразу появятся в автопарке.' : `Ты редактируешь автомобиль участника <b style="color:#fff">${esc(owner.nick)}</b> как администратор.`)
          : 'У каждого участника — один Porsche 911. Выбери модель, розовый оттенок и уникальный номер.'}</p>
        <form data-form="car" data-id="${car ? esc(car.id) : ''}" novalidate>
          <div class="form-error" hidden></div>
          <div class="car-modal-grid">
            <div>
              <div class="car-preview" data-car-preview-wrap style="--preview-color:${color}">
                <div data-car-preview>${carSvg(color)}</div>
                <div class="car-preview-name"><i data-car-dot style="background:${color};box-shadow:0 0 10px ${color}"></i><span data-car-preview-name>${esc(d.shade)}</span></div>
                <div class="car-preview-hint">Номер: <span class="plate" data-car-plate style="font-size:10.5px;padding:3px 8px;border-width:1.5px">${esc(d.plate || 'КИСКА 911')}</span></div>
              </div>
              <div class="car-modal-info">
                <span>${icon('info')} Разрешены только модели Porsche 911 — сервер не примет другую машину.</span>
                <span>${icon('info')} Цвет — только из восьми розовых оттенков палитры клана.</span>
                <span>${icon('info')} Номер уникален: такой же номер не сможет взять другой участник.</span>
              </div>
            </div>
            <div>
              <div class="field"><label for="car-model">Модель Porsche 911</label>
                <select class="select" id="car-model" name="model">
                  ${MODELS.map((m) => `<option value="${esc(m)}" ${d.model === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}
                </select>
              </div>
              <div class="field"><label>Оттенок розового</label>
                <div class="palette-option">
                  ${SHADES.map((s) => `<label class="palette-radio"><input type="radio" name="shade" value="${esc(s.name)}" ${d.shade === s.name ? 'checked' : ''}><span><i style="background:${s.color}"></i>${esc(s.name)}</span></label>`).join('')}
                </div>
              </div>
              <div class="form-split">
                <div class="field"><label for="car-plate">Номер <span class="sub">3–12 символов</span></label><input class="input" id="car-plate" name="plate" maxlength="12" value="${esc(d.plate)}" placeholder="КИСКА 911" autocomplete="off" style="text-transform:uppercase"></div>
                <div class="field"><label for="car-status">Статус</label>
                  <select class="select" id="car-status" name="status">
                    ${STATUSES.map((s) => `<option value="${esc(s)}" ${d.status === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div class="field"><label for="car-spec">Характеристики <span class="sub">до 80 символов</span></label><input class="input" id="car-spec" name="spec" maxlength="80" value="${esc(d.spec)}" placeholder="3.0 Twin-Turbo • 450 л.с."></div>
              <p class="form-note" style="margin-top:-2px">${isEdit && car.owner_id !== u.id ? `Владелец: ${esc(owner.nick)}.` : 'Это твоя личная карточка 911 в клановом гараже.'}${isEdit ? '' : ' После сохранения её можно будет редактировать.'}</p>
              <div class="modal-actions" style="margin-top:16px">
                <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
                <button class="btn btn-primary" type="submit">${icon('check')} ${isEdit ? 'Сохранить 911' : 'Добавить в автопарк'}</button>
              </div>
            </div>
          </div>
        </form>
      </div>`, { className: 'modal-xl' });

    const form = document.querySelector('#modal-root form[data-form="car"]');
    if (!form) return;
    const sync = () => {
      const shadeName = (form.querySelector('input[name="shade"]:checked') || {}).value || SHADES[0].name;
      const sObj = SHADES.find((s) => s.name === shadeName) || SHADES[0];
      const preview = form.querySelector('[data-car-preview]');
      const wrap = form.querySelector('[data-car-preview-wrap]');
      const nameEl = form.querySelector('[data-car-preview-name]');
      const dotEl = form.querySelector('[data-car-dot]');
      const plateEl = form.querySelector('[data-car-plate]');
      if (preview) preview.innerHTML = carSvg(sObj.color);
      if (wrap) wrap.style.setProperty('--preview-color', sObj.color);
      if (nameEl) nameEl.textContent = sObj.name;
      if (dotEl) { dotEl.style.background = sObj.color; dotEl.style.boxShadow = `0 0 10px ${sObj.color}`; }
      if (plateEl) plateEl.textContent = (String((form.querySelector('[name="plate"]') || {}).value || '').trim().toUpperCase() || 'КИСКА 911');
    };
    form.addEventListener('change', sync);
    form.addEventListener('input', (e) => { if (e.target && e.target.name === 'plate') sync(); });
  }
  async function submitCar(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const carId = form.dataset.id || '';
    const model = String(fd.get('model') || '');
    const shadeName = String(fd.get('shade') || '');
    const plate = String(fd.get('plate') || '').trim().toUpperCase().replace(/\s+/g, ' ');
    const spec = String(fd.get('spec') || '').trim();
    const status = String(fd.get('status') || 'В строю');
    if (!MODELS.includes(model)) return setFormError(form, 'Выбери модель Porsche 911 из списка.');
    if (!SHADES.some((s) => s.name === shadeName)) return setFormError(form, 'Выбери розовый оттенок из палитры клана.');
    if (plate.length < 3 || plate.length > 12) return setFormError(form, 'Номер должен быть от 3 до 12 символов.');
    if (!/^[A-ZА-ЯЁ0-9 \-]+$/.test(plate)) return setFormError(form, 'В номере можно использовать буквы, цифры, пробел и дефис (кириллица или латиница).');
    if (spec.length > 80) return setFormError(form, 'Характеристики — максимум 80 символов.');
    if (!STATUSES.includes(status)) return setFormError(form, 'Выбери статус автомобиля.');
    const plateField = form.querySelector('[name="plate"]');
    if (plateField) plateField.value = plate;
    setBusy(btn, true);
    try {
      await call('bk_save_car', { p_token: S.token, p_id: carId, p_fields: { model, shade: shadeName, plate, spec, status } });
      await refresh({ keepScroll: true });
      closeModal();
      toast(carId ? 'Porsche 911 обновлён 🏎️' : 'Твой розовый Porsche 911 теперь в автопарке! 🏎️', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  /* ---------- Администрирование ---------- */
  function openAdminResetModal(id) {
    const t = getUser(id);
    if (!isAdmin()) { toast('Доступно только администрации клана.', 'error'); return; }
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">Сбросить пароль</h3>
        <p class="modal-sub">Новый пароль для участника <b style="color:#fff">${esc(t.nick)}</b>. Все его активные сессии будут завершены. Передай пароль лично и попроси сменить его в профиле.</p>
        <form data-form="admin-reset" data-id="${esc(id)}" novalidate>
          <div class="form-error" hidden></div>
          <div class="field"><label for="arp-new">Новый пароль <span class="sub">от 6 символов</span></label><input class="input" id="arp-new" name="password" type="text" maxlength="72" autocomplete="off" placeholder="Временный пароль" required></div>
          <div class="field"><label for="arp-new2">Повтори пароль</label><input class="input" id="arp-new2" name="password2" type="text" maxlength="72" autocomplete="off" placeholder="Ещё раз" required></div>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('key')} Сбросить пароль</button>
          </div>
        </form>
      </div>`, { className: 'modal-sm' });
  }
  async function submitAdminReset(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const pw = String(fd.get('password') || ''), pw2 = String(fd.get('password2') || '');
    if (pw.length < 6) return setFormError(form, 'Новый пароль должен быть от 6 до 72 символов.');
    if (pw !== pw2) return setFormError(form, 'Пароли не совпадают.');
    setBusy(btn, true);
    try {
      await call('bk_admin_reset_password', { p_token: S.token, p_target_id: form.dataset.id, p_new_password: pw });
      closeModal();
      toast('Пароль участника сброшен 🔑', 'ok');
      if (form.dataset.id !== S.me) await refresh({ keepScroll: true });
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  /* ---------- Действия ---------- */
  function openApply() {
    closeMenu();
    const after = () => openThreadModal({ category: 'recruit', template: 'recruit' });
    if (!S.me) openAuth('register', after); else after();
  }
  async function toggleLike(kind, id) {
    const u = me();
    if (!u) { openAuth('login', () => toggleLike(kind, id)); return; }
    try {
      if (kind === 'thread') {
        const res = await call('bk_toggle_thread_like', { p_token: S.token, p_thread_id: id });
        const t = S.threads.find((x) => x.id === id);
        if (t) {
          const set = new Set(t.liked_by || []);
          if (res.liked) set.add(u.id); else set.delete(u.id);
          t.liked_by = Array.from(set);
          t.like_count = res.like_count;
        }
      } else {
        const res = await call('bk_toggle_reply_like', { p_token: S.token, p_id: id });
        const r = S.replies.find((x) => x.id === id);
        if (r) {
          const set = new Set(r.liked_by || []);
          if (res.liked) set.add(u.id); else set.delete(u.id);
          r.liked_by = Array.from(set);
          r.like_count = res.like_count;
        }
      }
      render({ keepScroll: true });
    } catch (e) { toast(e.message || 'Не получилось поставить лайк.', 'error'); }
  }
  async function submitReply(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const body = String(fd.get('body') || '').trim();
    setFormError(form, '');
    if (body.length < 2) return setFormError(form, 'Ответ должен быть от 2 до 3000 символов.');
    if (body.length > 3000) return setFormError(form, 'Ответ должен быть от 2 до 3000 символов.');
    setBusy(btn, true);
    try {
      const res = await call('bk_create_reply', { p_token: S.token, p_thread_id: form.dataset.id, p_body: body });
      await refresh({ keepScroll: true });
      toast('Ответ опубликован 💬', 'ok');
      if (res && res.id) {
        const el = document.getElementById(`reply-${res.id}`);
        if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2400); }
      }
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  async function submitAdminRole(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const role = String(fd.get('role') || '');
    if (!ROLES.includes(role)) { toast('Выбери роль из списка.', 'error'); return; }
    setBusy(btn, true);
    try {
      await call('bk_admin_update_user', { p_token: S.token, p_target_id: form.dataset.id, p_fields: { role } });
      await refresh({ keepScroll: true });
      toast(`Роль обновлена: ${role}`, 'ok');
    } catch (e) { toast(e.message || 'Не удалось изменить роль.', 'error'); setBusy(btn, false); }
  }
  async function handleUpload(el) {
    const file = el.files && el.files[0];
    if (!file) return;
    const field = el.dataset.uploadField;
    const form = el.closest('form');
    const input = form ? form.querySelector(`[name="${field}"]`) : null;
    const label = el.closest('label');
    if (label) label.classList.add('is-loading');
    try {
      const url = await uploadImage(file, field === 'banner' ? 'banners' : 'avatars');
      if (input) input.value = url;
      toast('Картинка загружена — не забудь сохранить профиль.', 'ok');
    } catch (e) { toast(e.message || 'Не удалось загрузить картинку.', 'error'); }
    finally {
      if (label) label.classList.remove('is-loading');
      try { el.value = ''; } catch (e2) {}
    }
  }
  async function handleAction(action, el, ev) {
    switch (action) {
      case 'toggle-menu': {
        const bar = document.getElementById('topbar');
        const open = bar.classList.toggle('menu-open');
        el.setAttribute('aria-expanded', open ? 'true' : 'false');
        break;
      }
      case 'close-modal': closeModal(); break;
      case 'modal-backdrop': if (ev.target === el) closeModal(); break;
      case 'confirm-yes': {
        const r = confirmResolver; confirmResolver = null;
        const root = document.getElementById('modal-root');
        // закрываем без повторного resolve(false)
        closeModal();
        if (r) r(true);
        break;
      }
      case 'confirm-no': closeModal(); break;
      case 'open-auth': {
        closeMenu();
        const tab = el.dataset.tab || 'login';
        const after = el.dataset.after === 'apply-clan' ? () => openThreadModal({ category: 'recruit', template: 'recruit' }) : null;
        if (S.me) { if (after) after(); } else openAuth(tab, after);
        break;
      }
      case 'auth-tab': {
        ev.preventDefault();
        const tab = el.dataset.tab === 'register' ? 'register' : 'login';
        if (el.closest('.auth-modal')) switchAuthTab(tab); else openAuth(tab);
        break;
      }
      case 'logout': await doLogout(); break;
      case 'new-thread': closeMenu(); openThreadModal({}); break;
      case 'apply-clan': openApply(); break;
      case 'recruit-cta': closeMenu(); go('#/recruit'); break;
      case 'retry': S.error = null; S.loading = true; render(); refresh(); break;
      case 'edit-thread': openThreadModal({ threadId: el.dataset.id }); break;
      case 'delete-thread': {
        const id = el.dataset.id;
        const t = S.threads.find((x) => x.id === id);
        if (!t) break;
        const cnt = repliesOf(id).length;
        const ok = await confirmDialog({
          title: 'Удалить тему?',
          text: cnt
            ? `Тема «${snippet(t.title, 70)}» и ${cnt} ${plural(cnt, ['ответ', 'ответа', 'ответов'])} будут удалены навсегда. Отменить это действие нельзя.`
            : `Тема «${snippet(t.title, 70)}» будет удалена навсегда. Отменить это действие нельзя.`,
          ok: 'Удалить тему',
        });
        if (!ok) break;
        try {
          const wasOnThread = S.route.name === 'thread' && S.route.id === id;
          await call('bk_delete_thread', { p_token: S.token, p_id: id });
          await refresh({ keepScroll: true });
          toast('Тема удалена.', 'info');
          if (wasOnThread) go('#/forum');
        } catch (e) { toast(e.message || 'Не удалось удалить тему.', 'error'); }
        break;
      }
      case 'toggle-pin':
      case 'toggle-lock': {
        const t = S.threads.find((x) => x.id === el.dataset.id);
        if (!t) break;
        const pinned = action === 'toggle-pin' ? !t.pinned : !!t.pinned;
        const locked = action === 'toggle-lock' ? !t.locked : !!t.locked;
        try {
          await call('bk_set_thread_flags', { p_token: S.token, p_id: t.id, p_pinned: pinned, p_locked: locked });
          await refresh({ keepScroll: true });
          toast(action === 'toggle-pin' ? (pinned ? 'Тема закреплена 📌' : 'Тема откреплена.') : (locked ? 'Тема закрыта 🔒' : 'Тема снова открыта.'), 'ok');
        } catch (e) { toast(e.message || 'Не удалось изменить тему.', 'error'); }
        break;
      }
      case 'like-thread': await toggleLike('thread', el.dataset.id); break;
      case 'like-reply': await toggleLike('reply', el.dataset.id); break;
      case 'edit-reply': openReplyEditModal(el.dataset.id); break;
      case 'delete-reply': {
        const id = el.dataset.id;
        const r = S.replies.find((x) => x.id === id);
        if (!r) break;
        const ok = await confirmDialog({ title: 'Удалить ответ?', text: `Ответ «${snippet(r.body, 90)}» будет удалён навсегда.`, ok: 'Удалить ответ' });
        if (!ok) break;
        try {
          await call('bk_delete_reply', { p_token: S.token, p_id: id });
          await refresh({ keepScroll: true });
          toast('Ответ удалён.', 'info');
        } catch (e) { toast(e.message || 'Не удалось удалить ответ.', 'error'); }
        break;
      }
      case 'add-car': closeMenu(); openCarModal(null); break;
      case 'edit-car': openCarModal(el.dataset.id); break;
      case 'delete-car': {
        const id = el.dataset.id;
        const c = S.cars.find((x) => x.id === id);
        if (!c) break;
        const owner = getUser(c.owner_id);
        const ok = await confirmDialog({ title: 'Удалить Porsche 911?', text: `Автомобиль ${c.model} (${c.plate}) участника ${owner.nick} будет удалён из автопарка. ${owner.id === S.me ? 'Ты сможешь добавить новый 911 в любой момент.' : ''}`, ok: 'Удалить 911' });
        if (!ok) break;
        try {
          await call('bk_delete_car', { p_token: S.token, p_id: id });
          await refresh({ keepScroll: true });
          toast('Porsche 911 удалён из автопарка.', 'info');
        } catch (e) { toast(e.message || 'Не удалось удалить автомобиль.', 'error'); }
        break;
      }
      case 'edit-profile': openProfileModal(); break;
      case 'change-password': openPasswordModal(); break;
      case 'admin-ban': {
        const t = getUser(el.dataset.id);
        if (!t || t._ghost) break;
        if (t.id === S.me) { toast('Нельзя заблокировать самого себя.', 'error'); break; }
        const banning = !t.banned;
        const ok = await confirmDialog({
          title: banning ? 'Заблокировать участника?' : 'Разблокировать участника?',
          text: banning ? `${t.nick} не сможет входить в аккаунт, писать темы и ответы, пока блокировка не будет снята. Все его сессии будут завершены.` : `${t.nick} снова сможет входить в аккаунт и общаться на форуме.`,
          ok: banning ? 'Заблокировать' : 'Разблокировать', danger: banning,
        });
        if (!ok) break;
        try {
          await call('bk_admin_update_user', { p_token: S.token, p_target_id: t.id, p_fields: { banned: banning } });
          await refresh({ keepScroll: true });
          toast(banning ? `${t.nick} заблокирован(а).` : `${t.nick} разблокирован(а).`, 'ok');
        } catch (e) { toast(e.message || 'Не удалось изменить статус участника.', 'error'); }
        break;
      }
      case 'admin-reset-pw': openAdminResetModal(el.dataset.id); break;
      default: break;
    }
  }

  /* ---------- События ---------- */
  function onClick(ev) {
    if (ev.button !== undefined && ev.button !== 0) return;
    const t = ev.target;
    if (!(t instanceof Element)) return;
    const bar = document.getElementById('topbar');
    if (bar && bar.classList.contains('menu-open') && !t.closest('#topbar')) closeMenu();
    const link = t.closest('a[href^="#/"]');
    if (link) {
      if (link.closest('#topbar')) closeMenu();
      if (link.getAttribute('href') === location.hash) { ev.preventDefault(); onRoute(); return; }
    }
    const el = t.closest('[data-action]');
    if (!el) return;
    const action = el.dataset.action;
    if (action === 'modal-backdrop' && ev.target !== el) return;
    if (el.tagName === 'A' && el.getAttribute('href') === '#') ev.preventDefault();
    handleAction(action, el, ev).catch((err) => { console.error(err); toast(err.message || 'Что-то пошло не так. Попробуй ещё раз.', 'error'); });
  }
  function onSubmit(ev) {
    const form = ev.target;
    if (!form || form.tagName !== 'FORM') return;
    const kind = form.dataset.form || '';
    const prevent = () => { ev.preventDefault(); };
    switch (kind) {
      case 'top-search': {
        prevent();
        const q = String(new FormData(form).get('q') || '').trim();
        closeMenu();
        go(forumHash({ q }));
        break;
      }
      case 'forum-search': {
        prevent();
        const fd = new FormData(form);
        const cat = String(fd.get('cat') || '');
        go(forumHash({ cat: CATS[cat] ? cat : '', q: String(fd.get('q') || '').trim(), sort: String(fd.get('sort') || 'active') }));
        break;
      }
      case 'login': prevent(); submitAuth(form, 'login'); break;
      case 'register': prevent(); submitAuth(form, 'register'); break;
      case 'thread': prevent(); submitThread(form); break;
      case 'reply': prevent(); submitReply(form); break;
      case 'reply-edit': prevent(); submitReplyEdit(form); break;
      case 'car': prevent(); submitCar(form); break;
      case 'profile': prevent(); submitProfile(form); break;
      case 'password': prevent(); submitPassword(form); break;
      case 'admin-reset': prevent(); submitAdminReset(form); break;
      case 'admin-role': prevent(); submitAdminRole(form); break;
      default: break;
    }
  }
  function onChange(ev) {
    const el = ev.target;
    if (!el || !el.dataset) return;
    if (el.dataset.action === 'forum-sort') {
      const form = el.closest('form');
      const fd = form ? new FormData(form) : null;
      const cat = fd ? String(fd.get('cat') || '') : '';
      go(forumHash({ cat: CATS[cat] ? cat : '', q: fd ? String(fd.get('q') || '').trim() : '', sort: el.value }));
    } else if (el.dataset.action === 'fleet-sort') {
      go(fleetHash({ shade: (S.route.query && S.route.query.shade) || '', sort: el.value }));
    } else if (el.dataset.uploadField) {
      handleUpload(el);
    }
  }
  function onKey(ev) {
    if (ev.key === 'Escape') {
      const modal = document.querySelector('#modal-root .modal');
      if (modal) { closeModal(); return; }
      closeMenu();
    }
  }
  function focusReplyFromQuery() {
    const rq = S.route.query && S.route.query.reply;
    if (S.route.name !== 'thread' || !rq) return;
    setTimeout(() => {
      const el = document.getElementById(`reply-${rq}`);
      if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 2400); }
    }, 180);
  }
  function onRoute() {
    S.route = parseHash();
    closeMenu();
    render();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (S.route.name === 'thread') bumpView(S.route.id);
    focusReplyFromQuery();
  }
  function init() {
    const y = document.getElementById('year');
    if (y) y.textContent = String(new Date().getFullYear());
    S.route = parseHash();
    document.addEventListener('click', onClick);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('change', onChange);
    document.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onRoute);
    S.loading = true;
    refresh().then(() => {
      if (S.route.name === 'thread') bumpView(S.route.id);
      focusReplyFromQuery();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
