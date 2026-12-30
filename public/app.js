const FLOORS = 8, PER_FLOOR = 4, MAX_WORDS = 50;
const COLORS = ['red', 'pink', 'green', 'blue', 'yellow', 'violet'];
const $ = s => document.querySelector(s);
let songs = [], apartments = {}, songById = {};
let MAX_STICKERS = 5, stickerById = {}, stickerItems = [];
let MAX_DECOR = 10, decorById = {}, decorItems = [];

// ключи от своих квартир хранятся в браузере
const keys = (() => { try { return JSON.parse(localStorage.getItem('keys') || '{}'); } catch { return {}; } })();
const saveKeys = () => { try { localStorage.setItem('keys', JSON.stringify(keys)); } catch {} };
const keyHeaders = () => ({ 'x-keys': JSON.stringify(keys) });

const aptNumber = id => { const [f, n] = id.split('-').map(Number); return (f - 1) * PER_FLOOR + n; };
const floorOf = id => +id.split('-')[0];
const countWords = t => t.trim().split(/\s+/).filter(Boolean).length;

async function api(path, opts = {}) {
  const res = await fetch(path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.error || t('err_generic')); e.code = data.code; throw e; }
  return data;
}
// текст ошибки на выбранном языке (сервер присылает код ошибки)
function errMsg(e) {
  if (e && e.code) return t('err_' + e.code, { max: e.code === 'too_many_stickers' ? MAX_STICKERS : e.code === 'too_many_items' ? MAX_DECOR : e.code === 'too_many_clothes' ? CL_MAX : MAX_WORDS });
  if (e instanceof TypeError) return t('err_network');
  return (e && e.message) || t('err_generic');
}
// имя жильца: пустое (или старое «Жилец») показываем на текущем языке
// id квартиры, в которой этот посетитель уже живёт (если есть)
const myApt = () => Object.keys(keys).find(k => apartments[k]);
const dn = n => (!n || n === 'Жилец') ? t('default_name') : n;

