/* main.js　導覽、照片替換、圖解放大 */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const swap = fn => document.startViewTransition && !calm ? document.startViewTransition(fn) : (fn(), null);

/* 1. 導覽列：底色跟著區塊換，標誌一段一段亮，小鍵盤按住目前的章節 */
const bar = document.querySelector('.bar'), menu = document.querySelector('.menu'), links = [...document.querySelectorAll('.keys a,.kb .w')], IDS = links.map(a => a.hash.slice(1));
const sections = [...document.querySelectorAll('section[data-ground]')], mark = bar.querySelector('.mark'), bands = [...mark.querySelectorAll('g[class^=s]')], WORK = ['no1', 'no2', 'no3', 'no4', 'rhapsody'];
let queued = false, chapter = '', soundOn = false, hovered = -9999;
const ringLogo = () => { if (calm) return; mark.classList.remove('ring'); void mark.getBoundingClientRect(); mark.classList.add('ring'); };
function where() {
  queued = false;
  const now = sections.filter(s => s.getBoundingClientRect().top <= 90).pop() || sections[0];
  const flipped = now.id === 'exile' ? now.getBoundingClientRect().bottom < innerHeight * 1.2 : true;
  bar.dataset.ground = flipped ? now.dataset.ground : 'paper';
  let cur = ''; for (const s of sections) { if (IDS.includes(s.id)) cur = s.id; if (s === now) break; }
  if (now.id === 'top') cur = 'top';
  const past = sections.indexOf(now); bands.forEach((g, i) => g.classList.toggle('lit', sections.findIndex(s => s.id === WORK[i]) <= past));
  links.forEach(a => a.hash.slice(1) === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (cur !== chapter) { const first = !chapter; chapter = cur; if (!first) { ringLogo(); if (soundOn && Sound.has(cur)) { Sound.bell(cur, .34); document.querySelector(`#${cur} .cbell`)?.ring?.(); } } }
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(where); } }, { passive: true });
where();
document.addEventListener('toll', ringLogo);

/* 章節鐘聲開關：預設關，打開後走進哪一章就敲哪一章的鐘 */
const snd = document.querySelector('.snd');
snd.addEventListener('click', () => { soundOn = !soundOn; snd.setAttribute('aria-pressed', soundOn); if (soundOn) { Sound.bell(Sound.has(chapter) ? chapter : 'top', .34); ringLogo(); } });

/* 2. 換章：整頁刷過去，不用捲一大段 */
function goTo(hash) {
  const to = document.querySelector(hash); if (!to) return;
  swap(() => { if (menu.open) menu.close(); to.scrollIntoView({ behavior: 'instant', block: 'start' }); ScrollTrigger.update(); where(); });
  history.replaceState(null, '', hash);
}
document.addEventListener('click', e => {
  const a = e.target.closest('.bar a[href^="#"],.bell-l a,.kb .w'); if (!a || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); if (a.dataset.tone) Sound.bell(a.dataset.tone, .5); else if (a.dataset.m && !(performance.now() - hovered < 700)) Sound.piano(+a.dataset.m, .5);
  goTo(a.hash);
});

/* 選單：打開時琴鍵依序落下。滑過一個鍵，上面換成那一章的標題 */
const mt = menu.querySelector('.mt'), mb = mt.querySelector('b'), ms = mt.querySelector('span'), rest = [mb.textContent, ms.textContent];
const say = a => { const t = a ? [a.dataset.en, a.dataset.zh] : rest; if (mb.textContent === t[0]) return; mb.textContent = t[0]; ms.textContent = t[1]; if (!calm) { gsap.fromTo(mb, { fontWeight: 100 }, { fontWeight: 600, duration: .35, ease: 'power2.out', overwrite: true }); } };
document.querySelector('.mbtn').addEventListener('click', () => {
  menu.showModal(); say(null); Sound.start();
  const w = menu.querySelectorAll('.w'), b = menu.querySelectorAll('.b'), wide = innerWidth > 899, from = wide ? { yPercent: -112 } : { xPercent: -104 };
  if (!calm) { gsap.from(w, { ...from, duration: .7, ease: 'expo.out', stagger: .035, clearProps: 'transform' }); gsap.from(b, { ...from, duration: .5, ease: 'expo.out', stagger: .03, delay: .22, clearProps: 'transform' }); gsap.from([mb, ms], { opacity: 0, y: 24, duration: .6, stagger: .06, clearProps: 'transform,opacity' }); }
  if (soundOn) w.forEach((k, i) => setTimeout(() => Sound.piano(+k.dataset.m, .22), i * 45));
});
menu.querySelector('.mclose').addEventListener('click', () => menu.close());
menu.addEventListener('close', () => document.querySelector('.mbtn').focus({ preventScroll: true }));
menu.querySelectorAll('.w').forEach(a => {
  a.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; say(a); if (soundOn) { hovered = performance.now(); Sound.piano(+a.dataset.m, .3); } });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) say(a); });
});
menu.querySelectorAll('.b').forEach(b => b.addEventListener('pointerdown', () => { Sound.piano(+b.dataset.m, .5); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 220); }));

