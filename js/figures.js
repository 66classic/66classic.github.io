/* figures.js　所有 SVG 圖解
   每張圖是一個函式：吃寬度 W 和字級倍率 s，回傳 [高度, SVG 內容]。
   照容器實際寬度重畫，所以手機上的字不會被縮小。 */
const FIG = {}, at = (a, b) => `style="--a:${a};--b:${b}"`;
const T = (x, y, t, o = {}) => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${(o.z || 14).toFixed(1)}" text-anchor="${o.a || 'start'}" class="${o.c || ''} ${o.t ? 'fd' : ''}" ${o.w ? `font-weight="${o.w}"` : ''} ${o.t ? at(...o.t) : ''}>${t}</text>`;

/* Fig. 03　兩個版本 */
FIG.arc = (W, s) => {
  const h = W < 600 ? 300 : Math.min(W * .38, 520 * s), m = (W < 600 ? 26 : 70 * s), yb = h - 70 * s, X = y => m + (y - 1891) / 26 * (W - 2 * m);
  let o = '';
  for (let i = 9; i >= 1; i--) { const d = i * (W - 2 * m) / 46; o += `<path class="lq dr" ${at(.15 + i * .02, .8)} pathLength="1" stroke-width="1" d="M${X(1891) + d} ${yb}C${X(1891) + d} ${yb - (yb - 14) * 1.3 + d * 1.5} ${X(1917) - d} ${yb - (yb - 14) * 1.3 + d * 1.5} ${X(1917) - d} ${yb}"/>`; }
  o += `<path class="ls dr" ${at(0, .75)} pathLength="1" stroke-width="${4 * s}" d="M${X(1891)} ${yb}C${X(1891)} ${yb - (yb - 14) * 1.3} ${X(1917)} ${yb - (yb - 14) * 1.3} ${X(1917)} ${yb}"/>`;
  o += `<path class="l" stroke-width="1" d="M${X(1891)} ${yb}H${X(1917)}"/>`;
  for (let y = 1891; y <= 1917; y++) o += `<path class="l" stroke-width="1" d="M${X(y)} ${yb}v${y % 5 ? 5 : 9}"/>`;
  const cy = yb - (yb - 14) * .42;
  o += `<rect class="bgf fd" ${at(.5, .8)} x="${W / 2 - 74 * s}" y="${cy - 80 * s}" width="${148 * s}" height="${96 * s}"/>` + T(W / 2, cy, `<tspan class="im" font-size="${104 * s}" font-weight="700">26</tspan><tspan font-size="${19 * s}" font-weight="900" dx="8">年</tspan>`, { a: 'middle', t: [.5, .8] });
  [[1891, '初版', 1], [1901, '第二號', 0], [1909, '第三號', 0], [1917, '改寫版', 1]].forEach(([y, n, k], i) => {
    const a = i === 0 ? 'start' : i === 3 ? 'end' : 'middle', x = X(y) + (i === 0 ? -8 : i === 3 ? 8 : 0);
    o += `<circle class="${k ? 's' : 'k'}" cx="${X(y)}" cy="${yb}" r="${(k ? 8 : 5) * s}"/>` + T(x, yb + 38 * s, y, { a, c: 'im', w: k ? 700 : 400, z: 28 * s }) + T(x, yb + 60 * s, n, { a, z: 14 * s, w: 900, c: k ? '' : 'q' });
  });
  return [h, o];
};