/* ---------------- дом ---------------- */
const hashId = id => { let x = 0; for (const ch of id) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
function buildHouse() {
  const root = $('#floors');
  root.innerHTML = '';
  for (let f = FLOORS; f >= 1; f--) {
    const row = document.createElement('div');
    row.className = 'floor';
    for (let n = 1; n <= PER_FLOOR; n++) {
      const id = `${f}-${n}`;
      if (n === 3) {
        const s = document.createElement('div');
        s.className = 'cell stairc';
        s.innerHTML = '<i class="stair' + (hashId('s' + f) % 3 === 0 ? ' lit' : '') + '"></i>';
        row.appendChild(s);
      }
      const cell = document.createElement('div');
      cell.className = 'cell';
      const b = document.createElement('button');
      b.className = 'win'; b.dataset.id = id;
      b.addEventListener('click', () => openApartment(id));
      cell.appendChild(b);
      const k = hashId(id) % 5;   // у каждого окна свой балкон
      if (k === 0 || k === 1) cell.insertAdjacentHTML('beforeend', '<i class="balc open"></i>');
      else if (k === 2) cell.insertAdjacentHTML('beforeend', '<i class="balc glass"></i>');
      row.appendChild(cell);
    }
    root.appendChild(row);
  }
}

function paint() {
  let taken = 0;
  document.querySelectorAll('.win').forEach(b => {
    const id = b.dataset.id, a = apartments[id];
    b.className = 'win ' + (a ? 'on c-' + (a.color || 'yellow') : 'free v' + (hashId(id) % 5));
    b.innerHTML = '';
    b.setAttribute('aria-label', a ? t('aria_taken', { n: aptNumber(id) }) : t('aria_free', { n: aptNumber(id) }));
    if (a) {
      taken++;
      if (aptNumber(id) % 3 === 0) b.insertAdjacentHTML('beforeend', '<span class="curtain"></span>');
      if (a.songId) b.insertAdjacentHTML('beforeend', '<span class="note">♪</span>');
      (a.stickers || []).forEach(s => { const img = stickerImg(s); if (img) b.appendChild(img); });
      if (keys[id]) b.appendChild(pencilBtn(id));   // карандаш только на своём окне
    }
  });
  $('#count').textContent = t('count', { n: taken, total: FLOORS * PER_FLOOR });
}

/* ---------------- музыка ---------------- */
const audio = new Audio();
audio.preload = 'none';
let current = null; // { btn, label, wrap }
const previewCache = {};

function stopAll() {
  audio.pause();
  audio.onended = audio.ontimeupdate = audio.onloadedmetadata = audio.onerror = null;
  document.querySelectorAll('iframe.player, .pv-note').forEach(f => f.remove());
  if (current) { current.btn.textContent = t('play'); current = null; }
}

const fmtTime = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
function parseTime(v) {   // «01:35», «1:35» или просто секунды -> секунды, иначе null
  v = String(v).trim();
  let m = /^(\d{1,2}):([0-5]?\d)$/.exec(v);
  if (m) return +m[1] * 60 + +m[2];
  if (/^\d{1,4}$/.test(v)) return +v;
  return null;
}

async function playClip(songId, start, end, btn, wrap) {
  const auto = btn.dataset.auto === '1'; delete btn.dataset.auto;   // автозапуск при входе в комнату
  if (current && current.btn === btn) { stopAll(); return; }
  stopAll();
  wrap.querySelectorAll('.pv-note').forEach(n => n.remove());
  current = { btn, wrap };
  btn.textContent = t('loading');
  let info = previewCache[songId];
  try { info = info || (previewCache[songId] = await api(`/api/preview/${songId}`)); }
  catch { btn.textContent = t('play'); current = null; return; }
  if (!current || current.btn !== btn) return; // успели нажать стоп

  if (info.kind === 'audio') {
    audio.src = info.url;
    const short = start >= 29 || end > 31;   // превью длится только 30 секунд
    if (short) wrap.querySelectorAll('.pv-note').forEach(n => n.remove());
    if (short) { const n = document.createElement('p'); n.className = 'hint left pv-note'; n.textContent = t('preview_only'); wrap.appendChild(n); }
    audio.onloadedmetadata = () => {
      audio.currentTime = start < (audio.duration || 30) - 1 ? start : 0;
      audio.play().catch(() => stopAll());
    };
    audio.ontimeupdate = () => { if (audio.currentTime >= end) stopAll(); };
    audio.onended = stopAll;
    audio.onerror = () => { stopAll(); };
    audio.load();
    btn.textContent = t('stop');
  } else if (info.kind === 'youtube') {
    const f = document.createElement('iframe');
    f.className = 'player';
    f.allow = 'autoplay; encrypted-media';
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(info.id)}?autoplay=1&start=${start}&end=${end}`;
    wrap.appendChild(f);
    btn.textContent = t('stop');
  } else {
    // трек не нашёлся: открываем поиск
    btn.textContent = t('play'); current = null;
    if (!auto) window.open(info.search, '_blank', 'noopener');
  }
}

function songBlock(songId, start, end) {
  const s = songById[songId];
  if (!s) return null;
  const wrap = document.createElement('div');
  const box = document.createElement('div');
  box.className = 'song';
  const eq = document.createElement('span'); eq.className = 'eq'; eq.innerHTML = '<i></i><i></i><i></i>';
  const txt = document.createElement('div');
  const small = document.createElement('small'); small.textContent = t('song_playing');
  txt.append(small, document.createTextNode(`${s.title} — ${s.artist}`));
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'btn small'; btn.textContent = t('play');
  btn.addEventListener('click', () => playClip(songId, start, end, btn, wrap));
  box.append(eq, txt, btn);
  wrap.appendChild(box);
  return wrap;
}

/* ---------------- окно-карточка ---------------- */
const overlay = $('#overlay'), body = $('#cardBody'), title = $('#cardTitle');
const card = $('.card'), scene = $('#roomScene'), bar = $('#roomBar'), deco = $('#roomDeco');
function leaveRoom() { card.classList.remove('room', 'collapsed', 'deco'); scene.innerHTML = ''; bar.innerHTML = ''; deco.innerHTML = ''; }
function close() { stopAll(); leaveRoom(); overlay.hidden = true; body.innerHTML = ''; }
$('#close').addEventListener('click', close);
overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

const ICON_NOTE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>';
const ICON_SOFA = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z"/><path d="M5 17v2M19 17v2"/></svg>';
const ICON_FACE = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10.5" r="1" fill="currentColor"/><circle cx="15" cy="10.5" r="1" fill="currentColor"/><path d="M8.5 15c1 1.2 2.1 1.8 3.5 1.8s2.5-.6 3.5-1.8"/></svg>';
const ICON_MUSIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>';
const iconBtn = (svg, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'rm-ib'; b.innerHTML = svg; b.title = label; b.setAttribute('aria-label', label); return b; };

function itemEl(it, idx) {
  const d = decorById[it.s]; if (!d) return null;
  const img = document.createElement('img');
  img.className = 'rm-item'; img.alt = ''; img.draggable = false; img.src = 'decor/' + d.file;
  img.style.left = it.x * 100 + '%'; img.style.top = it.y * 100 + '%'; img.style.width = it.size * 100 + '%';
  img.style.transform = `translate(-50%,-50%) rotate(${it.rot}deg)`;
  img.style.zIndex = 1 + Math.round(it.y * 100);
  if (idx !== undefined) img.dataset.i = idx;
  return img;
}
function drawItems(layer, items) {
  const chEl = layer.querySelector('.rm-char');
  layer.innerHTML = '';
  if (chEl) layer.appendChild(chEl);
  items.forEach((it, i) => { const e = itemEl(it, i); if (e) layer.appendChild(e); });
}

function enterRoom(id, a, mine) {
  card.classList.add('room'); card.classList.remove('collapsed', 'deco');
  if (mine) card.classList.add('collapsed');   // хозяин сначала видит комнату, меню открывается кнопкой
  scene.innerHTML = roomSvg();
  const svg = scene.firstElementChild;
  applyRoom(svg, a.room);
  const layer = document.createElement('div'); layer.className = 'rm-items'; layer.id = 'roomItems';
  scene.appendChild(layer);
  const chBox = document.createElement('div'); chBox.className = 'rm-char'; layer.appendChild(chBox);
  renderChar(chBox, a.room && a.room.char);
  drawItems(layer, (a.room && a.room.items) || []);
  bar.innerHTML = '';
  const dock = document.createElement('div'); dock.className = 'rm-dock';
  const bMenu = iconBtn(ICON_NOTE, t('room_menu'));
  bMenu.addEventListener('click', () => { card.classList.remove('deco'); card.classList.toggle('collapsed'); });
  dock.appendChild(bMenu);
  if (mine) {
    const bDeco = iconBtn(ICON_SOFA, t('room_deco'));
    bDeco.addEventListener('click', () => openDeco(id, a, svg));
    dock.appendChild(bDeco);
    const bChar = iconBtn(ICON_FACE, t('room_char'));
    bChar.addEventListener('click', () => openCharEd(id, a));
    dock.appendChild(bChar);
  }
  bar.appendChild(dock);
  const hideRow = document.createElement('div'); hideRow.className = 'rm-hide';
  const hideBtn = document.createElement('button'); hideBtn.type = 'button'; hideBtn.textContent = '✕ ' + t('room_hide');
  hideBtn.addEventListener('click', () => card.classList.add('collapsed'));
  hideRow.appendChild(hideBtn); body.prepend(hideRow);
  const sb = songBlock(a.songId, a.clipStart, a.clipEnd);
  if (sb) {
    sb.classList.add('rm-song'); bar.appendChild(sb);
    const bSong = iconBtn(ICON_MUSIC, t('room_song'));   // спрятать/показать плеер (музыка при этом не прерывается)
    bSong.addEventListener('click', () => sb.classList.toggle('hid'));
    dock.insertBefore(bSong, dock.children[1] || null);
    setTimeout(() => { const pb = sb.querySelector('button'); if (pb && !overlay.hidden) { pb.dataset.auto = '1'; pb.click(); } }, 60);   // музыка включается при входе
  }
}

function openCharEd(id, a) {
  card.classList.add('deco'); card.classList.remove('collapsed');
  const box = $('.rm-char'), had = !!(a.room && a.room.char);
  const orig = a.room && a.room.char ? JSON.parse(JSON.stringify(a.room.char)) : null;
  const cur = Object.assign({}, CH_DEFAULT, orig || {}); cur.cl = (orig && orig.cl ? orig.cl : []).map(v => Object.assign({}, v));
  const ac = new AbortController();
  CL_SEL = -1; box.classList.add('edit');
  deco.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = t('room_char'); deco.appendChild(h);
  const upd = () => renderChar(box, cur);
  const finish = () => { ac.abort(); CL_SEL = -1; box.classList.remove('edit'); card.classList.remove('deco'); card.classList.add('collapsed'); };

  // вкладки: внешность / одежда
  const tabs = document.createElement('div'); tabs.className = 'ctabs'; deco.appendChild(tabs);
  const look = document.createElement('div'), clo = document.createElement('div'); deco.append(look, clo);
  const tabBtns = [['ch_tab_look', look], ['ch_tab_clothes', clo]].map(([k, el]) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = t(k); tabs.appendChild(b);
    b.addEventListener('click', () => { tabBtns.forEach(([bb, ee]) => { bb.classList.toggle('on', bb === b); ee.hidden = ee !== el; }); if (el === look) { CL_SEL = -1; upd(); } });
    return [b, el];
  });
  tabBtns[0][0].classList.add('on'); clo.hidden = true;

  // ---- внешность ----
  const rows = [['skin', 'ch_skin', CHAR.heads.length, false], ['hair', 'ch_hair', CHAR.hair.length, false], ['eye', 'ch_eyes', CHAR.eyes.length, false], ['nose', 'ch_nose', CHAR.noses.length, true], ['lip', 'ch_lips', CHAR.lips.length, true]];
  const labels = [];
  rows.forEach(([key, label, n, opt]) => {
    const l = document.createElement('label'); l.textContent = t(label); look.appendChild(l);
    const row = document.createElement('div'); row.className = 'cpick';
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'rm-ib sm'; prev.textContent = '‹';
    const next = document.createElement('button'); next.type = 'button'; next.className = 'rm-ib sm'; next.textContent = '›';
    const val = document.createElement('span'); val.className = 'cval';
    const lo = opt ? -1 : 0;
    const show = () => { val.textContent = cur[key] < 0 ? t('ch_none') : (cur[key] + 1) + ' / ' + n; };
    const step = d => { let v = cur[key] + d; if (v >= n) v = lo; if (v < lo) v = n - 1; cur[key] = v; show(); upd(); };
    prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
    row.append(prev, val, next); look.appendChild(row); show(); labels.push(show);
  });
  const rnd = document.createElement('button'); rnd.type = 'button'; rnd.className = 'btn ghost small'; rnd.textContent = t('ch_random');
  rnd.addEventListener('click', () => {
    const r = n => Math.floor(Math.random() * n);
    Object.assign(cur, { skin: r(CHAR.heads.length), hair: r(CHAR.hair.length), eye: r(CHAR.eyes.length), nose: r(CHAR.noses.length), lip: r(CHAR.lips.length) });
    labels.forEach(f => f()); upd();
  });
  look.appendChild(rnd);

  // ---- одежда ----
  const err = document.createElement('div'); err.className = 'err';
  if (CLOTH) {
    const cnt = document.createElement('div'); cnt.className = 'ccnt'; clo.appendChild(cnt);
    const hint = document.createElement('div'); hint.className = 'hint left'; hint.textContent = t('cl_hint'); clo.appendChild(hint);
    const ctabs = document.createElement('div'); ctabs.className = 'ccats'; clo.appendChild(ctabs);
    const grid = document.createElement('div'); grid.className = 'cgrid'; clo.appendChild(grid);
    const ctl = document.createElement('div'); ctl.className = 'rctl'; clo.appendChild(ctl);
    let catIdx = 0;
    const count = () => { cnt.textContent = `${t('cl_worn')}: ${cur.cl.length} / ${CL_MAX}`; };
    const redraw = () => { upd(); renderCtl(); count(); };
    const showGrid = () => {
      grid.innerHTML = ''; grid.scrollTop = 0;
      CLOTH.items.forEach((m, id) => {
        if (m.c !== catIdx) return;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'cth';
        const k = Math.min(52 / m.w, 52 / m.h), c = CLOTH.cats[m.c];
        const d = document.createElement('div');
        d.style.cssText = `width:${m.w * k}px;height:${m.h * k}px;background-image:url(char/${c.f});background-size:${c.w * k}px ${c.h * k}px;background-position:${-m.x * k}px ${-m.y * k}px`;
        b.appendChild(d);
        b.addEventListener('click', () => {
          if (cur.cl.length >= CL_MAX) { err.textContent = t('err_too_many_clothes', { max: CL_MAX }); return; }
          err.textContent = ''; cur.cl.push(clothDefault(id, cur)); CL_SEL = cur.cl.length - 1; redraw();
        });
        grid.appendChild(b);
      });
    };
    CLOTH.cats.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = t('cl_' + c.id); if (i === 0) b.classList.add('on');
      b.addEventListener('click', () => { catIdx = i; ctabs.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); showGrid(); });
      ctabs.appendChild(b);
    });
    function renderCtl() {
      ctl.innerHTML = '';
      const it = cur.cl[CL_SEL];
      if (!it) { const p = document.createElement('div'); p.className = 'hint left'; p.textContent = cur.cl.length ? t('cl_pick') : ''; ctl.appendChild(p); return; }
      const el = () => box.querySelector(`.cl[data-ci="${CL_SEL}"]`);
      const mk = (label, min, max, step, val, fn) => {
        const l = document.createElement('label'); l.textContent = label;
        const r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = val;
        r.addEventListener('input', () => { fn(+r.value); const e = el(); if (e) { e.style.width = it.s * 100 + '%'; e.style.transform = `translate(-50%,-50%) rotate(${it.r}deg) scaleX(${it.f ? -1 : 1})`; } });
        ctl.append(l, r);
      };
      mk(t('stk_size'), .03, 1, .005, it.s, v => it.s = v);
      mk(t('stk_rotate'), -180, 180, 1, it.r, v => it.r = v);
      const row = document.createElement('div'); row.className = 'cbtns'; ctl.appendChild(row);
      const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost small'; b.textContent = label; b.addEventListener('click', fn); row.appendChild(b); };
      btn('↑ ' + t('cl_up'), () => { if (CL_SEL < cur.cl.length - 1) { [cur.cl[CL_SEL], cur.cl[CL_SEL + 1]] = [cur.cl[CL_SEL + 1], cur.cl[CL_SEL]]; CL_SEL++; redraw(); } });
      btn('↓ ' + t('cl_down'), () => { if (CL_SEL > 0) { [cur.cl[CL_SEL], cur.cl[CL_SEL - 1]] = [cur.cl[CL_SEL - 1], cur.cl[CL_SEL]]; CL_SEL--; redraw(); } });
      btn('⇋ ' + t('cl_mirror'), () => { it.f = it.f ? 0 : 1; redraw(); });
      btn('⧉ ' + t('cl_copy'), () => {
        if (cur.cl.length >= CL_MAX) { err.textContent = t('err_too_many_clothes', { max: CL_MAX }); return; }
        err.textContent = '';
        const mir = Math.abs(it.x - .5) > .04;
        cur.cl.push(Object.assign({}, it, mir ? { x: +(1 - it.x).toFixed(4), f: it.f ? 0 : 1, r: -it.r } : { x: Math.min(1.5, it.x + .06), y: Math.min(1.5, it.y + .04) }));
        CL_SEL = cur.cl.length - 1; redraw();
      });
      btn('✕ ' + t('cl_del'), () => { cur.cl.splice(CL_SEL, 1); CL_SEL = -1; redraw(); });
    }
    // перетаскивание вещей прямо по персонажу
    box.addEventListener('pointerdown', e => {
      const d = e.target.closest && e.target.closest('.cl'); if (!d) return;
      e.preventDefault();
      const i = +d.dataset.ci, it = cur.cl[i]; if (!it) return;
      if (tabBtns[1][1].hidden) tabBtns[1][0].click();
      const changed = CL_SEL !== i; CL_SEL = i;
      box.querySelectorAll('.cl').forEach(x => x.classList.toggle('sel', x === d));
      const r = box.getBoundingClientRect(), dx = it.x - (e.clientX - r.left) / r.width, dy = it.y - (e.clientY - r.top) / r.height;
      d.setPointerCapture(e.pointerId);
      const mv = ev => {
        it.x = Math.min(1.5, Math.max(-.5, (ev.clientX - r.left) / r.width + dx));
        it.y = Math.min(1.5, Math.max(-.5, (ev.clientY - r.top) / r.height + dy));
        d.style.left = it.x * 100 + '%'; d.style.top = it.y * 100 + '%';
      };
      const up = () => { d.removeEventListener('pointermove', mv); d.removeEventListener('pointerup', up); d.removeEventListener('pointercancel', up); renderCtl(); };
      d.addEventListener('pointermove', mv); d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
      if (changed) renderCtl();
    }, { signal: ac.signal });
    showGrid(); count(); renderCtl();
  } else {
    const p = document.createElement('div'); p.className = 'hint left'; p.textContent = '—'; clo.appendChild(p);
  }
  deco.appendChild(err);

  const rowB = document.createElement('div'); rowB.className = 'row';
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = t('stk_done');
  const no = document.createElement('button'); no.type = 'button'; no.className = 'btn ghost'; no.textContent = t('stk_cancel');
  ok.addEventListener('click', async () => {
    try {
      const r = await api(`/api/apartments/${id}/room`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-token': keys[id] || '' }, body: JSON.stringify({ char: cur }) });
      a.room = r.room; if (apartments[id]) apartments[id].room = r.room;
      finish(); renderChar(box, r.room.char);
    } catch (ex) { err.textContent = errMsg(ex); }
  });
  no.addEventListener('click', () => { finish(); renderChar(box, orig); });
  rowB.append(ok, no);
  if (had) {
    const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'btn ghost small'; rm.textContent = t('ch_remove');
    rm.addEventListener('click', async () => {
      try {
        const r = await api(`/api/apartments/${id}/room`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-token': keys[id] || '' }, body: JSON.stringify({ char: null }) });
        a.room = r.room; if (apartments[id]) apartments[id].room = r.room; finish(); renderChar(box, null);
      } catch (ex) { err.textContent = errMsg(ex); }
    });
    deco.appendChild(rm);
  }
  deco.appendChild(rowB);
  upd();
}

function openDeco(id, a, svg) {
  card.classList.add('deco'); card.classList.remove('collapsed');
  const orig = Object.assign({}, ROOM_DEFAULT, a.room), cur = Object.assign({}, orig);
  deco.innerHTML = '';
  const h = document.createElement('h3'); h.textContent = t('room_deco'); deco.appendChild(h);
  const rows = [['bed', 'room_bed', ROOM_COLORS, 'c_'], ['chair', 'room_chair', ROOM_COLORS, 'c_'], ['wall', 'room_wall', WALL_COLORS, 'w_']];
  rows.forEach(([key, label, palette, pre]) => {
    const l = document.createElement('label'); l.textContent = t(label); deco.appendChild(l);
    const row = document.createElement('div'); row.className = 'rsws';
    Object.keys(palette).forEach(name => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'rsw' + (cur[key] === name ? ' sel' : '');
      b.style.background = palette[name];
      const nm = t((key === 'wall' && (name === 'white' || name === 'black') ? 'c_' : pre) + name);
      b.title = nm; b.setAttribute('aria-label', nm);
      b.addEventListener('click', () => {
        cur[key] = name; applyRoom(svg, cur);
        row.querySelectorAll('.rsw').forEach(x => x.classList.toggle('sel', x === b));
      });
      row.appendChild(b);
    });
    deco.appendChild(row);
  });
  // предметы: ставим, двигаем, меняем размер и поворот
  const layer = $('#roomItems');
  const list = ((a.room && a.room.items) || []).map(x => Object.assign({}, x));
  const origList = list.map(x => Object.assign({}, x));
  let sel = null;
  const li = document.createElement('label'); li.textContent = t('room_items'); deco.appendChild(li);
  const cnt = document.createElement('span'); cnt.className = 'rcnt'; li.appendChild(cnt);
  const hint = document.createElement('div'); hint.className = 'hint left'; hint.textContent = t('room_add_hint'); deco.appendChild(hint);
  const pal = document.createElement('div'); pal.className = 'ritems'; deco.appendChild(pal);
  const ctl = document.createElement('div'); ctl.className = 'rctl'; deco.appendChild(ctl);
  const draw = () => {
    drawItems(layer, list);
    layer.classList.add('edit');
    layer.querySelectorAll('.rm-item').forEach(img => {
      const i = +img.dataset.i;
      if (i === sel) img.classList.add('sel');
      img.addEventListener('pointerdown', e => {
        e.preventDefault(); sel = i; img.setPointerCapture(e.pointerId);
        layer.querySelectorAll('.rm-item').forEach(x => x.classList.toggle('sel', x === img));
        const r = layer.getBoundingClientRect(), it = list[i];
        const dx = it.x - (e.clientX - r.left) / r.width, dy = it.y - (e.clientY - r.top) / r.height;
        const mv = ev => {
          it.x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width + dx));
          it.y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height + dy));
          img.style.left = it.x * 100 + '%'; img.style.top = it.y * 100 + '%'; img.style.zIndex = 1 + Math.round(it.y * 100);
        };
        const up = () => { img.removeEventListener('pointermove', mv); img.removeEventListener('pointerup', up); img.removeEventListener('pointercancel', up); renderCtl(); };
        img.addEventListener('pointermove', mv); img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);
      });
    });
    cnt.textContent = ` ${list.length} / ${MAX_DECOR}`;
  };
  const renderCtl = () => {
    ctl.innerHTML = '';
    if (sel === null || !list[sel]) return;
    const it = list[sel];
    const mk = (label, min, max, step, val, fn) => {
      const l = document.createElement('label'); l.textContent = label;
      const r = document.createElement('input'); r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = val;
      r.addEventListener('input', () => { fn(+r.value); const img = layer.querySelector(`.rm-item[data-i="${sel}"]`); if (img) { img.style.width = it.size * 100 + '%'; img.style.transform = `translate(-50%,-50%) rotate(${it.rot}deg)`; } });
      ctl.append(l, r);
    };
    mk(t('stk_size'), .05, .8, .01, it.size, v => it.size = v);
    mk(t('stk_rotate'), -180, 180, 1, it.rot, v => it.rot = v);
    const rm = document.createElement('button'); rm.type = 'button'; rm.className = 'btn ghost small'; rm.textContent = t('stk_remove');
    rm.addEventListener('click', () => { list.splice(sel, 1); sel = null; draw(); renderCtl(); });
    ctl.appendChild(rm);
  };
  decorItems.forEach(d => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ritem';
    const im = document.createElement('img'); im.src = 'decor/' + d.file; im.alt = ''; b.appendChild(im);
    b.addEventListener('click', () => {
      if (list.length >= MAX_DECOR) { err.textContent = t('err_too_many_items', { max: MAX_DECOR }); return; }
      err.textContent = '';
      list.push({ s: d.id, x: .5, y: .72, size: .2, rot: 0 }); sel = list.length - 1; draw(); renderCtl();
    });
    pal.appendChild(b);
  });
  const err = document.createElement('div'); err.className = 'err'; deco.appendChild(err);
  draw();
  const rowB = document.createElement('div'); rowB.className = 'row';
  const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn'; ok.textContent = t('stk_done');
  const no = document.createElement('button'); no.type = 'button'; no.className = 'btn ghost'; no.textContent = t('stk_cancel');
  ok.addEventListener('click', async () => {
    try {
      const r = await api(`/api/apartments/${id}/room`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-token': keys[id] || '' }, body: JSON.stringify(Object.assign({}, cur, { items: list })) });
      a.room = r.room; if (apartments[id]) apartments[id].room = r.room;
      layer.classList.remove('edit'); drawItems(layer, r.room.items || []);
      card.classList.remove('deco'); card.classList.add('collapsed');
    } catch (ex) { err.textContent = errMsg(ex); }
  });
  no.addEventListener('click', () => { applyRoom(svg, orig); layer.classList.remove('edit'); drawItems(layer, origList); card.classList.remove('deco'); card.classList.add('collapsed'); });
  rowB.append(ok, no); deco.appendChild(rowB);
}

function openApartment(id) {
  stopAll(); leaveRoom();
  const a = apartments[id];
  const mine = !!keys[id];
  title.textContent = t('apt', { n: aptNumber(id) });
  body.innerHTML = '';
  overlay.hidden = false;

  const meta = document.createElement('p');
  meta.className = 'meta';
  meta.textContent = t('floor', { n: floorOf(id) });
  body.appendChild(meta);

  const own = myApt();
  if (!a && own) {   // одному жильцу — одна квартира
    const p = document.createElement('p'); p.className = 'letter'; p.textContent = t('have_apt', { n: aptNumber(own) });
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn'; go.textContent = t('open_mine');
    go.addEventListener('click', () => openApartment(own));
    body.append(p, go);
    return;
  }

  if (a && !mine) {
    meta.textContent += t('lives', { name: dn(a.name) });
    const letter = document.createElement('p'); letter.className = 'letter'; letter.textContent = a.message;
    const sign = document.createElement('p'); sign.className = 'sign';
    sign.textContent = `— ${dn(a.name)}, ${fmtDate(a.at)}`;
    body.append(letter, sign);
    enterRoom(id, a, false);
    addComments(id, false);
    return;
  }
  form(id, a);
  if (a) { enterRoom(id, a, true); addComments(id, true); }
}

function form(id, a) {
  const mine = !!a;
  const meta = body.querySelector('.meta');
  meta.textContent += mine ? t('yours') : t('free');
  let color = (a && a.color) || 'yellow';

  const opts = songs.map(g =>
    `<optgroup label="${g.artist}">` +
    g.songs.map(s => `<option value="${s.id}"${a && a.songId === s.id ? ' selected' : ''}>${s.title}</option>`).join('') +
    '</optgroup>').join('');

  const f = document.createElement('form');
  f.innerHTML = `
    <label for="fName">${t('form_name')}</label>
    <input id="fName" maxlength="30" placeholder="${t('default_name')}">
    <label for="fMsg">${t('form_msg')}</label>
    <textarea id="fMsg" maxlength="600" placeholder="${t('msg_ph')}"></textarea>
    <div class="hint"><span id="cnt">0</span> / 600</div>
    <label>${t('form_color')}</label>
    <div class="swatches" id="sw"></div>
    <label for="fSong">${t('form_song')}</label>
    <select id="fSong"><option value="">${t('silence')}</option>${opts}</select>
    <div class="clip" id="clipRow">
      <span>${t('clip_from')}</span>
      <input id="fStart" type="text" inputmode="numeric" placeholder="00:00" maxlength="5" autocomplete="off" value="00:00">
      <span>${t('clip_to')}</span>
      <input id="fEnd" type="text" inputmode="numeric" placeholder="00:30" maxlength="5" autocomplete="off" value="00:30">
      <span id="tryWrap"></span>
    </div>
    <div class="hint left">${t('clip_hint')}</div>
    <div class="err" id="err"></div>
    <div class="row">
      <button class="btn" type="submit">${mine ? t('save') : t('move_in')}</button>
      ${mine ? `<button class="btn ghost" type="button" id="leave">${t('leave')}</button>` : ''}
    </div>`;
  body.appendChild(f);

  const msg = f.querySelector('#fMsg'), cnt = f.querySelector('#cnt');
  const sel = f.querySelector('#fSong'), st = f.querySelector('#fStart'), en = f.querySelector('#fEnd');
  if (a) {
    f.querySelector('#fName').value = (a.name === 'Жилец' ? '' : a.name); msg.value = a.message; cnt.textContent = a.message.length;
    st.value = fmtTime(a.clipStart); en.value = fmtTime(a.clipEnd);
  }
  msg.addEventListener('input', () => cnt.textContent = msg.value.length);

  // выбор цвета
  const sw = f.querySelector('#sw');
  COLORS.forEach(key => {
    const label = t('c_' + key);
    const b = document.createElement('button');
    b.type = 'button'; b.className = `sw c-${key}` + (key === color ? ' sel' : '');
    b.title = label; b.setAttribute('aria-label', label);
    b.addEventListener('click', () => {
      color = key;
      sw.querySelectorAll('.sw').forEach(x => x.classList.toggle('sel', x === b));
    });
    sw.appendChild(b);
  });

  function readClip() {
    const s0 = parseTime(st.value), e0 = parseTime(en.value);
    if (s0 === null || e0 === null || e0 <= s0 || e0 > 600) return null;
    return { start: s0, end: e0 };
  }
  // кнопка проверки отрывка
  const tryWrap = f.querySelector('#tryWrap');
  const tryBtn = document.createElement('button');
  tryBtn.type = 'button'; tryBtn.className = 'btn small ghost'; tryBtn.textContent = t('play');
  tryBtn.addEventListener('click', () => {
    if (!sel.value) { f.querySelector('#err').textContent = t('pick_song_first'); return; }
    const c = readClip();
    if (!c) { f.querySelector('#err').textContent = t('clip_bad'); return; }
    f.querySelector('#err').textContent = '';
    playClip(sel.value, c.start, c.end, tryBtn, tryWrap);
  });
  tryWrap.appendChild(tryBtn);
  sel.addEventListener('change', stopAll);

  f.addEventListener('submit', async e => {
    e.preventDefault();
    const err = f.querySelector('#err'); err.textContent = '';
    const clip = readClip();
    if (!clip) { err.textContent = t('clip_bad'); return; }
    try {
      const r = await api(`/api/apartments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-token': keys[id] || '', ...keyHeaders() },
        body: JSON.stringify({
          name: f.querySelector('#fName').value, message: msg.value, songId: sel.value,
          color, clipStart: clip.start, clipEnd: clip.end
        })
      });
      if (r.token) { keys[id] = r.token; saveKeys(); }
      apartments[id] = r.apartment;
      paint(); openApartment(id);   // после заселения открывается комната
    } catch (ex) { err.textContent = errMsg(ex); if (ex.code === 'taken') refresh(); }
  });

  const leave = f.querySelector('#leave');
  if (leave) leave.addEventListener('click', async () => {
    if (!confirm(t('confirm_leave'))) return;
    try {
      await api(`/api/apartments/${id}`, { method: 'DELETE', headers: { 'x-token': keys[id] } });
      delete keys[id]; saveKeys(); delete apartments[id]; paint(); close();
    } catch (ex) { f.querySelector('#err').textContent = errMsg(ex); }
  });
}

