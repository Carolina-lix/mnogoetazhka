(() => {
const TXT = {
  ru: ['С Новым годом! Поздравляю, {name}!', 'От Дедушки Мороза', 'Вы получили первого эксклюзивного питомца и вскоре сможете его выращивать', 'Подарок откроется в 00:00', 'Подарок открыть может только хозяин квартиры', 'Подарок', 'Не получилось открыть. Обновите страницу.'],
  uk: ['З Новим роком! Вітаю, {name}!', 'Від Дідуся Мороза', 'Ви отримали першого ексклюзивного улюбленця і незабаром зможете його вирощувати', 'Подарунок відкриється о 00:00', 'Відкрити подарунок може лише господар квартири', 'Подарунок', 'Не вдалося відкрити. Оновіть сторінку.'],
  pl: ['Szczęśliwego Nowego Roku! Wszystkiego dobrego, {name}!', 'Od Dziadka Mroza', 'Masz pierwszego ekskluzywnego zwierzaka i wkrótce będzie można go hodować', 'Prezent otworzy się o 00:00', 'Prezent może otworzyć tylko właściciel mieszkania', 'Prezent', 'Nie udało się otworzyć. Odśwież stronę.'],
  es: ['¡Feliz Año Nuevo, {name}!', 'De parte del Abuelo del Frío', 'Has recibido tu primera mascota exclusiva y pronto podrás criarla', 'El regalo se abrirá a las 00:00', 'Solo el dueño del piso puede abrir el regalo', 'Regalo', 'No se pudo abrir. Actualiza la página.'],
  en: ['Happy New Year, {name}!', 'From Grandfather Frost', 'You got your first exclusive pet and will soon be able to raise it', 'The gift opens at 00:00', 'Only the apartment owner can open the gift', 'Gift', 'Could not open it. Refresh the page.']
};
const tx = i => (TXT[lang] || TXT.ru)[i];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const pic = (src, cls) => { const i = el('img', cls); i.src = src; i.alt = ''; i.draggable = false; return i; };
let gifts = [], redraw = null;
const state = async () => { const s = await api('/api/newyear'); gifts = s.gifts; return s; };

function toast(text) {
  document.querySelectorAll('.ny-toast').forEach(x => x.remove());
  const d = el('div', 'ny-toast', text); document.body.append(d); setTimeout(() => d.remove(), 2500);
}
function fireworks() {
  const c = el('canvas', 'ny-fire'); document.body.append(c);
  const w = c.width = innerWidth, h = c.height = innerHeight, x = c.getContext('2d'), p = [];
  for (let b = 0; b < 12; b++) {
    const cx = Math.random() * w, cy = Math.random() * h * .8, hue = Math.random() * 360, born = b * 110;
    for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 160; p.push({ cx, cy, born, hue, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
  }
  const t0 = performance.now();
  (function step(now) {
    const ms = now - t0; x.clearRect(0, 0, w, h);
    p.forEach(q => {
      const s = (ms - q.born) / 1000; if (s < 0 || s > .9) return;
      x.fillStyle = `hsla(${q.hue},95%,65%,${1 - s / .9})`;
      x.beginPath(); x.arc(q.cx + q.vx * s, q.cy + q.vy * s + 60 * s * s, 3, 0, 6.3); x.fill();
    });
    if (ms < 2200) requestAnimationFrame(step); else c.remove();
  })(t0);
}
function showCard(id) {
  const back = el('div', 'ny-modal'), card = el('div', 'card ny-card');
  const x = el('button', 'close', '×'), h = el('h2'), from = el('p', 'meta'), note = el('p');
  const done = () => { back.remove(); redraw = null; };
  x.onclick = done; back.onclick = e => { if (e.target === back) done(); };
  card.append(x, h, from, pic('newyear/gift.png', 'ny-box'), pic('decor/dragon.png', 'ny-pet'), note);
  back.append(card); document.body.append(back);
  redraw = () => { h.textContent = tx(0).replace('{name}', () => dn(apartments[id] && apartments[id].name)); from.textContent = tx(1); note.textContent = tx(2); };
  redraw();
}
document.addEventListener('langchange', () => redraw && redraw());

const enter = enterRoom;
enterRoom = function (id, a, mine) {
  enter(id, a, mine);
  const room = scene.firstElementChild;
  state().then(s => {
    if (!s.tree || scene.firstElementChild !== room) return;
    const box = el('div', 'ny'); box.append(pic('newyear/tree.png', 'ny-tree'));
    const got = gifts.includes(id);
    if (got || s.early || s.canOpen) {
      const g = el('button', 'ny-gift'); g.type = 'button'; g.title = tx(5); g.append(pic('newyear/gift.png'));
      g.onclick = async () => {
        if (!mine) return toast(tx(4));
        if (gifts.includes(id)) return showCard(id);
        try {
          const r = await api(`/api/newyear/${id}`, { method: 'POST', headers: { 'x-token': keys[id] || '' } });
          a.room = r.room; if (apartments[id]) apartments[id].room = r.room;
          gifts.push(id); openApartment(id); fireworks(); setTimeout(() => showCard(id), 2000);
        } catch (e) { toast(e.code === 'early' ? tx(3) : tx(6)); }
      };
      box.append(g);
    }
    scene.append(box);
  }).catch(() => {});
};

// дракона в списке мебели видит только тот, кто открыл подарок
const deco0 = openDeco;
openDeco = function (id, a, svg) {
  const all = decorItems;
  if (!gifts.includes(id)) decorItems = all.filter(d => d.id !== 'dragon');
  try { deco0(id, a, svg); } finally { decorItems = all; }
};
})();
