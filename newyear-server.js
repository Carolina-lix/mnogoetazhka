// Новогодняя акция. Время берётся с сервера, киевское (UTC+2).
const T = s => Date.parse(s + '+02:00');
const START = T('2026-12-31T18:00:00'), OPEN = T('2027-01-01T00:00:00');
const CLOSE = T('2027-01-01T12:00:00'), END = T('2027-01-01T23:59:00');

module.exports = function (req, res, url, { db, hash, save }) {
  const send = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  const now = Date.now();
  const path = url.split('?')[0];
  if (req.method === 'GET' && path === '/api/newyear') {
    const gifts = Object.keys(db).filter(id => db[id].gift);
    return send(200, { tree: now >= START && now < END, canOpen: now >= OPEN && now < CLOSE, early: now < OPEN, gifts });
  }
  const m = /^\/api\/newyear\/(\d+-\d+)$/.exec(path);
  if (!m || req.method !== 'POST') return send(404, { error: 'not found' });
  const a = db[m[1]];
  if (!a || a.tokenHash !== hash(req.headers['x-token'] || '')) return send(403, { code: 'not_yours' });
  if (!a.gift) {
    if (now < OPEN) return send(403, { code: 'early' });
    if (now >= CLOSE) return send(403, { code: 'late' });
    a.gift = now;
    a.room = a.room || {};
    a.room.items = a.room.items || [];
    if (a.room.items.length < 10) a.room.items.push({ s: 'dragon', x: .72, y: .8, size: .28, rot: 0 });
    save();
  }
  send(200, { ok: true, room: a.room });
};