/* ---------------- комментарии ---------------- */
async function addComments(id, isOwner) {
  const box = document.createElement('section');
  box.className = 'comments';
  body.appendChild(box);
  await renderComments(id, box, isOwner);
}

async function renderComments(id, box, isOwner) {
  let list = [];
  try { list = await api(`/api/apartments/${id}/comments`, { headers: keyHeaders() }); } catch {}
  box.innerHTML = '';
  const h = document.createElement('h3');
  h.textContent = list.length ? t('comments_n', { n: list.length }) : t('comments_none');
  box.appendChild(h);

  list.forEach(c => {
    const d = document.createElement('div'); d.className = 'cm';
    const p = document.createElement('p'); p.textContent = c.text;
    const small = document.createElement('small');
    small.textContent = `${t('neighbor')} · ${fmtDate(c.at)}`;
    d.append(p, small);
    if (c.canDelete) {
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'del'; x.textContent = t('delete');
      x.addEventListener('click', async () => {
        try {
          await api(`/api/apartments/${id}/comments/${c.id}`, { method: 'DELETE', headers: keyHeaders() });
          renderComments(id, box, isOwner);
        } catch (ex) { alert(errMsg(ex)); }
      });
      d.appendChild(x);
    }
    box.appendChild(d);
  });

  if (isOwner) return;
  const canComment = Object.keys(keys).some(k => k !== id && apartments[k]);
  if (!canComment) {
    const n = document.createElement('p'); n.className = 'hint left';
    n.textContent = t('need_move_in');
    box.appendChild(n);
    return;
  }
  const f = document.createElement('form');
  f.className = 'cform';
  f.innerHTML = `<label for="cText">${t('comment_label', { max: MAX_WORDS })}</label>
    <textarea id="cText" class="small"></textarea>
    <div class="hint"><span id="wc">0</span> / ${MAX_WORDS} ${t('words_unit')}</div>
    <div class="err" id="cerr"></div>
    <button class="btn small" type="submit">${t('send')}</button>`;
  box.appendChild(f);
  const ta = f.querySelector('#cText'), wc = f.querySelector('#wc'), err = f.querySelector('#cerr');
  ta.addEventListener('input', () => { const n = countWords(ta.value); wc.textContent = n; wc.style.color = n > MAX_WORDS ? '#ff9a8a' : ''; });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    err.textContent = '';
    if (countWords(ta.value) > MAX_WORDS) { err.textContent = t('err_too_many_words', { max: MAX_WORDS }); return; }
    try {
      await api(`/api/apartments/${id}/comments`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', ...keyHeaders() },
        body: JSON.stringify({ text: ta.value })
      });
      renderComments(id, box, isOwner);
    } catch (ex) { err.textContent = errMsg(ex); }
  });
}