/* Fig. 04　八下鐘聲 */
FIG.tolls = (W, s) => {
  const c = W / 8, Rmax = c * .47, hb = Rmax * 1.98, by = hb + 16, h = by + 112 * s; let o = '';
  for (let i = 0; i < 8; i++) {
    const f = .4 + .6 * i / 7, R = Rmax * f, H = R * 1.98, n = Math.round(12 + 12 * f), gap = H / n; let d = '';
    for (let j = 0; j <= n; j++) { const P = bellLine(c * (i + .5), by - H + j * gap, R * bellWidth(j / n), gap, .22 + .78 * i / 7, 14); d += 'M' + P.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + 'Z'; }
    o += `<g class="toll fd" ${at(i * .1, i * .1 + .18)}><path class="k" d="${d}"/></g>` + T(c * (i + .5), by + 32 * s, i + 1, { a: 'middle', c: 'im', w: 200 + i * 90, z: 26 * s });
  }
  const y = by + 72 * s, x0 = 34 * s, x1 = W - 34 * s;      // 漸強記號
  o += `<path class="ls dr" ${at(.05, .9)} pathLength="1" stroke-width="${2 * s}" d="M${x0} ${y}L${x1} ${y - 10 * s}"/><path class="ls dr" ${at(.05, .9)} pathLength="1" stroke-width="${2 * s}" d="M${x0} ${y}L${x1} ${y + 10 * s}"/>`;
  o += `<text x="0" y="${y + 7 * s}" font-size="${30 * s}" class="im" font-weight="700">pp</text><text x="${W}" y="${y + 7 * s}" text-anchor="end" font-size="${30 * s}" class="im" font-weight="700">ff</text>`;
  o += T(W, y + 38 * s, '第 9 小節，主題進場 →', { a: 'end', z: 14 * s, w: 900, t: [.85, 1] });
  return [h, o];
};

/* Fig. 05、12　順序對照 */
function cross(L, Rr, hi, lt, rt, row) {
  return (W, s) => {
    const n = L.length, big = Math.max(17, 20 * s), lw = Math.max(...L.map(x => x[1].length)) * big + 14, rw = Math.max(...Rr.map(x => x[1].length)) * big + 14 + (Rr[0][2] ? 48 * s : 0);
    const x1 = lw, x2 = W - rw, Y = i => 58 * s + i * row * s, h = Y(n - 1) + 28 * s, m = (x1 + x2) / 2; let o = '';
    o += T(0, 16 * s, lt, { c: 'q', z: 14 * s }) + T(W, 16 * s, rt, { c: 'q', a: 'end', z: 14 * s });
    L.slice().sort((a, b) => (a[0] === hi) - (b[0] === hi)).forEach(l => {
      const i = L.indexOf(l), j = Rr.findIndex(r => r[0] === l[0]), k = l[0] === hi, y = Y(i), z = Y(j);
      o += `<path class="${k ? 'ls' : 'l'} dr" ${at(k ? .3 : .05, k ? .95 : .7)} pathLength="1" stroke-width="${(k ? 6 : 1.5) * s}" d="M${x1} ${y}C${m} ${y} ${m} ${z} ${x2} ${z}"/>`;
      o += T(0, y + big * .36, l[1], { w: k ? 900 : 200, z: big });
      const end = [k ? .85 : .55, k ? 1 : .75];
      o += T(x2 + 14, z + big * .36, Rr[j][1] + (Rr[j][2] ? `<tspan class="im" font-weight="500" font-size="${25 * s}" dx="${8 * s}">${Rr[j][2]}</tspan>` : ''), { w: k ? 900 : 200, z: big, t: end });
    });
    return [h, o];
  };
}
FIG.order = cross([[2, '第二樂章'], [3, '第三樂章'], [1, '第一樂章']], [[1, '第一樂章'], [2, '第二樂章'], [3, '第三樂章']], 1, '寫 Written', '聽 Heard', 64);
FIG.slope = cross([[1, '第一號'], [2, '第二號'], [3, '第三號'], [4, '第四號'], [5, '狂想曲']], [[2, '第二號', 1901], [3, '第三號', 1909], [1, '第一號', 1917], [5, '狂想曲', 1934], [4, '第四號', 1941]], 1, '動筆 Begun', '定稿 Finished', 62);

