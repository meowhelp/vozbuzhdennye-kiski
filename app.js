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
  const DEFAULT_RECRUIT_TEMPLATE = `🐾 Заявка в клан «ВОЗБУЖДЁННЫЕ КИСКИ»\n\n1. Ник в Roblox:\n2. Сколько тебе лет:\n3. Любимая машина в Bobruisk RP:\n4. Опыт в ролевых играх:\n5. Почему хочешь вступить именно к нам:\n6. Готов(а) ездить на розовом Porsche 911 и выбираться на сборы:\n7. Откуда о нас узнал(а):\n\nДополнительно о себе:`;
  const DEFAULT_RULES = {
    intro: 'Коротко о том, как у нас принято общаться. Правила действуют на всём форуме «ВОЗБУЖДЁННЫХ КИСОК».',
    items: [
      { title: 'Уважение', text: 'Уважаем друг друга — без оскорблений, травли и токсичности.' },
      { title: 'Без спама', text: 'Без спама, флуда и рекламы не по теме.' },
      { title: 'Темы по разделам', text: 'Создавай темы в подходящем разделе. Заявки в клан — только в разделе «Набор в клан».' },
      { title: 'Модерация', text: 'Закреплять, закрывать и переносить темы могут помощники, кураторы и владелец форума.' },
      { title: 'Розовый 911', text: 'Автопарк клана — только Porsche 911 и только розовые оттенки из палитры. Номер должен быть уникальным.' },
    ],
  };
  const DEFAULT_THEME = { accent: '#ff2e93', accentSoft: '#ff7eb6', accentDeep: '#c2256f', bg: '#09050b', customCss: '' };
  const DEFAULT_TEXTS = {
    heroBadge: 'Официальный форум клана · Bobruisk RP',
    heroTitle1: 'ВОЗБУЖДЁННЫЕ',
    heroTitle2: 'КИСКИ',
    heroLead: 'Чёрно-розовый клан для тех, кто заводится с пол-оборота. Общайся на форуме, собирайся с нами в Bobruisk RP и забирай свой розовый Porsche 911.',
    ticker: ['Porsche 911', 'Только розовые', 'Bobruisk RP', 'ВОЗБУЖДЁННЫЕ КИСКИ', 'Чёрный + розовый', 'Pink power', 'Сборы каждую неделю', 'Мяу-мяу, поехали'],
    footerText: 'Чёрно-розовый клан в Bobruisk RP. Розовые Porsche 911 у каждого, дружное общение и форум, который живёт круглосуточно.',
    footerNote: 'Не связан с Roblox Corporation или DevStudioRBX. Сделано с 💗 для Bobruisk RP.',
  };
  const DEFAULT_HTML = { top: '', bottom: '' };
  const ACCESS_LEVELS = [
    { value: 0, name: 'Участник', short: 'Участник', desc: 'Общение, темы, ответы, лайки и свой розовый Porsche 911.' },
    { value: 10, name: 'Помощник', short: 'Помощник', desc: 'Модерация тем и ответов: редактирование, закрепление, закрытие и удаление.' },
    { value: 50, name: 'Куратор', short: 'Куратор', desc: 'Всё от помощника + управление участниками ниже своего уровня, разделами и правилами.' },
    { value: 100, name: 'Владелец', short: 'Владелец', desc: 'Полный доступ: оформление, тексты, HTML/CSS, виджеты, права и любые настройки форума.' },
  ];
  const THEME_PRESETS = [
    { name: 'Неоновая роза', accent: '#ff2e93', accentSoft: '#ff7eb6', accentDeep: '#c2256f', bg: '#09050b' },
    { name: 'Малиновый закат', accent: '#ff4d6d', accentSoft: '#ff9bb3', accentDeep: '#c9184a', bg: '#0b0508' },
    { name: 'Лавандовая ночь', accent: '#d946ef', accentSoft: '#f0abfc', accentDeep: '#a21caf', bg: '#09060f' },
    { name: 'Королевский пурпур', accent: '#b84dff', accentSoft: '#d8a6ff', accentDeep: '#7c2dbb', bg: '#08050d' },
  ];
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
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.5-1 2.5-2.2 0-.6-.2-1-.6-1.5-.4-.4-.6-.8-.6-1.3 0-1.1.9-2 2-2h2.2A3.5 3.5 0 0 0 21 10.5C21 6.4 17 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10" cy="7.2" r="1"/><circle cx="14.2" cy="7.2" r="1"/><circle cx="16.6" cy="10.3" r="1"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M9 9v11"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    crown: '<path d="m3 7 4.5 4L12 5l4.5 6L21 7l-2 11H5L3 7Z"/><path d="M5 21h14"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    widget: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="5" rx="2"/><rect x="13" y="10" width="8" height="11" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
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
  function hexToRgba(hex, a) {
    const s = String(hex || '').replace('#', '');
    const n = parseInt(s.length === 3 ? s.split('').map((x) => x + x).join('') : s, 16);
    if (isNaN(n)) return `rgba(255, 46, 147, ${a})`;
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  }
  function isHexColor(v) { return /^#[0-9a-fA-F]{6}$/.test(String(v || '')); }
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
    cats: [], settings: {},
    route: { name: 'home', query: {} },
    authTab: 'login',
  };
  let pendingAction = null;
  const viewed = new Set();

  function me() { return S.users[S.me] || null; }
  function mergeSetting(def, val) {
    if (Array.isArray(def)) return Array.isArray(val) ? val : def;
    if (def && typeof def === 'object') {
      if (!val || typeof val !== 'object' || Array.isArray(val)) return { ...def };
      const out = { ...def };
      Object.keys(val).forEach((k) => { if (val[k] !== undefined && val[k] !== null) out[k] = val[k]; });
      return out;
    }
    return val === undefined || val === null ? def : val;
  }
  function cfg(key, def) { return mergeSetting(def, S.settings ? S.settings[key] : null); }
  function adminLevel(u) {
    const user = u === undefined ? me() : u;
    if (!user) return 0;
    const n = Number(user.admin_level) || 0;
    return n > 0 ? n : (user.admin ? 10 : 0);
  }
  function levelInfo(level) {
    const l = Number(level) || 0;
    let best = ACCESS_LEVELS[0];
    ACCESS_LEVELS.forEach((x) => { if (l >= x.value) best = x; });
    return best;
  }
  function levelName(level) { return levelInfo(level).name; }
  function isAdmin() { return adminLevel() >= 10; }
  function canModerate() { return adminLevel() >= 10; }
  function canManage() { return adminLevel() >= 50; }
  function isOwner() { return adminLevel() >= 100; }
  /* Кем может управлять администратор: строго младшие по уровню;
     владелец (100) — ещё и другими владельцами, созданными позже него
     (старший владелец всегда защищён от остальных). */
  function canManageTarget(target) {
    const l = adminLevel();
    if (!target || !target.id || l < 50) return false;
    if (target.id === S.me) return true;
    const tl = adminLevel(target);
    if (tl < l) return true;
    if (l >= 100 && tl >= 100) {
      const actor = me();
      if (!actor) return false;
      const ac = actor.created_at ? Date.parse(actor.created_at) : 0;
      const tc = target.created_at ? Date.parse(target.created_at) : 0;
      if (ac && tc && ac !== tc) return ac < tc;
      return String(actor.id) < String(target.id);
    }
    return false;
  }
  function canEditTarget(target) { return canManageTarget(target); }
  function canResetTarget(target) { return canManageTarget(target); }
  function canDeleteTarget(target) {
    return !!target && !!target.id && target.id !== S.me && adminLevel() >= 50 && canManageTarget(target);
  }
  function canBanTarget(target) {
    return !!target && !!target.id && target.id !== S.me && adminLevel() >= 50 && canManageTarget(target);
  }
  function canAssignLevel(newLevel, target) {
    const l = adminLevel();
    const lv = Number(newLevel);
    if (l < 50 || ![0, 10, 50, 100].includes(lv)) return false;
    if (target && target.id === S.me) return false;
    if (l >= 100) return true;
    return lv < l;
  }
  function getUser(id) {
    return S.users[id] || {
      id, nick: 'Бывший участник', role: '', bio: '', status: '', roblox_nick: '', avatar: '', banner: '',
      admin: false, admin_level: 0, nick_color: '', prefix: '', banned: false, created_at: null, last_seen: null, _ghost: true,
    };
  }
  function getCats() {
    if (Array.isArray(S.cats) && S.cats.length) {
      return S.cats.slice().sort((a, b) => (Number(a.position) || 0) - (Number(b.position) || 0));
    }
    return CAT_ORDER.map((key, i) => ({
      key, name: CATS[key].name, short: CATS[key].short, icon: CATS[key].icon,
      description: '', position: i + 1, closed: false, template: key === 'recruit' ? DEFAULT_RECRUIT_TEMPLATE : '',
    }));
  }
  function catByKey(key) { return getCats().find((c) => c.key === key) || null; }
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
    return Object.values(S.users).filter((u) => !u.banned || canModerate());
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
      S.cats = Array.isArray(data.categories) ? data.categories : [];
      S.settings = data.settings && typeof data.settings === 'object' ? data.settings : {};
      S.me = data.session || null;
      S.ready = true; S.error = null;
      applyTheme();
      applyChrome();
    } catch (e) {
      if (!S.ready) { S.error = e.message || 'Не удалось загрузить форум.'; }
      else if (!opts.silent) toast(e.message || 'Не удалось обновить данные.', 'error');
    } finally {
      S.loading = false;
    }
    renderAuthArea();
    render({ keepScroll: !!opts.keepScroll });
  }

  /* ---------- Оформление, HTML-блоки и виджеты ---------- */
  function applyTheme() {
    const theme = cfg('theme', DEFAULT_THEME);
    const accent = isHexColor(theme.accent) ? theme.accent : DEFAULT_THEME.accent;
    const accentSoft = isHexColor(theme.accentSoft) ? theme.accentSoft : DEFAULT_THEME.accentSoft;
    const accentDeep = isHexColor(theme.accentDeep) ? theme.accentDeep : DEFAULT_THEME.accentDeep;
    const bg = isHexColor(theme.bg) ? theme.bg : DEFAULT_THEME.bg;
    let vars = document.getElementById('kiski-theme-vars');
    if (!vars) { vars = document.createElement('style'); vars.id = 'kiski-theme-vars'; document.head.appendChild(vars); }
    vars.textContent = `
      :root{--pink:${accent};--pink-2:${accentSoft};--pink-3:${shade(accentSoft, 0.26)};--pink-deep:${accentDeep};--bg:${bg};--bg-2:${shade(bg, 0.05)};--line-2:${hexToRgba(accent, 0.28)};}
      body,.bg-decor{background-color:var(--bg);}
      .topbar{background:${hexToRgba(bg, 0.86)};}
      .btn-primary{background:linear-gradient(135deg, var(--pink) 0%, ${accentSoft} 58%, ${shade(accentSoft, 0.22)} 100%);}
      .pill.active,.auth-tab.active{background:linear-gradient(135deg, var(--pink), ${shade(accent, 0.16)});}
      .grad{background:linear-gradient(100deg, ${shade(accentSoft, 0.35)} 0%, ${accent} 55%, ${accentDeep} 100%);-webkit-background-clip:text;background-clip:text;color:transparent;}
    `;
    let css = document.getElementById('kiski-custom-css');
    if (!css) { css = document.createElement('style'); css.id = 'kiski-custom-css'; document.head.appendChild(css); }
    css.textContent = String(theme.customCss || '');
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', bg);
  }
  function getWidgets() {
    const w = cfg('widgets', []);
    return Array.isArray(w) ? w.filter((x) => x && typeof x === 'object') : [];
  }
  function widgetCard(w, extra = '') {
    const title = w.title ? `<h3>${icon('widget')} ${esc(w.title)}</h3>` : '';
    return `<section class="widget-card ${extra}">${title}<div class="widget-html">${w.html || ''}</div></section>`;
  }
  function renderSidebarWidgets() {
    const list = getWidgets().filter((w) => (w.position || 'sidebar') === 'sidebar');
    return list.map((w) => widgetCard(w, 'widget-side')).join('');
  }
  function renderHomeWidgets() {
    const list = getWidgets().filter((w) => w.position === 'home');
    if (!list.length) return '';
    return `<section class="section home-widgets-section"><div class="container"><div class="home-widgets">${list.map((w) => widgetCard(w, 'widget-home')).join('')}</div></div></section>`;
  }
  function applyChrome() {
    if (!S.ready) return;
    const texts = cfg('texts', DEFAULT_TEXTS);
    const html = cfg('html', DEFAULT_HTML);
    const widgets = getWidgets();
    const cats = getCats();
    const ft = document.getElementById('footer-text'); if (ft) ft.textContent = texts.footerText || '';
    const fn = document.getElementById('footer-note'); if (fn) fn.textContent = texts.footerNote || '';
    const fcats = document.getElementById('footer-cats');
    if (fcats) {
      fcats.innerHTML = cats.map((c) => `<a href="${forumHash({ cat: c.key })}">${esc(c.icon || '💬')} ${esc(c.name)}${c.closed ? ' · закрыт' : ''}</a>`).join('');
    }
    const adminLink = document.getElementById('footer-admin-link'); if (adminLink) adminLink.hidden = !canModerate();
    const mobileAdmin = document.getElementById('mobile-admin-link'); if (mobileAdmin) mobileAdmin.hidden = !canModerate();
    const top = document.getElementById('html-top-slot'); if (top) top.innerHTML = html.top || '';
    const bottom = document.getElementById('html-bottom-slot'); if (bottom) bottom.innerHTML = html.bottom || '';
    const fw = document.getElementById('footer-widgets');
    if (fw) {
      const list = widgets.filter((w) => w.position === 'footer' && (w.title || w.html));
      fw.innerHTML = list.length ? `<div class="footer-widgets-grid">${list.map((w) => widgetCard(w, 'widget-footer')).join('')}</div>` : '';
      fw.hidden = !list.length;
    }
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
  function userColor(u) { return u && isHexColor(u.nick_color) ? u.nick_color : ''; }
  function nickSpan(u, extra = '') {
    const c = userColor(u);
    return `<span class="nick ${extra}"${c ? ` style="color:${c}"` : ''}>${esc((u && u.nick) || '')}</span>`;
  }
  function nickLink(u, extra = '') {
    const c = userColor(u);
    return `<a class="nick-link ${extra}" href="#/user/${esc(u.id)}"${c ? ` style="color:${c}"` : ''}>${esc(u.nick || '')}</a>`;
  }
  function prefixBadge(u) {
    return u && u.prefix ? `<span class="badge badge-prefix">${esc(u.prefix)}</span>` : '';
  }
  function adminBadge(u) {
    const l = adminLevel(u);
    return l >= 10 ? `<span class="badge badge-admin">${icon('shield')} ${esc(levelName(l))}</span>` : '';
  }
  function catName(key) { const c = catByKey(key); return c ? c.name : ((CATS[key] && CATS[key].name) || key || 'Разное'); }
  function catShort(key) { const c = catByKey(key); return c ? (c.short || c.name) : ((CATS[key] && CATS[key].short) || catName(key)); }
  function catIcon(key) { const c = catByKey(key); return (c && c.icon) || (CATS[key] && CATS[key].icon) || '💬'; }
  function catClosed(key) { const c = catByKey(key); return !!(c && c.closed); }
  function catTemplate(key) { const c = catByKey(key); return c ? (c.template || '') : (key === 'recruit' ? DEFAULT_RECRUIT_TEMPLATE : ''); }
  function recruitCat() {
    const cats = getCats();
    return cats.find((c) => c.key === 'recruit') || cats.find((c) => c.template) || null;
  }
  function recruitHash() { const rc = recruitCat(); return rc ? forumHash({ cat: rc.key }) : '#/forum'; }
  function catChip(key, extra = '') {
    const closed = catClosed(key);
    return `<a class="cat-chip ${extra}" href="${forumHash({ cat: key })}">${catIcon(key)} ${esc(catName(key))}${closed ? ` · ${icon('lock')}` : ''}</a>`;
  }
  function userBadges(user, withOp = false, isOp = false) {
    const parts = [];
    if (user.prefix) parts.push(prefixBadge(user));
    if (user.role) parts.push(`<span class="badge badge-role">${esc(user.role)}</span>`);
    if (adminLevel(user) >= 10) parts.push(adminBadge(user));
    if (withOp && isOp) parts.push(`<span class="badge badge-op">Автор темы</span>`);
    if (user.banned) parts.push(`<span class="badge badge-banned">Заблокирован</span>`);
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
      case 'rules': return { name: 'rules', query };
      case 'admin': return { name: 'admin', query };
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
    const map = { home: '#/', forum: '#/forum', thread: '#/forum', fleet: '#/fleet', roster: '#/roster', recruit: '#/recruit', rules: '#/rules', admin: '#/admin' };
    const cur = map[S.route.name] || '';
    document.querySelectorAll('.nav-link').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === cur));
  }

  /* ---------- Отрисовка ---------- */
  function renderAuthArea() {
    const desk = document.getElementById('auth-area');
    const mob = document.getElementById('mobile-auth');
    if (!desk || !mob) return;
    const u = me();
    const footerLogin = document.getElementById('footer-login-btn');
    if (footerLogin) footerLogin.hidden = !!u;
    const footerAdmin = document.getElementById('footer-admin-link');
    if (footerAdmin) footerAdmin.hidden = !canModerate();
    if (u) {
      const lvl = adminLevel(u);
      const color = userColor(u);
      const lvlText = lvl >= 10 ? ` · ${levelName(lvl).toLowerCase()}` : '';
      desk.innerHTML = `
        ${lvl >= 10 ? `<a class="btn btn-outline btn-sm pa-link-btn" href="#/admin" title="Панель Администратора">${icon('shield')} ПА</a>` : ''}
        <button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>
        <a class="user-chip" href="#/user/${esc(u.id)}" title="Мой профиль">
          ${avatarHtml(u, 'sm', false)}
          <span><span class="u-nick"${color ? ` style="color:${color}"` : ''}>${esc(u.nick)}</span><span class="u-role">${esc(u.prefix ? `${u.prefix} · ` : '')}${esc(u.role || 'Участник')}${esc(lvlText)}</span></span>
        </a>
        <button class="icon-btn" type="button" data-action="logout" title="Выйти из аккаунта" aria-label="Выйти из аккаунта">${icon('logout')}</button>`;
      mob.innerHTML = `
        <a class="user-chip" href="#/user/${esc(u.id)}">
          ${avatarHtml(u, 'sm', false)}
          <span><span class="u-nick"${color ? ` style="color:${color}"` : ''}>${esc(u.nick)}</span><span class="u-role">${esc(u.role || 'Участник')}${esc(lvlText)}</span></span>
        </a>
        <button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>
        ${lvl >= 10 ? `<a class="btn btn-outline btn-sm" href="#/admin">${icon('shield')} Панель Администратора</a>` : ''}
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
      case 'rules': return viewRules();
      case 'admin': return viewAdmin(route.query || {});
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
          ${nickLink(a)}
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
    const canEdit = !!u && (adminLevel(u) >= 10 || u.id === c.owner_id);
    return `<article class="car-card" style="--car-color:${esc(c.color)}">
      <div class="car-stage">
        <span class="car-model-tag">${esc(c.model)}</span>
        <span class="car-status ${statusClass(c.status)}"><i></i>${esc(c.status)}</span>
        ${carSvg(c.color)}
      </div>
      <div class="car-info">
        <div class="car-owner">
          ${avatarHtml(owner, 'sm')}
          <div><a class="car-owner-name nick-link" href="#/user/${esc(owner.id)}"${userColor(owner) ? ` style="color:${userColor(owner)}"` : ''}>${esc(owner.nick)}</a><span class="car-owner-role">${esc(owner.role)}</span></div>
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
    const cats = getCats().map((c) => {
      const n = S.threads.filter((t) => t.category === c.key).length;
      return `<a class="side-cat ${activeCat === c.key ? 'active' : ''}" href="${forumHash({ cat: c.key })}"><span class="cat-emoji">${esc(c.icon || '💬')}</span><span>${esc(c.name)}</span>${c.closed ? `<span class="cat-flag" title="Раздел закрыт">${icon('lock')}</span>` : ''}<span class="count">${n}</span></a>`;
    }).join('');
    const rules = cfg('rules', DEFAULT_RULES);
    const ruleItems = (rules.items || []).filter((x) => x && (x.title || x.text)).slice(0, 4);
    const rulesHtml = ruleItems.length
      ? ruleItems.map((x) => `<li>${icon('check')}<span>${x.title ? `<b>${esc(x.title)}.</b> ` : ''}${esc(x.text || '')}</span></li>`).join('')
      : `<li>${icon('info')}<span>Правила пока не добавлены — загляни позже.</span></li>`;
    const helpCat = catByKey('help');
    const helpHref = helpCat ? forumHash({ cat: helpCat.key }) : '#/forum';
    const helpName = helpCat ? helpCat.name : 'Помощь новичкам';
    return `
      <div class="side-card">
        <h3>${icon('chat')} Разделы форума</h3>
        <div class="side-cats">${cats}</div>
      </div>
      <div class="side-card">
        <h3>${icon('shield')} Правила форума <a class="side-more" href="#/rules">Все</a></h3>
        <ul class="rules-list">${rulesHtml}</ul>
      </div>
      <div class="side-card">
        <h3>${icon('paw')} Нужна помощь?</h3>
        <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 13px">Не знаешь, с чего начать в Bobruisk RP или как подать заявку? Загляни в раздел «${esc(helpName)}» — там уже есть ответы.</p>
        <a class="btn btn-outline btn-sm btn-full" href="${helpHref}">${icon('flag')} К гайду новичка</a>
      </div>
      ${renderSidebarWidgets()}`;
  }

  /* ---------- Главная ---------- */
  function viewHome() {
    const members = visibleUsers();
    const latest = S.threads.slice().sort((a, b) => new Date(b.last_activity_at) - new Date(a.last_activity_at)).slice(0, 4);
    const homeCars = S.cars.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).slice(0, 3);
    const texts = cfg('texts', DEFAULT_TEXTS);
    const theme = cfg('theme', DEFAULT_THEME);
    const accent = isHexColor(theme.accent) ? theme.accent : DEFAULT_THEME.accent;
    const rawTicker = (Array.isArray(texts.ticker) ? texts.ticker : []).map((x) => String(x || '').trim()).filter(Boolean);
    const tickerTexts = rawTicker.length ? rawTicker.slice(0, 20) : DEFAULT_TEXTS.ticker.slice();
    const ticker = tickerTexts.concat(tickerTexts).map((x) => `<span class="ticker-item">${esc(x)}<i>✦</i></span>`).join('');
    const heroBadge = texts.heroBadge ? `<div class="eyebrow-badge"><span class="pulse-dot"></span> ${esc(texts.heroBadge)}</div>` : '';
    const heroLead = esc(texts.heroLead || '').replace(/\n/g, '<br>');
    return `
    <div class="container">
      <section class="hero">
        <div class="hero-copy">
          ${heroBadge}
          <h1 class="hero-title">${esc(texts.heroTitle1 || DEFAULT_TEXTS.heroTitle1)}<br><span class="grad">${esc(texts.heroTitle2 || DEFAULT_TEXTS.heroTitle2)}</span></h1>
          <p class="hero-lead">${heroLead}</p>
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
          <div class="stage-car">${carSvg(accent)}</div>
          <div class="float-chip chip-1"><span class="chip-dot"></span><div><b>Porsche 911</b><small>Turbo S · Неоновая роза</small></div></div>
          <div class="float-chip chip-2"><span class="chip-ic">${icon('paw')}</span><div><b>Все 911 — розовые</b><small>8 оттенков на выбор</small></div></div>
          <div class="float-chip chip-3"><span class="chip-ic">🎮</span><div><b>Bobruisk RP</b><small>наша игровая база</small></div></div>
        </div>
      </section>
    </div>
    <div class="ticker" aria-hidden="true"><div class="ticker-track">${ticker}</div></div>

    ${renderHomeWidgets()}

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
                ${getCats().map((c) => `<a class="side-cat" href="${forumHash({ cat: c.key })}"><span class="cat-emoji">${esc(c.icon || '💬')}</span><span>${esc(c.name)}</span>${c.closed ? `<span class="cat-flag" title="Раздел закрыт">${icon('lock')}</span>` : ''}<span class="count">${S.threads.filter((t) => t.category === c.key).length}</span></a>`).join('')}
              </div>
            </div>
            ${renderSidebarWidgets()}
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
    const cat = catByKey(query.cat) ? query.cat : '';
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
            ${getCats().map((c) => `<a class="pill ${cat === c.key ? 'active' : ''}" href="${forumHash({ cat: c.key, q, sort })}">${esc(c.icon || '💬')} ${esc(c.short || c.name)} ${c.closed ? '🔒' : ''} <span class="n">${countIn(c.key)}</span></a>`).join('')}
          </div>
          ${cat && catClosed(cat) ? `<div class="closed-note">${icon('lock')}<span>Раздел «${esc(catName(cat))}» закрыт: новые темы здесь может создавать только администрация клана.</span></div>` : ''}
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
    const u = me(), admin = canModerate();
    const mine = !!u && (admin || u.id === r.author_id);
    const liked = !!u && (r.liked_by || []).includes(u.id);
    const edited = r.updated_at && (new Date(r.updated_at) - new Date(r.created_at) > 60000);
    return `<article class="reply-card" id="reply-${esc(r.id)}">
      <div class="reply-head">
        ${avatarHtml(a, 'sm')}
        ${nickLink(a, 'reply-author')}
        ${userBadges(a, true, t && a.id === t.author_id)}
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
    if (t.locked && !canModerate()) {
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
    const u = me(), admin = canModerate();
    const canEdit = !!u && (admin || u.id === t.author_id) && (!t.locked || admin) && (!catClosed(t.category) || admin);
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
                <div class="post-author-line">${nickLink(a, 'post-author-name')}${userBadges(a)}</div>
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
              ${nickLink(a, 'side-author-name')}
              ${a.prefix ? `<span class="badge badge-prefix">${esc(a.prefix)}</span>` : ''}
              <span class="side-author-role">${esc(a.role || 'Участник клана')}</span>
              ${adminLevel(a) >= 10 ? adminBadge(a) : ''}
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
          ${renderSidebarWidgets()}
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
      if (adminLevel(b) !== adminLevel(a)) return adminLevel(b) - adminLevel(a);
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
          <h3 class="member-name">${nickLink(u)}</h3>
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
    const rc = recruitCat();
    const recruitKey = rc ? rc.key : '';
    const recruitName = rc ? rc.name : 'Набор в клан';
    const recruitThreads = recruitKey ? sortedThreadsByActivity(S.threads.filter((t) => t.category === recruitKey)).slice(0, 3) : [];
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
            <a class="btn btn-ghost btn-lg" href="${recruitHash()}">${icon('chat')} Смотреть заявки</a>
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
            <article class="step-card"><span class="step-num">02</span><h3>Заполни заявку</h3><p>Нажми «Подать заявку» — откроется тема в разделе «${esc(recruitName)}» с готовым шаблоном. Расскажи о себе и своём опыте в Bobruisk RP.</p></article>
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
            <a class="btn btn-ghost btn-sm" href="${recruitHash()}">Все заявки ${icon('right')}</a>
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

  /* ---------- Правила ---------- */
  function viewRules() {
    const rules = cfg('rules', DEFAULT_RULES);
    const items = (Array.isArray(rules.items) ? rules.items : []).filter((x) => x && typeof x === 'object' && (x.title || x.text));
    const intro = String(rules.intro || '').trim();
    return `<div class="container">
      <div class="page-head">
        <div>
          <span class="eyebrow">Живём дружно</span>
          <h1>Правила <span class="grad">форума</span></h1>
          <p>${intro ? esc(intro) : 'Коротко о том, как у нас принято общаться.'}</p>
        </div>
        <div class="page-head-actions">
          ${canManage() ? `<a class="btn btn-outline" href="#/admin?tab=rules">${icon('edit')} Редактировать правила</a>` : ''}
          <a class="btn btn-ghost" href="#/forum">${icon('chat')} На форум</a>
        </div>
      </div>
      ${items.length ? `<div class="rules-page">
        ${items.map((x, i) => `<article class="rule-card">
          <span class="rule-num">${String(i + 1).padStart(2, '0')}</span>
          <div>
            ${x.title ? `<h2>${esc(x.title)}</h2>` : ''}
            ${x.text ? `<p>${esc(x.text)}</p>` : ''}
          </div>
        </article>`).join('')}
      </div>` : emptyState({ emoji: '📜', title: 'Правил пока нет', text: 'Администрация ещё не добавила правила форума — загляни позже.', action: canManage() ? `<a class="btn btn-primary btn-sm" href="#/admin?tab=rules">${icon('edit')} Добавить правила</a>` : '' })}
    </div>`;
  }

  /* ---------- Профиль ---------- */
  function adminCard(target) {
    const u = me();
    if (!u || !canManage()) return '';
    const self = target.id === S.me;
    const canEdit = canEditTarget(target);
    const canBan = canBanTarget(target);
    const canReset = canResetTarget(target);
    const canDelete = canDeleteTarget(target);
    if (!canEdit && !canBan && !canReset && !canDelete) return '';
    return `<div class="admin-card">
      <h3>${icon('shield')} Управление участником</h3>
      <p>Действия администрации клана. Изменения сразу сохраняются на сервере.</p>
      <div class="admin-actions">
        ${canEdit ? `<form class="field-row" data-form="admin-role" data-id="${esc(target.id)}" style="margin:0">
          <select class="select" name="role" aria-label="Роль участника">
            ${!target.role || !ROLES.includes(target.role) ? `<option value="" selected disabled>Без роли</option>` : ''}
            ${ROLES.map((r) => `<option value="${esc(r)}" ${target.role === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">${icon('check')} Роль</button>
        </form>` : ''}
        <div class="field-row">
          ${canEdit ? `<button class="btn btn-outline" type="button" data-action="admin-user-edit" data-id="${esc(target.id)}">${icon('settings')} Все права</button>` : ''}
          ${canBan ? `<button class="btn ${target.banned ? 'btn-ghost' : 'btn-danger'}" type="button" data-action="admin-ban" data-id="${esc(target.id)}">${icon(target.banned ? 'check' : 'ban')} ${target.banned ? 'Разблокировать' : 'Заблокировать'}</button>` : ''}
          ${canReset ? `<button class="btn btn-ghost" type="button" data-action="admin-reset-pw" data-id="${esc(target.id)}">${icon('key')} Сбросить пароль</button>` : ''}
        </div>
        ${canDelete ? `<div class="field-row"><button class="btn btn-danger btn-full" type="button" data-action="admin-user-delete" data-id="${esc(target.id)}">${icon('trash')} Удалить участника</button></div>` : ''}
        <a class="admin-card-link" href="#/admin?tab=users">${icon('shield')} Открыть Панель Администратора ${icon('right')}</a>
      </div>
    </div>`;
  }
  function viewUser(id) {
    const u = S.users[id];
    if (!u) return viewNotFound('Участник не найден', 'Возможно, такого профиля нет или ссылка устарела. Загляни в состав клана — там все наши киски.');
    const self = S.me === id, admin = canModerate();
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
              <h1 class="profile-name"${userColor(u) ? ` style="color:${userColor(u)}"` : ''}>${esc(u.nick)}</h1>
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
  function openThreadModal(opts = {}) {
    const u = me();
    if (!u) { openAuth('login', () => openThreadModal(opts)); return; }
    const t = opts.threadId ? S.threads.find((x) => x.id === opts.threadId) : null;
    if (opts.threadId && !t) { toast('Тема не найдена — возможно, её уже удалили.', 'error'); return; }
    if (t && !canModerate() && t.author_id !== u.id) { toast('Можно редактировать только свои темы.', 'error'); return; }
    const cats = getCats();
    const isEdit = !!t;
    const rc = recruitCat();
    const requestedRaw = !t && opts.category && catByKey(opts.category) ? opts.category : '';
    const requestedCat = requestedRaw ? catByKey(requestedRaw) : null;
    const requested = requestedCat && (!requestedCat.closed || canModerate()) ? requestedRaw : '';
    const isRecruit = !t && ((opts.template === 'recruit' && !!rc) || (!!rc && requested === rc.key && (opts.template === rc.key || opts.category === rc.key)));
    const talkCat = cats.find((c) => c.key === 'talk' && (!c.closed || canModerate()));
    const firstOpen = cats.find((c) => !c.closed || canModerate());
    let category = t ? t.category : (requested || (talkCat ? talkCat.key : '') || (firstOpen ? firstOpen.key : '') || (rc ? rc.key : ''));
    if (!t && !category) category = cats[0] ? cats[0].key : 'talk';
    if (category && !catByKey(category)) category = cats[0] ? cats[0].key : category;
    const title = t ? t.title : (isRecruit ? `Заявка в клан — ${u.nick}` : '');
    const body = t ? t.body : (isRecruit ? (catTemplate(category) || DEFAULT_RECRUIT_TEMPLATE) : (catTemplate(category) || ''));
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isEdit ? 'Редактировать тему' : (isRecruit ? 'Заявка в клан' : 'Новая тема на форуме')}</h3>
        <p class="modal-sub">${isEdit ? 'Изменения увидят все участники — тему можно отредактировать в любой момент, пока она не закрыта.' : (isRecruit ? 'Шаблон уже подготовлен — просто заполни его и при желании дополни своими словами. Лидер или офицер ответит в этой теме.' : 'Задай вопрос, поделись новостью или позови кисок на сбор. Пиши понятно и по делу.')}</p>
        <form data-form="thread" data-id="${t ? esc(t.id) : ''}" data-new="${isEdit ? '0' : '1'}" data-tpl="${esc(isEdit ? '' : body)}" novalidate>
          <div class="form-error" hidden></div>
          <div class="field"><label for="th-cat">Раздел форума</label>
            <select class="select" id="th-cat" name="category" data-action="thread-cat">
              ${cats.map((c) => {
                const closedForMe = c.closed && !canModerate() && !(t && t.category === c.key);
                return `<option value="${esc(c.key)}" ${category === c.key ? 'selected' : ''} ${closedForMe ? 'disabled' : ''}>${esc(c.icon || '💬')} ${esc(c.name)}${c.closed ? ' · закрыт' : ''}${c.template ? ' · с шаблоном' : ''}</option>`;
              }).join('')}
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
    const cat = catByKey(category);
    if (!cat) return setFormError(form, 'Выбери раздел форума.');
    if (cat.closed && !canModerate() && !editId) return setFormError(form, 'Раздел закрыт — новые темы создают только администраторы.');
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
    if (!canModerate() && r.author_id !== u.id) { toast('Можно редактировать только свои ответы.', 'error'); return; }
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
    if (car && car.owner_id !== u.id && adminLevel(u) < 10) { toast('Можно редактировать только свой автомобиль.', 'error'); return; }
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
    if (!canManage()) { toast('Сброс пароля доступен кураторам и владельцу форума.', 'error'); return; }
    if (t._ghost) { toast('Участник не найден.', 'error'); return; }
    if (!canResetTarget(t)) { toast('Нельзя менять пароль участника с таким же или более высоким уровнем доступа.', 'error'); return; }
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

  /* ---------- Панель Администратора ---------- */
  const ADMIN_TABS = [
    { id: 'users', name: 'Пользователи и права', short: 'Пользователи', icon: 'users', min: 50 },
    { id: 'threads', name: 'Темы', short: 'Темы', icon: 'chat', min: 10 },
    { id: 'cats', name: 'Разделы и шаблоны', short: 'Разделы', icon: 'layout', min: 50 },
    { id: 'rules', name: 'Правила', short: 'Правила', icon: 'list', min: 50 },
    { id: 'theme', name: 'Оформление', short: 'Оформление', icon: 'palette', min: 100 },
    { id: 'html', name: 'HTML и CSS', short: 'HTML/CSS', icon: 'code', min: 100 },
    { id: 'widgets', name: 'Виджеты', short: 'Виджеты', icon: 'widget', min: 100 },
    { id: 'texts', name: 'Тексты', short: 'Тексты', icon: 'edit', min: 100 },
  ];
  function adminTabs() { return ADMIN_TABS.filter((t) => adminLevel() >= t.min); }
  function adminQueryHash(tab) { return `#/admin?tab=${encodeURIComponent(tab)}`; }
  function hexColor(v, fallback) { return isHexColor(v) ? String(v).toLowerCase() : fallback; }
  async function saveSetting(key, value) {
    return call('bk_admin_set_setting', { p_token: S.token, p_key: key, p_value: value });
  }
  function adminPanelHead(title, text, actions = '') {
    return `<div class="admin-panel-head"><div><h2>${esc(title)}</h2>${text ? `<p>${text}</p>` : ''}</div>${actions ? `<div class="admin-panel-actions">${actions}</div>` : ''}</div>`;
  }

  function viewAdmin(query = {}) {
    const u = me();
    if (!u) {
      return `<div class="container"><div class="boot-screen" style="min-height:56vh">
        <div class="empty-emoji" style="font-size:52px">🔐</div>
        <h2>Панель Администратора</h2>
        <p>Войди в аккаунт администрации клана, чтобы открыть управление форумом.</p>
        <div class="hero-actions" style="margin:6px 0 0;justify-content:center">
          <button class="btn btn-primary" type="button" data-action="open-auth" data-tab="login">${icon('logout')} Войти</button>
          <a class="btn btn-ghost" href="#/">На главную</a>
        </div>
      </div></div>`;
    }
    if (!canModerate()) {
      return `<div class="container"><div class="boot-screen" style="min-height:56vh">
        <div class="empty-emoji" style="font-size:52px">🛡️</div>
        <h2>Доступ ограничен</h2>
        <p>Панель Администратора доступна помощникам, кураторам и владельцу форума. Твой текущий уровень — «${esc(levelName(adminLevel(u)))}».</p>
        <div class="hero-actions" style="margin:6px 0 0;justify-content:center"><a class="btn btn-primary" href="#/forum">На форум</a><a class="btn btn-ghost" href="#/user/${esc(u.id)}">Мой профиль</a></div>
      </div></div>`;
    }
    const tabs = adminTabs();
    const wanted = String(query.tab || '');
    const active = tabs.find((t) => t.id === wanted) || tabs[0];
    const body = active.id === 'users' ? adminUsersTab()
      : active.id === 'threads' ? adminThreadsTab()
      : active.id === 'cats' ? adminCatsTab()
      : active.id === 'rules' ? adminRulesTab()
      : active.id === 'theme' ? adminThemeTab()
      : active.id === 'html' ? adminHtmlTab()
      : active.id === 'widgets' ? adminWidgetsTab()
      : adminTextsTab();
    const lvl = adminLevel(u);
    const hiddenTabs = ADMIN_TABS.filter((t) => lvl < t.min);
    const lockedNote = hiddenTabs.length
      ? `<div class="admin-locked">${icon('lock')}<span>Тебе недоступны вкладки: ${hiddenTabs.map((t) => `«${esc(t.short)}» (с ${t.min} уровня)`).join(', ')}.</span></div>`
      : '';
    const catsCount = getCats().length;
    return `<div class="container">
      <div class="admin-shell">
        <div class="admin-head">
          <div>
            <span class="eyebrow">Управление форумом</span>
            <h1>Панель <span class="grad">Администратора</span></h1>
            <p>Настройки, права, разделы, правила, оформление и контент сайта. Всё, что ты меняешь здесь, сразу сохраняется на сервере и применяется ко всем страницам.</p>
            <div class="admin-me">
              ${avatarHtml(u, 'sm')}
              <span>${nickSpan(u)} ${u.prefix ? prefixBadge(u) : ''} <span class="badge badge-level-${lvl}">${icon('shield')} ${esc(levelName(lvl))} · уровень ${lvl}</span></span>
            </div>
          </div>
          <div class="page-head-actions">
            <a class="btn btn-ghost" href="#/forum">${icon('chat')} На форум</a>
          </div>
        </div>
        <div class="admin-stats">
          <div class="admin-stat"><b>${Object.keys(S.users).length}</b><span>${plural(Object.keys(S.users).length, ['участник', 'участника', 'участников'])}</span></div>
          <div class="admin-stat"><b>${S.threads.length}</b><span>${plural(S.threads.length, ['тема', 'темы', 'тем'])}</span></div>
          <div class="admin-stat"><b>${S.replies.length}</b><span>${plural(S.replies.length, ['ответ', 'ответа', 'ответов'])}</span></div>
          <div class="admin-stat"><b>${catsCount}</b><span>${plural(catsCount, ['раздел', 'раздела', 'разделов'])}</span></div>
          <div class="admin-stat"><b>${S.cars.length}</b><span>Porsche 911</span></div>
        </div>
        <nav class="admin-tabs" aria-label="Разделы панели администратора">
          ${tabs.map((t) => `<a class="admin-tab ${active.id === t.id ? 'active' : ''}" href="${adminQueryHash(t.id)}">${icon(t.icon)}<span>${esc(t.name)}</span></a>`).join('')}
        </nav>
        ${lockedNote}
        <div class="admin-panel" data-admin-tab="${esc(active.id)}">${body}</div>
      </div>
    </div>`;
  }

  function adminUsersTab() {
    const lvl = adminLevel();
    const roleIdx = (u) => { const i = ROLES.indexOf(u.role); return i === -1 ? 99 : i; };
    const list = Object.values(S.users).sort((a, b) => (adminLevel(b) - adminLevel(a)) || (roleIdx(a) - roleIdx(b)) || String(a.nick).localeCompare(String(b.nick), 'ru'));
    const rows = list.map((u) => {
      const isSelf = u.id === S.me;
      const canEdit = canEditTarget(u), canReset = canResetTarget(u), canDel = canDeleteTarget(u);
      const actions = [
        canEdit ? `<button class="icon-btn sm" type="button" data-action="admin-user-edit" data-id="${esc(u.id)}" title="Изменить права и оформление" aria-label="Изменить участника">${icon('edit')}</button>` : '',
        canReset ? `<button class="icon-btn sm" type="button" data-action="admin-reset-pw" data-id="${esc(u.id)}" title="Сбросить пароль" aria-label="Сбросить пароль">${icon('key')}</button>` : '',
        canDel ? `<button class="icon-btn sm danger" type="button" data-action="admin-user-delete" data-id="${esc(u.id)}" title="Удалить участника" aria-label="Удалить участника">${icon('trash')}</button>` : '',
      ].filter(Boolean).join('');
      return `<tr>
        <td>
          <div class="admin-user-cell">
            ${avatarHtml(u, 'sm')}
            <div class="admin-user-main">
              <div class="admin-user-nick">${nickSpan(u)}${u.prefix ? ' ' + prefixBadge(u) : ''}${isSelf ? ' <span class="badge badge-op">это ты</span>' : ''}</div>
              <div class="admin-user-sub">${u.role ? esc(u.role) : 'Без роли'}${u.roblox_nick ? ` · Roblox: ${esc(u.roblox_nick)}` : ''} · <code class="admin-code">${esc(u.id)}</code></div>
            </div>
          </div>
        </td>
        <td><span class="badge badge-role">${esc(u.role || 'Участник клана')}</span></td>
        <td><span class="badge badge-level-${adminLevel(u)}">${icon('shield')} ${esc(levelName(adminLevel(u)))}${adminLevel(u) > 0 ? ` · ${adminLevel(u)}` : ''}</span></td>
        <td>${u.banned ? '<span class="badge badge-banned">Заблокирован</span>' : '<span class="badge badge-ok">Активен</span>'}</td>
        <td><div class="admin-row-actions">${actions || '<span class="admin-hint">Нет действий</span>'}</div></td>
      </tr>`;
    }).join('');
    return `${adminPanelHead('Пользователи и права', `Твой уровень — <b>${esc(levelName(lvl))}</b> (${lvl}). Можно управлять участниками с более низким уровнем${lvl >= 100 ? ' и выдавать любые уровни доступа, включая владельца.' : ', а назначать — только уровни ниже своего.'}`, `<button class="btn btn-primary btn-sm" type="button" data-action="admin-user-new">${icon('plus')} Создать участника</button>`)}
      <div class="admin-levels">
        ${ACCESS_LEVELS.map((x) => `<div class="admin-level-card ${lvl === x.value ? 'current' : ''}"><b>${x.value} · ${esc(x.name)}</b><span>${esc(x.desc)}</span></div>`).join('')}
      </div>
      ${list.length ? `<div class="admin-table-wrap">
        <table class="admin-table">
          <thead><tr><th>Участник</th><th>Роль в клане</th><th>Доступ</th><th>Статус</th><th>Действия</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>` : emptyState({ emoji: '🐾', title: 'Участников пока нет', text: 'Создай первый аккаунт через кнопку «Создать участника».' })}`;
  }

  function adminThreadsTab() {
    const list = S.threads.slice().sort((a, b) => ((b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)) || (new Date(b.last_activity_at || b.created_at) - new Date(a.last_activity_at || a.created_at)));
    const rows = list.map((t) => {
      const a = getUser(t.author_id);
      return `<tr>
        <td>
          <div class="admin-thread-title"><a href="#/thread/${esc(t.id)}">${esc(t.title)}</a></div>
          <div class="admin-user-sub">${catChip(t.category)} · ${nickLink(a)} · ${esc(fmtDateTime(t.created_at))}</div>
        </td>
        <td><div class="admin-num"><b>${t.reply_count}</b><span>ответов</span></div></td>
        <td><div class="admin-num"><b>${t.like_count}</b><span>лайков</span></div></td>
        <td><div class="admin-num"><b>${t.views}</b><span>просмотров</span></div></td>
        <td><div class="admin-badges-col">
          ${t.pinned ? `<span class="badge badge-pin">${icon('pin')} Закреплена</span>` : ''}
          ${t.locked ? `<span class="badge badge-lock">${icon('lock')} Закрыта</span>` : ''}
          ${!t.pinned && !t.locked ? '<span class="admin-hint">Обычная</span>' : ''}
        </div></td>
        <td><div class="admin-row-actions">
          <a class="icon-btn sm" href="#/thread/${esc(t.id)}" title="Открыть тему" aria-label="Открыть тему">${icon('eye')}</a>
          <button class="icon-btn sm" type="button" data-action="edit-thread" data-id="${esc(t.id)}" title="Редактировать тему" aria-label="Редактировать тему">${icon('edit')}</button>
          <button class="icon-btn sm ${t.pinned ? 'is-on' : ''}" type="button" data-action="toggle-pin" data-id="${esc(t.id)}" title="${t.pinned ? 'Открепить' : 'Закрепить'}" aria-label="${t.pinned ? 'Открепить' : 'Закрепить'}">${icon('pin')}</button>
          <button class="icon-btn sm ${t.locked ? 'is-on' : ''}" type="button" data-action="toggle-lock" data-id="${esc(t.id)}" title="${t.locked ? 'Открыть' : 'Закрыть'}" aria-label="${t.locked ? 'Открыть' : 'Закрыть'}">${icon('lock')}</button>
          <button class="icon-btn sm danger" type="button" data-action="delete-thread" data-id="${esc(t.id)}" title="Удалить тему" aria-label="Удалить тему">${icon('trash')}</button>
        </div></td>
      </tr>`;
    }).join('');
    return `${adminPanelHead('Темы форума', `Модерация всех тем: редактирование, закрепление, закрытие и удаление. Всего тем: <b>${S.threads.length}</b>.`, `<button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>`)}
      ${list.length ? `<div class="admin-table-wrap"><table class="admin-table">
        <thead><tr><th>Тема</th><th>Ответы</th><th>Лайки</th><th>Просмотры</th><th>Статус</th><th>Действия</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>` : emptyState({ emoji: '📝', title: 'Тем пока нет', text: 'Создай первую тему — она сразу появится на форуме.', action: `<button class="btn btn-primary btn-sm" type="button" data-action="new-thread">${icon('plus')} Новая тема</button>` })}`;
  }

  function adminCatsTab() {
    const cats = getCats();
    const rows = cats.map((c) => {
      const count = S.threads.filter((t) => t.category === c.key).length;
      return `<tr>
        <td><span class="admin-pos">${Number(c.position) || 0}</span></td>
        <td><div class="admin-cat-name"><span class="cat-emoji">${esc(c.icon || '💬')}</span><div><b>${esc(c.name)}</b><span class="admin-user-sub">${esc(c.short || c.name)}</span></div></div></td>
        <td><code class="admin-code">${esc(c.key)}</code></td>
        <td><div class="admin-num"><b>${count}</b><span>${plural(count, ['тема', 'темы', 'тем'])}</span></div></td>
        <td><div class="admin-badges-col">
          ${c.closed ? `<span class="badge badge-lock">${icon('lock')} Закрыт</span>` : '<span class="badge badge-ok">Открыт</span>'}
          ${c.template ? '<span class="badge badge-role">Шаблон темы</span>' : ''}
        </div></td>
        <td>${c.description ? `<span class="admin-desc">${esc(c.description)}</span>` : '<span class="admin-hint">Без описания</span>'}</td>
        <td><div class="admin-row-actions">
          <button class="icon-btn sm" type="button" data-action="admin-cat-edit" data-key="${esc(c.key)}" title="Редактировать раздел" aria-label="Редактировать раздел">${icon('edit')}</button>
          <button class="icon-btn sm danger" type="button" data-action="admin-cat-delete" data-key="${esc(c.key)}" title="Удалить раздел" aria-label="Удалить раздел">${icon('trash')}</button>
        </div></td>
      </tr>`;
    }).join('');
    return `${adminPanelHead('Разделы и шаблоны', `Разделы форума, их порядок, закрытие и шаблоны новых тем. Разделов: <b>${cats.length} из 30</b>. Кнопка «Редактировать» позволяет переименовать раздел, сменить код (темы переедут автоматически), закрыть его или задать шаблон.`, `<button class="btn btn-primary btn-sm" type="button" data-action="admin-cat-new" ${cats.length >= 30 ? 'disabled' : ''}>${icon('plus')} Новый раздел</button>`)}
      <div class="admin-table-wrap"><table class="admin-table">
        <thead><tr><th>#</th><th>Раздел</th><th>Код</th><th>Темы</th><th>Флаги</th><th>Описание</th><th>Действия</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;
  }

  function adminRuleRow(item = {}) {
    return `<div class="rule-row">
      <div class="rule-row-head"><span class="rule-row-num"></span><button class="btn btn-ghost btn-sm rule-remove" type="button" data-action="admin-rule-remove">${icon('trash')} Убрать</button></div>
      <div class="field"><label>Заголовок пункта <span class="sub">до 80 символов</span></label><input class="input" name="rule_title" maxlength="80" value="${esc(item.title || '')}" placeholder="Например: Уважение"></div>
      <div class="field" style="margin-bottom:0"><label>Текст пункта <span class="sub">до 1000 символов</span></label><textarea class="textarea" name="rule_text" maxlength="1000" rows="3" placeholder="Что именно запрещено или как правильно?">${esc(item.text || '')}</textarea></div>
    </div>`;
  }
  function updateRulesUi() {
    const wrap = document.getElementById('admin-rules-items');
    if (!wrap) return;
    const rows = wrap.querySelectorAll('.rule-row');
    rows.forEach((r, i) => { const n = r.querySelector('.rule-row-num'); if (n) n.textContent = String(i + 1).padStart(2, '0'); });
    const cnt = document.getElementById('rules-count'); if (cnt) cnt.textContent = `${rows.length} / 40`;
    const hint = document.getElementById('rules-empty-hint'); if (hint) hint.hidden = rows.length > 0;
  }
  function adminRulesTab() {
    const rules = cfg('rules', DEFAULT_RULES);
    const items = Array.isArray(rules.items) ? rules.items.filter((x) => x && typeof x === 'object') : [];
    return `${adminPanelHead('Правила форума', 'Правила показываются в сайдбаре, на главной и на отдельной странице <a href="#/rules">#/rules</a>. Пункты можно добавлять, менять и удалять; максимум 40 пунктов.')}
      <form data-form="admin-rules" class="admin-form" novalidate>
        <div class="form-error" hidden></div>
        <div class="field"><label for="rules-intro">Вступление <span class="sub">до 1000 символов</span></label><textarea class="textarea" id="rules-intro" name="intro" maxlength="1000" rows="3" placeholder="Коротко о том, как у нас принято общаться…">${esc(rules.intro || '')}</textarea></div>
        <div class="admin-subhead"><h3>Пункты правил <span class="block-count" id="rules-count">${items.length} / 40</span></h3></div>
        <div class="rule-rows" id="admin-rules-items">${items.map((x) => adminRuleRow(x)).join('')}</div>
        <div class="rule-empty-hint" id="rules-empty-hint" ${items.length ? 'hidden' : ''}>Пока нет ни одного пункта — нажми «Добавить пункт».</div>
        <div class="admin-form-actions">
          <button class="btn btn-ghost btn-sm" type="button" data-action="admin-rule-add">${icon('plus')} Добавить пункт</button>
          <button class="btn btn-primary" type="submit">${icon('check')} Сохранить правила</button>
        </div>
        <p class="form-note">Пустые пункты (без заголовка и текста) будут отброшены при сохранении.</p>
      </form>`;
  }

  function adminThemeTab() {
    const theme = cfg('theme', DEFAULT_THEME);
    const t = {
      accent: hexColor(theme.accent, DEFAULT_THEME.accent),
      accentSoft: hexColor(theme.accentSoft, DEFAULT_THEME.accentSoft),
      accentDeep: hexColor(theme.accentDeep, DEFAULT_THEME.accentDeep),
      bg: hexColor(theme.bg, DEFAULT_THEME.bg),
      customCss: String(theme.customCss || ''),
    };
    const colorField = (name, label, val, hint) => `<div class="field"><label for="th-${name}">${label} <span class="sub">${hint}</span></label>
      <div class="color-row">
        <input type="color" class="color-picker" data-color-picker="${name}" value="${val}" aria-label="${esc(label)}">
        <input class="input color-hex" id="th-${name}" name="${name}" data-color-hex="${name}" maxlength="7" value="${val}" placeholder="#RRGGBB" autocomplete="off" spellcheck="false">
      </div>
    </div>`;
    return `${adminPanelHead('Оформление и тема', 'Акцентные цвета, фон и собственный CSS. Цвета меняют кнопки, ссылки, значки и подсветки по всему сайту; CSS применяется после основных стилей и позволяет донастроить любые элементы.')}
      <form data-form="admin-theme" class="admin-form" novalidate>
        <div class="form-error" hidden></div>
        <div class="admin-subhead"><h3>Пресеты палитры</h3></div>
        <div class="theme-presets">
          ${THEME_PRESETS.map((p) => `<button class="theme-preset ${p.accent.toLowerCase() === t.accent && p.bg.toLowerCase() === t.bg ? 'active' : ''}" type="button" data-action="admin-theme-preset" data-accent="${p.accent}" data-accent-soft="${p.accentSoft}" data-accent-deep="${p.accentDeep}" data-bg="${p.bg}"><i style="background:linear-gradient(135deg, ${p.accent}, ${p.accentSoft})"></i><span>${esc(p.name)}</span></button>`).join('')}
        </div>
        <div class="theme-grid">
          ${colorField('accent', 'Основной акцент', t.accent, 'кнопки, вкладки, ссылки')}
          ${colorField('accentSoft', 'Светлый акцент', t.accentSoft, 'заголовки, градиенты')}
          ${colorField('accentDeep', 'Глубокий акцент', t.accentDeep, 'тени, градиенты')}
          ${colorField('bg', 'Фон сайта', t.bg, 'фон страниц и шапки')}
        </div>
        <div class="theme-preview" data-theme-preview style="--pv-accent:${t.accent};--pv-soft:${t.accentSoft};--pv-deep:${t.accentDeep};--pv-bg:${t.bg}">
          <div class="theme-preview-card">
            <span class="theme-preview-badge">Предпросмотр</span>
            <b>ВОЗБУЖДЁННЫЕ КИСКИ</b>
            <p>Так будут выглядеть кнопки и акценты после сохранения.</p>
            <span class="theme-preview-btn">Кнопка</span>
          </div>
        </div>
        <div class="field"><label for="th-customCss">Свой CSS <span class="sub">до 20000 символов</span></label><textarea class="textarea code-area" id="th-customCss" name="customCss" maxlength="20000" rows="9" spellcheck="false" placeholder="/* Например: скрыть бегущую строку */&#10;.ticker { display: none; }">${esc(t.customCss)}</textarea></div>
        <div class="admin-form-actions">
          <button class="btn btn-ghost" type="button" data-action="admin-theme-reset">${icon('refresh')} Сбросить к стандартной теме</button>
          <button class="btn btn-primary" type="submit">${icon('check')} Сохранить оформление</button>
        </div>
      </form>`;
  }

  function adminHtmlTab() {
    const html = cfg('html', DEFAULT_HTML);
    return `${adminPanelHead('HTML и CSS', 'HTML-блоки вставляются на всех страницах: верхний — сразу под шапкой сайта, нижний — после основного содержимого, перед подвалом. Собственный CSS и виджеты настраиваются на соседних вкладках.')}
      <form data-form="admin-html" class="admin-form" novalidate>
        <div class="form-error" hidden></div>
        <div class="field"><label for="html-top">HTML под шапкой <span class="sub">до 10000 символов</span></label><textarea class="textarea code-area" id="html-top" name="top" maxlength="10000" rows="8" spellcheck="false" placeholder="&lt;div class=&quot;my-banner&quot;&gt;Сбор в субботу в 20:00!&lt;/div&gt;">${esc(html.top || '')}</textarea></div>
        <div class="field"><label for="html-bottom">HTML перед подвалом <span class="sub">до 10000 символов</span></label><textarea class="textarea code-area" id="html-bottom" name="bottom" maxlength="10000" rows="8" spellcheck="false" placeholder="&lt;section class=&quot;my-block&quot;&gt;…&lt;/section&gt;">${esc(html.bottom || '')}</textarea></div>
        <div class="admin-form-actions"><button class="btn btn-primary" type="submit">${icon('check')} Сохранить HTML-блоки</button></div>
        <p class="form-note">HTML вставляется как есть (без экранирования) — используй его только для доверенного оформления. Теги &lt;script&gt; при вставке не выполняются; стили и разметка работают.</p>
      </form>`;
  }

  function adminWidgetsTab() {
    const list = getWidgets();
    const posNames = { home: 'Главная', sidebar: 'Сайдбар', footer: 'Подвал' };
    const cards = list.map((w, i) => `<article class="admin-widget-card">
      <div class="admin-widget-head">
        <span class="badge badge-role">${esc(posNames[w.position] || 'Сайдбар')}</span>
        <div class="admin-row-actions">
          <button class="icon-btn sm" type="button" data-action="admin-widget-edit" data-index="${i}" title="Редактировать виджет" aria-label="Редактировать виджет">${icon('edit')}</button>
          <button class="icon-btn sm danger" type="button" data-action="admin-widget-remove" data-index="${i}" title="Удалить виджет" aria-label="Удалить виджет">${icon('trash')}</button>
        </div>
      </div>
      <h3>${esc(w.title || 'Без заголовка')}</h3>
      <div class="widget-html widget-preview">${w.html || '<span class="admin-hint">Пустой виджет</span>'}</div>
    </article>`).join('');
    return `${adminPanelHead('Виджеты', `Свои HTML-блоки в трёх местах сайта: на главной (после бегущей строки), в сайдбаре (главная, форум, темы) и в подвале. Виджетов: <b>${list.length} из 12</b>.`, `<button class="btn btn-primary btn-sm" type="button" data-action="admin-widget-new" ${list.length >= 12 ? 'disabled' : ''}>${icon('plus')} Добавить виджет</button>`)}
      ${list.length ? `<div class="admin-widgets-grid">${cards}</div>` : emptyState({ emoji: '🧩', title: 'Виджетов пока нет', text: 'Добавь первый виджет — например, баннер сбора, обратный отсчёт или плашку со ссылкой на Discord.', action: `<button class="btn btn-primary btn-sm" type="button" data-action="admin-widget-new">${icon('plus')} Добавить виджет</button>` })}`;
  }

  function adminTextsTab() {
    const texts = cfg('texts', DEFAULT_TEXTS);
    const ticker = Array.isArray(texts.ticker) ? texts.ticker : DEFAULT_TEXTS.ticker;
    return `${adminPanelHead('Тексты сайта', 'Заголовки главной страницы, бегущая строка, описание и примечание в подвале. Всё сразу обновляется на сайте после сохранения.')}
      <form data-form="admin-texts" class="admin-form" novalidate>
        <div class="form-error" hidden></div>
        <div class="field"><label for="tx-heroBadge">Плашка над заголовком <span class="sub">до 120 символов</span></label><input class="input" id="tx-heroBadge" name="heroBadge" maxlength="120" value="${esc(texts.heroBadge || '')}"></div>
        <div class="form-split">
          <div class="field"><label for="tx-heroTitle1">Заголовок главной — строка 1 <span class="sub">до 40</span></label><input class="input" id="tx-heroTitle1" name="heroTitle1" maxlength="40" value="${esc(texts.heroTitle1 || '')}"></div>
          <div class="field"><label for="tx-heroTitle2">Заголовок главной — строка 2 <span class="sub">до 40</span></label><input class="input" id="tx-heroTitle2" name="heroTitle2" maxlength="40" value="${esc(texts.heroTitle2 || '')}"></div>
        </div>
        <div class="field"><label for="tx-heroLead">Текст под заголовком <span class="sub">до 600 символов</span></label><textarea class="textarea" id="tx-heroLead" name="heroLead" maxlength="600" rows="3">${esc(texts.heroLead || '')}</textarea></div>
        <div class="field"><label for="tx-ticker">Бегущая строка <span class="sub">по одной фразе в строке · до 20 фраз, каждая до 48 символов · пусто — стандартные</span></label><textarea class="textarea" id="tx-ticker" name="ticker" rows="6" spellcheck="false" placeholder="Porsche 911">${esc(ticker.join('\n'))}</textarea></div>
        <div class="field"><label for="tx-footerText">Текст о клане в подвале <span class="sub">до 600 символов</span></label><textarea class="textarea" id="tx-footerText" name="footerText" maxlength="600" rows="3">${esc(texts.footerText || '')}</textarea></div>
        <div class="field"><label for="tx-footerNote">Примечание в подвале <span class="sub">до 400 символов</span></label><textarea class="textarea" id="tx-footerNote" name="footerNote" maxlength="400" rows="2">${esc(texts.footerNote || '')}</textarea></div>
        <div class="admin-form-actions">
          <button class="btn btn-ghost" type="button" data-action="admin-texts-reset">${icon('refresh')} Сбросить к стандартным</button>
          <button class="btn btn-primary" type="submit">${icon('check')} Сохранить тексты</button>
        </div>
      </form>`;
  }

  /* ---------- ПА: модалки и сохранение ---------- */
  function syncThemePreview(form) {
    const pv = form.querySelector('[data-theme-preview]');
    if (!pv) return;
    const get = (k) => { const el = form.querySelector(`[data-color-hex="${k}"]`); return el && isHexColor(String(el.value || '').trim()) ? String(el.value).trim().toLowerCase() : null; };
    const a = get('accent'), s = get('accentSoft'), d = get('accentDeep'), b = get('bg');
    if (a) pv.style.setProperty('--pv-accent', a);
    if (s) pv.style.setProperty('--pv-soft', s);
    if (d) pv.style.setProperty('--pv-deep', d);
    if (b) pv.style.setProperty('--pv-bg', b);
  }
  function updateUserPreview(form) {
    const pv = form.querySelector('[data-user-preview]');
    if (!pv) return;
    const colorEl = form.querySelector('[name="nick_color"]');
    const prefixEl = form.querySelector('[name="prefix"]');
    const roleEl = form.querySelector('[name="role"]');
    const nickInput = form.querySelector('[name="nick"]');
    const nickEl = pv.querySelector('[data-pv-nick]');
    const pvPrefix = pv.querySelector('[data-pv-prefix]');
    const pvRole = pv.querySelector('[data-pv-role]');
    const c = colorEl ? String(colorEl.value || '').trim() : '';
    if (nickEl) {
      if (nickInput) nickEl.textContent = String(nickInput.value || '').trim() || 'Новый участник';
      nickEl.style.color = isHexColor(c) ? c : '#fff';
    }
    const p = prefixEl ? String(prefixEl.value || '').trim() : '';
    if (pvPrefix) { pvPrefix.textContent = p; pvPrefix.hidden = !p; }
    if (pvRole) pvRole.textContent = roleEl ? roleEl.value : '';
  }

  function openUserModal(id = '') {
    if (!canManage()) { toast('Управление участниками доступно кураторам и владельцу форума.', 'error'); return; }
    const isNew = !id;
    const target = isNew ? null : getUser(id);
    if (!isNew && target._ghost) { toast('Участник не найден.', 'error'); return; }
    if (!isNew && !canEditTarget(target)) { toast('Нельзя менять участника с таким же или более высоким уровнем доступа.', 'error'); return; }
    const self = !isNew && target.id === S.me;
    const curLevel = isNew ? 0 : adminLevel(target);
    const allowedLevels = isNew
      ? ACCESS_LEVELS.filter((x) => canAssignLevel(x.value, null))
      : (self ? ACCESS_LEVELS.filter((x) => x.value === curLevel) : ACCESS_LEVELS.filter((x) => canAssignLevel(x.value, target)));
    const roleVal = isNew ? 'Новобранец' : (ROLES.includes(target.role) ? target.role : 'Новобранец');
    const colorVal = isNew ? '' : (userColor(target) ? userColor(target).toLowerCase() : '');
    const prefixVal = isNew ? '' : (target.prefix || '');
    const banAllowed = !isNew && !self && canBanTarget(target);
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isNew ? 'Новый участник' : 'Права и оформление участника'}</h3>
        <p class="modal-sub">${isNew ? 'Аккаунт создаётся сразу, вход в него — по указанному паролю. Передай ник и пароль участнику лично.' : `Участник <b style="color:${userColor(target) || '#fff'}">${esc(target.nick)}</b> · <code class="admin-code">${esc(target.id)}</code>`}</p>
        <form data-form="admin-user" data-id="${isNew ? '' : esc(target.id)}" data-new="${isNew ? '1' : '0'}" novalidate>
          <div class="form-error" hidden></div>
          ${isNew ? `
            <div class="form-split">
              <div class="field"><label for="au-nick">Ник на форуме <span class="sub">2–24 символа</span></label><input class="input" id="au-nick" name="nick" maxlength="24" autocomplete="off" placeholder="Например, Розовая_Пантера" required></div>
              <div class="field"><label for="au-roblox">Ник в Roblox <span class="sub">необязательно</span></label><input class="input" id="au-roblox" name="roblox_nick" maxlength="24" autocomplete="off" placeholder="Roblox-ник"></div>
            </div>
            <div class="field"><label for="au-pass">Пароль <span class="sub">от 6 до 72 символов</span></label><input class="input" id="au-pass" name="password" type="text" maxlength="72" autocomplete="off" placeholder="Пароль для входа" required></div>` : ''}
          <div class="form-split">
            <div class="field"><label for="au-role">Роль в клане</label>
              <select class="select" id="au-role" name="role">
                ${ROLES.map((r) => `<option value="${esc(r)}" ${roleVal === r ? 'selected' : ''}>${esc(r)}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label for="au-level">Уровень доступа${self ? ' <span class="sub">свой изменить нельзя</span>' : ''}</label>
              ${self ? `<input class="input" value="${esc(levelName(curLevel))} · ${curLevel}" disabled>` : `<select class="select" id="au-level" name="admin_level">
                ${allowedLevels.map((x) => `<option value="${x.value}" ${curLevel === x.value ? 'selected' : ''}>${x.value} · ${esc(x.name)}</option>`).join('')}
              </select>`}
            </div>
          </div>
          <div class="field"><label for="au-color">Цвет ника <span class="sub">пусто — обычный цвет</span></label>
            <div class="color-row">
              <input type="color" class="color-picker" data-color-picker="nick_color" value="${colorVal || '#ff7eb6'}" aria-label="Цвет ника">
              <input class="input color-hex" id="au-color" name="nick_color" data-color-hex="nick_color" maxlength="7" value="${colorVal}" placeholder="#ff7eb6" autocomplete="off" spellcheck="false">
            </div>
          </div>
          <div class="field"><label for="au-prefix">Префикс <span class="sub">до 28 символов</span></label><input class="input" id="au-prefix" name="prefix" maxlength="28" value="${esc(prefixVal)}" placeholder="Например: 👑 Владелец"></div>
          ${banAllowed ? `<label class="check-toggle" style="margin-bottom:14px"><input type="checkbox" name="banned" ${target.banned ? 'checked' : ''}><span>${icon('ban')} Заблокировать участника <em>все его сессии будут завершены</em></span></label>` : ''}
          <div class="user-preview" data-user-preview>
            <span class="admin-hint">Предпросмотр:</span>
            <span class="nick" data-pv-nick style="color:${colorVal || '#fff'}">${esc(isNew ? 'Новый участник' : target.nick)}</span>
            <span class="badge badge-prefix" data-pv-prefix ${prefixVal ? '' : 'hidden'}>${esc(prefixVal)}</span>
            <span class="badge badge-role" data-pv-role>${esc(roleVal)}</span>
          </div>
          <p class="form-note">${isNew ? 'Новый участник не входит в аккаунт автоматически — он сможет войти сам по нику и паролю.' : (self ? 'Ты редактируешь себя: можно поменять роль, цвет ника и префикс. Уровень доступа и блокировка себе недоступны.' : 'Изменения применяются сразу. Ник, Roblox-ник и пароль участник меняет в своём профиле (пароль — также кнопкой «Сбросить пароль»).')}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon(isNew ? 'plus' : 'check')} ${isNew ? 'Создать участника' : 'Сохранить изменения'}</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitAdminUser(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    const isNew = form.dataset.new === '1';
    setFormError(form, '');
    const role = String(fd.get('role') || '');
    const colorRaw = String(fd.get('nick_color') || '').trim().toLowerCase();
    const prefix = String(fd.get('prefix') || '').trim();
    if (!ROLES.includes(role)) return setFormError(form, 'Выбери роль из списка.');
    if (colorRaw && !isHexColor(colorRaw)) return setFormError(form, 'Цвет ника должен быть в формате #RRGGBB или пустым.');
    if (prefix.length > 28) return setFormError(form, 'Префикс — максимум 28 символов.');
    const fields = { role, nick_color: colorRaw, prefix };
    if (isNew) {
      const nick = String(fd.get('nick') || '').trim();
      const password = String(fd.get('password') || '');
      const roblox = String(fd.get('roblox_nick') || '').trim();
      const lvl = String(fd.get('admin_level') || '0');
      if (nick.length < 2 || nick.length > 24) return setFormError(form, 'Ник должен быть от 2 до 24 символов.');
      if (!/^[A-Za-zА-Яа-яЁё0-9 _.\-]+$/.test(nick)) return setFormError(form, 'В нике можно использовать буквы, цифры, пробел, точку, дефис и _.');
      if (password.length < 6 || password.length > 72) return setFormError(form, 'Пароль должен быть от 6 до 72 символов.');
      if (roblox.length > 24) return setFormError(form, 'Ник в Roblox — максимум 24 символа.');
      if (!['0', '10', '50', '100'].includes(lvl)) return setFormError(form, 'Некорректный уровень доступа.');
      fields.nick = nick; fields.password = password; fields.roblox_nick = roblox; fields.admin_level = lvl;
    } else {
      const targetId = form.dataset.id;
      const target = getUser(targetId);
      if (!canEditTarget(target)) return setFormError(form, 'Нельзя менять участника с таким же или более высоким уровнем доступа.');
      if (targetId !== S.me) {
        const lvlEl = form.querySelector('[name="admin_level"]');
        if (lvlEl) fields.admin_level = String(lvlEl.value || '0');
        const banEl = form.querySelector('[name="banned"]');
        if (banEl) fields.banned = banEl.checked ? 'true' : 'false';
      }
    }
    setBusy(btn, true);
    try {
      if (isNew) {
        await call('bk_admin_create_user', { p_token: S.token, p_fields: fields });
        await refresh({ keepScroll: true });
        closeModal();
        toast(`Участник «${fields.nick}» создан 🐾`, 'ok');
      } else {
        await call('bk_admin_update_user', { p_token: S.token, p_target_id: form.dataset.id, p_fields: fields });
        await refresh({ keepScroll: true });
        closeModal();
        toast('Данные участника обновлены ✨', 'ok');
      }
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  function openCatModal(key = '') {
    if (!canManage()) { toast('Разделы форума доступны кураторам и владельцу.', 'error'); return; }
    const isEdit = !!key;
    const cat = isEdit ? catByKey(key) : null;
    if (isEdit && !cat) { toast('Раздел не найден.', 'error'); return; }
    const cats = getCats();
    if (!isEdit && cats.length >= 30) { toast('Уже 30 разделов — это максимум.', 'error'); return; }
    const d = {
      key: cat ? cat.key : '',
      name: cat ? cat.name : '',
      short: cat ? (cat.short || '') : '',
      icon: cat ? (cat.icon || '💬') : '💬',
      description: cat ? (cat.description || '') : '',
      position: cat ? String(Number(cat.position) || 0) : String(cats.reduce((m, c) => Math.max(m, Number(c.position) || 0), 0) + 1),
      closed: !!(cat && cat.closed),
      template: cat ? (cat.template || '') : '',
    };
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isEdit ? 'Редактировать раздел' : 'Новый раздел форума'}</h3>
        <p class="modal-sub">${isEdit ? 'Можно переименовать раздел, сменить код (все темы переедут автоматически), поменять иконку, порядок, закрыть раздел или задать шаблон для новых тем.' : 'Новый раздел сразу появится в меню форума, в сайдбаре и в подвале сайта.'}</p>
        <form data-form="admin-cat" data-key="${isEdit ? esc(cat.key) : ''}" novalidate>
          <div class="form-error" hidden></div>
          <div class="form-split">
            <div class="field"><label for="ac-key">Код раздела <span class="sub">латиница, цифры, - и _, 2–24</span></label><input class="input" id="ac-key" name="key" maxlength="24" value="${esc(d.key)}" placeholder="например, garage" autocomplete="off" spellcheck="false" style="text-transform:lowercase" required></div>
            <div class="field"><label for="ac-icon">Иконка <span class="sub">эмодзи</span></label><input class="input" id="ac-icon" name="icon" maxlength="16" value="${esc(d.icon)}" placeholder="💬"></div>
          </div>
          <div class="form-split">
            <div class="field"><label for="ac-name">Название <span class="sub">2–40 символов</span></label><input class="input" id="ac-name" name="name" maxlength="40" value="${esc(d.name)}" placeholder="Например, Гараж и тюнинг" required></div>
            <div class="field"><label for="ac-short">Короткое имя <span class="sub">до 24 символов, для вкладок</span></label><input class="input" id="ac-short" name="short" maxlength="24" value="${esc(d.short)}" placeholder="Если пусто — возьмётся название"></div>
          </div>
          <div class="form-split">
            <div class="field"><label for="ac-pos">Позиция в списке <span class="sub">0–9999, меньше — выше</span></label><input class="input" id="ac-pos" name="position" type="number" min="0" max="9999" step="1" value="${esc(d.position)}"></div>
            <div class="field"><label>Доступ</label><label class="check-toggle" style="margin-top:4px"><input type="checkbox" name="closed" ${d.closed ? 'checked' : ''}><span>${icon('lock')} Закрытый раздел <em>новые темы создают только администраторы</em></span></label></div>
          </div>
          <div class="field"><label for="ac-desc">Описание <span class="sub">до 240 символов</span></label><textarea class="textarea" id="ac-desc" name="description" maxlength="240" rows="2" placeholder="О чём этот раздел?">${esc(d.description)}</textarea></div>
          <div class="field"><label for="ac-template">Шаблон темы <span class="sub">до 6000 символов, необязательно</span></label><textarea class="textarea code-area" id="ac-template" name="template" maxlength="6000" rows="6" placeholder="Текст, который подставится в новую тему этого раздела (например, шаблон заявки).">${esc(d.template)}</textarea></div>
          <p class="form-note">${isEdit ? `Если изменить код раздела «${esc(cat.key)}», все темы и ссылки переедут на новый код автоматически.` : 'Шаблон подставляется в новую тему, если выбрать этот раздел (и при подаче заявки, если у раздела есть шаблон).'}</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('check')} ${isEdit ? 'Сохранить раздел' : 'Создать раздел'}</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitAdminCat(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const key = String(fd.get('key') || '').trim().toLowerCase();
    const original = String(form.dataset.key || '').trim().toLowerCase();
    const name = String(fd.get('name') || '').trim();
    const short = String(fd.get('short') || '').trim();
    const icon = String(fd.get('icon') || '').trim();
    const description = String(fd.get('description') || '').trim();
    const template = String(fd.get('template') || '').trim();
    const posRaw = String(fd.get('position') || '').trim();
    const closed = fd.get('closed') ? 'true' : 'false';
    if (!/^[a-z0-9][a-z0-9_-]{1,23}$/.test(key)) return setFormError(form, 'Код раздела — от 2 до 24 символов: латиница, цифры, дефис и _.');
    if (name.length < 2 || name.length > 40) return setFormError(form, 'Название раздела — от 2 до 40 символов.');
    if (short.length > 24) return setFormError(form, 'Короткое имя — максимум 24 символа.');
    if (Array.from(icon).length > 16) return setFormError(form, 'Иконка раздела — один эмодзи (до 16 символов).');
    if (description.length > 240) return setFormError(form, 'Описание раздела — максимум 240 символов.');
    if (template.length > 6000) return setFormError(form, 'Шаблон темы — максимум 6000 символов.');
    const fields = { name, short, icon, description, closed, template };
    if (posRaw !== '') {
      if (!/^[0-9]{1,4}$/.test(posRaw) || Number(posRaw) > 9999) return setFormError(form, 'Позиция — целое число от 0 до 9999.');
      fields.position = posRaw;
    }
    if (original) fields.original_key = original;
    setBusy(btn, true);
    try {
      const res = await call('bk_admin_save_category', { p_token: S.token, p_key: key, p_fields: fields });
      await refresh({ keepScroll: true });
      closeModal();
      toast(original ? (res && res.renamed ? 'Раздел переименован — темы перенесены автоматически ✨' : 'Раздел сохранён ✨') : 'Раздел создан ✨', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  function openCatDeleteModal(key) {
    if (!canManage()) { toast('Удалять разделы могут кураторы и владелец форума.', 'error'); return; }
    const cats = getCats();
    const cat = catByKey(key);
    if (!cat) { toast('Раздел не найден.', 'error'); return; }
    if (cats.length <= 1) { toast('Нельзя удалить последний раздел — на форуме должен остаться хотя бы один.', 'error'); return; }
    const inCat = S.threads.filter((t) => t.category === key);
    const others = cats.filter((c) => c.key !== key);
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">Удалить раздел «${esc(cat.name)}»?</h3>
        <p class="modal-sub">Раздел будет удалён навсегда. ${inCat.length ? `В нём ${inCat.length} ${plural(inCat.length, ['тема', 'темы', 'тем'])} — выбери раздел, куда их перенести.` : 'Тем в этом разделе нет, так что переносить ничего не нужно.'}</p>
        <form data-form="admin-cat-delete" data-key="${esc(key)}" novalidate>
          <div class="form-error" hidden></div>
          ${inCat.length ? `<div class="field"><label for="acd-move">Перенести темы в раздел</label>
            <select class="select" id="acd-move" name="move_to" required>
              <option value="" selected disabled>Выбери раздел…</option>
              ${others.map((c) => `<option value="${esc(c.key)}">${esc(c.icon || '💬')} ${esc(c.name)}</option>`).join('')}
            </select></div>
            <div class="admin-move-list">${inCat.slice(0, 6).map((t) => `<span>${icon('chat')} ${esc(snippet(t.title, 46))}</span>`).join('')}${inCat.length > 6 ? `<span>…и ещё ${inCat.length - 6}</span>` : ''}</div>` : ''}
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-danger" type="submit">${icon('trash')} Удалить раздел</button>
          </div>
        </form>
      </div>`);
  }
  async function submitAdminCatDelete(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const moveTo = String(fd.get('move_to') || '');
    const key = form.dataset.key || '';
    const inCat = S.threads.some((t) => t.category === key);
    if (inCat && !moveTo) return setFormError(form, 'Выбери раздел, куда перенести темы.');
    setBusy(btn, true);
    try {
      const res = await call('bk_admin_delete_category', { p_token: S.token, p_key: key, p_move_to: moveTo });
      await refresh({ keepScroll: true });
      closeModal();
      toast(res && res.moved ? `Раздел удалён, темы перенесены (${res.moved}) ✨` : 'Раздел удалён.', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  async function submitAdminRules(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const intro = String(fd.get('intro') || '').trim();
    const rows = Array.from(form.querySelectorAll('#admin-rules-items .rule-row'));
    const items = rows.map((r) => ({
      title: String((r.querySelector('[name="rule_title"]') || {}).value || '').trim(),
      text: String((r.querySelector('[name="rule_text"]') || {}).value || '').trim(),
    })).filter((x) => x.title || x.text);
    if (intro.length > 1000) return setFormError(form, 'Вступление к правилам — максимум 1000 символов.');
    if (items.length > 40) return setFormError(form, 'Правил — максимум 40 пунктов.');
    for (const it of items) {
      if (it.title.length > 80) return setFormError(form, 'Заголовок пункта правил — максимум 80 символов.');
      if (it.text.length > 1000) return setFormError(form, 'Текст пункта правил — максимум 1000 символов.');
    }
    setBusy(btn, true);
    try {
      await saveSetting('rules', { intro, items });
      await refresh({ keepScroll: true });
      toast('Правила сохранены 📜', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  async function submitAdminTheme(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const theme = {
      accent: String(fd.get('accent') || '').trim().toLowerCase(),
      accentSoft: String(fd.get('accentSoft') || '').trim().toLowerCase(),
      accentDeep: String(fd.get('accentDeep') || '').trim().toLowerCase(),
      bg: String(fd.get('bg') || '').trim().toLowerCase(),
      customCss: String(fd.get('customCss') || ''),
    };
    const names = { accent: 'Основной акцент', accentSoft: 'Светлый акцент', accentDeep: 'Глубокий акцент', bg: 'Фон сайта' };
    for (const k of Object.keys(names)) {
      if (!isHexColor(theme[k])) return setFormError(form, `${names[k]}: цвет должен быть в формате #RRGGBB.`);
    }
    if (theme.customCss.length > 20000) return setFormError(form, 'Свой CSS — максимум 20000 символов.');
    setBusy(btn, true);
    try {
      await saveSetting('theme', theme);
      await refresh({ keepScroll: true });
      toast('Оформление сохранено 🎨', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  async function submitAdminHtml(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const html = { top: String(fd.get('top') || ''), bottom: String(fd.get('bottom') || '') };
    if (html.top.length > 10000 || html.bottom.length > 10000) return setFormError(form, 'Каждый HTML-блок — максимум 10000 символов.');
    setBusy(btn, true);
    try {
      await saveSetting('html', html);
      await refresh({ keepScroll: true });
      toast('HTML-блоки сохранены 🧩', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  function openWidgetModal(index = '') {
    if (!isOwner()) { toast('Виджеты доступны только владельцу форума.', 'error'); return; }
    const list = getWidgets();
    const isEdit = index !== '' && index !== null && index !== undefined;
    const i = Number(index);
    const w = isEdit ? list[i] : null;
    if (isEdit && !w) { toast('Виджет не найден.', 'error'); return; }
    if (!isEdit && list.length >= 12) { toast('Виджетов — максимум 12.', 'error'); return; }
    const d = { title: w && w.title ? w.title : '', html: w && w.html ? w.html : '', position: w && ['home', 'sidebar', 'footer'].includes(w.position) ? w.position : 'sidebar' };
    openModal(`
      <div class="modal-body">
        <button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">${icon('x')}</button>
        <h3 class="modal-title">${isEdit ? 'Редактировать виджет' : 'Новый виджет'}</h3>
        <p class="modal-sub">Виджет — это блок с твоим HTML, который появится в выбранном месте сайта. Например, баннер сбора, обратный отсчёт или красивая плашка со ссылкой.</p>
        <form data-form="admin-widget" data-index="${isEdit ? String(i) : ''}" novalidate>
          <div class="form-error" hidden></div>
          <div class="form-split">
            <div class="field"><label for="aw-title">Заголовок <span class="sub">до 60 символов</span></label><input class="input" id="aw-title" name="title" maxlength="60" value="${esc(d.title)}" placeholder="Например, Сбор в субботу"></div>
            <div class="field"><label for="aw-pos">Где показывать</label>
              <select class="select" id="aw-pos" name="position">
                <option value="sidebar" ${d.position === 'sidebar' ? 'selected' : ''}>Сайдбар (главная, форум, темы)</option>
                <option value="home" ${d.position === 'home' ? 'selected' : ''}>Главная (после бегущей строки)</option>
                <option value="footer" ${d.position === 'footer' ? 'selected' : ''}>Подвал сайта</option>
              </select>
            </div>
          </div>
          <div class="field"><label for="aw-html">HTML виджета <span class="sub">до 5000 символов</span></label><textarea class="textarea code-area" id="aw-html" name="html" maxlength="5000" rows="9" spellcheck="false" placeholder="&lt;div style=&quot;padding:14px;border-radius:16px&quot;&gt;…&lt;/div&gt;">${esc(d.html)}</textarea></div>
          <p class="form-note">HTML вставляется как есть. Тег &lt;script&gt; при вставке не выполняется — для оформления используй HTML и инлайн-стили (или добавь CSS во вкладке «Оформление»).</p>
          <div class="modal-actions">
            <button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>
            <button class="btn btn-primary" type="submit">${icon('check')} ${isEdit ? 'Сохранить виджет' : 'Добавить виджет'}</button>
          </div>
        </form>
      </div>`, { className: 'modal-lg' });
  }
  async function submitAdminWidget(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const list = getWidgets().map((w) => ({ title: String(w.title || ''), html: String(w.html || ''), position: ['home', 'sidebar', 'footer'].includes(w.position) ? w.position : 'sidebar' }));
    const title = String(fd.get('title') || '').trim();
    const html = String(fd.get('html') || '');
    const position = String(fd.get('position') || 'sidebar');
    if (title.length > 60) return setFormError(form, 'Заголовок виджета — максимум 60 символов.');
    if (html.length > 5000) return setFormError(form, 'HTML виджета — максимум 5000 символов.');
    if (!['home', 'sidebar', 'footer'].includes(position)) return setFormError(form, 'Выбери место для виджета.');
    if (!title && !html.trim()) return setFormError(form, 'Заполни заголовок или HTML виджета.');
    const idxRaw = form.dataset.index || '';
    if (idxRaw === '') {
      if (list.length >= 12) return setFormError(form, 'Виджетов — максимум 12.');
      list.push({ title, html, position });
    } else {
      const i = Number(idxRaw);
      if (!Number.isInteger(i) || i < 0 || i >= list.length) return setFormError(form, 'Виджет не найден — обнови страницу.');
      list[i] = { title, html, position };
    }
    setBusy(btn, true);
    try {
      await saveSetting('widgets', list);
      await refresh({ keepScroll: true });
      closeModal();
      toast(idxRaw === '' ? 'Виджет добавлен 🧩' : 'Виджет сохранён 🧩', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }
  async function submitAdminTexts(form) {
    const fd = new FormData(form);
    const btn = form.querySelector('button[type="submit"]');
    setFormError(form, '');
    const texts = {
      heroBadge: String(fd.get('heroBadge') || '').trim(),
      heroTitle1: String(fd.get('heroTitle1') || '').trim(),
      heroTitle2: String(fd.get('heroTitle2') || '').trim(),
      heroLead: String(fd.get('heroLead') || '').trim(),
      ticker: String(fd.get('ticker') || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
      footerText: String(fd.get('footerText') || '').trim(),
      footerNote: String(fd.get('footerNote') || '').trim(),
    };
    if (texts.heroBadge.length > 120 || texts.heroTitle1.length > 40 || texts.heroTitle2.length > 40 || texts.heroLead.length > 600 || texts.footerText.length > 600 || texts.footerNote.length > 400) return setFormError(form, 'Один из текстов слишком длинный.');
    if (texts.ticker.length > 20) return setFormError(form, 'В бегущей строке — максимум 20 фраз.');
    if (texts.ticker.some((x) => x.length > 48)) return setFormError(form, 'Каждая фраза бегущей строки — до 48 символов.');
    setBusy(btn, true);
    try {
      await saveSetting('texts', texts);
      await refresh({ keepScroll: true });
      toast('Тексты сохранены ✨', 'ok');
    } catch (e) { setFormError(form, e.message); setBusy(btn, false); }
  }

  /* ---------- Действия ---------- */
  function openApply() {
    closeMenu();
    const rc = recruitCat();
    const after = () => openThreadModal(rc ? { category: rc.key, template: rc.key } : {});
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
        const rc0 = recruitCat();
        const after = el.dataset.after === 'apply-clan' ? () => openThreadModal(rc0 ? { category: rc0.key, template: rc0.key } : {}) : null;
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
        if (!canBanTarget(t)) { toast('Нельзя заблокировать участника с таким же или более высоким уровнем доступа.', 'error'); break; }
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
      case 'admin-user-new': openUserModal(''); break;
      case 'admin-user-edit': openUserModal(el.dataset.id); break;
      case 'admin-user-delete': {
        const t = getUser(el.dataset.id);
        if (!t || t._ghost) break;
        if (!canDeleteTarget(t)) { toast('Нельзя удалить этого участника.', 'error'); break; }
        const th = userThreads(t.id).length, rp = userReplies(t.id).length, car = getUserCar(t.id);
        const ok = await confirmDialog({
          title: 'Удалить участника?',
          text: `Участник ${t.nick} будет удалён навсегда вместе со своими темами (${th}), ответами (${rp})${car ? ', автомобилем Porsche 911' : ''} и лайками. Отменить это действие нельзя.`,
          ok: 'Удалить участника', danger: true,
        });
        if (!ok) break;
        try {
          await call('bk_admin_delete_user', { p_token: S.token, p_target_id: t.id });
          await refresh({ keepScroll: true });
          toast(`Участник ${t.nick} удалён.`, 'info');
        } catch (e) { toast(e.message || 'Не удалось удалить участника.', 'error'); }
        break;
      }
      case 'admin-cat-new': openCatModal(''); break;
      case 'admin-cat-edit': openCatModal(el.dataset.key); break;
      case 'admin-cat-delete': openCatDeleteModal(el.dataset.key); break;
      case 'admin-rule-add': {
        const wrap = document.getElementById('admin-rules-items');
        if (!wrap) break;
        if (wrap.querySelectorAll('.rule-row').length >= 40) { toast('Правил — максимум 40 пунктов.', 'error'); break; }
        wrap.insertAdjacentHTML('beforeend', adminRuleRow());
        updateRulesUi();
        const last = wrap.querySelector('.rule-row:last-child input');
        if (last) { try { last.focus(); } catch (e) {} }
        break;
      }
      case 'admin-rule-remove': {
        const row = el.closest('.rule-row');
        if (row) row.remove();
        updateRulesUi();
        break;
      }
      case 'admin-widget-new': openWidgetModal(''); break;
      case 'admin-widget-edit': openWidgetModal(el.dataset.index); break;
      case 'admin-widget-remove': {
        const idx = Number(el.dataset.index);
        const list = getWidgets();
        if (!Number.isInteger(idx) || idx < 0 || idx >= list.length) break;
        const w = list[idx];
        const ok = await confirmDialog({ title: 'Удалить виджет?', text: `Виджет «${w.title || 'Без заголовка'}» будет удалён с сайта.`, ok: 'Удалить виджет', danger: true });
        if (!ok) break;
        const next = list.slice(); next.splice(idx, 1);
        try {
          await saveSetting('widgets', next);
          await refresh({ keepScroll: true });
          toast('Виджет удалён.', 'info');
        } catch (e) { toast(e.message || 'Не удалось удалить виджет.', 'error'); }
        break;
      }
      case 'admin-theme-preset': {
        const form = el.closest('form');
        if (!form) break;
        const vals = { accent: el.dataset.accent, accentSoft: el.dataset.accentSoft, accentDeep: el.dataset.accentDeep, bg: el.dataset.bg };
        Object.keys(vals).forEach((k) => {
          if (!isHexColor(vals[k])) return;
          const hex = form.querySelector(`[data-color-hex="${k}"]`); if (hex) hex.value = vals[k].toLowerCase();
          const pk = form.querySelector(`[data-color-picker="${k}"]`); if (pk) pk.value = vals[k].toLowerCase();
        });
        form.querySelectorAll('.theme-preset').forEach((b) => b.classList.toggle('active', b === el));
        syncThemePreview(form);
        toast('Палитра подставлена — нажми «Сохранить оформление», чтобы применить.', 'info');
        break;
      }
      case 'admin-theme-reset': {
        const ok = await confirmDialog({ title: 'Сбросить оформление?', text: 'Цвета вернутся к стандартной чёрно-розовой теме, а собственный CSS будет очищен. Это сразу применится на сайте.', ok: 'Сбросить тему', danger: true });
        if (!ok) break;
        try {
          await saveSetting('theme', { ...DEFAULT_THEME });
          await refresh({ keepScroll: true });
          toast('Тема сброшена к стандартной 🎨', 'ok');
        } catch (e) { toast(e.message || 'Не удалось сбросить тему.', 'error'); }
        break;
      }
      case 'admin-texts-reset': {
        const ok = await confirmDialog({ title: 'Сбросить тексты?', text: 'Заголовки главной, бегущая строка и тексты подвала вернутся к стандартным.', ok: 'Сбросить тексты', danger: true });
        if (!ok) break;
        try {
          await saveSetting('texts', { ...DEFAULT_TEXTS, ticker: DEFAULT_TEXTS.ticker.slice() });
          await refresh({ keepScroll: true });
          toast('Тексты сброшены к стандартным ✨', 'ok');
        } catch (e) { toast(e.message || 'Не удалось сбросить тексты.', 'error'); }
        break;
      }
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
        go(forumHash({ cat: catByKey(cat) ? cat : '', q: String(fd.get('q') || '').trim(), sort: String(fd.get('sort') || 'active') }));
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
      case 'admin-user': prevent(); submitAdminUser(form); break;
      case 'admin-cat': prevent(); submitAdminCat(form); break;
      case 'admin-cat-delete': prevent(); submitAdminCatDelete(form); break;
      case 'admin-rules': prevent(); submitAdminRules(form); break;
      case 'admin-theme': prevent(); submitAdminTheme(form); break;
      case 'admin-html': prevent(); submitAdminHtml(form); break;
      case 'admin-widget': prevent(); submitAdminWidget(form); break;
      case 'admin-texts': prevent(); submitAdminTexts(form); break;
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
      go(forumHash({ cat: catByKey(cat) ? cat : '', q: fd ? String(fd.get('q') || '').trim() : '', sort: el.value }));
    } else if (el.dataset.action === 'fleet-sort') {
      go(fleetHash({ shade: (S.route.query && S.route.query.shade) || '', sort: el.value }));
    } else if (el.dataset.action === 'thread-cat') {
      const form = el.closest('form');
      if (!form || form.dataset.new !== '1') return;
      const bodyEl = form.querySelector('[name="body"]');
      if (!bodyEl) return;
      const prevTpl = form.dataset.tpl || '';
      const cur = bodyEl.value;
      if (cur.trim() === '' || cur === prevTpl) {
        const nextTpl = catTemplate(el.value) || '';
        bodyEl.value = nextTpl;
        form.dataset.tpl = nextTpl;
      }
    } else if (el.dataset.uploadField) {
      handleUpload(el);
    } else if (el.closest && el.closest('form[data-form="admin-user"]')) {
      updateUserPreview(el.closest('form'));
    }
  }
  function onInput(ev) {
    const el = ev.target;
    if (!el || !el.dataset || !el.closest) return;
    const form = el.closest('form');
    if (el.dataset.colorPicker) {
      const hex = form ? form.querySelector(`[data-color-hex="${el.dataset.colorPicker}"]`) : null;
      if (hex) hex.value = String(el.value || '').toLowerCase();
    } else if (el.dataset.colorHex !== undefined) {
      const val = String(el.value || '').trim();
      if (isHexColor(val)) {
        const pk = form ? form.querySelector(`[data-color-picker="${el.dataset.colorHex}"]`) : null;
        if (pk) pk.value = val.toLowerCase();
      }
    }
    if (form) {
      if (form.matches('[data-form="admin-theme"]')) syncThemePreview(form);
      if (form.matches('[data-form="admin-user"]')) updateUserPreview(form);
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
    document.addEventListener('input', onInput);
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
