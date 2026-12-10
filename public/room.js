/* Комната: рисуем сценой SVG (вид из угла, как на референсе), цвета берём из переменных */
const ROOM_COLORS = {
  red: '#c23a35', orange: '#e0802a', yellow: '#e8c53c', green: '#3f9d5a', blue: '#4aa8e0',
  navy: '#26386a', violet: '#7b55bd', pink: '#ea8fb5', white: '#ebe8e1', black: '#2a2a30'
};
const WALL_COLORS = { dbrown: '#5b3a2a', lbrown: '#b88a62', white: '#dcd8cf', black: '#2a2c31', mint: '#88c2ab' };
const ROOM_DEFAULT = { bed: 'navy', chair: 'black', wall: 'mint' };

function mixHex(a, b, k) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join('');
}

function applyRoom(el, room) {
  const r = Object.assign({}, ROOM_DEFAULT, room || {});
  const set = (n, c) => {
    el.style.setProperty('--' + n, c);
    el.style.setProperty('--' + n + '-d', mixHex(c, '#000000', .24));
    el.style.setProperty('--' + n + '-l', mixHex(c, '#ffffff', .22));
  };
  set('bed', ROOM_COLORS[r.bed] || ROOM_COLORS.navy);
  set('chair', ROOM_COLORS[r.chair] || ROOM_COLORS.black);
  set('wall', WALL_COLORS[r.wall] || WALL_COLORS.mint);
}