/* Fig. 06　無聲鍵盤：船身就是鍵盤，海浪每一格重畫 */
FIG.ship = (W, s) => {
  const h = Math.max(290, Math.min(W * .4, 620)), k0 = Math.min(1.5 * s, W / 760, (h - 40) / 330) * (W < 600 ? 1.45 : 1), q = Math.min(k0, W * .84 / 600); let keys = '', o = '';
  for (let i = 1; i < 27; i++) keys += `<path class="l" stroke-width="1.2" d="M${-280 + i * 20.6} 0V96"/>`;
  for (let i = 0; i < 27; i++) keys = `<rect data-m="0" fill="transparent" x="${-280 + i * 20.6}" y="-4" width="20.6" height="102"/>` + keys;
  for (let i = 0; i < 26; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) keys += `<rect class="k" data-m="1" x="${-280 + (i + 1) * 20.6 - 6.5}" y="0" width="13" height="52"/>`;
  let win = ''; for (let i = 0; i < 15; i++) win += `<circle class="k" cx="${-132 + i * 19}" cy="-20" r="3"/>`;
  let smoke = ''; [[-52, 0], [44, 26]].forEach(([x, z]) => { for (let i = 0; i < 6; i++) smoke += `<path class="l" stroke-width="${3.4 - i * .45}" stroke-linecap="round" d="M${x + 24 + i * 15} ${-146 - i * 7}h${54 + i * 17 - z * .5}"/>`; });
  const fun = x => `<path class="bgf l" stroke-width="2.4" style="fill:var(--bg)" d="M${x} -62L${x + 9} -140H${x + 41}L${x + 34} -62Z"/><path class="s" d="M${x + 5.8} -112L${x + 8} -130H${x + 40}L${x + 38.6} -112Z"/>`;
  o += `<g class="sea"></g><g class="boat" data-k="${q}"><g>${smoke}<path class="l" stroke-width="1.4" d="M-206 0V-168M196 0V-156M-206 -162L-284 -6M-206 -162L-150 -40M196 -150L262 -4M196 -150L150 -40M-206 -162L196 -150"/>${fun(-62)}${fun(34)}<path class="l" style="fill:var(--bg)" stroke-width="2.4" d="M-108 -38V-62H126V-38M-150 0V-38H168V0"/>${win}<clipPath id="hull"><path d="M-300 -6L278 0L262 62Q258 96 232 96H-236Q-258 96 -268 66Z"/></clipPath><path style="fill:var(--bg)" d="M-300 -6L278 0L262 62Q258 96 232 96H-236Q-258 96 -268 66Z"/><g clip-path="url(#hull)">${keys}</g><path class="l" stroke-width="3.4" stroke-linejoin="round" d="M-300 -6L278 0L262 62Q258 96 232 96H-236Q-258 96 -268 66Z"/></g></g><g class="sea2"></g>`;
  o += T(0, 28 * s, '← New York', { z: 34 * s, c: 'im', w: 500 }) + T(W, 28 * s, 'Europe', { a: 'end', z: 34 * s, c: 'im', w: 500 });
  o += `<g class="hushed">${T(W / 2, (W < 600 ? 66 : 28) * s, '沒有聲音。', { a: 'middle', z: 24 * s, w: 200 })}</g>`;
  return [h, o];
};
const SVG_NS = 'http://www.w3.org/2000/svg', seaRows = new WeakMap();
function sail(plot, time) {
  const svg = plot.querySelector('svg'); if (!svg) return;
  const W = +svg.dataset.w, h = +svg.dataset.h, p = Math.min(1, Math.max(0, plot.parentNode.classList.contains('staged') ? .5 : ship.p)), y0 = h * .74, n = 11;
  const wave = (i, x) => Math.sin(x / (46 + i * 9) + time * (1.1 - i * .05) + i * 1.9) * (3 + i * .9) + Math.sin(x / 23 + time * .7 + i) * 1.4;
  let rows = seaRows.get(svg);
  if (!rows) {
    rows = [];
    for (let i = 0; i < n; i++) {
      const el = document.createElementNS(SVG_NS, 'path'); el.setAttribute('class', 'l'); el.setAttribute('stroke-width', (1 + i * .32).toFixed(2));
      svg.querySelector(i < 3 ? '.sea' : '.sea2').append(el); rows.push(el);
    }
    seaRows.set(svg, rows);
  }
  for (let i = 0; i < n; i++) { const y = y0 + i * (h - y0) / n + 2; let d = ''; for (let x = 0; x <= W; x += 10) d += (x ? 'L' : 'M') + x + ' ' + (y + wave(i, x)).toFixed(1); rows[i].setAttribute('d', d); }
  const boat = svg.querySelector('.boat'), k = +boat.dataset.k, half = 300 * k, x = W - half - (W - 2 * half) * p;
  boat.setAttribute('transform', `translate(${x.toFixed(1)} ${(y0 - 72 * k + wave(2, x) * .8).toFixed(1)}) rotate(${(Math.sin(time * .8) * 1.1).toFixed(2)}) scale(${k})`);
}
const ship = { p: .5 };

