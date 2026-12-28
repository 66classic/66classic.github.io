/* bell.js　用橫線畫的鐘
   線的粗細照著光影變化，做法跟銅版畫一樣。
   首頁那口有 71 條線（1873–1943），每一章的鐘用他寫完那首曲子的歲數。 */
const BELL_PROFILE = [[0,.13],[.025,.31],[.07,.42],[.2,.485],[.4,.535],[.6,.61],[.75,.72],[.87,.87],[.95,1],[1,.985]];
function bellWidth(t) {                       // t：0 是鐘頂，1 是鐘口
  let i = 1; while (i < BELL_PROFILE.length - 1 && BELL_PROFILE[i][0] < t) i++;
  const [a, ra] = BELL_PROFILE[i-1], [b, rb] = BELL_PROFILE[i], k = (t - a) / (b - a);
  return ra + (rb - ra) * (k * k * (3 - 2 * k) * .35 + k * .65);
}
/* 一條線的外框：上緣走過去，下緣走回來。night：墨底時亮面畫粗線 */
function bellLine(cx, y, r, gap, dark, n = 40, even = false, night = false) {
  const top = [], bot = [];
  for (let j = 0; j <= n; j++) {
    const u = Math.sin((j / n - .5) * Math.PI), x = cx + r * u;
    const lit = Math.max(0, Math.cos(Math.asin(u) + .62)), tone = night ? Math.pow(lit, 1.5) : Math.pow(1 - lit, 1.15);
    const w = gap * dark * (even ? .82 : .1 + .78 * tone) * (.45 + .55 * Math.sqrt(1 - u * u * .98));
    const sag = r * .085 * Math.sqrt(Math.max(0, 1 - u * u));
    top.push([x, y + sag - w / 2]); bot.unshift([x, y + sag + w / 2]);
  }
  return top.concat(bot);
}