/* ---------------- стикеры ---------------- */
function placeSticker(img, s) {
  img.style.left = (s.x * 100) + '%';
  img.style.top = (s.y * 100) + '%';
  img.style.width = (s.size * 100) + '%';
  img.style.transform = `translate(-50%, -50%) rotate(${s.rot}deg)`;
}
function stickerImg(s) {
  const it = stickerById[s.s];
  if (!it) return null;
  const img = document.createElement('img');
  img.className = 'stk'; img.src = '/stickers/' + it.file; img.alt = ''; img.draggable = false;
  placeSticker(img, s);
  return img;
}
function pencilBtn(id) {
  const el = document.createElement('span');
  el.className = 'pencil'; el.setAttribute('role', 'button'); el.tabIndex = 0;
  el.title = t('pencil'); el.setAttribute('aria-label', t('pencil'));
  el.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 21l3.6-.9L19.4 7.3a1.9 1.9 0 0 0 0-2.7l-.1-.1a1.9 1.9 0 0 0-2.7 0L3.9 17.4 3 21z" fill="currentColor"/></svg>';
  const open = e => { e.preventDefault(); e.stopPropagation(); openStickerEditor(id); };
  el.addEventListener('click', open);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') open(e); });
  return el;
}

function openStickerEditor(id) {
  stopAll();
  const a = apartments[id];
  if (!a || !keys[id]) return;
  let list = (a.stickers || []).filter(s => stickerById[s.s]).map(s => ({ ...s }));
  let sel = -1, els = [];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  title.textContent = t('stk_title');
  body.innerHTML = '';
  overlay.hidden = false;
  body.appendChild(mk('p', 'hint left', t('stk_hint')));

  const stage = mk('div', 'stk-win c-' + (a.color || 'yellow'));
  body.appendChild(stage);

  const ctl = mk('div', 'stk-ctl off');
  const lblSize = mk('label', '', t('stk_size')), size = Object.assign(document.createElement('input'), { type: 'range', min: 10, max: 90, value: 35 });
  const lblRot = mk('label', '', t('stk_rotate')), rot = Object.assign(document.createElement('input'), { type: 'range', min: -180, max: 180, value: 0 });
  const remove = mk('button', 'btn small ghost', t('stk_remove')); remove.type = 'button';
  ctl.append(lblSize, size, lblRot, rot, remove);
  body.appendChild(ctl);

  const pal = mk('div', 'stk-pal');
  stickerItems.forEach(it => {
    const b = mk('button'); b.type = 'button'; b.title = it.id;
    const im = document.createElement('img'); im.src = '/stickers/' + it.file; im.alt = '';
    b.appendChild(im);
    b.addEventListener('click', () => {
      if (list.length >= MAX_STICKERS) { err.textContent = t('stk_limit', { max: MAX_STICKERS }); return; }
      err.textContent = '';
      list.push({ s: it.id, x: .5, y: .5, size: .35, rot: 0 });
      sel = list.length - 1; render();
    });
    pal.appendChild(b);
  });
  body.appendChild(pal);

  const err = mk('div', 'err');
  body.appendChild(err);
  const row = mk('div', 'row');
  const done = mk('button', 'btn', t('stk_done')); done.type = 'button';
  const cancel = mk('button', 'btn ghost', t('stk_cancel')); cancel.type = 'button';
  row.append(done, cancel);
  body.appendChild(row);

  function syncControls() {
    const on = sel >= 0 && list[sel];
    ctl.classList.toggle('off', !on);
    if (on) { size.value = Math.round(list[sel].size * 100); rot.value = Math.round(list[sel].rot); }
    els.forEach((e, i) => e.classList.toggle('sel', i === sel));
  }
  function select(i) { sel = i; syncControls(); }

  function render() {
    stage.innerHTML = ''; els = [];
    list.forEach((s, i) => {
      const img = stickerImg(s);
      img.classList.add('edit');
      img.addEventListener('pointerdown', e => {
        e.preventDefault(); e.stopPropagation();
        select(i);
        img.setPointerCapture(e.pointerId);
        const r = stage.getBoundingClientRect();
        const st = { x: e.clientX, y: e.clientY, sx: s.x, sy: s.y };
        const move = ev => {
          s.x = clamp(st.sx + (ev.clientX - st.x) / r.width, 0, 1);
          s.y = clamp(st.sy + (ev.clientY - st.y) / r.height, 0, 1);
          placeSticker(img, s);
        };
        const up = () => { img.removeEventListener('pointermove', move); img.removeEventListener('pointerup', up); img.removeEventListener('pointercancel', up); };
        img.addEventListener('pointermove', move); img.addEventListener('pointerup', up); img.addEventListener('pointercancel', up);
      });
      stage.appendChild(img); els.push(img);
    });
    syncControls();
  }
  stage.addEventListener('pointerdown', e => { if (e.target === stage) select(-1); });
  size.addEventListener('input', () => { if (sel >= 0) { list[sel].size = size.value / 100; placeSticker(els[sel], list[sel]); } });
  rot.addEventListener('input', () => { if (sel >= 0) { list[sel].rot = +rot.value; placeSticker(els[sel], list[sel]); } });
  remove.addEventListener('click', () => { if (sel >= 0) { list.splice(sel, 1); sel = -1; render(); } });
  cancel.addEventListener('click', close);
  done.addEventListener('click', async () => {
    err.textContent = '';
    try {
      const r = await api(`/api/apartments/${id}/stickers`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-token': keys[id] },
        body: JSON.stringify({ stickers: list })
      });
      apartments[id].stickers = r.stickers; paint(); close();
    } catch (ex) { err.textContent = errMsg(ex); }
  });
  render();
}