/* Fig. 07　兩個裝飾奏 */
FIG.cadenza = (W, s) => {
  const h = 300 * s, y = h / 2, x0 = W * .16, x1 = W * .84, mx = W / 2; let o = '';
  const path = (d, f) => `M${x0} ${y}C${x0 + (mx - x0) * .5} ${y} ${x0 + (mx - x0) * .3} ${y + d * f} ${mx} ${y + d * f}S${x1 - (x1 - mx) * .5} ${y} ${x1} ${y}`;
  for (let i = 0; i < 9; i++) o += `<path class="l dr" ${at(.05 + i * .02, .6 + i * .02)} pathLength="1" stroke-width="${2.2 * s}" d="${path(-1, (52 + i * 4.6) * s)}"/>`;
  o += `<path class="ls dr" ${at(.4, .9)} pathLength="1" stroke-width="${4 * s}" d="${path(1, 62 * s)}"/>`;
  o += `<path class="l" stroke-width="${2 * s}" d="M0 ${y}H${x0}M${x1} ${y}H${W}"/><circle class="k" cx="${x0}" cy="${y}" r="${6 * s}"/><circle class="k" cx="${x1}" cy="${y}" r="${6 * s}"/>`;
  o += T(mx, y - 108 * s, 'Ossia', { a: 'middle', z: 52 * s, c: 'im', w: 800, t: [.3, .5] }) + T(mx, y - 24 * s, '厚重，先寫', { a: 'middle', z: 15 * s, t: [.35, .55] });
  o += T(mx, y + 40 * s, 'The Short One', { a: 'middle', z: W < 600 ? 27 : 42 * s, c: 'im', w: 300, t: [.65, .85] }) + T(mx, y + 94 * s, '短版：輕快，後寫，他自己彈這個', { a: 'middle', z: 15 * s, t: [.7, .9] });
  o += T(0, y - 12 * s, '第一樂章', { z: 14 * s, c: 'q' }) + T(W, y - 12 * s, '回到樂曲', { a: 'end', z: 14 * s, c: 'q', t: [.8, 1] });
  return [h, o];
};

/* Fig. 08　45 個編號 */
FIG.opus = (W, s) => {
  const y = 104 * s, H = 170 * s, w = W / 45, g = Math.max(2, w * .3); let o = '';
  for (let i = 0; i < 45; i++) { const a = i >= 39; o += `<rect class="${a ? 's' : 'k'} fd" ${at(i / 60, i / 60 + .12)} x="${(i * w).toFixed(1)}" y="${y}" width="${(w - g).toFixed(1)}" height="${H}"/>`; }
  o += T(0, 82 * s, `39`, { c: 'im', w: 300, z: 118 * s }) + T(106 * s, 56 * s, '在俄國', { z: 15 * s, w: 900 }) + T(106 * s, 79 * s, '1890–1917', { z: 14 * s, c: 'num q' });
  o += T(W, 82 * s, `6`, { c: 'im qs', w: 800, z: 118 * s, a: 'end', t: [.6, .85] }) + T(W - 62 * s, 56 * s, '在海外', { z: 15 * s, w: 900, a: 'end', t: [.6, .85] }) + T(W - 62 * s, 79 * s, '1918–1943', { z: 14 * s, c: 'num q', a: 'end', t: [.6, .85] });
  o += T(0, y + H + 24 * s, 'Op. 1', { z: 14 * s, c: 'num q' }) + T(39 * w - g, y + H + 24 * s, 'Op. 39', { z: 14 * s, c: 'num q', a: 'end' }) + T(W, y + H + 24 * s, 'Op. 45', { z: 14 * s, c: 'num q', a: 'end' });
  return [y + H + 32 * s, o];
};

