// Сервер без зависимостей: node server.js  ->  http://localhost:3000
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const newyear = require('./newyear-server.js');

const PORT = process.env.PORT || 3000;
const ITUNES = process.env.ITUNES_BASE || 'https://itunes.apple.com';
const FLOORS = 8;
const PER_FLOOR = 4;
const COLORS = ['yellow', 'red', 'pink', 'green', 'blue', 'violet'];
const MAX_WORDS = 50;
const DATA_FILE = path.join(__dirname, 'data.json');
const PREVIEW_FILE = path.join(__dirname, 'previews.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

const artists = JSON.parse(fs.readFileSync(path.join(__dirname, 'songs.json'), 'utf8'));
const songMap = {};
artists.forEach(a => a.songs.forEach(s => { songMap[s.id] = { ...s, artist: a.artist, match: a.match || [a.artist] }; }));

// Хранилище писем. Если заданы переменные UPSTASH_REDIS_REST_URL и UPSTASH_REDIS_REST_TOKEN,
// письма хранятся в бесплатной онлайн-базе Upstash Redis (переживают перезапуск хостинга).
// Иначе они лежат в файле data.json рядом с сервером.
const REDIS_URL = (process.env.UPSTASH_REDIS_REST_URL || '').replace(/\/$/, '');
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || '';
const REMOTE = !!(REDIS_URL && REDIS_TOKEN);
const REDIS_KEY = process.env.REDIS_KEY || 'mnogoetazhka:db';

async function redis(...command) {
  const r = await fetch(REDIS_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    signal: AbortSignal.timeout(8000)
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error(j.error || `Redis HTTP ${r.status}`);
  return j.result;
}

// Предметы для комнаты: decor.json + картинки в public/decor/
let decorSet = { max: 10, items: [] };
try { decorSet = JSON.parse(fs.readFileSync(path.join(__dirname, 'decor.json'), 'utf8')); } catch {}
let CHAR_N = { skin: 5, hair: 51, eye: 15, nose: 6, lip: 12 };
try { const cj = JSON.parse(fs.readFileSync(path.join(__dirname, 'public', 'char', 'char.json'), 'utf8')); CHAR_N = { skin: cj.heads.length, hair: cj.hair.length, eye: cj.eyes.length, nose: cj.noses.length, lip: cj.lips.length }; } catch {}
let CLOTH_N = 0; const CLOTH_MAX = 15;
try { CLOTH_N = JSON.parse(fs.readFileSync(path.join(__dirname, 'public', 'char', 'cloth.json'), 'utf8')).items.length; } catch {}
const decorIds = new Set((decorSet.items || []).map(i => i.id));
const MAX_DECOR = decorSet.max || 10;

// Набор стикеров: stickers.json + картинки в public/stickers/
let stickerSet = { max: 5, items: [] };
try { stickerSet = JSON.parse(fs.readFileSync(path.join(__dirname, 'stickers.json'), 'utf8')); } catch {}
const MAX_STICKERS = Math.max(1, Math.min(20, +stickerSet.max || 5));
const stickerIds = new Set((stickerSet.items || []).map(i => i.id));

let db = {};
if (!REMOTE) { try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { db = {}; } }
let previews = {};
try { previews = JSON.parse(fs.readFileSync(PREVIEW_FILE, 'utf8')); } catch { previews = {}; }

function atomicWrite(file, obj) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(obj, null, 1));
  fs.renameSync(file + '.tmp', file);
}
// Сохранение: пишем самую свежую версию, лишние записи подряд склеиваются.
let saving = false, saveAgain = false;
async function persist() {
  if (saving) { saveAgain = true; return; }
  saving = true;
  try {
    do {
      saveAgain = false;
      if (REMOTE) await redis('SET', REDIS_KEY, JSON.stringify(db));
      else atomicWrite(DATA_FILE, db);
    } while (saveAgain);
  } catch (e) { console.error('Не удалось сохранить:', e.message); }
  finally { saving = false; }
}
const save = () => { persist(); };
const hash = t => crypto.createHash('sha256').update(String(t)).digest('hex');