const calmBell = matchMedia('(prefers-reduced-motion:reduce)').matches;
class LineBell {
  /* o：lines 線數、mark(i) 亮線、faint(i) 特別細、side 右邊留給標籤的寬度、layout(geo) 排標籤 */
  constructor(cv, o) {
    Object.assign(this, { cv, o, g: cv.getContext('2d'), intro: calmBell ? 1 : 0, amp: 0, t0: 0, hit: .5, px: 0, py: -999, pull: 0, raf: 0, seen: false });
    const css = getComputedStyle(cv); this.fg = css.getPropertyValue('--fg').trim(); this.sig = css.getPropertyValue('--sig').trim(); this.night = this.fg.toUpperCase() === '#F3F1EC';
    cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); this.px = e.clientX - b.left; this.py = e.clientY - b.top; this.wake(); });
    cv.addEventListener('pointerleave', () => { this.py = -999; this.wake(); });
    new ResizeObserver(() => this.size()).observe(cv);
    new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen) this.wake(); }, { threshold: .12 }).observe(cv);
    this.size();
  }
  size() {
    const { cv, o } = this, d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight; if (!W) return;
    cv.width = W * d; cv.height = H * d; this.g.setTransform(d, 0, 0, d, 0, 0);
    const side = o.side ? o.side(W) : 0, R = Math.min((W - side - 18) / 2, (H - 12) / 2.34), hb = R * 1.98;
    Object.assign(this, { W, H, R, hb, gap: hb / (o.lines - 1), cx: o.side ? (W - side - 18) / 2 : W / 2, top: (o.hang ? 6 : (H - R * 2.32) / 2) + R * .14 });
    this.edge = o.side ? Math.min(this.cx + R + 22, W - side) : 0;
    o.layout?.(this); this.draw(performance.now());
  }
  draw(now) {
    const { g, o, W, H, R, hb, gap, cx, top, intro, pull, px, py } = this, s = (now - this.t0) / 1000, A = this.amp * Math.exp(-s * .95), n = o.lines - 1;
    g.clearRect(0, 0, W, H); g.strokeStyle = g.fillStyle = this.fg; g.lineWidth = 1.5;
    if (intro > .05) for (const k of [-1, 0, 1]) { g.beginPath(); g.ellipse(cx + k * R * .085, top - R * .045, R * .055, R * .075, 0, 0, 7); g.stroke(); }
    for (let i = 0; i <= n; i++) {
      const t = i / n, on = Math.min(1, Math.max(0, intro * 1.7 - t * .7)); if (!on) continue;
      const y = top + i * gap, near = Math.exp(-(((y - py) / (R * .16)) ** 2)) * pull, focus = .35 + .65 * Math.exp(-(((t - this.hit) / .3) ** 2)) + t * .3;
      const x = cx + A * Math.sin(s * 15 - i * 21 / n) * focus + near * (px - cx) * .12, mark = o.mark?.(i), e = 1 - (1 - on) ** 3, r = R * bellWidth(t) * e * (1 + near * .05);
      const P = bellLine(x, y, r, gap, o.faint?.(i) ? .1 : 1, 40, mark, this.night);
      g.fillStyle = mark ? this.sig : this.fg;
      g.beginPath(); P.forEach((q, k) => k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.fill();
      if (mark && o.side) g.fillRect(x + r + 4, y - .5, Math.max(0, (this.edge - x - r - 4) * e), 1);
    }
    const k = Math.max(0, intro * 2 - 1);
    if (k) { g.fillStyle = this.fg; g.beginPath(); g.ellipse(cx - A * 1.6 * Math.sin(s * 5), top + hb + R * .1, R * .088 * k, R * .066 * k, -.35, 0, 7); g.fill(); }   // 鐘舌：一顆音符頭
    return A > .15 || pull > .01 || intro < 1;
  }
  loop(now) {
    this.raf = 0; this.born ??= now;
    if (this.intro < 1) this.intro = Math.min(1, (now - this.born) / 1700);
    this.pull += ((this.py > -900 ? 1 : 0) - this.pull) * .12;
    if (this.draw(now) && this.seen) this.wake();
  }
  wake() { if (!this.raf && !calmBell && this.seen) this.raf = requestAnimationFrame(t => this.loop(t)); }
  at(e) { const b = this.cv.getBoundingClientRect(); return (e.clientY - b.top - this.top - this.R * .05) / this.gap; }          // 點到第幾條線
  strike(hit = .5) { this.hit = hit; this.amp = Math.min(26, this.R * .075); this.t0 = performance.now(); this.wake(); }
}

if (typeof document !== 'undefined') {
  /* 首頁 */
  const fig = document.querySelector('.bell'), labels = [...fig.querySelectorAll('.bell-l a')], WORKS = labels.map(a => +a.dataset.year);
  const big = new LineBell(fig.querySelector('canvas'), {
    lines: 71, hang: true, mark: i => WORKS.includes(1873 + i), faint: i => i === 25 || i === 26, side: w => w < 520 ? 104 : 126,
    layout: b => labels.forEach((a, i) => a.style.cssText = `left:${b.edge}px;top:${b.top + (WORKS[i] - 1873) * b.gap}px;visibility:visible`)
  });
  const ring = (tone, hit) => { Sound.bell(tone, .62); big.strike(hit); document.dispatchEvent(new CustomEvent('toll')); };
  big.cv.addEventListener('click', e => {
    const i = big.at(e), k = WORKS.findIndex(y => Math.abs(y - 1873 - i) < Math.max(1.6, 9 / big.gap));
    k < 0 ? ring('top', .6) : ring(labels[k].dataset.tone, (WORKS[k] - 1873) / 70);
  });
  document.getElementById('strike').addEventListener('click', () => ring('top', .6));

  /* 各章的鐘 */
  document.querySelectorAll('.cbell').forEach(btn => {
    const n = +btn.dataset.lines, b = new LineBell(btn.querySelector('canvas'), { lines: n, mark: i => i === n - 1 });
    btn.addEventListener('click', () => { Sound.bell(btn.dataset.tone, .62); b.strike(.7); document.dispatchEvent(new CustomEvent('toll')); });
    btn.ring = () => b.strike(.7);
  });
}
