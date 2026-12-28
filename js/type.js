/* type.js　英文大字的動態
   1. 大標自動放大到剛好滿一行（手機可以在「|」的位置分成兩行）
   2. 進場時字重像琴槌一樣一個一個敲過去，滑鼠靠近的字母會變粗
   3. 首頁的名字切成橫條，敲鐘時跟著震 */
const quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- 大標 ---- */
const heads = [...document.querySelectorAll('.en')];
function fit(h) {
  const box = getComputedStyle(h.parentNode), W = h.parentNode.clientWidth - parseFloat(box.paddingLeft) - parseFloat(box.paddingRight); if (!(W > 0)) return;
  const L = [...h.querySelectorAll('.l')];
  h.classList.remove('two'); h.style.fontSize = '100px';
  const w = L.map(l => l.getBoundingClientRect().width), one = W / (w.reduce((a, b) => a + b, 0) + (L.length - 1) * 21) * 97, two = L.length > 1 && one < 118;
  h.classList.toggle('two', two);
  h.style.fontSize = Math.min(two ? W / Math.max(...w) * 97 : one, innerHeight * (two ? .27 : .42), 430) + 'px';
}
const HEAD = 500;
if (!quiet) heads.forEach(h => {
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  h.querySelectorAll('.l').forEach(l => {
    const words = l.textContent.split(' ');
    l.textContent = '';
    words.forEach((w, i) => {
      if (i) l.append(' ');
      const wd = document.createElement('span'); wd.className = 'wd'; wd.setAttribute('aria-hidden', 'true');
      [...w].forEach(c => { const ch = document.createElement('i'); ch.className = 'ch'; ch.textContent = c; wd.append(ch); });
      l.append(wd);
    });
  });
});
const fitAll = () => heads.forEach(fit);
fitAll(); document.fonts?.load('500 100px "Rach Imbue"').then(fitAll);
{ let w = innerWidth, h = innerHeight; addEventListener('resize', () => { if (innerWidth !== w || Math.abs(innerHeight - h) > 160) { w = innerWidth; h = innerHeight; fitAll(); fitName(); } }); }

/* 滑鼠靠近：字母變粗，離開就瘦回去 */
if (!quiet && matchMedia('(hover:hover)').matches) heads.forEach(h => {
  const ch = [...h.querySelectorAll('.ch')], w = ch.map(() => HEAD); let x = null, y = 0, run = 0;
  const step = () => {
    run = 0; let busy = false; if (h.dataset.wave) return;
    const pos = x === null ? null : ch.map(c => { const b = c.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.height]; });
    ch.forEach((c, i) => {
      const goal = pos ? HEAD + (900 - HEAD) * Math.exp(-(((pos[i][0] - x) / (pos[i][2] * .42)) ** 2) - (((pos[i][1] - y) / (pos[i][2] * .8)) ** 2)) : HEAD, d = goal - w[i];
      if (Math.abs(d) > 1) { w[i] += d * .18; c.style.fontWeight = w[i].toFixed(0); busy = true; }
    });
    if (busy) run = requestAnimationFrame(step);
  };
  const go = () => run ||= requestAnimationFrame(step);
  h.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; go(); });
  h.addEventListener('pointerleave', () => { x = null; go(); });
});

/* ---- 首頁的名字 ---- */
const nameEl = document.querySelector('.name'), WORD = nameEl.textContent, SLICES = 13;
const mkName = (cls, hidden) => { const e = document.createElement('span'); e.className = cls; if (hidden) e.setAttribute('aria-hidden', 'true'); e.textContent = WORD; return e; };
nameEl.textContent = '';
nameEl.append(mkName('sr', false), ...Array.from({ length: SLICES }, () => mkName('sl', true)));
const sl = [...nameEl.querySelectorAll('.sl')], pos = sl.map(() => 0), vel = sl.map(() => 0);
function fitName() {
  nameEl.style.fontSize = '100px'; const r = document.createRange(); r.selectNodeContents(sl[0]);
  nameEl.style.fontSize = (nameEl.parentNode.clientWidth - 2 * parseFloat(getComputedStyle(nameEl.parentNode).paddingLeft)) / r.getBoundingClientRect().width * 100 + 'px';
  /* 切成橫條。位置對齊螢幕像素，每條縫才會一樣細 */
  const d = devicePixelRatio || 1, H = sl[0].offsetHeight, snap = v => Math.round(v * d) / d, gap = Math.max(1 / d, snap(parseFloat(nameEl.style.fontSize) * .0065));
  sl.forEach((s, i) => { const a = i ? snap(i * H / SLICES) : -60, b = i < SLICES - 1 ? snap((i + 1) * H / SLICES) - gap : H + 60; s.style.clipPath = `inset(${a}px -6% ${H - b}px -6%)`; });
}
fitName(); document.fonts?.load('560 100px "Rach Imbue"').then(fitName);
let nameRun = 0, last = 0;
function spring(now) {
  nameRun = 0; const dt = Math.min(.032, (now - last) / 1000 || .016); last = now; let busy = false;
  pos.forEach((p, i) => { vel[i] += (-190 * p - 3.1 * vel[i]) * dt; pos[i] += vel[i] * dt; if (Math.abs(pos[i]) + Math.abs(vel[i]) * .05 > .12) busy = true; else pos[i] = vel[i] = 0; sl[i].style.transform = pos[i] ? `translate3d(${pos[i].toFixed(2)}px,0,0)` : ''; });
  if (busy) nameRun = requestAnimationFrame(spring);
}
const shake = () => { if (!nameRun) { last = performance.now(); nameRun = requestAnimationFrame(spring); } };
if (!quiet) {
  document.addEventListener('toll', () => sl.forEach((_, i) => setTimeout(() => { vel[i] += (i % 2 ? .75 : 1) * Math.min(520, innerWidth * .42) * (.35 + .65 * i / SLICES); shake(); }, i * 17)));
  nameEl.addEventListener('pointermove', e => { const b = nameEl.getBoundingClientRect(), k = (e.clientY - b.top) / b.height * SLICES; sl.forEach((_, i) => vel[i] += e.movementX * 9 * Math.exp(-(((i - k) / 1.7) ** 2))); shake(); });
}