/* 3. 照片：把檔案放進 img/，檔名對了就會取代線刻圖 */
document.querySelectorAll('img[data-photo]').forEach(img => {
  const p = new Image();
  p.onload = () => { img.src = p.src; img.classList.add('is-photo'); const f = img.closest('figure[hidden]'); if (f) { f.hidden = false; if (f.matches('.bust')) { f.closest('section').classList.add('has-photo'); fitAll(); } } ScrollTrigger.refresh(); };
  p.src = img.dataset.photo;
});

/* 4. 敲八下（示意音，由弱到強） */
const tolls = document.querySelector('[data-fig=tolls]'), play = Object.assign(document.createElement('button'), { type: 'button', className: 'btn', textContent: '敲八下' });
tolls.append(play);
let ring = [];
play.addEventListener('click', () => {
  ring.forEach(clearTimeout); tolls.classList.add('ringing');
  const lit = i => tolls.querySelectorAll('.toll').forEach((g, j) => g.classList.toggle('on', j === i));
  ring = Array.from({ length: 8 }, (_, i) => setTimeout(() => { Sound.bell('no2', .05 + .6 * Math.pow(i / 7, 1.4)); lit(i); }, i * 1250));
  ring.push(setTimeout(() => { tolls.classList.remove('ringing'); lit(-1); }, 8 * 1250 + 1200));
});

/* 5. 圖解放大：演講時投影用。← → 換下一張，Esc 關閉 */
const figs = [...document.querySelectorAll('.fig')]; let open = -1, hold;
figs.forEach((f, i) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', className: 'btn zoom', textContent: '放大' });
  b.setAttribute('aria-label', `放大 ${f.querySelector('.no').textContent}`);
  b.addEventListener('click', () => open === i ? stage(-1) : stage(i)); f.append(b);
});
function stage(i) {
  const from = figs[open], to = figs[i];
  if (from) from.style.viewTransitionName = 'stage'; else if (to) to.style.viewTransitionName = 'stage';
  const vt = swap(() => {
    if (from) {
      from.hidePopover?.(); from.removeAttribute('popover'); from.classList.remove('staged'); hold.remove();
      from.querySelector('.zoom').textContent = '放大'; from.style.viewTransitionName = to ? '' : 'stage'; render(from);
    }
    if (to) {
      hold = Object.assign(document.createElement('div'), { style: `height:${to.offsetHeight}px` }); to.before(hold);
      to.classList.add('staged'); if (to.showPopover) { to.setAttribute('popover', 'manual'); to.showPopover(); }
      to.querySelector('.zoom').textContent = '關閉'; to.style.viewTransitionName = 'stage'; render(to); to.querySelector('.zoom').focus();
    }
    document.body.style.overflow = to ? 'hidden' : '';
    open = i;
  });
  const done = () => figs.forEach(f => f.style.viewTransitionName = '');
  vt ? vt.finished.then(done, done) : done();
  if (!to && from) from.querySelector('.zoom').focus({ preventScroll: true });
}
addEventListener('keydown', e => {
  if (open < 0 || menu.open) return;
  if (e.key === 'Escape') { e.preventDefault(); stage(-1); }
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); stage((open + 1) % figs.length); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); stage((open + figs.length - 1) % figs.length); }
});
/* 年表放大時，滾輪也能左右捲 */
const view = document.querySelector('.tl-view');
view.addEventListener('wheel', e => { if (view.closest('.staged') && innerWidth > 767 && !e.deltaX) { e.preventDefault(); view.scrollLeft += e.deltaY; } }, { passive: false });
