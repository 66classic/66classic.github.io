/* sound.js　鐘聲與琴聲
   沒有用任何錄音。每個音都是當場算出來的波形，再放進一個小音樂廳的殘響裡。 */
const Sound = (() => {
  /* 一堆慢慢消失的正弦波加起來。parts = [頻率, 音量, 餘音秒數] */
  function render(parts, secs, sr, attack = .003) {
    const n = Math.floor(secs * sr), out = new Float32Array(n);
    for (const [f, a, d] of parts) {
      if (f > sr * .45) continue;
      const w = 2 * Math.PI * f / sr, k = 2 * Math.cos(w), fall = Math.exp(-6.9 / (d * sr)), len = Math.min(n, Math.floor(d * sr * 1.15));
      let y1 = -Math.sin(w), y2 = -Math.sin(2 * w), e = a;
      for (let i = 0; i < len; i++) { const y = k * y1 - y2; y2 = y1; y1 = y; out[i] += y * e; e *= fall; }
    }
    const up = attack * sr, end = n * .06;
    let peak = 0;
    for (let i = 0; i < n; i++) { if (i < up) out[i] *= i / up; if (i > n - end) out[i] *= (n - i) / end; peak = Math.max(peak, Math.abs(out[i])); }
    if (peak) for (let i = 0; i < n; i++) out[i] /= peak;
    return out;
  }

  /* 鐘：嗡鳴、基音、小三度、五度、八度……這個小三度就是鐘聲聽起來憂鬱的原因
     每一章的鐘音高取自那首曲子的主音，材質也不一樣 */
  const TONES = {
    top:      { f: 82.41,  long: 1.25, bright: 1,   beat: .9 },   // 首頁：最大的一口
    no1:      { f: 185.00, long: .75,  bright: 1.5, beat: .5 },   // F♯　十八歲，小而亮
    no2:      { f: 130.81, long: 1.2,  bright: .8,  beat: 1.1 },  // C　  又深又長
    no3:      { f: 146.83, long: .95,  bright: 1.25, beat: .7 },  // D　  硬而清楚
    no4:      { f: 98.00,  long: .7,   bright: .55, beat: 2.4 },  // G　  悶，帶一點打架的顫動
    rhapsody: { f: 220.00, long: 1.1,  bright: 1.3, beat: .4 },   // A　  高而透明
    silence:  { f: 98.00,  long: .06,  bright: .3,  beat: 0 },    // 沉默：敲了也不響
    act3:     { f: 329.63, long: .8,   bright: .7,  beat: .3, far: 1 },   // 鄉下遠處的小鐘
    exile:    { f: 65.41,  long: 1.4,  bright: .35, beat: 1.2, far: 1 }   // 很遠，很低
  };
  const RATIO = [[.5,.62,7.5],[1,.8,5.4],[1.2,.55,4],[1.5,.24,2.8],[2,.72,2.6],[2.5,.24,1.7],[2.67,.2,1.4],[3,.26,1.3],[4,.18,.8],[5.33,.1,.45],[6.7,.06,.3]];
  function bellWave(t, sr) {
    const parts = [];
    RATIO.forEach(([r, a, d], i) => {
      const amp = a * (r > 1.6 ? t.bright : 1), dur = Math.max(.05, d * t.long);
      parts.push([t.f * r, amp, dur]);
      if (t.beat && i < 5) parts.push([t.f * r + t.beat * (.4 + r * .3), amp * .45, dur]);   // 兩個靠很近的頻率，產生「嗡—嗡—」
    });
    return render(parts, Math.min(8.5, Math.max(.35, 7.5 * t.long)), sr);
  }

  /* 琴：弦有硬度，泛音會越來越偏高；低音拖得長，高音收得快 */
  function pianoWave(m, sr) {
    const f = 440 * 2 ** ((m - 69) / 12), B = 3.2e-4 * 2 ** ((m - 60) / 11), T = 7.5 * 2 ** (-(m - 33) / 17), N = Math.min(22, Math.max(2, Math.floor(7500 / f))), parts = [];
    for (let n = 1; n <= N; n++) {
      const fn = n * f * Math.sqrt(1 + B * n * n), a = Math.abs(Math.sin(n * Math.PI / 7.6)) / n ** (1.05 + (m - 21) / 160), d = T / (1 + .34 * (n - 1));
      parts.push([fn, a, d], [fn * 1.00045, a * .6, d * 1.5], [fn, a * .9, d * .18]);          // 三條弦＋敲下去的那一下
    }
    const secs = Math.min(5.5, Math.max(.7, T * 1.1)), w = render(parts, secs, sr, .0018);
    let lp = 0; for (let i = 0; i < sr * .035; i++) { lp += (Math.random() * 2 - 1 - lp) * .22; w[i] += lp * .16 * Math.exp(-i / (sr * .007)); }   // 琴槌的木頭聲
    return w;
  }

  /* 木頭：幾個互不相干的頻率一起響、馬上停，所以聽得出敲擊，聽不出音高。
     三種略有不同，連續按才不會像機器 */
  function woodWave(k, sr) {
    const t = [1, .93, 1.08][k], w = render([[412 * t, 1, .11], [687 * t, .8, .085], [1130 * t, .6, .06], [1846 * t, .38, .04], [2970 * t, .2, .025], [168 * t, .5, .09]], .2, sr, .0006);
    let lp = 0; for (let i = 0; i < sr * .02; i++) { lp += (Math.random() * 2 - 1 - lp) * .5; w[i] += lp * .5 * Math.exp(-i / (sr * .0028)); }
    return w;
  }

  let ctx, dry, wet; const cache = {};
  function start() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 5; limit.connect(ctx.destination);
      const hall = ctx.createConvolver(), n = ctx.sampleRate * 2.4, ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * (.55 - .4 * i / n); d[i] = lp * Math.pow(1 - i / n, 3.2); } }
      hall.buffer = ir;
      dry = ctx.createGain(); wet = ctx.createGain(); wet.gain.value = .5;
      dry.connect(limit); wet.connect(hall).connect(limit);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function play(key, make, vol, room) {
    try {
      start();
      if (!cache[key]) { const w = make(ctx.sampleRate), b = ctx.createBuffer(1, w.length, ctx.sampleRate); b.copyToChannel ? b.copyToChannel(w, 0) : b.getChannelData(0).set(w); cache[key] = b; }
      const s = ctx.createBufferSource(), g = ctx.createGain(), r = ctx.createGain();
      s.buffer = cache[key]; g.gain.value = vol; r.gain.value = room;
      s.connect(g); g.connect(dry); g.connect(r).connect(wet); s.start();
    } catch { /* 沒有聲音也不影響閱讀 */ }
  }
  return {
    waves: { bellWave, pianoWave, woodWave, TONES },
    start: () => { try { start(); } catch {} },
    has: t => t in TONES,
    bell(tone = 'top', vol = .5) { const t = TONES[tone] || TONES.top; play('b' + tone, sr => bellWave(t, sr), vol * (t.far ? .35 : .75), t.far ? 1.6 : .55); },
    piano(m, vol = .5) { play('p' + m, sr => pianoWave(m, sr), vol * .7, .32); },
    thud() { const k = Math.floor(Math.random() * 3); play('thud' + k, sr => woodWave(k, sr), .95, .16); }   // 無聲鍵盤：只有木頭聲
  };
})();
if (typeof module !== 'undefined') module.exports = Sound;
