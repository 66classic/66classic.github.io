/* piano.js　可以彈的鋼琴
   從上方看的平台鋼琴。桌機 88 鍵，平板四個八度，手機兩個八度，琴鍵才夠大。
   按下一個鍵，對應的弦會震。 */
const Keys = {
  black: m => [1, 3, 6, 8, 10].includes(m % 12),
  /* 任何畫了 data-m 的元素都能按：按住滑過去就是刮奏 */
  wire(el, play) {
    const held = new Map();
    const hit = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-m]'); return t && el.contains(t) ? t : null; };
    const press = (id, t) => { const old = held.get(id); if (old === t) return; old?.classList.remove('on'); held.set(id, t); if (t) { t.classList.add('on'); play(+t.dataset.m, t); } };
    el.addEventListener('pointerdown', e => { const t = hit(e); if (t) press(e.pointerId, t); });
    el.addEventListener('pointermove', e => { if (held.has(e.pointerId) && e.pointerType === 'mouse') press(e.pointerId, hit(e)); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => el.addEventListener(k, e => { held.get(e.pointerId)?.classList.remove('on'); held.delete(e.pointerId); }));
  }
};
(() => {
  const box = document.querySelector('.live'), cv = box.querySelector('canvas'), pad = box.querySelector('.live-k'), g = cv.getContext('2d'), base = document.createElement('canvas'), bg = base.getContext('2d');
  const INK = '#161616', SIG = '#1F6B52', PAPER = '#F3F1EC', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, K, d, lo, hi, keys = [], ww, run = 0; const vib = new Map(), down = new Map();
  /* 弦長：左邊低音長，右邊高音短，中間是平台鋼琴的弧線 */
  const tall = t => .34 + .62 / (1 + Math.exp((t - .47) * 10.5));

  function size() {
    const w = cv.parentNode.clientWidth; if (!w || w === W) return; W = w; d = Math.min(devicePixelRatio || 1, 2);
    [lo, hi] = W < 560 ? [48, 72] : W < 1000 ? [36, 84] : [21, 108];
    K = W < 560 ? 158 : W < 1000 ? 150 : 172; H = Math.round(W < 560 ? W * 1.2 : W < 1000 ? W * .86 : Math.min(W * .62, 820));
    cv.style.height = H + 'px'; pad.style.height = K + 'px'; [cv, base].forEach(c => { c.width = W * d; c.height = H * d; }); g.setTransform(d, 0, 0, d, 0, 0); bg.setTransform(d, 0, 0, d, 0, 0);
    let n = 0; for (let m = lo; m <= hi; m++) if (!Keys.black(m)) n++;
    ww = (W - 3) / n; keys = []; let i = 0;
    for (let m = lo; m <= hi; m++) { const b = Keys.black(m); keys.push({ m, b, x: 1.5 + (b ? i * ww - ww * .3 : i * ww), w: b ? ww * .6 : ww }); if (!b) i++; }
    const S = H - K - 16, gap = (W - 28) / keys.length;
    keys.forEach((k, j) => { const t = (j + .5) / keys.length; k.t = t; k.sx = 14 + (j + .5) * gap; k.gap = gap; k.y1 = S; k.y0 = S - S * tall(t) + 14; });
    paint();
  }
  function string(c, k, dx, color) {      // 一條弦：粗細像版畫的線，中間跟著 dx 彎
    const N = 34, L = [], R = []; c.fillStyle = color;
    for (let j = 0; j <= N; j++) {
      const v = j / N, y = k.y1 + (k.y0 - k.y1) * v, sheen = .5 + .5 * Math.sin(v * 6.6 * (tall(k.t)) + 2.2 + k.t * 3.2);
      let w = Math.min(k.gap, 15) * (.13 + .62 * (1 - k.t) ** .7 * sheen + .15 * sheen) * (.25 + .75 * Math.min(1, (1 - v) * N / 2.4) ** .5);
      if (color === SIG) w = Math.max(w, 2.6);
      const x = k.sx + dx * Math.sin(Math.PI * v); L.push([x - w / 2, y]); R.unshift([x + w / 2, y]);
    }
    c.beginPath(); L.concat(R).forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
  }
  function paint() {
    bg.clearRect(0, 0, W, H); keys.forEach(k => string(bg, k, 0, INK));
    const S = H - K - 16; bg.strokeStyle = INK; bg.lineWidth = 2.4; bg.lineJoin = 'round'; bg.beginPath(); bg.moveTo(1.5, H - K); bg.lineTo(1.5, S - S * tall(0) - 2);
    for (let j = 0; j <= 60; j++) bg.lineTo(1.5 + (W - 3) * j / 60, S - S * tall(j / 60) - 2);
    bg.lineTo(W - 1.5, H - K); bg.stroke(); draw(performance.now());
  }
  function draw(now) {
    g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0, W, H); let busy = false;
    vib.forEach((v, k) => {
      const s = (now - v) / 1000, a = Math.min(k.gap * .9, 13) * Math.exp(-s * 1.5); if (a < .25 || still) { if (a < .25) vib.delete(k); if (!still) return; }
      g.clearRect(k.sx - k.gap / 2, k.y0 - 1, k.gap, k.y1 - k.y0 + 2);
      string(g, k, still ? 0 : a * Math.sin(s * 46), SIG); busy = true;
    });
    const Y = H - K; g.lineWidth = 1.5; g.strokeStyle = INK; const held = new Set(down.values());
    keys.filter(k => !k.b).forEach(k => { g.fillStyle = held.has(k) ? SIG : PAPER; g.fillRect(k.x, Y, k.w, K - 1.5); g.strokeRect(k.x, Y, k.w, K - 1.5); if (k.m % 12 === 0) { g.fillStyle = held.has(k) ? PAPER : '#5A5855'; g.font = '500 13px "Rach Archivo","Archivo",sans-serif'; g.textAlign = 'center'; g.fillText('C' + (k.m / 12 - 1), k.x + k.w / 2, H - 12); } });
    keys.filter(k => k.b).forEach(k => { g.fillStyle = held.has(k) ? SIG : INK; g.fillRect(k.x, Y, k.w, K * .6 + (held.has(k) ? 3 : 0)); });
    return busy;
  }
  const loop = t => { run = 0; if (draw(t)) go(); }, go = () => run ||= requestAnimationFrame(loop);
  const find = e => { const b = pad.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; if (y < -30 || y > K + 30) return; return (y < K * .6 && keys.find(k => k.b && x >= k.x && x <= k.x + k.w)) || keys.find(k => !k.b && x >= k.x && x < k.x + k.w); };
  function press(id, k) { if (!k || down.get(id) === k) return; down.set(id, k); vib.set(k, performance.now()); Sound.piano(k.m, .62); go(); }
  const lift = id => { down.delete(id); go(); };
  pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); press(e.pointerId, find(e)); });
  pad.addEventListener('pointermove', e => { if (down.has(e.pointerId)) press(e.pointerId, find(e)); });
  ['pointerup', 'pointercancel'].forEach(k => pad.addEventListener(k, e => lift(e.pointerId)));
  /* 電腦鍵盤：A W S E D F T G Y H U J K O L */
  const ROW = 'awsedftgyhujkol'; let near = false;
  new IntersectionObserver(([e]) => near = e.isIntersecting, { threshold: .3 }).observe(cv);
  addEventListener('keydown', e => { const i = ROW.indexOf(e.key.toLowerCase()); if (i < 0 || !near || e.repeat || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open],.staged')) return; press('k' + i, keys.find(k => k.m === 60 + i)); });
  addEventListener('keyup', e => { const i = ROW.indexOf(e.key.toLowerCase()); if (i >= 0) lift('k' + i); });
  new ResizeObserver(size).observe(cv.parentNode); size(); document.fonts?.ready.then(() => draw(performance.now()));
  box.keys = () => keys;
})();