/* Fig. 09　三個版本的小節數 */
FIG.bars = (W, s) => {
  const D = [[1926, 367, 82, 567], [1928, 346, 80, 476], [1941, 313, 77, 434]], side = W > 700, x0 = side ? 90 * s : 0, end = 78 * s, k = (W - x0 - end) / 1016, H = 52 * s, row = (side ? 82 : 98) * s; let o = '';
  D.forEach(([yr, ...m], r) => {
    const y = 34 * s + r * row + (side ? 0 : 34 * s); let x = x0;
    o += T(0, side ? y + H * .72 : y - 9 * s, yr, { c: 'im', w: 500, z: (side ? 38 : 30) * s });
    if (r) o += `<rect class="lq" stroke-dasharray="3 4" x="${x0}" y="${y + .5}" width="${1016 * k}" height="${H - 1}"/>`;      // 被刪掉的長度
    m.forEach((v, i) => {
      const w = v * k; o += `<rect class="${['k', 'lf', 's'][i]} gx" ${at(r * .22 + i * .08, r * .22 + i * .08 + .3)} x="${x}" y="${y}" width="${w - 2}" height="${H}"/>` + T(x + (w - 2) / 2, y + H * .5 + 5 * s, v, { a: 'middle', c: 'num bgf', w: 500, z: Math.max(12, Math.min(16 * s, w * .52)), t: [r * .22 + .25, r * .22 + .4] });
      if (!r) o += T(x + (w - 2) / 2, y - (side ? 9 : 38) * s, ['I', 'II', 'III'][i], { a: 'middle', c: 'num q', z: 14 * s });
      x += w;
    });
    o += T(W, y + H * .72, (m[0] + m[1] + m[2]).toLocaleString('en'), { a: 'end', c: 'im', w: 700, z: 38 * s });
  });
  return [34 * s + 3 * row + (side ? -10 : 12) * s, o];
};

/* Fig. 10　翻轉主題：A–C–B–A–E */
FIG.flip = (W, s) => {
  const N = [0, 3, 2, 0, 7], st = 15 * s, ax = 7 * st + 46 * s, h = ax * 2, m = W < 600 ? 30 : W * .14, X = i => m + i * (W - 2 * m) / 4, Y = n => -n * st, gx = N.map((n, i) => `${i ? 'L' : 'M'}${X(i)} ${Y(n)}`).join('');
  const dots = c => N.map((n, i) => `<circle class="${c}" cx="${X(i)}" cy="${Y(n)}" r="${9 * s}"/>`).join('');
  let o = `<path class="lq" stroke-dasharray="6 6" stroke-width="1.5" d="M0 ${ax}H${W}"/>`;
  o += `<g transform="translate(0 ${ax})"><g class="flip"><path class="ls" stroke-width="${4 * s}" d="${gx}"/>${dots('s')}</g><path class="l" stroke-width="${2 * s}" d="${gx}"/>${dots('k')}`;
  ['A', 'C', 'B', 'A', 'E'].forEach((t, i) => o += T(X(i), Y(N[i]) - 18 * s, t, { a: 'middle', c: 'im', w: 600, z: 32 * s }));
  for (let i = 1; i < 5; i++) { const d = N[i] - N[i - 1], x = (X(i) + X(i - 1)) / 2, y = (Y(N[i]) + Y(N[i - 1])) / 2, f = n => (n > 0 ? '+' : '−') + Math.abs(n), off = i === 4 ? -14 : i === 1 ? -4 : 0;
    o += T(x + off * s, (i === 4 ? y - 4 * s : y - 15 * s), f(d), { a: i === 2 || i === 3 ? 'middle' : 'end', c: 'num q', z: 14 * s }) + T(x + off * s, (i === 4 ? -y + 14 * s : -y + 25 * s), f(-d), { a: i === 2 || i === 3 ? 'middle' : 'end', c: 'num qs', z: 14 * s, t: [.8, 1] }); }
  o += '</g>' + T(0, 16 * s, '帕格尼尼', { z: 15 * s, w: 900 }) + T(0, h - 6 * s, '第 18 變奏', { z: 15 * s, w: 900, c: 'qs', t: [.7, .9] });
  return [h, o];
};