/* ---------------- подъезд, обновление, старт ---------------- */
$('#door').addEventListener('click', () => {
  const own = myApt();
  if (own) { openApartment(own); return; }
  const free = [];
  for (let f = 1; f <= FLOORS; f++) for (let n = 1; n <= PER_FLOOR; n++) if (!apartments[`${f}-${n}`]) free.push(`${f}-${n}`);
  if (!free.length) { title.textContent = t('house_full'); body.innerHTML = ''; const p = document.createElement('p'); p.className = 'letter'; p.textContent = t('house_full_text'); body.appendChild(p); overlay.hidden = false; return; }
  openApartment(free[Math.floor(Math.random() * free.length)]);
});

async function refresh() {
  apartments = await api('/api/apartments');
  // ключи от квартир, которых больше нет, выбрасываем
  let changed = false;
  for (const id of Object.keys(keys)) if (!apartments[id]) { delete keys[id]; changed = true; }
  if (changed) saveKeys();
  paint();
}

async function init() {
  buildHouse();
  try {
    const st = await api('/api/stickers');
    MAX_STICKERS = st.max; stickerItems = st.items;
    st.items.forEach(i => { stickerById[i.id] = i; });
  } catch {}
  await loadChar();
  try {
    const dc = await api('/api/decor');
    MAX_DECOR = dc.max; decorItems = dc.items;
    dc.items.forEach(i => { decorById[i.id] = i; });
  } catch {}
  songs = await api('/api/songs');
  songs.forEach(g => g.songs.forEach(s => { s.artist = g.artist; songById[s.id] = s; }));
  await refresh();
  setInterval(() => { if (overlay.hidden) refresh().catch(() => {}); }, 20000);
}
initLang();
document.addEventListener('langchange', paint);
init().catch(e => { $('#count').textContent = t('no_server') + ': ' + e.message; });

