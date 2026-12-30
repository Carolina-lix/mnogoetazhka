/* Персонаж: слои тела, головы, лица и причёски из public/char */
let CHAR = null;
const CH_DEFAULT = { skin: 1, hair: 6, eye: 3, nose: 0, lip: 2 };
let CLOTH = null, CL_SEL = -1, CL_MAX = 15;
async function loadChar() {
  try { CHAR = await (await fetch('char/char.json')).json(); } catch { CHAR = null; }
  try { CLOTH = await (await fetch('char/cloth.json')).json(); } catch { CLOTH = null; }
}
/* вещь как кусок атласа: background-размеры считаются от размера вещи в атласе */
function clothBg(el, m) {
  const c = CLOTH.cats[m.c];
  el.style.backgroundImage = `url(char/${c.f})`;
  el.style.backgroundSize = (c.w / m.w * 100) + '% auto';
  el.style.backgroundPosition = (c.w > m.w ? m.x / (c.w - m.w) * 100 : 0) + '% ' + (c.h > m.h ? m.y / (c.h - m.h) * 100 : 0) + '%';
}
/* где и каким размером ставится вещь, когда её только надели */
function clothDefault(id, ch) {
  const m = CLOTH.items[id], cat = CLOTH.cats[m.c].id;
  const c = Object.assign({}, CH_DEFAULT, ch), L = charLayout(c);
  const target = { top: 150, outer: 175, bottom: 125, dress: 140 }[cat];
  let k, x = .5, topY;
  if (target) { k = target / m.w; topY = L.by + { top: 28, outer: 22, bottom: 140, dress: 30 }[cat]; }
  else if (cat === 'shoes') {
    k = .8; const pair = m.w > m.h * .9 && m.w > 100; x = pair ? .5 : .5 - .12;
    topY = L.CH - 6 - m.h * k;
  } else { k = .55; topY = L.by + 30; }
  return { i: id, x: x, y: (topY + m.h * k / 2) / L.CH, s: +(m.w * k / L.CW).toFixed(4), r: 0, f: 0 };
}

function charLayout(c) {
  const CW = 460, hw = CHAR.heads[c.skin].w, hh = CHAR.heads[c.skin].h, b = CHAR.bodies[c.skin];
  const hx = (CW - hw) / 2, hy = 24, by = hy + hh - 18, bx = hx + hw / 2 - b.neckX;
  return { CW, CH: Math.round(by + b.h + 2), hx, hy, hw, hh, bx, by };
}

function renderChar(box, ch) {
  box.innerHTML = '';
  if (!CHAR || !ch) return;
  const c = Object.assign({}, CH_DEFAULT, ch);
  c.skin = Math.min(Math.max(c.skin | 0, 0), CHAR.heads.length - 1);
  const L = charLayout(c), cx = L.hx + L.hw / 2;
  box.style.aspectRatio = L.CW + ' / ' + L.CH;
  const add = (file, x, y, w, h, z, mirror) => {
    const i = document.createElement('img');
    i.src = 'char/' + file; i.alt = ''; i.draggable = false;
    i.style.cssText = `left:${x / L.CW * 100}%;top:${y / L.CH * 100}%;width:${w / L.CW * 100}%;z-index:${z}`;
    box.appendChild(i);
  };
  const b = CHAR.bodies[c.skin], hd = CHAR.heads[c.skin];
  add(b.f, L.bx, L.by, b.w, b.h, 1);
  if (CLOTH && Array.isArray(ch.cl)) ch.cl.forEach((v, n) => {
    const m = CLOTH.items[v.i]; if (!m) return;
    const d = document.createElement('div'); d.className = 'cl' + (n === CL_SEL ? ' sel' : ''); d.dataset.ci = n;
    d.style.cssText = `left:${v.x * 100}%;top:${v.y * 100}%;width:${v.s * 100}%;aspect-ratio:${m.w}/${m.h};z-index:${(m.o || CLOTH.cats[m.c].id === 'acc' ? 60 : 10) + n};transform:translate(-50%,-50%) rotate(${v.r || 0}deg) scaleX(${v.f ? -1 : 1})`;
    clothBg(d, m); box.appendChild(d);
  });
  add(hd.f, L.hx, L.hy, hd.w, hd.h, 40);
  const e = CHAR.eyes[c.eye % CHAR.eyes.length], es = .8, ew = e.w * es, eh = e.h * es, ey = L.hy + .66 * L.hh - eh / 2;
  add(e.l, cx - .23 * L.hw - ew / 2, ey, ew, eh, 41);
  add(e.r, cx + .23 * L.hw - ew / 2, ey, ew, eh, 41);
  if (c.nose >= 0 && CHAR.noses[c.nose]) { const n = CHAR.noses[c.nose], s = .55; add(n.f, cx - n.w * s / 2, L.hy + .78 * L.hh - n.h * s / 2, n.w * s, n.h * s, 41); }
  if (c.lip >= 0 && CHAR.lips[c.lip]) { const l = CHAR.lips[c.lip], s = .8; add(l.f, cx - l.w * s / 2, L.hy + .885 * L.hh - l.h * s / 2, l.w * s, l.h * s, 41); }
  const h = CHAR.hair[c.hair % CHAR.hair.length];
  if (h) {
    const hs = h.hs || 1.15;
    add(h.f, cx - h.cx * hs, L.hy + (h.dy !== undefined ? h.dy : -.11 * L.hh), h.w * hs, h.h * hs, 50);
    if (h.h > 400) box.lastChild.style.cssText += ';-webkit-mask-image:linear-gradient(to bottom,#000 80%,transparent 99%);mask-image:linear-gradient(to bottom,#000 80%,transparent 99%)';
  }
}