const ROOM_OPTS = {
  bed: ['red', 'orange', 'yellow', 'green', 'blue', 'navy', 'violet', 'pink', 'white', 'black'],
  chair: ['red', 'orange', 'yellow', 'green', 'blue', 'navy', 'violet', 'pink', 'white', 'black'],
  wall: ['dbrown', 'lbrown', 'white', 'black', 'mint']
};
const pub = a => ({
  name: a.name, message: a.message, songId: a.songId, color: a.color || 'yellow',
  clipStart: a.clipStart ?? 0, clipEnd: a.clipEnd ?? 30, at: a.at, comments: (a.comments || []).length,
  stickers: a.stickers || [],
  room: a.room || {}
});
const publicAll = () => Object.fromEntries(Object.entries(db).map(([id, a]) => [id, pub(a)]));

// Ключи жильца: заголовок x-keys = {"8-2":"токен", ...}. Возвращает только настоящие.
function validKeys(req) {
  let keys = {};
  try { keys = JSON.parse(req.headers['x-keys'] || '{}'); } catch { return []; }
  const out = [];
  for (const [id, token] of Object.entries(keys)) {
    if (db[id] && db[id].tokenHash === hash(token)) out.push({ id, hash: db[id].tokenHash });
  }
  return out;
}

// 20 записей в минуту с одного адреса
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 20;
}

function validId(id) {
  const m = /^(\d+)-(\d+)$/.exec(id);
  return !!m && +m[1] >= 1 && +m[1] <= FLOORS && +m[2] >= 1 && +m[2] <= PER_FLOOR;
}
const countWords = t => t.trim().split(/\s+/).filter(Boolean).length;
const clampInt = (v, lo, hi, def) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };

function send(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 10000) { reject(new Error('too big')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch (e) { reject(e); }
    });
  });
}

/* ---------- музыка: 30-секундные превью из iTunes Search API ---------- */
const norm = t => String(t).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const misses = new Map(); // песня -> когда не нашли (повторяем попытку через 10 минут)

async function lookupPreview(song) {
  const t = norm(song.title);
  const names = song.match.map(norm);
  for (const country of ['US', 'UA', 'RU']) {
    try {
      const url = `${ITUNES}/search?term=${encodeURIComponent(song.artist + ' ' + song.title)}&entity=song&limit=20&country=${country}`;
      const r = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!r.ok) continue;
      const j = await r.json();
      const hit = (j.results || []).find(x => x.previewUrl && norm(x.trackName).includes(t) &&
        names.some(n => norm(x.artistName).includes(n)));
      if (hit) return hit.previewUrl;
    } catch { /* пробуем следующую страну */ }
  }
  return null;
}