/* Fig. 13　手的距離 */
FIG.hand = (W, s) => {
  const w = W / 14, H = Math.min(w * 3.6, 250 * s), h = H + 122 * s; let o = '';
  for (let i = 0; i < 14; i++) o += `<rect class="bgf l" data-m="${48 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23][i]}" stroke-width="1.5" x="${i * w + .75}" y=".75" width="${w - .5}" height="${H}"/>`;
  for (let i = 0; i < 13; i++) if ([0, 1, 3, 4, 5].includes(i % 7)) o += `<rect class="k" data-m="${49 + [0, 2, 0, 5, 7, 9, 0, 12, 14, 0, 17, 19, 21][i]}" x="${(i + 1) * w - w * .3}" y="0" width="${w * .6}" height="${H * .6}"/>`;
  [[0, 'C'], [7, 'C'], [11, 'G'], [12, 'A']].forEach(([i, t]) => o += T((i + .5) * w, H - 14 * s, t, { a: 'middle', c: 'im nt', w: 600, z: Math.min(34 * s, w * .95) }));
  [[7, '八度 octave', 0], [11, '十二度 twelfth', 0], [12, '十三度 thirteenth', 1]].forEach(([i, t, k], r) => {
    const y = H + (28 + r * 36) * s, a = .5 * w, b = (i + .5) * w, tw = t.length * 10.4 * s + 12;
    o += `<path class="${k ? 'ls' : 'l'} dr" ${at(r * .25, r * .25 + .45)} pathLength="1" stroke-width="${(k ? 4 : 1.5) * s}" d="M${a} ${y}H${b}"/><path class="${k ? 'ls' : 'l'}" stroke-width="1.5" d="M${a} ${y - 7 * s}v${14 * s}M${b} ${y - 7 * s}v${14 * s}"/><rect class="bgf" x="${a + 14 * s}" y="${y - 11 * s}" width="${tw}" height="${22 * s}"/>` + T(a + 19 * s, y + 5 * s, t, { z: 15 * s, w: 900 });
  });
  return [h, o];
};

/* 圖裡的琴鍵可以按：手的圖有聲音，船上的沒有 */
Keys.wire(document.querySelector('#fig-hand .plot'), m => Sound.piano(m, .62));
Keys.wire(document.querySelector('#fig-ship .plot'), (m, t) => { Sound.thud(); const q = t.closest('svg').querySelector('.hushed'); q.classList.add('on'); clearTimeout(q.t); q.t = setTimeout(() => q.classList.remove('on'), 1100); });

/* 畫圖與重畫 */
function render(fig) {
  const plot = fig.querySelector('.plot'), fn = FIG[fig.dataset.fig]; if (!plot || !fn) return;
  const cw = plot.clientWidth; if (!cw) return;
  const room = fig.classList.contains('staged') ? Math.max(180, plot.clientHeight - 8) : Infinity;
  let W = cw, h, inner, s;
  for (let i = 0; i < 6; i++) { s = Math.max(1, Math.min(2.2, W / 960)); [h, inner] = fn(W, s); if (h <= room) break; W *= Math.max(.5, room / h) * .99; }
  const doc = new DOMParser().parseFromString(`<svg xmlns="${SVG_NS}" viewBox="0 0 ${W} ${h}" data-w="${W}" data-h="${h}" style="width:${W}px;height:${h}px;margin-inline:auto" aria-hidden="true">${inner}</svg>`, 'image/svg+xml');
  if (doc.querySelector('parsererror')) return;
  plot.replaceChildren(document.importNode(doc.documentElement, true));
  if (fig.dataset.fig === 'ship') sail(plot, performance.now() / 1000);
}
const plots = document.querySelectorAll('.fig .plot'), widths = new WeakMap();
const drawObs = new ResizeObserver(es => es.forEach(e => { const w = e.contentRect.width; if (widths.get(e.target) !== w) { widths.set(e.target, w); render(e.target.parentNode); } }));
plots.forEach(p => { widths.set(p, p.clientWidth); render(p.parentNode); drawObs.observe(p); });