function roomSvg() {
  // доски пола: лучи из точки схода
  const VP = [1170, 75];
  const edge = [];
  for (let y = 345; y <= 500; y += 20) edge.push([0, y]);
  for (let x = 30; x <= 563; x += 34) edge.push([x, 500]);
  const shades = ['#8d4c24', '#84451f', '#94522a', '#7d411e', '#8a4a23'];
  let planks = '', seams = '';
  for (let i = 0; i < edge.length - 1; i++) {
    const a = edge[i], b = edge[i + 1];
    planks += `<polygon points="${a[0]},${a[1]} ${VP[0]},${VP[1]} ${b[0]},${b[1]}" fill="${shades[(i * 7) % shades.length]}"/>`;
    // стыки досок поперёк
    const ox = (i * 53) % 110;
    for (let k = 0; k < 3; k++) {
      const t = (ox + k * 97) % 560 / 560;
      const px = a[0] + (VP[0] - a[0]) * t * .45, py = a[1] + (VP[1] - a[1]) * t * .45;
      const qx = b[0] + (VP[0] - b[0]) * t * .45, qy = b[1] + (VP[1] - b[1]) * t * .45;
      seams += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${qx.toFixed(1)}" y2="${qy.toFixed(1)}"/>`;
    }
  }
  let planksLines = '';
  edge.forEach(e => { planksLines += `<line x1="${e[0]}" y1="${e[1]}" x2="${VP[0]}" y2="${VP[1]}"/>`; });

  let snow = '';
  for (let i = 0; i < 26; i++) {
    const x = 258 + (i * 37) % 80, y = 58 + (i * 53) % 118, r = .7 + (i % 3) * .5;
    snow += `<circle cx="${x}" cy="${y}" r="${r}" style="animation-delay:${-(i % 9) * .7}s"/>`;
  }
  let folds = '';
  for (let i = 1; i < 6; i++) folds += `<line x1="${216 + i * 6}" y1="30" x2="${218 + i * 6}" y2="272"/>`;
  let folds2 = '';
  for (let i = 1; i < 6; i++) folds2 += `<line x1="${340 + i * 6.5}" y1="30" x2="${342 + i * 6.3}" y2="272"/>`;

  return `
<svg class="rm-svg" viewBox="0 0 563 500" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
  <defs>
    <filter id="rmBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
    <filter id="rmBlur2"><feGaussianBlur stdDeviation="2"/></filter>
    <filter id="rmGrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .5 0"/></filter>
    <clipPath id="rmFloorClip"><polygon points="0,345 195,300 563,300 563,500 0,500"/></clipPath>
    <linearGradient id="rmWallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
    <linearGradient id="rmGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1424"/><stop offset="1" stop-color="#22354f"/></linearGradient>
    <linearGradient id="rmScreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a4a78"/><stop offset="1" stop-color="#10213d"/></linearGradient>
    <linearGradient id="rmFloorSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
    <radialGradient id="rmLampHole" cx="510" cy="170" r="280" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000"/><stop offset=".45" stop-color="#333"/><stop offset="1" stop-color="#fff"/></radialGradient>
    <mask id="rmNightMask"><rect width="563" height="500" fill="url(#rmLampHole)"/></mask>
    <radialGradient id="rmLampGlow" cx="510" cy="170" r="240" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset=".4" stop-color="#ffb85a" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
    <radialGradient id="rmVig" cx="50%" cy="48%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <linearGradient id="rmBlanket" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
  </defs>

  <!-- стены -->
  <rect x="195" y="0" width="368" height="300" class="rm-wall"/>
  <rect x="195" y="0" width="368" height="300" fill="url(#rmWallShade)"/>
  <polygon points="0,20 195,0 195,300 0,345" class="rm-wall-side"/>
  <polygon points="0,20 195,0 195,300 0,345" fill="url(#rmWallShade)"/>
  <polygon points="0,20 195,0 563,0 563,14 195,14 0,34" fill="#4a2a1c" opacity=".8"/>
  <polygon points="195,286 563,286 563,300 195,300" fill="#000" opacity=".18"/>
  <polygon points="0,328 195,286 195,300 0,345" fill="#000" opacity=".22"/>
  <line x1="195" y1="0" x2="195" y2="300" stroke="#000" stroke-opacity=".35" stroke-width="2"/>

  <!-- пол -->
  <g clip-path="url(#rmFloorClip)">
    <rect x="0" y="290" width="563" height="220" fill="#8a4a23"/>
    ${planks}
    <g stroke="#2a1206" stroke-opacity=".3" stroke-width="1">${planksLines}</g>
    <g stroke="#2a1206" stroke-opacity=".28" stroke-width="1">${seams}</g>
    <rect x="0" y="290" width="563" height="220" fill="url(#rmFloorSheen)"/>
  </g>

  <!-- окно -->
  <rect x="246" y="46" width="102" height="140" fill="#cfc2a8"/>
  <rect x="252" y="52" width="90" height="124" fill="url(#rmGlass)"/>
  <g class="rm-snow" fill="#fff" opacity=".85">${snow}</g>
  <g stroke="#d9cdb5" stroke-width="3.5"><line x1="297" y1="52" x2="297" y2="176"/><line x1="252" y1="93" x2="342" y2="93"/><line x1="252" y1="134" x2="342" y2="134"/></g>
  <polygon points="252,52 292,52 252,100" fill="#fff" opacity=".05"/>
  <rect x="240" y="184" width="114" height="8" fill="#7a3b25"/>
  <rect x="240" y="192" width="114" height="3" fill="#000" opacity=".25"/>

  <!-- шторы -->
  <line x1="204" y1="30" x2="392" y2="27" stroke="#2b2118" stroke-width="3"/>
  <polygon points="216,28 252,28 250,272 218,272" class="rm-curtain"/>
  <g stroke="#000" stroke-opacity=".18" stroke-width="2">${folds}</g>
  <polygon points="340,27 380,27 378,272 342,272" class="rm-curtain"/>
  <g stroke="#000" stroke-opacity=".18" stroke-width="2">${folds2}</g>

  <!-- тени на полу -->
  <ellipse cx="190" cy="360" rx="190" ry="26" fill="#000" opacity=".4" filter="url(#rmBlur)"/>
  <ellipse cx="452" cy="312" rx="85" ry="10" fill="#000" opacity=".45" filter="url(#rmBlur)"/>
  <ellipse cx="450" cy="316" rx="50" ry="8" fill="#000" opacity=".4" filter="url(#rmBlur2)"/>

  <!-- стол -->
  <rect x="372" y="210" width="176" height="8" fill="#9b3a24"/>
  <rect x="372" y="218" width="176" height="3" fill="#000" opacity=".28"/>
  <rect x="374" y="221" width="6" height="84" fill="#7d2d1b"/>
  <g transform="translate(26 0)"><rect x="468" y="221" width="52" height="84" fill="#8c3320"/>
  <rect x="472" y="228" width="44" height="30" fill="#7a2b19"/><rect x="472" y="262" width="44" height="30" fill="#7a2b19"/>
  <rect x="490" y="241" width="9" height="3" rx="1.5" fill="#d9b680"/><rect x="490" y="275" width="9" height="3" rx="1.5" fill="#d9b680"/></g>
  <rect x="380" y="221" width="114" height="6" fill="#000" opacity=".25"/>
  <!-- системник -->
  <rect x="384" y="240" width="30" height="64" fill="#1c1d22"/>
  <rect x="384" y="240" width="30" height="64" fill="none" stroke="#3a3b44" stroke-width="1"/>
  <rect x="389" y="248" width="20" height="3" fill="#0a0a0d"/><rect x="389" y="255" width="20" height="3" fill="#0a0a0d"/>
  <circle cx="399" cy="283" r="9" fill="#101116" stroke="#2f3140"/><circle cx="399" cy="283" r="2" fill="#6bd8ff" opacity=".9"/>

  <!-- монитор, клавиатура --><g transform="translate(-8 0)">
  <rect x="404" y="200" width="22" height="10" fill="#1b1c21"/>
  <polygon points="396,210 436,210 440,213 392,213" fill="#14151a"/>
  <rect x="386" y="148" width="58" height="46" rx="2" fill="#17181d"/>
  <rect x="389" y="151" width="52" height="38" fill="url(#rmScreen)"/>
  <rect x="393" y="156" width="20" height="2" fill="#8fb4ea" opacity=".6"/><rect x="393" y="161" width="30" height="2" fill="#8fb4ea" opacity=".35"/><rect x="393" y="166" width="14" height="2" fill="#8fb4ea" opacity=".35"/>
  <rect x="392" y="205" width="42" height="5" fill="#101114" transform="skewX(-12) translate(42,0)"/></g>

  <!-- кружка и лампа --><g transform="translate(-20 0)">
  <rect x="459" y="198" width="13" height="12" rx="2" fill="#f1efe9"/>
  <path d="M472 201 q6 0 6 5 t-6 4" stroke="#f1efe9" stroke-width="2.4" fill="none"/>
  <ellipse cx="465.5" cy="198" rx="6.5" ry="2" fill="#7a5532"/>
  <g class="rm-steam" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" fill="none"><path d="M463 194 q-3 -5 0 -9 t0 -8"/><path d="M468 194 q3 -5 0 -9 t0 -8"/></g>
  </g><g transform="translate(29 0)"><ellipse cx="504" cy="209" rx="10" ry="3" fill="#2a2a2f"/>
  <polyline points="504,208 500,180 484,164" stroke="#2f2f35" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <polygon points="468,160 490,152 495,166 476,174" fill="#37383f"/>
  <ellipse cx="482" cy="170" rx="9" ry="5" fill="#fff3c8" transform="rotate(-18 482 170)"/></g>

  <!-- кресло -->
  <g class="rm-chair" transform="translate(28 8)">
    <polygon points="434,278 428,306 438,306 446,282" fill="#17171b"/>
    <polygon points="478,280 492,306 502,306 487,277" fill="#17171b"/>
    <rect x="451" y="282" width="8" height="24" fill="#26262c"/>
    <circle cx="434" cy="309" r="3.2" fill="#0d0d10"/><circle cx="498" cy="309" r="3.2" fill="#0d0d10"/><circle cx="467" cy="312" r="3.2" fill="#0d0d10"/>
    <path d="M410 268 q0 -9 14 -11 l66 4 q14 2 12 12 l-4 6 q-30 6 -78 -1 z" class="rm-chair-fill"/>
    <path d="M410 268 q0 -9 14 -11 l66 4 q14 2 12 12 l-4 6 q-30 6 -78 -1 z" fill="#000" opacity=".18"/>
    <path d="M436 262 q-12 -14 -8 -52 q4 -34 22 -38 q20 -2 30 14 q8 24 4 62 q-4 14 -18 14 z" class="rm-chair-fill"/>
    <path d="M436 262 q-12 -14 -8 -52 q4 -34 22 -38 q4 0 6 0 q-14 18 -14 46 q0 28 8 44 z" fill="#0c0c10" opacity=".55"/>
    <path d="M478 176 q10 10 12 30 q4 28 -4 54 q-6 6 -10 4 q10 -34 6 -64 q-1 -14 -4 -24 z" fill="#0c0c10" opacity=".6"/>
    <rect x="442" y="158" width="38" height="16" rx="8" class="rm-chair-fill"/>
    <rect x="442" y="158" width="38" height="16" rx="8" fill="#000" opacity=".22"/>
    <path d="M444 200 q16 -6 30 0" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>
    <path d="M436 262 q-12 -14 -8 -52" stroke="#fff" stroke-opacity=".2" stroke-width="2" fill="none"/>
    <rect x="410" y="262" width="14" height="5" rx="2.5" fill="#0c0c10"/>
  </g>

  <!-- кровать -->
  <g class="rm-bed-g">
    <!-- изголовье -->
    <polygon points="-20,188 114,157 114,257 -20,288" fill="#d6cfb9"/>
    <g stroke="#000" stroke-opacity=".12" stroke-width="2"><line x1="6" y1="188" x2="6" y2="284"/><line x1="32" y1="182" x2="32" y2="278"/><line x1="58" y1="176" x2="58" y2="272"/><line x1="84" y1="170" x2="84" y2="266"/></g>
    <polygon points="-20,188 114,157 114,164 -20,196" fill="#fff" opacity=".4"/>
    <!-- основание -->
    <polygon points="-20,316 238,410 238,444 -20,350" fill="#3a2a20"/>
    <polygon points="-20,322 238,416 238,424 -20,330" fill="#000" opacity=".18"/>
    <polygon points="238,410 372,379 372,409 238,444" fill="#2b1f17"/>
    <!-- матрас, борта -->
    <polygon points="-20,288 238,382 238,414 -20,320" class="rm-bed-fill"/>
    <polygon points="-20,288 238,382 238,414 -20,320" fill="#000" opacity=".3"/>
    <polygon points="238,382 372,351 372,383 238,414" class="rm-bed-fill"/>
    <polygon points="238,382 372,351 372,383 238,414" fill="#000" opacity=".5"/>
    <!-- верх: простыня -->
    <polygon points="-20,288 114,257 372,351 238,382" fill="#ddd9c6"/>
    <!-- подушки -->
    <g>
      <ellipse cx="22" cy="296" rx="40" ry="17" fill="#eceadb" transform="rotate(-13 22 296)"/>
      <ellipse cx="78" cy="283" rx="40" ry="17" fill="#f1eee0" transform="rotate(-13 78 283)"/>
      <ellipse cx="134" cy="270" rx="38" ry="16" fill="#e8e5d4" transform="rotate(-13 134 270)"/>
      <g fill="none" stroke="#000" stroke-opacity=".12"><ellipse cx="22" cy="296" rx="40" ry="17" transform="rotate(-13 22 296)"/><ellipse cx="78" cy="283" rx="40" ry="17" transform="rotate(-13 78 283)"/><ellipse cx="134" cy="270" rx="38" ry="16" transform="rotate(-13 134 270)"/></g>
    </g>
    <!-- одеяло -->
    <path d="M44 342 Q120 286 244 300 Q320 318 372 351 L238 382 Q150 360 44 342 Z" fill="none"/>
    <polygon points="37,309 171,278 372,351 238,382" class="rm-bed-fill"/>
    <polygon points="37,309 171,278 372,351 238,382" fill="url(#rmBlanket)"/>
    <polygon points="37,309 171,278 183,282 50,314" fill="#fff" opacity=".22"/>
    <g stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round">
      <path d="M130 332 q50 4 104 28"/><path d="M180 316 q60 4 120 24"/><path d="M100 330 q20 -14 50 -26"/>
    </g>
    <g stroke="#fff" stroke-opacity=".2" stroke-width="2" fill="none" stroke-linecap="round"><path d="M150 312 q60 8 130 30"/><path d="M96 326 q40 -2 90 20"/></g>
  </g>

  <!-- ночь и свет лампы -->
  <rect width="563" height="500" fill="#050a1c" opacity=".7" mask="url(#rmNightMask)"/>
  <rect width="563" height="500" fill="#16264a" opacity=".16"/>
  <rect width="563" height="500" fill="url(#rmLampGlow)" style="mix-blend-mode:screen"/>
  <circle cx="297" cy="115" r="70" fill="#7aa3d8" opacity=".07" filter="url(#rmBlur)"/>
  <rect width="563" height="500" fill="url(#rmVig)"/>
  <rect width="563" height="500" filter="url(#rmGrain)" opacity=".12"/>
</svg>`;
}