/* полный трек: ищем первое видео на YouTube (если id не задан вручную в songs.json) */
const ytMisses = new Map();
async function lookupYoutube(song) {
  try {
    const q = encodeURIComponent(song.artist + ' ' + song.title);
    const r = await fetch('https://www.youtube.com/results?search_query=' + q, {
      headers: { 'Accept-Language': 'en-US,en;q=0.8', 'Cookie': 'CONSENT=YES+1; SOCS=CAI', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' },
      signal: AbortSignal.timeout(8000)
    });
    if (!r.ok) return null;
    const html = await r.text();
    const m = /"videoRenderer":\{"videoId":"([\w-]{11})"/.exec(html) || /"videoId":"([\w-]{11})"/.exec(html);
    return m ? m[1] : null;
  } catch { return null; }
}

async function previewFor(songId) {
  const song = songMap[songId];
  if (!song) return null;
  const search = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(song.artist + ' ' + song.title);
  if (song.youtubeId) return { kind: 'youtube', id: song.youtubeId };
  if (previews['yt:' + songId]) return { kind: 'youtube', id: previews['yt:' + songId] };
  if (!ytMisses.has(songId) || Date.now() - ytMisses.get(songId) > 600000) {
    const id = await lookupYoutube(song);
    if (id) { previews['yt:' + songId] = id; try { atomicWrite(PREVIEW_FILE, previews); } catch {} return { kind: 'youtube', id }; }
    ytMisses.set(songId, Date.now());
  }
  if (previews[songId]) return { kind: 'audio', url: previews[songId] };
  if (misses.has(songId) && Date.now() - misses.get(songId) < 600000) return { kind: 'none', search };
  const url = await lookupPreview(song);
  if (url) { previews[songId] = url; try { atomicWrite(PREVIEW_FILE, previews); } catch {} return { kind: 'audio', url }; }
  misses.set(songId, Date.now());
  return { kind: 'none', search };
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const ip = req.socket.remoteAddress || 'x';

  if (req.method === 'GET' && url === '/api/songs') return send(res, 200, artists);
  if (req.method === 'GET' && url === '/api/apartments') return send(res, 200, publicAll());
  if (req.method === 'GET' && url === '/api/colors') return send(res, 200, COLORS);
  if (req.method === 'GET' && url === '/api/decor') return send(res, 200, { max: MAX_DECOR, items: decorSet.items || [] });
  if (req.method === 'GET' && url === '/api/stickers') return send(res, 200, { max: MAX_STICKERS, items: stickerSet.items || [] });

  let m = /^\/api\/preview\/([\w-]+)$/.exec(url);
  if (m && req.method === 'GET') {
    const p = await previewFor(m[1]);
    return p ? send(res, 200, p) : send(res, 404, { error: 'нет такой песни' });
  }

  // комментарии
  m = /^\/api\/apartments\/(\d+-\d+)\/comments(?:\/(\w+))?$/.exec(url);
  if (m && validId(m[1])) {
    const id = m[1], apt = db[id];
    if (!apt) return send(res, 404, { error: 'Квартира пуста.', code: 'no_apt' });
    const keys = validKeys(req);
    const isOwner = keys.some(k => k.id === id);
    const myHashes = new Set(keys.map(k => k.hash));
    apt.comments = apt.comments || [];

    if (req.method === 'GET' && !m[2]) {
      return send(res, 200, apt.comments.map(c => ({
        id: c.id, text: c.text, at: c.at, canDelete: isOwner || myHashes.has(c.authorHash)
      })));
    }
    if (req.method === 'POST' && !m[2]) {
      if (limited(ip)) return send(res, 429, { error: 'Слишком часто. Подожди минутку.', code: 'rate' });
      const author = keys.find(k => k.id !== id);
      if (!author) return send(res, 403, { error: 'Комментировать могут только жильцы чужих квартир. Сначала заселись.', code: 'need_resident' });
      let body;
      try { body = await readBody(req); } catch { return send(res, 400, { error: 'bad request' }); }
      const text = String(body.text || '').trim().slice(0, 500);
      if (!text) return send(res, 400, { error: 'Комментарий пустой.', code: 'empty_comment' });
      if (countWords(text) > MAX_WORDS) return send(res, 400, { error: `Не больше ${MAX_WORDS} слов.`, code: 'too_many_words' });
      if (apt.comments.length >= 50) return send(res, 400, { error: 'Под этим письмом уже много комментариев.', code: 'too_many_comments' });
      apt.comments.push({ id: crypto.randomBytes(4).toString('hex'), text, at: Date.now(), authorHash: author.hash });
      save();
      return send(res, 200, { ok: true });
    }
    if (req.method === 'DELETE' && m[2]) {
      const c = apt.comments.find(x => x.id === m[2]);
      if (!c) return send(res, 404, { error: 'Комментарий не найден.', code: 'no_comment' });
      if (!(isOwner || myHashes.has(c.authorHash))) return send(res, 403, { error: 'Удалить может автор или хозяин квартиры.', code: 'forbidden_comment' });
      apt.comments = apt.comments.filter(x => x.id !== m[2]);
      save();
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'method not allowed' });
  }

  // обстановка комнаты (только хозяин)
  m = /^\/api\/apartments\/(\d+-\d+)\/room$/.exec(url);
  if (m && validId(m[1]) && req.method === 'PUT') {
    const id = m[1], apt = db[id];
    if (!apt) return send(res, 404, { error: 'Квартира пуста.', code: 'no_apt' });
    if (apt.tokenHash !== hash(req.headers['x-token'] || '')) return send(res, 403, { error: 'Это не твоя квартира.', code: 'not_yours' });
    if (limited(ip)) return send(res, 429, { error: 'Слишком часто. Подожди минутку.', code: 'rate' });
    let body;
    try { body = await readBody(req); } catch { return send(res, 400, { error: 'bad request' }); }
    const room = Object.assign({}, apt.room || {});
    for (const k of Object.keys(ROOM_OPTS)) if (ROOM_OPTS[k].includes(body[k])) room[k] = body[k];
    if (body.char === null) delete room.char;
    else if (body.char && typeof body.char === 'object') {
      const ri = (v, lo, hi) => { v = Math.round(Number(v)); return Number.isFinite(v) && v >= lo && v < hi ? v : null; };
      const c = { skin: ri(body.char.skin, 0, CHAR_N.skin), hair: ri(body.char.hair, 0, CHAR_N.hair), eye: ri(body.char.eye, 0, CHAR_N.eye), nose: ri(body.char.nose, -1, CHAR_N.nose), lip: ri(body.char.lip, -1, CHAR_N.lip) };
      if (Object.values(c).every(v => v !== null)) {
        const prev = room.char && room.char.cl;
        if (Array.isArray(body.char.cl)) {
          const nm = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * 10000) / 10000 : def; };
          if (body.char.cl.length > CLOTH_MAX) return send(res, 400, { error: 'Слишком много вещей.', code: 'too_many_clothes' });
          const cl = body.char.cl.filter(v => v && Number.isInteger(v.i) && v.i >= 0 && v.i < CLOTH_N)
            .map(v => ({ i: v.i, x: nm(v.x, -.6, 1.6, .5), y: nm(v.y, -.6, 1.6, .5), s: nm(v.s, .03, 1.2, .2), r: Math.round(nm(v.r, -180, 180, 0)), f: v.f ? 1 : 0 }));
          if (cl.length) c.cl = cl;
        } else if (prev) c.cl = prev;
        room.char = c;
      }
    }
    if (Array.isArray(body.items)) {
      if (body.items.length > MAX_DECOR) return send(res, 400, { error: 'Слишком много предметов.', code: 'too_many_items' });
      const num = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * 1000) / 1000 : def; };
      room.items = body.items.filter(s => s && decorIds.has(s.s)).map(s => ({
        s: s.s, x: num(s.x, 0, 1, .5), y: num(s.y, 0, 1, .5), size: num(s.size, .05, .8, .22), rot: num(s.rot, -180, 180, 0)
      }));
    }
    apt.room = room;
    save();
    return send(res, 200, { ok: true, room });
  }

  // стикеры на окне (только хозяин)
  m = /^\/api\/apartments\/(\d+-\d+)\/stickers$/.exec(url);
  if (m && validId(m[1]) && req.method === 'PUT') {
    const id = m[1], apt = db[id];
    if (!apt) return send(res, 404, { error: 'Квартира пуста.', code: 'no_apt' });
    if (apt.tokenHash !== hash(req.headers['x-token'] || '')) return send(res, 403, { error: 'Это не твоя квартира.', code: 'not_yours' });
    if (limited(ip)) return send(res, 429, { error: 'Слишком часто. Подожди минутку.', code: 'rate' });
    let body;
    try { body = await readBody(req); } catch { return send(res, 400, { error: 'bad request' }); }
    const arr = Array.isArray(body.stickers) ? body.stickers : [];
    if (arr.length > MAX_STICKERS) return send(res, 400, { error: 'Слишком много стикеров.', code: 'too_many_stickers' });
    const num = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.min(hi, Math.max(lo, v)) * 1000) / 1000 : def; };
    apt.stickers = arr.filter(s => s && stickerIds.has(s.s)).map(s => ({
      s: s.s, x: num(s.x, 0, 1, .5), y: num(s.y, 0, 1, .5), size: num(s.size, .1, .9, .35), rot: num(s.rot, -180, 180, 0)
    }));
    save();
    return send(res, 200, { ok: true, stickers: apt.stickers });
  }

  // квартиры
  m = /^\/api\/apartments\/(\d+-\d+)$/.exec(url);
  if (!m || !validId(m[1])) return send(res, 404, { error: 'not found' });
  const id = m[1];

  if (req.method === 'PUT') {
    if (limited(ip)) return send(res, 429, { error: 'Слишком часто. Подожди минутку.', code: 'rate' });
    let body;
    try { body = await readBody(req); } catch { return send(res, 400, { error: 'bad request' }); }

    const existing = db[id];
    if (existing && existing.tokenHash !== hash(req.headers['x-token'] || '')) {
      return send(res, 403, { error: 'Эта квартира уже занята.', code: 'taken' });
    }
    // один жилец (один ключ в браузере) — одна квартира
    if (!existing && validKeys(req).length) {
      return send(res, 403, { error: 'Ты уже живёшь в другой квартире.', code: 'already_resident' });
    }
    const message = String(body.message || '').trim().slice(0, 600);
    if (!message) return send(res, 400, { error: 'Напиши хоть пару слов.', code: 'empty_msg' });
    const name = String(body.name || '').trim().slice(0, 30) || '';
    const songId = songMap[body.songId] ? body.songId : '';
    const color = COLORS.includes(body.color) ? body.color : 'yellow';
    let clipStart = clampInt(body.clipStart, 0, 600, 0);
    let clipEnd = clampInt(body.clipEnd, 1, 600, 30);
    if (clipEnd <= clipStart) { clipStart = 0; clipEnd = 30; }
    if (clipEnd - clipStart > 120) clipEnd = clipStart + 120;

    let newToken = null;
    const rec = existing || { comments: [] };
    if (!existing) { newToken = crypto.randomBytes(16).toString('hex'); rec.tokenHash = hash(newToken); }
    Object.assign(rec, { name, message, songId, color, clipStart, clipEnd, at: existing ? existing.at : Date.now() });
    db[id] = rec;
    save();
    return send(res, 200, { ok: true, token: newToken, apartment: pub(rec) });
  }

  if (req.method === 'DELETE') {
    const rec = db[id];
    if (!rec) return send(res, 404, { error: 'Квартира и так пуста.', code: 'already_empty' });
    if (rec.tokenHash !== hash(req.headers['x-token'] || '')) return send(res, 403, { error: 'Это не твоя квартира.', code: 'not_yours' });
    delete db[id];
    save();
    return send(res, 200, { ok: true });
  }
  send(res, 405, { error: 'method not allowed' });
}

/* ---------- статика ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.ico': 'image/x-icon'
};
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.split('?')[0]);
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Не найдено'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(buf);
  });
}

const server = http.createServer((req, res) => {
  const url = req.url || '/';
    if (url.startsWith('/api/newyear')) return newyear(req, res, url, { db, hash, save });
  if (url.startsWith('/api/')) api(req, res, url.split('?')[0]).catch(() => send(res, 500, { error: 'server error' }));
  else serveStatic(req, res, url);
});

(async () => {
  if (REMOTE) {
    try {
      const raw = await redis('GET', REDIS_KEY);
      db = raw ? JSON.parse(raw) : {};
      console.log(`Письма загружены из Upstash: ${Object.keys(db).length} кв.`);
    } catch (e) {
      // без базы лучше не стартовать, иначе первое же сохранение затрёт старые письма
      console.error('Не удалось подключиться к Upstash:', e.message);
      process.exit(1);
    }
  }
  server.listen(PORT, () => console.log(`Дом открыт: http://localhost:${PORT}` + (REMOTE ? ' (хранилище: Upstash)' : ' (хранилище: data.json)')));
})();
