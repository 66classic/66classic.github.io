/* motion.js　捲動敘事（GSAP + ScrollTrigger）
   原則：動態只用來說故事。使用者要求減少動態時，這支檔案什麼都不做。 */
gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement, $$ = (q, el = document) => [...el.querySelectorAll(q)];

/* 閱讀進度 */
gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });

gsap.matchMedia().add({ on: '(prefers-reduced-motion:no-preference)', wide: '(prefers-reduced-motion:no-preference) and (min-width:768px)' }, ({ conditions: c }) => {
  if (!c.on) return;
  root.classList.add('mo');
  const stop = [];

  /* 英文大標：字母從線下升起，字重像琴槌敲過去，900 再落回 500 */
  $$('.en').forEach(h => {
    const ch = $$('.ch', h); if (!ch.length) return;
    gsap.set(ch, { yPercent: 112 }); gsap.set($$('.wd', h), { clipPath: 'inset(-6% -20% -4% -20%)' });
    ScrollTrigger.create({ trigger: h, start: 'top 90%', once: true, onEnter() {
      h.dataset.wave = 1; const st = Math.min(.05, .8 / ch.length);
      gsap.timeline({ onComplete() { delete h.dataset.wave; } })
        .fromTo(ch, { fontWeight: 100 }, { yPercent: 0, fontWeight: 900, duration: .75, ease: 'power3.out', stagger: st }, 0)
        .to(ch, { fontWeight: 500, duration: .9, ease: 'power2.inOut', stagger: st }, .5);
    } });
  });
  $$('.zh,.thin').forEach(e => gsap.from(e, { y: 44, opacity: 0, duration: 1.1, ease: 'power3.out', delay: e.matches('.zh') ? .25 : 0, scrollTrigger: { trigger: e, start: 'top 92%', once: true } }));
  /* 首頁的名字：十三條從左右兩邊合起來 */
  if (scrollY < 200) gsap.from('.name .sl', { x: i => (i % 2 ? 1 : -1) * innerWidth * .5, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .035, clearProps: 'transform,opacity' });
  $$('.rv:not(.thin)').forEach(e => gsap.from(e, { y: 34, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } }));

  /* 巨大編號：字重隨捲動從髮絲長到全黑 */
  $$('.giant').forEach(g => gsap.fromTo(g, { '--wt': 100 }, { '--wt': 900, ease: 'none', scrollTrigger: { trigger: g, start: 'top 95%', end: 'bottom 55%', scrub: .5 } }));
  gsap.fromTo('.yr', { fontWeight: 100 }, { fontWeight: 900, ease: 'none', scrollTrigger: { trigger: '.exile', start: 'top 90%', end: 'top top', scrub: .4 } });

  /* 圖解：--p 從 0 跑到 1，CSS 接手畫線 */
  $$('.fig').forEach(f => {
    const kind = f.dataset.fig, plot = f.querySelector('.plot');
    if (kind === 'ship') gsap.fromTo(ship, { p: 0 }, { p: 1, ease: 'none', scrollTrigger: { trigger: plot, start: 'top 90%', end: 'bottom 10%', scrub: 1 } });
    else if (plot) gsap.fromTo(f, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: plot, start: 'top 84%', end: () => `+=${Math.min(innerHeight * .5, plot.offsetHeight * .8 + 120)}`, scrub: .8 } });
  });
  $$('.vars li').forEach((li, i) => gsap.from(li, { scaleY: 0, duration: .7, ease: 'power3.out', delay: (i % 11) * .035, scrollTrigger: { trigger: li.closest('.vars'), start: 'top 82%', once: true } }));

  /* 海浪只在看得見的時候動 */
  const sea = document.querySelector('[data-fig=ship] .plot'); let seaOn = false;
  const seaObs = new IntersectionObserver(([e]) => seaOn = e.isIntersecting); seaObs.observe(sea);
  const tick = t => seaOn && sail(sea, t); gsap.ticker.add(tick); stop.push(() => { gsap.ticker.remove(tick); seaObs.disconnect(); });

  /* 圖片：像印版壓下來一樣展開 */
  $$('.frame').forEach(f => {
    gsap.fromTo(f, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 92%', end: 'top 30%', scrub: .5 } });
    gsap.fromTo(f.firstElementChild, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top 92%', end: 'bottom 40%', scrub: .5 } });
  });

  /* 肖像：71 條線，和首頁那口鐘一樣。線越捲越粗，最後合成一張臉 */
  $$('.bust').forEach(f => {
    const m = f.querySelector('.lines'), s = { q: .16 }, put = () => { m.classList.toggle('on', s.q < .995); m.style.setProperty('--q', s.q.toFixed(3)); }; put();
    gsap.to(s, { q: 1, ease: 'power1.in', onUpdate: put, scrollTrigger: { trigger: f, start: 'top bottom', end: 'top 14%', scrub: .5 } });
    stop.push(() => m.classList.remove('on'));
  });

  /* 年表：往下捲，時間往右走 */
  if (c.wide) {
    const sec = document.querySelector('.tl'), track = sec.querySelector('.tl-track'), dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const fit = () => sec.style.height = dist() + innerHeight + 'px'; fit();
    ScrollTrigger.addEventListener('refreshInit', fit);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
    stop.push(() => { ScrollTrigger.removeEventListener('refreshInit', fit); sec.style.height = ''; });
  }

  /* 沉默：聲音變平，年份走過去，最後又動起來 */
  const cv = document.querySelector('.silence canvas'), g = cv.getContext('2d'), S = { p: 0 }; let W, H, live = false;
  const flakes = Array.from({ length: 64 }, () => ({ x: Math.random(), y: Math.random(), v: .012 + Math.random() * .03, r: .8 + Math.random() * 1.8, w: Math.random() * 6 }));
  const sizeS = () => { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  sizeS(); addEventListener('resize', sizeS);
  const sObs = new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && cv.clientWidth !== W) sizeS(); }); sObs.observe(cv);
  const hush = (t, dt) => {
    if (!live) return; const p = S.p, y = H * .6, loud = Math.max(0, 1 - p / .2), wake = Math.max(0, (p - .82) / .18);
    g.clearRect(0, 0, W, H); g.fillStyle = '#A8A6A1';
    const snow = Math.min(1, p / .15) * (1 - wake); g.globalAlpha = snow;
    flakes.forEach(f => { f.y = (f.y + f.v * Math.min(dt, 60) / 1000) % 1; g.beginPath(); g.arc(f.x * W + Math.sin(t * .5 + f.w) * 14, f.y * H, f.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
    g.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const n = Math.sin(x * .09 + t * 9) * Math.sin(x * .023 - t * 4) * Math.sin(x * .31 + t * 13), e = Math.exp(-Math.pow((x / W - .5) * 2.4, 2));
      g.lineTo(x, y + n * loud * H * .17 + Math.sin(x * .034 - t * 5) * wake * e * H * .09);
    }
    g.strokeStyle = wake > 0 ? '#1F6B52' : '#161616'; g.lineWidth = 1 + 2.4 * Math.max(loud, wake); g.stroke();
  };
  gsap.ticker.add(hush); stop.push(() => { gsap.ticker.remove(hush); sObs.disconnect(); removeEventListener('resize', sizeS); });
  const beats = $$('.beats li'), tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.silence', start: 'top top', end: 'bottom bottom', scrub: .6 } });
  tl.fromTo(S, { p: 0 }, { p: 1, duration: 1 }, 0);
  tl.fromTo('.hush', { '--w': 900 }, { '--w': 100, duration: .22 }, 0).to('.hush', { '--w': 900, duration: .16 }, .83);
  beats.forEach((b, i) => {
    const a = i * .2;
    if (i) tl.fromTo(b, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .05 }, a + .02); else tl.set(b, { autoAlpha: 1 }, 0);
    if (i < beats.length - 1) tl.to(b, { autoAlpha: 0, y: -26, duration: .04 }, a + .16);
  });

  /* 1917：紙面從下往上翻成墨面 */
  const ex = { trigger: '.exile', start: 'top top', end: 'bottom bottom', scrub: .4 };
  gsap.timeline({ scrollTrigger: ex }).fromTo('.face.ink', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: .8 }, .08).to({}, { duration: .12 });

  return () => { root.classList.remove('mo'); stop.forEach(f => f()); };
});
/* 版面高度一變（字體載入、換照片），就重算所有捲動位置 */
let tall = 0, later;
const again = () => { clearTimeout(later); later = setTimeout(() => {
  const h = document.body.offsetHeight; if (h === tall || document.querySelector('.staged')) return;
  ScrollTrigger.refresh(); tall = document.body.offsetHeight;
}, 180); };
new ResizeObserver(again).observe(document.body);
addEventListener('load', again);