/* голые деревья у дома */
(() => {
  const root = document.getElementById('trees');
  if (!root) return;
  function branch(x, y, len, ang, wd, d, out, seed) {
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
    out.push(`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${wd.toFixed(1)}"/>`);
    if (d <= 0) return;
    const r = n => { seed.v = (seed.v * 9301 + 49297) % 233280; return seed.v / 233280 * n; };
    const k = 2 + (r(2) | 0);
    for (let i = 0; i < k; i++) branch(x2, y2, len * (.66 + r(.14)), ang + (r(1.1) - .55) * 1.0, wd * .68, d - 1, out, seed);
  }
  function tree(cls, s) {
    const out = [], seed = { v: s };
    branch(130, 330, 78, 0, 6, 6, out, seed);
    return `<svg class="${cls}" viewBox="0 0 260 330" stroke="#07090d" stroke-linecap="round" fill="none">${out.join('')}</svg>`;
  }
  root.innerHTML = tree('tl', 11) + tree('tr', 47);
})();

/* дождь со снегом: тонкие косые полосы, скорость падения как у прежних хлопьев */
(() => {
  const c = $('#snow'), ctx = c.getContext('2d');
  let w, h, drops = [];
  const TILT = .12;
  function resize() {
    w = c.width = innerWidth; h = c.height = innerHeight;
    drops = Array.from({ length: Math.min(220, Math.floor(w * h / 8000)) }, () => {
      const r = Math.random() * 2.2 + .6, s = Math.random() * .8 + .3;
      return { x: Math.random() * w, y: Math.random() * h, v: s * (1 + r / 3), a: .18 + r / 2.8 * .4, lw: .5 + r / 4 };
    });
  }
  addEventListener('resize', resize); resize();
  (function tick() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (const d of drops) {
      d.y += d.v; d.x += d.v * TILT;
      if (d.y > h + 20) { d.y = -20; d.x = Math.random() * w; }
      if (d.x > w + 20) d.x = -10;
      const len = 10 + d.v * 9;
      ctx.strokeStyle = `rgba(215,225,240,${d.a.toFixed(2)})`;
      ctx.lineWidth = d.lw;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - len * TILT, d.y - len); ctx.stroke();
    }
    requestAnimationFrame(tick);
  })();
})();
