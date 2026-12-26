/* 原始人、採用。の音。外部ファイルは使わず、起動時に音を作り置きして鳴らす。
   効果音は FX、楽器は INST、曲は TUNES に書いてある。 */
window.SND = (() => {
  const SR = 32000, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext, R = (a, b) => a + Math.random() * (b - a);
  let G = null, muted = false, cur = null, want = null, level = 0, rush = 1, dim = 0, bufs = {}, ready = false;
  try { muted = localStorage.getItem('genshi-mute') === '1'; } catch { }

  /* ---------- 音の部品 ---------- */
  let nz; // 使い回す雑音
  function kit(c, out) {
    if (!nz) { nz = new Float32Array(SR * 2); for (let i = 0; i < nz.length; i++) nz[i] = Math.random() * 2 - 1; }
    const nb = c.createBuffer(1, nz.length, SR); nb.getChannelData(0).set(nz);
    const env = (t, d, v, a = .002) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(d, a + .01)); return g; };
    const curve = (p, f, t, d) => { const a = [].concat(f); p.setValueAtTime(a[0], t); a.slice(1).forEach((v, i) => p.exponentialRampToValueAtTime(Math.max(10, v), t + d * (i + 1) / (a.length - 1))); };
    const K = {
      c, out,
      o(t, f, d, v, type = 'sine', x = {}) { // 発振音。f は [始め, 途中…, 終わり]
        const o = c.createOscillator(), g = env(t, d, v, x.a); o.type = type; curve(o.frequency, f, t, x.gd || d); let n = o; if (x.vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = x.vib[0]; q.gain.value = x.vib[1]; l.connect(q).connect(o.detune); l.start(t); l.stop(t + d); }
        if (x.lp) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = x.q || 1; curve(b.frequency, x.lp, t, d); n.connect(b); n = b; } n.connect(g).connect(x.out || out); o.start(t); o.stop(t + d + .02);
      },
      n(t, d, v, f, q = 1, type = 'bandpass', x = {}) { // 雑音
        const s = c.createBufferSource(), b = c.createBiquadFilter(), g = env(t, d, v, x.a); s.buffer = nb; s.loop = true; b.type = type; b.Q.value = q; curve(b.frequency, f, t, d); s.connect(b).connect(g).connect(x.out || out); s.start(t, R(0, 1.5)); s.stop(t + d + .02);
      },
      m(t, f, rs, d, v, x = {}) { rs.forEach((r, i) => f * r < SR * .45 && K.o(t, f * r, d / (1 + i * .55), v / (1 + i * .75), 'sine', x)); }, // 鐘や金属の響き
      grains(t, d, n, v, f0, f1, len = .02, q = 2) { for (let i = 0; i < n; i++) K.n(t + d * Math.random() ** 1.5, R(len * .5, len * 1.6), v * R(.3, 1), R(f0, f1), q); }, // 細かい粒
      drops(t, d, n, v, f0 = 500, f1 = 1500) { for (let i = 0; i < n; i++) { const f = R(f0, f1); K.o(t + R(0, d), [f, f * R(1.5, 2.2)], R(.03, .08), v * R(.4, 1)); } }, // 水の泡
      drive(k = 3) { const w = c.createWaveShaper(), a = new Float32Array(513); for (let i = 0; i < 513; i++) a[i] = Math.tanh((i / 256 - 1) * k) / Math.tanh(k); w.curve = a; w.connect(out); return w; }, // ひずみ
      voice(t, f, d, v, fm, x = {}) { // のどの声。fm は口の形
        const o = c.createOscillator(), g = env(t, d, v, x.a || .03), l = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; curve(o.frequency, f, t, d); l.frequency.value = x.gr || 6; q.gain.value = x.gd || 30; l.connect(q).connect(o.detune); l.start(t); l.stop(t + d);
        fm.forEach(([hz, a, hz2], i) => { const b = c.createBiquadFilter(), e = c.createGain(); b.type = 'bandpass'; b.Q.value = 5 + i * 2; curve(b.frequency, [hz, hz2 || hz], t, d); e.gain.value = a * 2.4; o.connect(b).connect(e).connect(g); }); const lo = c.createBiquadFilter(); lo.type = 'lowpass'; lo.frequency.value = 260; o.connect(lo).connect(g); g.connect(x.out || out); o.start(t); o.stop(t + d + .02);
      }
    }; return K;
  }
  const HO = [[430, 1, 380], [800, .5, 700], [2500, .12]], AH = [[520, .8, 780], [1150, .7, 1250], [2600, .25]], WA = [[380, 1, 760], [780, .7, 1200], [2500, .2]];

  /* ---------- 効果音: [長さ, 音量, 作り方, 種類の数, 響き] ---------- */
  const FX = {
    hit: [.35, .95, k => { const d = k.drive(2.5); k.o(0, [R(170, 200), 60, 42], .24, .9, 'sine', { out: d }); k.n(0, .07, .8, [1400, 350], .8, 'bandpass', { out: d }); k.n(0, .018, .7, 4200, .7, 'highpass'); k.n(.012, .11, .35, [700, 160], .7, 'lowpass'); }, 4],
    clang: [.9, .5, k => { const f = R(250, 420); k.m(0, f, [1, 1.48, 2.09, 2.56, 3.39, 4.08], R(.4, .75), .5); k.n(0, .03, .6, 3600, 1); k.grains(.05, .4, 7, .25, 2500, 6000, .02, 6); }, 4],
    bite: [.4, .8, k => { for (const t of [0, .12]) { k.n(t, .05, .6, [2600, 900], 1.2); k.grains(t, .09, 11, .6, 900, 4200, .012, 2); k.o(t, [260, 90], .06, .5, 'triangle'); } }, 3],
    rub: [.24, .4, k => { k.n(0, .11, .5, [900, 2700], 2.4, 'bandpass', { a: .04 }); k.n(.1, .12, .4, [2500, 1100], 2.4, 'bandpass', { a: .04 }); k.grains(0, .2, 9, .3, 2000, 5000, .008); }, 3],
    toss: [.4, .55, k => { k.n(0, .34, .7, [350, 1900, 600], 1.6, 'bandpass', { a: .1 }); k.o(0, [240, 620], .22, .12, 'sine', { a: .06 }); }, 2],
    boom: [2.6, 1.15, k => { const d = k.drive(3.4); k.o(0, [120, 44, 26], 1.3, 1, 'sine', { out: d, gd: .8 }); k.n(0, 1.5, 1.1, [5200, 700, 110], .5, 'lowpass', { out: d }); k.n(0, .05, 1, 3000, .5, 'highpass'); k.n(.18, 1.9, .4, [420, 70], .6, 'lowpass'); k.grains(.25, 1.7, 34, .25, 700, 4500, .03, 3); for (let i = 0; i < 4; i++) k.m(R(.4, 1.5), R(500, 1300), [1, 1.6, 2.7], .3, .06); }, 3, .35],
    coin: [.8, .42, k => { for (const [t, v] of [[0, 1], [R(.05, .08), .7], [R(.12, .19), .5]]) k.m(t, R(2050, 2900), [1, 1.51, 2.43, 3.2], .42, .3 * v); }, 4, .12],
    pay: [.9, .5, k => { k.n(0, .05, .5, 2600, 1); k.o(0, [180, 90], .07, .4, 'triangle'); k.m(.07, 1976, [1, 2.01, 3.02], .3, .3); k.m(.15, 2637, [1, 2.01, 3.02], .7, .4); k.grains(.1, .4, 9, .14, 4000, 9000, .02, 8); }, 1, .15],
    zap: [.5, .55, k => { const d = k.drive(5); for (let i = 0; i < 9; i++) { const t = i * .045 + R(0, .02); k.o(t, [R(90, 130), R(60, 90)], .045, .4, 'sawtooth', { out: d }); k.n(t, .03, R(.3, .9), R(2200, 7000), 1.5, 'bandpass', { out: d }); } }, 3],
    splash: [.8, .7, k => { k.n(0, .28, .8, [3400, 500], .7, 'lowpass'); k.n(.04, .5, .3, [2400, 5200], .8); k.drops(.05, .5, 13, .28); }, 3, .1],
    ding: [1.6, .5, k => { k.m(0, 2093, [1, 2.0, 2.99, 4.1], 1.3, .5); k.n(0, .01, .4, 6000, 1); }, 1, .2],
    whiz: [.65, .42, k => { k.o(0, [420, 700, 2300], .55, .6, 'triangle', { vib: [9, 35], a: .03 }); k.n(0, .5, .12, [900, 3600], 4, 'bandpass', { a: .1 }); }, 2],
    slip: [.5, .5, k => { k.o(0, [700, 2100], .13, .5, 'triangle', { a: .01 }); k.n(0, .12, .4, [1800, 4800], 5); k.o(.16, [1500, 420], .28, .4, 'triangle', { vib: [14, 60] }); }, 2],
    fall: [.9, .42, k => { k.o(0, [1900, 1100, 260], .82, .6, 'triangle', { vib: [8, 40], a: .03 }); }, 2],
    rocket: [.8, .42, k => { k.n(0, .1, .7, [900, 2600], 1); k.o(.03, [900, 2900], .7, .3, 'sine', { vib: [30, 45], a: .05 }); k.n(.03, .7, .45, [1800, 5200], 3, 'bandpass', { a: .06 }); }, 3],
    burst: [1.5, .8, k => { const d = k.drive(2); k.o(0, [160, 40], .35, .9, 'sine', { out: d }); k.n(0, .3, .8, [3000, 250], .6, 'lowpass', { out: d }); k.grains(.12, 1.2, 46, .5, 3000, 9000, .014, 3); }, 3, .4],
    fizz: [.9, .5, k => { k.o(0, [260, 900], .07, .6); k.n(.03, .8, .7, [3200, 7600, 4200], .9, 'bandpass', { a: .02 }); k.grains(.05, .7, 24, .25, 5000, 11000, .008); }, 2],
    pop: [.35, .6, k => { k.o(0, [260, 1050], .08, .9); k.n(0, .05, .5, [2600, 900], 1); k.m(.05, 1318, [1, 2.4], .2, .12); }, 3],
    ok: [1.7, .72, k => { const h = m => 440 * 2 ** ((m - 69) / 12); [72, 76, 79, 84].forEach((m, i) => { k.m(i * .075, h(m), [1, 3.95], .35, .4); k.o(i * .075, h(m - 12), .12, .16, 'sawtooth', { lp: [2600, 900] }); }); [60, 67, 72, 76, 84].forEach(m => { for (const c of [-.12, .12]) k.o(.32, h(m + c), .85, .1, 'sawtooth', { lp: [600, 3400, 900], a: .02 }); }); k.n(.32, .9, .22, 7000, .5, 'highpass'); k.o(.32, [150, 55], .25, .6); [96, 100, 103, 108].forEach((m, i) => k.m(.42 + i * .06, h(m), [1, 2.7], .5, .07)); }, 1, .22],
    ng: [1.3, .6, k => { [[0, 233, .24], [.27, 220, .24], [.54, 196, .7]].forEach(([t, f, d], i) => { for (const c of [1, 1.007]) k.o(t, i === 2 ? [f, f * .97, f * .8] : f, d, .4, 'sawtooth', { lp: [500, 1500, 400], q: 3, a: .03, vib: i === 2 ? [6, 45] : 0 }); }); }, 1, .12],
    flush: [2.3, .6, k => { k.n(0, .08, .6, 900, 1); k.n(.05, 2, .9, [500, 1300, 260], .8, 'bandpass', { a: .2 }); k.n(.1, 1.8, .5, [2600, 900], .7, 'bandpass', { a: .3 }); k.drops(.5, 1.6, 26, .3, 160, 520); }, 1, .2],
    burp: [.55, .6, k => { const d = k.drive(3); k.voice(0, [88, 105, 62], .48, .9, [[420, 1, 600], [900, .6, 760]], { gr: 27, gd: 280, out: d }); }, 2],
    step: [.13, .22, k => { k.n(0, .05, .8, [R(420, 620), 160], .8, 'lowpass'); k.n(0, .02, .3, R(1500, 2300), 1.5); k.o(0, [110, 60], .05, .5); }, 4],
    land: [.3, .5, k => { k.o(0, [120, 45], .18, .9); k.n(0, .12, .6, [600, 120], .7, 'lowpass'); }, 2],
    slap: [.25, .75, k => { k.n(0, .045, 1, [3400, 1300], .8); k.n(.006, .1, .5, [1100, 500], 1.2); k.o(0, [320, 140], .05, .4); }, 3, .12],
    twinkle: [1.3, .42, k => { [84, 88, 91, 96, 100].forEach((m, i) => k.m(i * .06, 440 * 2 ** ((m - 69) / 12), [1, 2.76], .7, .3)); }, 1, .3],
    found: [.9, .4, k => { [79, 86, 91].forEach((m, i) => k.m(i * .055, 440 * 2 ** ((m - 69) / 12), [1, 3.01], .5, .4)); k.n(.1, .4, .08, 8000, 1, 'highpass'); }, 1, .25],
    drop: [.75, .5, k => { k.o(0, [1100, 210], .32, .5, 'triangle', { a: .01 }); k.o(.34, [150, 330, 130, 260, 160], .38, .7, 'triangle', { lp: 1400 }); }, 1],
    whoosh: [1.4, .7, k => { k.n(0, 1.25, .8, [260, 1300, 380], 1, 'bandpass', { a: .3 }); k.n(0, 1.1, .3, [900, 3200, 1200], 2.5, 'bandpass', { a: .35 }); }, 2],
    gas: [.4, .3, k => { k.n(0, .36, .7, [5200, 7600], 1.2, 'bandpass', { a: .04 }); k.n(0, .3, .3, 2800, 4); }, 3],
    pon: [.35, .7, k => { k.o(0, [210, 1150], .06, 1); k.o(.045, [700, 420], .12, .3); k.n(0, .03, .5, 1700, 1); }, 3, .1],
    piyo: [.32, .4, k => { for (const t of [0, .13]) k.o(t, [2300, 3900, 2900], .09, .6, 'sine', { a: .01 }); }, 3],
    alarm: [1.7, .32, k => { for (let i = 0; i < 6; i++) k.o(i * .27, i % 2 ? [720, 760] : [960, 1010], .26, .5, 'square', { lp: 2600, a: .01 }); }, 1, .15],
    laser: [.45, .5, k => { const d = k.drive(3); k.o(0, [3600, 260], .22, .5, 'sawtooth', { out: d }); k.o(0, [2400, 130], .28, .5, 'square', { out: d, lp: 5000 }); k.n(0, .1, .3, [7000, 1500], 1); }, 3, .15],
    ufo: [2, .38, k => { k.o(0, [420, 980, 520, 1100, 640, 1300], 1.8, .6, 'sine', { vib: [7, 90], a: .2 }); k.o(0, [210, 490, 260, 550, 320, 650], 1.8, .3, 'triangle', { vib: [7, 90], a: .2 }); }, 1, .4],
    rumble: [1.7, .8, k => { const d = k.drive(2); for (let i = 0; i < 6; i++) k.n(i * .22, .42, R(.6, 1), [130, 55], .8, 'lowpass', { a: .06, out: d }); k.o(0, [48, 34], 1.5, .5, 'sine', { a: .2 }); k.grains(0, 1.4, 20, .18, 400, 2600, .03, 4); }, 2],
    power: [1.3, .62, k => { const d = k.drive(3); k.o(0, [70, 140, 560], .85, .5, 'sawtooth', { lp: [200, 4200], out: d, a: .05 }); k.voice(.1, [120, 210], .7, .4, HO, { out: d }); k.o(.86, [190, 40], .4, .9); k.n(.86, .35, .6, [3500, 400], .6, 'lowpass'); }, 1, .2],
    mam: [1.5, .85, k => { const d = k.drive(4); for (const c of [1, 1.013, .5]) k.o(0, [230 * c, 560 * c, 640 * c, 520 * c, 300 * c], 1.3, .34, 'sawtooth', { lp: [900, 3800, 1500], q: 4, a: .06, vib: [23, 70], out: d }); k.n(0, 1.2, .3, [900, 2300, 900], 2, 'bandpass', { a: .1, out: d }); }, 2, .35],
    off: [1.1, .6, k => { k.n(0, .03, .8, 1800, 1); k.o(.02, [420, 180, 34], .95, .5, 'sawtooth', { lp: [1800, 160] }); }, 1, .15],
    bless: [2.8, .5, k => { [60, 67, 72, 76, 79].forEach((m, i) => { const f = 440 * 2 ** ((m - 69) / 12); for (const c of [.996, 1.004]) k.o(i * .06, f * c, 2.5, .12, 'triangle', { a: .5, vib: [5, 9] }); }); [84, 88, 91, 96].forEach((m, i) => k.m(.3 + i * .22, 440 * 2 ** ((m - 69) / 12), [1, 2.76], 1.3, .16)); }, 1, .5],
    ring: [.75, .42, k => { for (let i = 0; i < 14; i++) k.m(i * .042, i % 2 ? 1480 : 1190, [1, 2.71], .12, .4); }, 1, .1],
    splat: [.4, .75, k => { k.n(0, .1, 1, [1500, 250], 1.2); k.n(.03, .2, .5, [500, 1400], 2.5); k.o(0, [220, 80], .09, .6); k.drops(.05, .2, 5, .3, 250, 700); }, 3],
    bell: [1.7, .42, k => { for (let i = 0; i < 9; i++) k.m(i * .13, i % 2 ? 1865 : 1760, [1, 2.4, 3.9, 5.2], .4, .4 * (1 - i * .05)); }, 1, .2],
    pc: [.6, .36, k => { [[0, 988], [.13, 740], [.26, 494]].forEach(([t, f]) => k.o(t, f, .16, .5, 'square', { lp: 2400 })); }, 1],
    roll: [.5, .5, k => { for (let i = 0; i < 7; i++) k.n(i * .06, .06, .6, [420, 260], 1.5, 'lowpass'); k.n(0, .45, .25, [900, 1500], 2, 'bandpass', { a: .06 }); }, 2],
    sneeze: [1.4, .9, k => { const d = k.drive(3); k.voice(0, [170, 300], .5, .5, AH, { a: .25 }); k.n(0, .5, .2, [700, 2600], 2, 'bandpass', { a: .3 }); k.n(.58, .5, 1.1, [2600, 500], .8, 'bandpass', { out: d }); k.voice(.58, [330, 120], .35, .9, WA, { out: d, a: .01 }); }, 1, .3],
    crack: [.5, .7, k => { k.grains(0, .22, 15, 1, 700, 3400, .016, 1.5); k.n(0, .06, .8, [1900, 400], 1); k.o(0, [130, 60], .12, .5); }, 3, .12],
    roar: [1.5, 1, k => { const d = k.drive(4); for (const c of [1, 1.02, .5]) k.voice(0, [105 * c, 215 * c, 235 * c, 170 * c, 82 * c], 1.35, .5, [[430, 1, 700], [850, .7, 1150], [2500, .25]], { gr: 31, gd: 170, a: .07, out: d }); k.n(.04, 1.1, .3, [700, 1500, 500], 1, 'bandpass', { a: .1, out: d }); }, 2, .4],
    dig: [.28, .7, k => { k.grains(0, .12, 12, .7, 500, 2600, .022, 1.5); k.n(0, .14, .8, [900, 260], .9); k.o(0, [140, 60], .1, .6); }, 3],
    scrib: [.16, .34, k => { k.n(0, .07, .7, [1500, 3000], 3, 'bandpass', { a: .02 }); k.n(.07, .07, .6, [2700, 1400], 3, 'bandpass', { a: .02 }); }, 3],
    magic: [1.4, .5, k => { [72, 74, 76, 79, 84, 88].forEach((m, i) => { const f = 440 * 2 ** ((m - 69) / 12); k.m(i * .055, f, [1, 3.98], .6, .32); k.o(i * .055, f / 2, .3, .1, 'triangle'); }); k.n(.1, .9, .1, [4000, 10000], 2, 'bandpass', { a: .3 }); }, 1, .35],
    thunder: [3, 1.1, k => { const d = k.drive(4); k.grains(0, .16, 16, 1, 1500, 7000, .02, .8); k.n(0, .2, 1.2, [6000, 900], .5, 'lowpass', { out: d }); for (const [t, v] of [[.05, 1], [.4, .6], [.8, .45], [1.3, .3]]) k.n(t, 1.4, v, [420, 60], .7, 'lowpass', { a: .05, out: d }); k.o(.03, [70, 30], 1.4, .7); }, 3, .5],
    chant: [1.2, .7, k => { [[0, 147], [.24, 147], [.48, 175], [.72, 147]].forEach(([t, f], i) => { k.voice(t, [f * .92, f], .21, .8, i % 2 ? WA : HO, { a: .02 }); k.o(t, [130, 55], .16, .8); }); }, 1, .25],
    door: [1.5, .42, k => { k.m(0, 880, [1, 2, 3.01], .8, .45); k.m(.26, 698.5, [1, 2, 3.01], 1.1, .45); }, 1, .25],
    point: [.3, .36, k => { k.m(0, 523, [1, 3.95], .24, .7); k.n(0, .008, .25, 3000, 1); }],
    paper: [.55, .45, k => { k.grains(0, .42, 26, .6, 1800, 6500, .03, 1.2); k.n(0, .35, .3, [2600, 4200], 1, 'bandpass', { a: .05 }); }, 3],
    ice: [.7, .42, k => { for (let i = 0; i < 7; i++) k.m(R(0, .35), R(2600, 5200), [1, 1.62], .16, .25); k.n(0, .3, .4, [5000, 8000], 1); }, 3, .15],
    steam: [.7, .45, k => { k.n(0, .62, .8, [3000, 6200, 3800], .8, 'bandpass', { a: .04 }); }, 2],
    oil: [.9, .45, k => { k.n(0, .8, .5, [5200, 3600], .7, 'bandpass', { a: .02 }); k.grains(0, .8, 36, .6, 2500, 8000, .01, 2); }, 2],
    shredr: [.8, .5, k => { const d = k.drive(3); k.o(0, [140, 190, 120], .7, .4, 'sawtooth', { lp: 1500, a: .04, out: d }); k.grains(0, .65, 36, .5, 1500, 5000, .018, 1.5); }, 2],
    seedp: [.08, .3, k => { k.o(0, [520, 190], .05, .8); k.n(0, .02, .5, 1900, 1); }, 3],
    suckp: [.2, .42, k => { k.o(0, [240, 820], .1, .7); k.n(0, .12, .4, [600, 2600], 2); }, 3],
    flame: [.4, .4, k => { k.n(0, .36, .9, [500, 1100, 280], .7, 'bandpass', { a: .08 }); k.grains(0, .3, 6, .4, 1200, 4000, .01); }, 3],
    wind: [.7, .24, k => { k.n(0, .65, .8, [500, 1100, 600], 1.4, 'bandpass', { a: .25 }); }, 3],
    magnet: [.9, .5, k => { k.o(0, [90, 260], .8, .6, 'sawtooth', { lp: [300, 1500], vib: [18, 80], a: .1 }); k.o(0, [180, 520], .8, .3, 'sine', { vib: [18, 80], a: .1 }); }, 1],
    helium: [.45, .4, k => { k.voice(0, [620, 980], .14, .8, WA, { a: .02 }); k.voice(.17, [900, 760], .2, .8, HO, { a: .02 }); }, 2],
    nya: [.7, .5, k => { const u = R(.9, 1.15); k.voice(0, [560 * u, 860 * u, 780 * u, 470 * u], .5, .85, WA, { a: .05 }); }, 3],
    hiss: [.6, .5, k => { k.n(0, .5, .9, [3200, 6400, 4200], .9, 'bandpass', { a: .03 }); k.voice(0, [330, 260], .3, .3, AH, { a: .02 }); }, 2],
    flap: [.12, .28, k => { k.n(0, .04, .9, [1800, 800], 1.2); k.n(.045, .04, .6, [1500, 700], 1.2); }, 3],
    foam: [.24, .24, k => { k.n(0, .21, .7, [2600, 5200], .8, 'bandpass', { a: .03 }); }, 3],
    bonk: [.3, .55, k => { k.m(0, R(620, 760), [1, 1.9, 2.8], .13, .7); k.n(0, .01, .4, 2500, 1); }, 2],
    pins: [1, .75, k => { for (let i = 0; i < 9; i++) k.m(i ? R(.02, .4) : 0, R(700, 1500), [1, 1.7, 2.6], .12, .6 * (1 - i * .07)); k.n(0, .1, .7, [1600, 400], 1); }, 1, .25],
    shut: [.75, .7, k => { for (let i = 0; i < 13; i++) { k.n(i * .042, .035, R(.4, .8), R(1500, 3000), 2); k.m(i * .042, R(380, 520), [1, 2.3, 3.6], .05, .16); } k.n(0, .6, .3, [500, 800], .8, 'bandpass', { a: .1 }); }, 1, .15],
    kakon: [1.1, .8, k => { k.m(0, 430, [1, 2.42, 3.9], .32, 1); k.m(.006, 640, [1, 2.1], .14, .4); k.n(0, .02, .5, 1700, 1.2); k.drops(.12, .8, 7, .1); }, 1, .5], // ししおどし
    ping: [.14, .45, k => { k.m(0, R(1050, 1350), [1, 2.7, 4.1], .05, .9); k.n(0, .007, .5, 3600, 1); }, 4, .1], // ピンポン球
    uta: [1.3, .55, k => { const u = R(.92, 1.08); k.voice(0, [220 * u, 330 * u, 300 * u, 262 * u, 180 * u], 1.05, .9, HO, { a: .05 }); k.voice(.02, [233 * u, 341 * u, 318 * u, 270 * u, 196 * u], 1, .45, WA, { a: .06 }); }, 3, .4], // 音のずれた歌
    pinpon: [1.7, .6, k => { k.m(0, 1046, [1, 2, 3.01], 1, .7); k.m(.32, 830, [1, 2, 3.01], 1.2, .7); }, 2, .5], // 金属探知機
    belt: [.16, .3, k => { k.m(0, R(170, 210), [1, 2.7], .06, .5); k.n(0, .05, .5, [900, 300], .8); }, 4, .07], // ベルトのつなぎ目
    boing: [.8, .8, k => { k.o(0, [90, 420, 160], .6, .8, 'triangle'); k.m(0, 260, [1, 2.4, 3.9], .2, .4); }, 2, .1], // ばね
    jet: [1.9, .7, k => { k.n(0, 1.7, .9, [500, 3200], .5, 'bandpass', { a: .3 }); k.o(0, [220, 1300, 500], 1.7, .16, 'sawtooth', { a: .3 }); k.n(.1, 1.4, .6, [200, 90], .7, 'lowpass', { a: .3 }); }, 2, .6], // ジェット
    fuwa: [1.5, .5, k => { k.o(0, [220, 660, 880], 1.2, .35, 'sine', { a: .2 }); k.o(.1, [330, 990, 1320], 1.1, .2, 'triangle', { a: .25 }); }, 2, .4], // 重力が切れる
    dosun: [1.1, .9, k => { k.o(0, [120, 38], .7, 1, 'sine'); k.n(0, .35, .7, [900, 90], .7, 'lowpass'); k.m(.02, 150, [1, 1.7, 2.6], .25, .4); }, 2, .25], // 全部落ちる
    suu: [.9, .4, k => { k.n(0, .8, .7, [500, 2600], 1.2, 'bandpass', { a: .2 }); }, 3, .3], // 穴に吸い出される
    tushin: [1, .5, k => { [880, 1175, 988, 1568].forEach((f, i) => k.o(i * .13, f, .11, .35, 'square')); k.n(.55, .35, .25, [2600, 1800], 2); }, 2, .3], // 通信機
    slam: [.9, .85, k => { const d = k.drive(2.5); k.o(0, [110, 40], .3, .9, 'sine', { out: d }); k.n(0, .2, .8, [2600, 300], .7, 'lowpass', { out: d }); k.m(0, 190, [1, 1.7, 2.6, 3.9, 5.3], .6, .3); }, 1, .3],
    stamp: [.7, .9, k => { k.o(0, [150, 48], .22, 1); k.n(0, .05, .8, [1500, 400], .8); k.m(0, 210, [1, 2.7], .12, .4); k.n(.1, .1, .15, [800, 2200], 3); }, 1, .3],
    snare: [1.2, .5, k => { for (let i = 0; i < 25; i++) k.n(i * .042, .06, .12 + i * .028, 2300, .5); }, 1, .15], // 辞令の小太鼓
    dodon: [1.1, .85, k => { for (const [t, v] of [[0, .7], [.13, 1]]) { k.o(t, [150, 62, 50], .5, .95 * v); k.n(t, .05, .5 * v, [900, 250], .8); } k.voice(.13, [135, 108], .4, .5, HO, { a: .02 }); }, 1, .35],
    tick: [.1, .34, k => { k.m(0, 1900, [1, 2.4], .04, .7); k.n(0, .006, .5, 4000, 1); }],
    tock: [.1, .34, k => { k.m(0, 1420, [1, 2.4], .04, .7); k.n(0, .006, .5, 3000, 1); }],
    click: [.1, .34, k => { k.m(0, 880, [1, 2.9], .06, .7); k.n(0, .008, .3, 2600, 1); }],
    fall3: [4.6, 1.15, k => { const d = k.drive(3); for (const [t, v] of [[0, 1], [.35, .8], [.8, .9], [1.5, .6], [2.2, .45]]) { k.o(t, [100, 40, 26], 1, .9 * v, 'sine', { out: d }); k.n(t, 1.5, v, [3800, 500, 90], .5, 'lowpass', { out: d }); } k.grains(.1, 3.8, 110, .6, 400, 4200, .045, 2); for (let i = 0; i < 10; i++) k.m(R(.3, 3.6), R(260, 1500), [1, 1.6, 2.8], .4, .16); }, 1, .5],
    // 鳴り続ける音（つなぎ目は loopify でならす）
    rainL: [2.6, .3, k => { k.n(0, 6, .5, 2600, .4, 'bandpass', { a: .001 }); k.grains(0, 2.5, 90, .35, 1800, 7000, .012, 2); k.drops(0, 2.4, 14, .12, 600, 1600); }],
    fireL: [2.6, .34, k => { k.n(0, 6, .4, 420, .5, 'lowpass', { a: .001 }); for (let i = 0; i < 46; i++) k.n(R(0, 2.5), R(.006, .03), R(.2, 1), R(900, 4200), 1.6); }]
  };

  /* ---------- 楽器: [長さ, 音量, 元の高さ(MIDI), 作り方] ---------- */
  const f = m => 440 * 2 ** ((m - 69) / 12);
  const INST = {
    mar: [1, .9, 72, k => { k.o(0, f(72), .8, .8); k.o(0, f(72) * 3.96, .22, .28); k.o(0, f(72) * 9.2, .06, .1); k.n(0, .012, .25, 1800, 1); }],
    gls: [1.4, .7, 84, k => { k.m(0, f(84), [1, 2.76, 5.4], 1.2, .6); }],
    ep: [1.8, .8, 60, k => { k.o(0, f(60), 1.6, .7); k.o(0, f(60) * 2, .9, .16); k.o(0, f(60) * 1.003, 1.5, .25, 'triangle'); k.m(0, f(60) * 7, [1], .18, .12); }],
    bas: [1, 1, 36, k => { k.o(0, f(36), .9, .8, 'triangle', { lp: [900, 260] }); k.o(0, f(36), .8, .6); k.o(0, f(36) * 2, .3, .22, 'sawtooth', { lp: [1500, 200] }); k.n(0, .012, .2, 900, 1); }],
    brs: [.9, .7, 60, k => { for (const c of [.994, 1, 1.006]) k.o(0, f(60) * c, .8, .34, 'sawtooth', { lp: [500, 3300, 1300, 700], q: 1.5, a: .025 }); }],
    org: [1, .6, 60, k => { [[1, .5], [2, .4], [3, .2], [4, .16], [.5, .3]].forEach(([r, v]) => k.o(0, f(60) * r, .95, v, 'sine', { a: .008, vib: [6.5, 8] })); k.n(0, .012, .1, 2500, 1); }],
    flt: [1.3, .8, 72, k => { k.o(0, f(72), 1.2, .7, 'sine', { a: .035, vib: [5.4, 14] }); k.o(0, f(72) * 2, 1, .14, 'sine', { a: .05, vib: [5.4, 14] }); k.o(0, f(72), 1.1, .16, 'triangle', { a: .03, vib: [5.4, 14] }); k.n(0, .07, .16, f(72) * 2, 3, 'bandpass', { a: .02 }); }],
    kik: [.35, 1, 0, k => { k.o(0, [150, 52, 44], .3, 1); k.n(0, .01, .4, 2500, 1); }],
    snr: [.3, .7, 0, k => { k.n(0, .18, .8, 3200, .6); k.o(0, [230, 160], .1, .5, 'triangle'); }],
    rim: [.12, .6, 0, k => { k.m(0, 1650, [1, 1.7], .05, .8); k.n(0, .01, .4, 3500, 1); }],
    hat: [.09, .4, 0, k => { k.n(0, .055, .8, 8500, .8, 'highpass'); }],
    oht: [.35, .4, 0, k => { k.n(0, .28, .7, 7500, .7, 'highpass'); }],
    shk: [.12, .4, 0, k => { k.n(0, .09, .8, 6200, 1.1, 'bandpass', { a: .025 }); }],
    clp: [.3, .6, 0, k => { for (const t of [0, .012, .026]) k.n(t, .03, .8, 1500, 1.1); k.n(.03, .16, .5, 1400, .9); }],
    tlo: [.5, 1, 0, k => { k.o(0, [135, 78, 70], .42, 1); k.n(0, .03, .3, [700, 250], 1); }],
    thi: [.4, .9, 0, k => { k.o(0, [225, 142, 130], .3, 1); k.n(0, .025, .3, [1100, 400], 1); }],
    log: [.35, .8, 60, k => { k.m(0, f(60), [1, 2.4], .2, .9); k.n(0, .012, .35, 1300, 1.5); }],
    tko: [1, 1, 0, k => { k.o(0, [120, 58, 48], .8, 1); k.n(0, .05, .5, [800, 200], .8, 'lowpass'); }],
    uho: [.35, .8, 0, k => { k.voice(0, [130, 165, 120], .28, .9, WA, { a: .02 }); }],
    crs: [1.5, .5, 0, k => { k.n(0, 1.3, .8, 6000, .4, 'highpass'); k.n(0, .5, .4, 3600, .8); }]
  };

  /* ---------- 作り置き ---------- */
  const level0 = (a, v) => { // 一番大きい所の実効音量をそろえてから、決めた音量にする
    const w = SR * .05 | 0; let top = 0, pk = 0, s = 0; for (let i = 0; i < a.length; i++) { s += a[i] * a[i]; if (i >= w) s -= a[i - w] * a[i - w]; if (s > top) top = s; const q = Math.abs(a[i]); if (q > pk) pk = q; } if (!pk) return; const g = Math.min(.3 / Math.sqrt(top / w), .95 / pk) * 1; for (let i = 0; i < a.length; i++) a[i] *= g; const n = Math.min(a.length, SR * .012 | 0); for (let i = 0; i < n; i++) a[a.length - 1 - i] *= i / n; return v;
  };
  async function bake(d, fn, loop) {
    const c = new OAC(1, Math.ceil(d * SR), SR), g = c.createGain(); g.connect(c.destination); fn(kit(c, g)); const b = await new Promise((ok, ng) => { c.oncomplete = e => ok(e.renderedBuffer); const p = c.startRendering(); p && p.catch && p.catch(ng); }), a = b.getChannelData(0); level0(a);
    if (loop) { const n = SR * .5 | 0, L = a.length - n, o = new AudioBuffer({ length: L, numberOfChannels: 1, sampleRate: SR }), e = o.getChannelData(0); for (let i = 0; i < L; i++) e[i] = i < n ? a[i] * Math.sqrt(i / n) + a[L + i] * Math.sqrt(1 - i / n) : a[i]; return o; } return b;
  }
  let baking = null;
  const prepare = () => baking = baking || (async () => {
    if (!OAC) return; for (const k in INST) if (!bufs['i:' + k]) bufs['i:' + k] = [await bake(INST[k][0], INST[k][3])];
    for (const k in FX) { bufs[k] = []; for (let i = 0; i < (FX[k][3] || 1); i++) bufs[k].push(await bake(FX[k][0], FX[k][2], k.endsWith('L'))); } ready = true;
  })().catch(e => { console.warn('音を作れませんでした', String(e && e.stack || e)); });

  /* ---------- 出口 ---------- */
  function graph(c, to = c.destination) { // 効果音と曲を別々に通し、最後に軽く抑えて音割れを防ぐ
    const master = c.createGain(), lim = c.createDynamicsCompressor(), sfx = c.createGain(), mus = c.createGain(), lp = c.createBiquadFilter(), rev = c.createConvolver(), rg = c.createGain(); lim.threshold.value = -14; lim.ratio.value = 7; lim.knee.value = 10; lim.attack.value = .003; lim.release.value = .18; lp.type = 'lowpass'; lp.frequency.value = 15000; sfx.gain.value = .8; mus.gain.value = .34; rg.gain.value = .7;
    const n = c.sampleRate * 1.3 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let q = 0; q < 2; q++) { const a = ir.getChannelData(q); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * (.55 - .4 * i / n); a[i] = y * Math.exp(-i / n * 6.5) * .5; } } rev.buffer = ir;
    sfx.connect(lim); mus.connect(lp).connect(lim); rev.connect(rg).connect(lim); lim.connect(master).connect(to); return { c, master, sfx, mus, lp, rev };
  }
  function shot(g, b, t, v, rate, pan, to, wet, off) { // 1音を鳴らす
    const c = g.c, s = c.createBufferSource(), e = c.createGain(); s.buffer = b; s.playbackRate.value = rate; e.gain.setValueAtTime(v, t); if (off) { e.gain.setValueAtTime(v, t + off); e.gain.linearRampToValueAtTime(.0001, t + off + .07); } s.connect(e); let n = e; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; e.connect(p); n = p; } n.connect(to); if (wet) { const w = c.createGain(); w.gain.value = wet; n.connect(w).connect(g.rev); } s.start(t); if (off) s.stop(t + off + .09); return s;
  }

  /* ---------- 効果音を鳴らす ---------- */
  const last = {}; let live = 0, combo = 0, comboT = 0;
  const GAP = { point: .05, step: .05, foam: .09, gas: .1, coin: .06, zap: .09, boom: .09, thunder: .12, clang: .06 };
  function play(k, x) { // x は店内の横位置（0〜940）。省略すると中央
    if (!G || !bufs[k] || !bufs[k].length || G.c.state !== 'running') return; const t = G.c.currentTime; if (t - (last[k] || -9) < (GAP[k] || .035) || (live > 26 && FX[k][1] < .6)) return; last[k] = t; if (api.heard) api.heard(k, x); let rate = R(.95, 1.055);
    if (k === 'point') { combo = t - comboT < 1.1 ? Math.min(combo + 1, 12) : 0; comboT = t; rate = 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28][combo] / 12); } else if (['ok', 'ng', 'door', 'bless', 'ding', 'ring', 'bell', 'magic', 'found', 'twinkle', 'pay', 'chant', 'tick', 'tock'].includes(k)) rate = 1;
    const b = bufs[k][Math.random() * bufs[k].length | 0], s = shot(G, b, t, FX[k][1] * R(.92, 1.04), rate, typeof x === 'number' ? Math.max(-.7, Math.min(.7, (x - 470) / 620)) : 0, G.sfx, FX[k][4] || .05); live++; s.onended = () => live--;
    if (['boom', 'thunder', 'fall3'].includes(k)) duck(.28, .9); else if (['roar', 'mam', 'ok', 'slam', 'dodon'].includes(k)) duck(.5, .6);
  }
  function duck(v, d) { const t = G.c.currentTime, q = G.mus.gain; q.cancelScheduledValues(t); q.setValueAtTime(q.value, t); q.linearRampToValueAtTime(.34 * v, t + .03); q.setTargetAtTime(.34, t + d * .5, d * .4); if (v < .4) { const l = G.lp.frequency; l.cancelScheduledValues(t); l.setValueAtTime(700, t); l.setTargetAtTime(dim ? 650 : 15000, t + d * .6, .35); } }
  const beds = {};
  function bed(k, on) { // 雨や火の鳴り続ける音
    if (!G || !bufs[k] || !bufs[k].length) return; const b = beds[k], t = G.c.currentTime; if (on && !b) { const s = G.c.createBufferSource(), g = G.c.createGain(); s.buffer = bufs[k][0]; s.loop = true; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(FX[k][1], t + .5); s.connect(g).connect(G.sfx); s.start(t, R(0, 1.5)); beds[k] = { s, g }; } else if (!on && b) { b.g.gain.cancelScheduledValues(t); b.g.gain.setValueAtTime(b.g.gain.value, t); b.g.gain.linearRampToValueAtTime(.0001, t + .5); b.s.stop(t + .55); delete beds[k]; }
  }

  /* ---------- 曲 ----------
     mel は1小節に8つ（8分音符）。「-」はのばす、「.」は休み。sw は跳ね具合。 */
  const TUNES = {
    title: { // タイトル。丸太と太鼓の原始のテーマ
      bpm: 104, sw: .12, lead: ['mar', 'flt'], ch: 'Am Am G Am F G Am Am', mel: ['A4 . C5 D5 . E5 D5 C5', 'A4 . . G4 A4 . . .', 'B4 . D5 E5 . G5 E5 D5', 'C5 . A4 . A4 . . .', 'A5 - G5 E5 . D5 C5 .', 'D5 . E5 G5 - . . .', 'E5 D5 C5 A4 . C5 D5 .', 'A4 . . . A4 . A4 .'],
      bass: [[0, 0, 3], [6, 0, 1], [8, 7, 3], [14, 7, 1]], comp: ['log', [2, 5, 10, 13], .5], dr: { tlo: 'x.....x.x.......', thi: '....x.....x.x...', shk: 'x.x.x.x.x.x.x.x.', uho: '............x...' }, uhoEvery: 4, wet: .22
    },
    shop: { // コンビニ。軽いポップス
      bpm: 122, sw: 0, lead: ['mar', 'flt'], ch: 'C Am F G C Am F/G C F C Dm G F Em Dm/G C', mel: ['E5 G5 . E5 C5 . D5 E5', 'C5 . A4 C5 - . B4 C5', 'A4 C5 . F5 E5 . D5 C5', 'D5 - . B4 G4 . . .', 'E5 G5 . E5 C5 . D5 E5', 'A5 - G5 E5 C5 . E5 G5', 'F5 . E5 D5 B4 . C5 D5', 'C5 - . G4 C5 . . .', 'A5 . A5 G5 F5 . E5 F5', 'G5 . E5 - C5 . . .', 'F5 . F5 E5 D5 . C5 D5', 'B4 . D5 - G5 . . .', 'A5 . A5 B5 C6 . A5 F5', 'G5 . B4 - E5 . . .', 'F5 D5 . A4 B4 . D5 F5', 'E5 - . . . . G4 B4'],
      bass: [[0, 0, 2], [3, 0, 1], [6, 7, 2], [8, 0, 2], [11, 0, 1], [14, 7, 2]], comp: ['plk', [2, 4, 7, 10, 12, 15], .4], dr: { kik: 'x.....x.x.......', clp: '....x.......x...', hat: '..x...x...x...x.', shk: 'x.xxx.xxx.xxx.xx' }, wet: .12
    },
    super: { // スーパー。にぎやかな2拍子の売り出し
      bpm: 132, sw: 0, lead: ['org', 'brs'], ch: 'F F C7 F Bb F G7 C7 Dm A7 Dm F7 Bb F C7 F', mel: ['C5 F5 A5 . F5 A5 C6 .', 'A5 . F5 . C5 . . .', 'E5 G5 Bb5 . G5 E5 C5 .', 'A5 . G5 . F5 . . .', 'D5 F5 Bb5 . A5 G5 F5 .', 'C5 F5 A5 - F5 . . .', 'B4 D5 G5 F5 D5 . B4 .', 'C5 . E5 . G5 . Bb5 .', 'A5 - F5 D5 . F5 A5 .', 'G5 - E5 C#5 . E5 G5 .', 'F5 . E5 . D5 . F5 .', 'Eb5 - . C5 A4 . . .', 'D5 F5 D5 . F5 Bb5 F5 .', 'C5 F5 C5 . F5 A5 F5 .', 'G5 A5 Bb5 G5 E5 . C5 E5', 'F5 . C5 . F5 . . .'],
      bass: [[0, 0, 3], [4, 7, 3], [8, 0, 3], [12, 7, 3]], comp: ['plk', [2, 6, 10, 14], .55], dr: { kik: 'x...x...x...x...', snr: '..x...x...x...x.', hat: 'x.x.x.x.x.x.x.x.' }, wet: .12
    },
    office: { // 本社。すましたボサノバ
      bpm: 116, sw: 0, lead: ['flt', 'ep'], ch: 'Am9 D9 GM7 CM7 F#m7b5 B7 Em7 E7 CM7 B7 Em7 A7 Am7 D9 GM7 E7', mel: ['C5 . B4 C5 - E5 - .', 'F#5 - E5 . C5 . A4 .', 'B4 . A4 B4 - D5 - .', 'E5 - D5 . B4 . G4 .', 'A4 . C5 E5 - A5 - G5', 'F#5 . D#5 . B4 . . .', 'G5 - F#5 E5 . B4 . .', 'E5 . D5 . G#4 . B4 .', 'G5 - . E5 G5 . A5 .', 'F#5 - . D#5 B4 . . .', 'E5 - . B4 E5 . F#5 .', 'G5 . E5 . C#5 . . .', 'C5 E5 . A5 - G5 E5 .', 'F#5 - D5 . C5 . A4 .', 'B4 . D5 . G5 - - .', 'G#4 . B4 . D5 . . .'],
      bass: [[0, 0, 5], [6, 7, 2], [8, 7, 5], [14, 0, 2]], comp: ['ep', [0, 3, 6, 10, 13], .42], dr: { kik: 'x.....x.x.....x.', rim: 'x..x..x...x..x..', shk: 'x.xxx.xxx.xxx.xx' }, wet: .2
    },
    ryokan: { // 温泉旅館。琴と笛の、のんびりした和の調べ
      bpm: 100, sw: .08, lead: ['plk', 'flt'], ch: 'Dm Dm Gm A Dm Bb Gm A Dm F Gm A Bb C Dm Dm', mel: ['A4 . D5 Eb5 D5 - . A4', 'Bb4 - A4 . G4 . A4 .', 'G4 . Bb4 D5 Eb5 - D5 .', 'A4 - - . . . A4 .', 'D5 . Eb5 . G5 - Eb5 D5', 'D5 - Bb4 . A4 . Bb4 .', 'G4 Bb4 D5 . G5 . Eb5 .', 'D5 . C#5 . A4 . . .', 'A5 - G5 . Eb5 . D5 .', 'F5 . D5 C5 A4 - . .', 'Bb4 . D5 . G5 - Eb5 .', 'D5 - - . A4 . . .', 'Bb4 D5 F5 . G5 . F5 .', 'E5 . G5 . E5 . C5 .', 'D5 - . A4 D5 . Eb5 .', 'D5 - - . . . . .'],
      bass: [[0, 0, 4], [6, 7, 2], [8, 0, 3], [12, 7, 3]], comp: ['plk', [2, 5, 10, 13], .36], dr: { tko: 'x...............', rim: '....x.......x.x.', shk: 'x.x.x.x.x.x.x.x.', tlo: '......x...x.....' }, wet: .3
    },
    airport: { // 空港。待合室のボサノバ
      bpm: 124, sw: 0, lead: ['flt', 'ep'], ch: 'CM7 CM7 Dm7 G7 Em7 A7 Dm7 G7 FM7 Fm7 Em7 A7 Dm7 G7 CM7 G7', mel: ['G4 . C5 E5 - D5 . C5', 'B4 - . G4 . . B4 .', 'A4 . D5 F5 - E5 . D5', 'B4 - . . G4 . B4 .', 'G5 - . E5 B4 . D5 .', 'C#5 - . E5 . G5 . .', 'F5 . E5 D5 - A4 . C5', 'B4 - . D5 G5 - . .', 'A5 - . G5 E5 . C5 .', 'Ab5 - . G5 F5 . C5 .', 'G5 . E5 . B4 - D5 .', 'C#5 . E5 . A5 - . .', 'F5 . A5 . G5 F5 . D5', 'E5 . D5 . B4 . G4 .', 'C5 - - . E5 . D5 .', 'C5 - . . B4 . . .'],
      bass: [[0, 0, 3], [6, 7, 2], [8, 7, 3], [14, 0, 2]], comp: ['plk', [0, 3, 6, 10, 12], .36], dr: { kik: 'x.....x.x.....x.', rim: 'x..x..x...x..x..', shk: 'x.x.x.x.x.x.x.x.' }, wet: .22
    },
    space: { // 宇宙ステーション。ただようワルツ風の電子音
      bpm: 100, sw: 0, lead: ['gls', 'ep'], ch: 'CM7 D7 CM7 D7 Am7 Em7 FM7 G7 CM7 D7 Bm7 Em7 FM7 Fm7 CM7 G7', mel: ['G4 - B4 - E5 - - .', 'F#5 - E5 - D5 - . .', 'G5 - E5 - B4 - - .', 'A4 - D5 - F#5 - . .', 'E5 - C5 - A4 - B4 .', 'G4 - B4 - E5 - . .', 'A4 - C5 - F5 - E5 .', 'D5 - - . B4 - . .', 'B5 - G5 - E5 - - .', 'A5 - F#5 - D5 - . .', 'F#5 - D5 - B4 - D5 .', 'E5 - - . G5 - . .', 'A5 - F5 - C5 - E5 .', 'Ab5 - F5 - C5 - . .', 'G5 - E5 - D5 - C5 .', 'D5 - - . . . . .'],
      bass: [[0, 0, 5], [6, 7, 2], [8, 0, 3], [12, 7, 3]], comp: ['plk', [0, 3, 6, 8, 11, 14], .3], dr: { kik: 'x.......x.......', rim: '....x.......x...', shk: '..x...x...x...x.' }, wet: .38
    },
    fin: { // 全壊タイム。太鼓で追い立てる
      bpm: 158, sw: 0, lead: ['brs', 'brs'], ch: 'Dm Dm Bb C Dm Dm Bb A', mel: ['D5 - - . D5 . F5 .', 'F5 - E5 . D5 . A4 .', 'Bb4 - - . D5 . F5 .', 'G5 - F5 . E5 . C5 .', 'A5 - - . A5 . G5 .', 'F5 - E5 . D5 . . .', 'Bb4 . D5 . F5 . G5 .', 'A5 - - - C#5 . E5 .'],
      bass: [[0, 0, 1], [2, 0, 1], [4, 0, 1], [6, 12, 1], [8, 0, 1], [10, 0, 1], [12, 12, 1], [14, 7, 1]], comp: ['log', [3, 6, 11, 14], .5], dr: { tko: 'x.....x...x.....', tlo: 'x.xx..x.x.xx..x.', thi: '....x..x....x.xx', hat: 'x.x.x.x.x.x.x.x.', snr: '....x.......x...' }, wet: .16
    },
    ending: { // 焚き火とエンディング。原始のテーマを長調で
      bpm: 84, sw: .22, lead: ['mar', 'flt'], ch: 'C G/B Am Em F C/E Dm G C G/B Am Em F G C C', mel: ['E5 - G5 - C6 - B5 G5', 'D5 - G5 - - . . .', 'C5 - E5 - A5 - G5 E5', 'B4 - E5 - - . . .', 'A4 - C5 - F5 - E5 C5', 'G4 - C5 - E5 - . .', 'F5 - E5 D5 - C5 D5 -', 'G5 - - - . . D5 .', 'E5 - G5 - C6 - D6 C6', 'B5 - G5 - - . . .', 'A5 - C6 - B5 A5 G5 E5', 'G5 - E5 - - . . .', 'F5 - A5 - G5 F5 E5 D5', 'D5 - E5 F5 - G5 B4 -', 'C5 - - - E5 - G5 -', 'C5 - - - . . . .'],
      bass: [[0, 0, 5], [6, 7, 2], [8, 0, 4], [12, 7, 3]], comp: ['plk', [2, 4, 6, 10, 12, 14], .42], dr: { kik: 'x.......x.......', shk: '..x...x...x...x.', tlo: 'x.........x.....' }, wet: .3
    },
    result: { // 仕事あがり。ゆったり跳ねる
      bpm: 92, sw: .3, lead: ['ep', 'mar'], ch: 'CM7 Am7 Dm7 G7 CM7 A7 Dm7/G7 CM7', mel: ['G4 . C5 . E5 - D5 C5', 'A4 - . . C5 . E5 .', 'F5 - E5 D5 . A4 . .', 'B4 . D5 . G5 - . .', 'E5 . G5 . E5 - C5 .', 'C#5 - . E5 A5 . G5 .', 'F5 . D5 . B4 . D5 .', 'C5 - - . . . . .'],
      bass: [[0, 0, 3], [4, 7, 3], [8, 12, 3], [12, 7, 3]], comp: ['plk', [4, 10, 12], .4], dr: { kik: 'x.......x.......', rim: '....x.......x...', shk: 'x.x.x.x.x.x.x.x.' }, wet: .22
    }
  };
  const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, pc = s => NN[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
  const QL = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 9: [0, 4, 10, 14], m9: [0, 3, 10, 14], m7b5: [0, 3, 6, 10] };
  const chord = s => { const n = /^[A-G][#b]?/.exec(s)[0], r = (pc(s) + 12) % 12, q = QL[s.slice(n.length)]; return { r, five: q[2] === 6 ? 6 : 7, pcs: q.map(v => (r + v) % 12), v: q.map(v => { let m = 48 + r + v; while (m < 55) m += 12; while (m > 67) m -= 12; return m; }).sort((a, b) => a - b) }; };
  const note = s => pc(s) + 12 * (+s.slice(-1) + 1);
  for (const T of Object.values(TUNES)) { T.C = T.ch.split(' ').map(s => s.split('/').map(chord)); T.M = T.mel.map(b => { const a = b.split(' '), o = []; a.forEach((s, i) => { if (s === '.' || s === '-') return; let n = 1; while (a[i + n] === '-') n++; o.push([i * 2, note(s), n * 2]); }); return o; }); }
  function bar16(g, T, out, i, t, st, lv) { // 16分音符1つぶんを鳴らす
    const bars = T.C.length, bar = (i >> 4) % bars, loop = (i >> 4) / bars | 0, s = i % 16, cs = T.C[bar], c = cs[cs.length > 1 && s >= 8 ? 1 : 0], hum = () => R(.86, 1), I = (k, m, at, len, v, pan = 0, wet = T.wet) => { const b = bufs['i:' + k]; if (b) shot(g, b[0], at, v * INST[k][1] * hum(), INST[k][2] ? 2 ** ((m - INST[k][2]) / 12) : R(.98, 1.02), pan, out, wet, INST[k][2] ? len * st : 0); };
    if (s % 4 === 2) t += st * T.sw; // 裏拍を後ろへずらして跳ねさせる
    for (const [a, m, n] of T.M[bar]) if (a === s) { const k = T.lead[loop % 2]; I(k, m, t, n * .95, k === 'brs' || k === 'org' ? .42 : .62, .08); if (loop % 2 && k !== 'brs') I('gls', m + 12, t, 4, .1, .3); }
    for (const [a, q, n] of T.bass) if (a === s) I('bas', 36 + (c.r > 7 ? c.r - 12 : c.r) + (q === 7 ? c.five : q), t, n, .72, 0, .02);
    { const [k, p, v] = T.comp; if (p.includes(s)) { if (k === 'log') I('log', c.v[(s * 7 + bar) % c.v.length] + 12, t, 4, v, -.3); else c.v.forEach((m, j) => I(k, m, t + j * .008, k === 'ep' ? 3 : 2, v * .62, -.25)); } }
    for (const k in T.dr) if (T.dr[k][s] === 'x' && (k !== 'uho' || (bar + 1) % T.uhoEvery === 0)) I(k, 0, t, 0, { hat: .26, shk: s % 4 ? .16 : .26, uho: .4, rim: .3, clp: .42, snr: .34, kik: .74, tko: .8 }[k] || .6, { hat: .25, shk: -.35, thi: .3, tlo: -.2 }[k] || 0, .06);
    if (i && s === 0 && bar === 0) I('crs', 0, t, 0, .3, .2); if (bar % 8 === 7 && s >= 12) I(s % 2 ? 'thi' : 'tlo', 0, t, 0, .5, 0, .1); // 節目のおかず
    // ひどさが上がるほど原始の太鼓が加わる
    if (lv > 0 && 'x..x..x...x.x...'[s] === 'x') I(s % 4 ? 'thi' : 'tlo', 0, t, 0, .55, .25, .12); if (lv > 1) { if ('..x..x.x..x..x.x'[s] === 'x') I('log', c.v[s % c.v.length] + 12, t, 3, .36, -.4); if (s === 0 || s === 6) c.v.forEach(m => I('brs', m, t, 2, .17, .1)); } if (lv > 2) { if (s % 8 === 0) I('tko', 0, t, 0, .7, 0, .15); if (s === 12) I('uho', 0, t, 0, .55, 0, .25); if (s % 2 === 0) I('oht', 0, t, 0, .16, .3); }
  }
  let pos = 0, nextT = 0, bus = null;
  function setTune(k) { // 曲を切りかえる。前の曲は短く消す
    want = k; if (!G || !ready || cur === k) return; const t = G.c.currentTime; if (bus) { const b = bus; b.gain.setValueAtTime(1, t); b.gain.linearRampToValueAtTime(.0001, t + .35); setTimeout(() => b.disconnect(), 600); } cur = k; bus = null; if (!k) return; bus = G.c.createGain(); bus.connect(G.mus); pos = 0; nextT = t + .12; rush = 1;
  }
  function pump() { if (!G || !ready || G.c.state !== 'running') return; if (cur !== want) setTune(want); if (!cur) return; const T = TUNES[cur], t = G.c.currentTime; if (nextT < t - .3) nextT = t + .05; while (nextT < t + .3) { const st = 15 / (T.bpm * rush * (cur !== 'fin' && level > 2 ? 1.05 : 1)); bar16(G, T, bus, pos++, nextT, st, ['title', 'result', 'ending'].includes(cur) ? 0 : level); nextT += st; } }
  function plkMake() { // はじく弦（ウクレレ風）は計算で作る
    const n = SR * 1.1 | 0, a = new Float32Array(n), p = Math.round(SR / f(60)); let s = 0; for (let i = 0; i < p; i++) { s += ((Math.random() * 2 - 1) - s) * .6; a[i] = s; } for (let i = p; i < n; i++) a[i] = (a[i - p] * .5 + a[i - p + (i - p ? -1 : 0)] * .5) * .9945; { let m = 0; for (let i = 0; i < n; i++) { m += (a[i] - m) * .004; a[i] -= m; } } for (let i = 0; i < 40; i++) a[i] *= i / 40; level0(a); const b = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: SR }); b.getChannelData(0).set(a); bufs['i:plk'] = [b]; INST.plk = [1.1, .8, 60];
  }

  /* ---------- 外から使うもの ---------- */
  const api = {
    prepare() { try { if (!bufs['i:plk']) plkMake(); } catch { } return prepare(); },
    on() { // 最初に触られた時に音を出せるようにする
      if (!G) try { const c = new (window.AudioContext || window.webkitAudioContext)(); G = graph(c); G.master.gain.value = muted ? 0 : .9; setInterval(pump, 70); document.addEventListener('visibilitychange', () => { document.hidden ? c.suspend() : c.resume(); }); } catch { return; } if (!document.hidden) G.c.resume(); api.prepare();
    },
    heard: null, // 効果音が鳴るたびに呼ばれる
    tape(k, sec, hits) { // 動画に入れる音。曲と効果音 [名前, 横位置, 秒] を、店の音とは別の出口へ流す
      if (!G || !ready || G.c.state !== 'running' || !G.c.createMediaStreamDestination) return null; const c = G.c, d = c.createMediaStreamDestination(), g = graph(c, d), T = TUNES[k], st = 15 / T.bpm, t0 = c.currentTime + .15, m = g.master.gain; m.setValueAtTime(.9, t0); m.setValueAtTime(.9, t0 + sec - .5); m.linearRampToValueAtTime(.0001, t0 + sec);
      for (let i = 0; i * st < sec; i++) bar16(g, T, g.mus, i, t0 + i * st, st, 1);
      for (const [n, x, s] of hits) { const b = bufs[n]; if (b && b.length && s < sec) shot(g, b[Math.random() * b.length | 0], t0 + Math.max(0, s), FX[n][1], 1, typeof x === 'number' ? Math.max(-.7, Math.min(.7, (x - 470) / 620)) : 0, g.sfx, FX[n][4] || .05); }
      return { stream: d.stream, stop() { g.master.disconnect(); } };
    },
    play, bed, tune: setTune, get muted() { return muted; },
    mute(v) { muted = v; try { localStorage.setItem('genshi-mute', v ? '1' : '0'); } catch { } if (G) G.master.gain.setTargetAtTime(v ? 0 : .9, G.c.currentTime, .02); },
    level(v) { level = v; }, rush(v) { rush = v; },
    dim(v) { if (dim === v) return; dim = v; if (G) G.lp.frequency.setTargetAtTime(v ? 650 : 15000, G.c.currentTime, .2); }, // 停電中はこもらせる
    test: { get G() { return G; }, FX, INST, TUNES, bufs, get state() { return { cur, want, ready, level, rush, dim, live, pos, beds: Object.keys(beds), ac: G && G.c.state }; }, async render(k, sec, lv = 0, fx = []) { await api.prepare(); const c = new OAC(2, sec * 44100, 44100), g = graph(c); g.master.gain.value = .9; if (TUNES[k]) { const T = TUNES[k], st = 15 / T.bpm; for (let i = 0; i * st < sec - .5; i++) bar16(g, T, g.mus, i, .1 + i * st, st, lv); } for (const [t, n] of fx) shot(g, bufs[n][0], t, FX[n][1], 1, 0, g.sfx, FX[n][4] || .05); return new Promise(ok => { c.oncomplete = e => ok(e.renderedBuffer); c.startRendering(); }); } }
  }; return api;
})();
