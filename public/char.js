/* Персонаж: слои тела, головы, лица и причёски из public/char */
let CHAR = null;
const CH_DEFAULT = { skin: 1, hair: 6, eye: 3, nose: 0, lip: 2 };
async function loadChar() { try { CHAR = await (await fetch('char/char.json')).json(); } catch { CHAR = null; } }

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
  add(hd.f, L.hx, L.hy, hd.w, hd.h, 2);
  const e = CHAR.eyes[c.eye % CHAR.eyes.length], es = .8, ew = e.w * es, eh = e.h * es, ey = L.hy + .66 * L.hh - eh / 2;
  add(e.l, cx - .23 * L.hw - ew / 2, ey, ew, eh, 3);
  add(e.r, cx + .23 * L.hw - ew / 2, ey, ew, eh, 3);
  if (c.nose >= 0 && CHAR.noses[c.nose]) { const n = CHAR.noses[c.nose], s = .55; add(n.f, cx - n.w * s / 2, L.hy + .78 * L.hh - n.h * s / 2, n.w * s, n.h * s, 3); }
  if (c.lip >= 0 && CHAR.lips[c.lip]) { const l = CHAR.lips[c.lip], s = .55; add(l.f, cx - l.w * s / 2, L.hy + .855 * L.hh - l.h * s / 2, l.w * s, l.h * s, 3); }
  const h = CHAR.hair[c.hair % CHAR.hair.length];
  if (h) {
    const hs = 1.15;
    add(h.f, cx - h.cx * hs, L.hy - .11 * L.hh, h.w * hs, h.h * hs, 4);
    if (h.h > 400) box.lastChild.style.cssText += ';-webkit-mask-image:linear-gradient(to bottom,#000 80%,transparent 99%);mask-image:linear-gradient(to bottom,#000 80%,transparent 99%)';
  }
}
