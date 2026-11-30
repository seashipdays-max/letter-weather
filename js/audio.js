// Letter Weather · sound: everything synthesized live with Web Audio
// Plain JavaScript, loaded in order by index.html. Files share one global scope.
// ================= audio: synthesized, no files =================
const audio = (() => {
  // Everything here is synthesized live with Web Audio: no sound files to download.
  let ac = null, master, music, sfx, amb, fxG, verb, noise, brown, rainG, rainF, windG, windF, bedG, bedF, bedLfo, bedLfoG, bedFm, bedFmG, humG;
  let nextNote = 0, step = 0, scaleW = 0, wid = 'jungle', night = false, nextAt = {}, duckUntil = 0;
  const R = Math.random, rr = (a, b) => a + R() * (b - a), side = () => rr(-.85, .85);
  const SCALES = [[62, 63, 67, 69, 70, 74, 75, 79], [60, 62, 64, 67, 69, 72, 74, 76], [64, 66, 68, 71, 73, 76, 78, 80], [67, 69, 71, 74, 76, 79, 81, 83], [57, 60, 62, 64, 67, 69, 72, 74], [60, 64, 67, 71, 72, 76, 79, 83], [62, 64, 65, 67, 69, 71, 72, 74], [64, 65, 68, 69, 71, 72, 74, 76], [57, 60, 62, 63, 67, 69, 72, 74], [65, 67, 69, 71, 72, 74, 76, 77]];
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    // a gentle limiter on the way out so stacked storms never distort
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.knee.value = 8; lim.ratio.value = 8; lim.attack.value = .003; lim.release.value = .25;
    lim.connect(ac.destination);
    master = ac.createGain(); master.gain.value = save.muted ? 0 : 1.5; master.connect(lim);
    // two groups the player can switch separately: music, and everything else (weather, creatures, effects)
    music = ac.createGain(); music.gain.value = save.musicOff ? 0 : .5; music.connect(master);
    fxG = ac.createGain(); fxG.gain.value = save.fxOff ? 0 : 1; fxG.connect(master);
    sfx = ac.createGain(); sfx.gain.value = .85; sfx.connect(fxG);
    amb = ac.createGain(); amb.gain.value = .9; amb.connect(fxG);
    // a little outdoor space, so creatures sound like they are out in the world
    verb = ac.createConvolver();
    const il = ac.sampleRate * 2.4 | 0, ib = ac.createBuffer(2, il, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ib.getChannelData(ch); for (let i = 0; i < il; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / il, 3.2); }
    verb.buffer = ib; const vg = ac.createGain(); vg.gain.value = .32; verb.connect(vg); vg.connect(fxG);
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
    noise = buf;
    const bb = ac.createBuffer(1, len, ac.sampleRate), bd = bb.getChannelData(0); let lastB = 0;
    for (let i = 0; i < len; i++) { lastB = (lastB + .02 * (R() * 2 - 1)) / 1.02; bd[i] = lastB * 3.5; }
    brown = bb;
    // rain and wind beds that follow the weather on screen
    const n1 = loop(noise);
    rainF = ac.createBiquadFilter(); rainF.type = 'highpass'; rainF.frequency.value = 500;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
    rainG = ac.createGain(); rainG.gain.value = 0; n1.connect(rainF); rainF.connect(lp); lp.connect(rainG); rainG.connect(fxG);
    const n2 = loop(noise, .7);
    windF = ac.createBiquadFilter(); windF.type = 'bandpass'; windF.frequency.value = 400; windF.Q.value = 1.2;
    windG = ac.createGain(); windG.gain.value = 0; n2.connect(windF); windF.connect(windG); windG.connect(fxG);
    // each world's own background bed (insects, surf, mountain wind, instrument hum…)
    bedF = ac.createBiquadFilter(); bedG = ac.createGain(); bedG.gain.value = 0;
    bedF.connect(bedG); bedG.connect(amb);
    bedLfo = ac.createOscillator(); bedLfoG = ac.createGain(); bedLfoG.gain.value = 0; bedLfo.connect(bedLfoG); bedLfoG.connect(bedG.gain); bedLfo.start();
    bedFm = ac.createOscillator(); bedFmG = ac.createGain(); bedFmG.gain.value = 0; bedFm.connect(bedFmG); bedFmG.connect(bedF.frequency); bedFm.start();
    const nb = loop(noise, .9), nbb = loop(brown); nb.connect(bedF); bedF._white = nb; bedF._brown = nbb;
    humG = ac.createGain(); humG.gain.value = 0; humG.connect(amb);
    [60, 120, 180].forEach((f, i) => { const o = ac.createOscillator(); o.frequency.value = f; const g = ac.createGain(); g.gain.value = [.6, .3, .1][i]; o.connect(g); g.connect(humG); o.start(); });
    applyBed();
    document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else ac.resume(); });
    nextNote = ac.currentTime + .2;
  }
  function loop(b, rate) { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; if (rate) s.playbackRate.value = rate; s.start(0, R() * 1.5); return s; }

  // ---------- small building blocks ----------
  function bus(p = 0, wet = .3, dest = amb) {
    const g = ac.createGain();
    if (ac.createStereoPanner) { const sp = ac.createStereoPanner(); sp.pan.value = Math.max(-1, Math.min(1, p)); g.connect(sp); sp.connect(dest); g._pan = sp.pan; } else g.connect(dest);
    if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
    return g;
  }
  function gain(dest) { const g = ac.createGain(); g.gain.value = 0; g.connect(dest); return g; }
  function filt(type, f, q, dest) { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; b.connect(dest); return b; }
  function env(g, t, a, peak, d, hold = 0) {
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, peak), t + a);
    if (hold) g.gain.setValueAtTime(Math.max(.0002, peak), t + a + hold);
    g.gain.exponentialRampToValueAtTime(.0001, t + a + hold + d);
  }
  function osc(type, f, t, dur, dest) { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(t + dur + .1); return o; }
  function nz(t, dur, dest, b) { const s = ac.createBufferSource(); s.buffer = b || noise; s.loop = true; s.connect(dest); s.start(t, R() * 1.5); s.stop(t + dur + .1); return s; }
  function mod(param, depth) { const g = ac.createGain(); g.gain.value = depth; g.connect(param); return g; }
  function tone(freq, when, dur, type, vol, dest, partial) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, when);
    g.gain.linearRampToValueAtTime(vol, when + .008); g.gain.exponentialRampToValueAtTime(.0001, when + dur);
    o.connect(g); g.connect(dest || sfx); o.start(when); o.stop(when + dur + .05);
    if (partial) tone(freq * partial, when, dur * .5, 'sine', vol * .35, dest);
  }
  function burst(when, dur, freq, vol, type) {
    const g = gain(filt(type || 'lowpass', freq, 0, sfx)); g.gain.setValueAtTime(vol, when); g.gain.exponentialRampToValueAtTime(.0001, when + dur);
    nz(when, dur, g);
  }

  // ---------- creatures and things that live in each world ----------
  const LIFE = {
    parrot(t, p) {
      const b = bus(p, .25), n = 2 + (R() * 2 | 0);
      for (let i = 0; i < n; i++) {
        const t0 = t + i * rr(.2, .3), g = gain(filt('bandpass', 1700, 2.5, b)); env(g, t0, .012, .085, .15, .03);
        const o = osc('sawtooth', rr(850, 1150), t0, .25, g); o.frequency.linearRampToValueAtTime(rr(1400, 1900), t0 + .05); o.frequency.linearRampToValueAtTime(rr(700, 900), t0 + .2);
        osc('square', 38, t0, .25, mod(o.frequency, 140));
      }
    },
    whistle(t, p) {
      const b = bus(p, .3), lo = rr(1600, 2200), n = 2 + (R() * 2 | 0);
      for (let i = 0; i < n; i++) { const t0 = t + i * .17, g = gain(b); env(g, t0, .01, .04, .12); const o = osc('sine', lo, t0, .2, g); o.frequency.exponentialRampToValueAtTime(lo * 1.6, t0 + .1); }
    },
    frog(t, p) {
      const b = bus(p, .2), bp = filt('bandpass', 520, 4, b), f = rr(190, 240);
      for (let c = 0; c < 2; c++) { const t0 = t + c * .3; for (let i = 0; i < 6; i++) { const g = gain(bp); env(g, t0 + i * .028, .004, .07, .028); osc('square', f + c * 25, t0 + i * .028, .05, g); } }
    },
    roar(t, p) {            // a tiger, far off in the trees
      const b = bus(p, .55), lp = filt('lowpass', 650, 1, b), g = gain(lp); env(g, t, .35, .075, 1.3, .25);
      [0, 3].forEach(dt => { const o = osc('sawtooth', 110 + dt, t, 2.1, g); o.frequency.linearRampToValueAtTime(160 + dt, t + .4); o.frequency.exponentialRampToValueAtTime(68 + dt, t + 1.9); });
      osc('sine', 11, t, 2.1, mod(g.gain, .025));
      const ng = gain(filt('bandpass', 380, 1.5, b)); env(ng, t, .3, .045, 1.3, .25); nz(t, 2.1, ng, brown);
    },
    chirps(t, p) {
      const b = bus(p, .2), n = 3 + (R() * 4 | 0);
      let t0 = t; for (let i = 0; i < n; i++) { t0 += rr(.06, .12); const g = gain(b), f = rr(3400, 4900); env(g, t0, .004, .032, .05); const o = osc('sine', f, t0, .08, g); o.frequency.exponentialRampToValueAtTime(f * 1.3, t0 + .04); }
    },
    chime(t, p) {           // wind chimes in the park
      const b = bus(p, .6), notes = [84, 86, 88, 91, 93, 96], n = 3 + (R() * 3 | 0);
      let t0 = t; for (let i = 0; i < n; i++) { t0 += rr(.1, .35); const f = mtof(notes[R() * 6 | 0]), g = gain(b); env(g, t0, .003, .026, 2.4); osc('sine', f, t0, 2.6, g); const g2 = gain(b); env(g2, t0, .003, .01, 1.1); osc('sine', f * 2.76, t0, 1.3, g2); }
    },
    bell(t, p, f = 180, vol = .045) {   // a temple bell, or a buoy at sea
      const b = bus(p, .6);
      [[1, 1, 5], [2, .5, 3.5], [3.01, .3, 2.5], [4.2, .2, 1.6], [5.4, .12, 1.2]].forEach(([m, v, d]) => { const g = gain(b); env(g, t, .005, vol * v, d); osc('sine', f * m, t, d + .1, g); });
    },
    buoy(t, p) { LIFE.bell(t, p, 560, .028); LIFE.bell(t + 1.6, p, 560, .02); },
    crickets(t, p) {
      const b = bus(p, .15), f = rr(4000, 4600);
      for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) { const t0 = t + k * .34 + i * .05, g = gain(b); env(g, t0, .004, .016, .03); osc('sine', f, t0, .05, g); }
    },
    caw(t, p) {
      const b = bus(p, .45), bp = filt('bandpass', 1100, 2, b);
      for (let i = 0; i < 2; i++) { const t0 = t + i * .42, g = gain(bp); env(g, t0, .02, .055, .25); const o = osc('sawtooth', 620, t0, .35, g); o.frequency.linearRampToValueAtTime(470, t0 + .3); osc('square', 55, t0, .35, mod(o.frequency, 60)); }
    },
    owl(t, p) {
      const b = bus(p, .5), lp = filt('lowpass', 900, 0, b);
      [[0, .32], [.5, .18], [.74, .55]].forEach(([d, l]) => { const g = gain(lp); env(g, t + d, .05, .045, l); const o = osc('sine', 390, t + d, l + .1, g); o.frequency.linearRampToValueAtTime(340, t + d + l); });
    },
    tinkle(t, p) {          // icicles
      const b = bus(p, .55); for (let i = 0; i < 4; i++) { const t0 = t + i * rr(.08, .2), g = gain(b); env(g, t0, .002, .014, .5); osc('sine', rr(3000, 6000), t0, .6, g); }
    },
    creak(t, p, f) {        // a windmill, a mast, a rope pulling tight
      f = f || rr(150, 220);
      const b = bus(p, .3), bp = filt('bandpass', 900, 3, b), g = gain(bp); env(g, t, .08, .032, .45, .25);
      const o = osc('sawtooth', f, t, .9, g); o.frequency.linearRampToValueAtTime(f * .8, t + .7); osc('square', 24, t, .9, mod(g.gain, .018));
    },
    moo(t, p) {             // a cow, somewhere out on the plains
      const b = bus(p, .55), lp = filt('lowpass', 600, 4, b), g = gain(lp); env(g, t, .25, .05, .8, .4);
      const o = osc('sawtooth', 128, t, 1.6, g); o.frequency.linearRampToValueAtTime(148, t + .3); o.frequency.linearRampToValueAtTime(104, t + 1.3);
      lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(900, t + .5); lp.frequency.linearRampToValueAtTime(400, t + 1.3);
    },
    rumble(t, p, vol = .055, dur = 2.5) {   // distant thunder
      const b = bus(p, .45), g = gain(filt('lowpass', 160, 0, b)); env(g, t, .4, vol, dur); nz(t, dur + .5, g, brown);
    },
    gull(t, p) {
      const b = bus(p, .35), n = 2 + (R() * 2 | 0);
      for (let i = 0; i < n; i++) { const t0 = t + i * .3, g = gain(filt('bandpass', 1600, 1.5, b)); env(g, t0, .02, .055, .22, .02); const o = osc('triangle', 1300, t0, .3, g); o.frequency.linearRampToValueAtTime(1900, t0 + .07); o.frequency.linearRampToValueAtTime(1250, t0 + .26); osc('sine', 14, t0, .3, mod(o.frequency, 40)); }
    },
    splash(t, p) { const b = bus(p, .3), g = gain(filt('bandpass', 1400, 1, b)); env(g, t, .02, .06, .5); nz(t, .6, g); },
    horn(t, p) {            // a foghorn across the bay
      const b = bus(p, .6), lp = filt('lowpass', 380, 1, b), g = gain(lp); env(g, t, .5, .05, 1.2, 1.3); osc('sawtooth', 98, t, 3.2, g); osc('sawtooth', 98.6, t, 3.2, g);
    },
    beep(t, p) { const b = bus(p, .15), f = [1320, 990, 1760][R() * 3 | 0]; for (let i = 0; i < 2; i++) { const g = gain(b); env(g, t + i * .12, .003, .016, .07); osc('square', f, t + i * .12, .09, g); } },
    ping(t, p) { const b = bus(p, .7), g = gain(b); env(g, t, .005, .032, 1.4); const o = osc('sine', 1750, t, 1.5, g); o.frequency.exponentialRampToValueAtTime(1650, t + 1.4); },
    teletype(t, p) { const b = bus(p, .1); for (let i = 0; i < 10; i++) { const t0 = t + i * .07 + R() * .03, g = gain(filt('highpass', 3500, 0, b)); env(g, t0, .001, .035, .015); nz(t0, .03, g); } },
    coo(t, p) {             // a pigeon on a ledge
      const b = bus(p, .2), bp = filt('bandpass', 600, 3, b);
      [[0, .22], [.28, .4]].forEach(([d, l]) => { const g = gain(bp); env(g, t + d, .04, .05, l); const o = osc('sine', 520, t + d, l + .1, g); o.frequency.linearRampToValueAtTime(410, t + d + l); osc('sine', 18, t + d, l + .1, mod(g.gain, .02)); });
    },
    carby(t, p) {           // a car swooshes past, left to right or right to left
      const dir = R() < .5 ? -1 : 1, dur = rr(1.8, 2.6), b = bus(0, .25), lp = filt('lowpass', 500, .7, b), g = gain(lp);
      if (b._pan) { b._pan.setValueAtTime(-dir * .9, t); b._pan.linearRampToValueAtTime(dir * .9, t + dur); }
      lp.frequency.setValueAtTime(450, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * .5); lp.frequency.linearRampToValueAtTime(400, t + dur);
      env(g, t, dur * .45, .09, dur * .55); nz(t, dur + .2, g, brown);
    },
    chatter(t, p) {         // a passing group of people: voice-like murmurs, no words
      const b = bus(p, .3);
      for (let i = 0, t0 = t; i < 7; i++, t0 += rr(.12, .3)) {
        const f = rr(320, 900), bp = filt('bandpass', f, 6, b), g = gain(bp); env(g, t0, .03, rr(.025, .05), rr(.12, .25));
        const o = osc('sawtooth', rr(110, 230), t0, .35, g); o.frequency.linearRampToValueAtTime(rr(100, 240), t0 + .3);
      }
    },
    crosswalk(t, p) { const b = bus(p, .15); for (let i = 0; i < 6; i++) { const g = gain(b); env(g, t + i * .16, .002, .014, .05); osc('square', 2850, t + i * .16, .06, g); } },
    bikebell(t, p) { const b = bus(p, .5); [0, .16].forEach(d => [2100, 2950].forEach(f => { const g = gain(b); env(g, t + d, .002, .03, .7); osc('sine', f, t + d, .8, g); })); },
    busbrake(t, p) { const b = bus(p, .3), g = gain(filt('highpass', 2600, 0, b)); env(g, t, .02, .06, .9, .25); nz(t, 1.3, g); },
    siren(t, p) {           // far away, a few blocks over
      const b = bus(p, .6), lp = filt('lowpass', 1600, 0, b), g = gain(lp); env(g, t, .8, .016, 1.4, 2.2);
      const o = osc('sine', 700, t, 4.5, g); for (let i = 0; i < 4; i++) { o.frequency.linearRampToValueAtTime(950, t + i * 1.1 + .55); o.frequency.linearRampToValueAtTime(700, t + i * 1.1 + 1.1); }
    },
    carhorn(t, p) { const b = bus(p, .45), lp = filt('lowpass', 1400, 1, b); [440, 554].forEach(f => { const g = gain(lp); env(g, t, .01, .018, .08, .18); osc('square', f, t, .4, g); }); },
    hawk(t, p) { const b = bus(p, .55), g = gain(filt('bandpass', 2400, 2, b)); env(g, t, .03, .05, .8, .1); const o = osc('sawtooth', 2700, t, 1.1, g); o.frequency.exponentialRampToValueAtTime(1700, t + .9); osc('sine', 22, t, 1.1, mod(o.frequency, 90)); },
    rattle(t, p) { const b = bus(p, .15), g = gain(filt('highpass', 4200, 0, b)); env(g, t, .05, .05, .5, .5); nz(t, 1.2, g); osc('square', 32, t, 1.2, mod(g.gain, .045)); },
    coyote(t, p, lo = 520, hi = 920, dur = 1.6) {
      const b = bus(p, .6), g = gain(filt('bandpass', 900, 2, b)); env(g, t, .25, .04, dur * .5, dur * .3);
      const o = osc('sawtooth', lo, t, dur + .3, g); o.frequency.linearRampToValueAtTime(hi, t + dur * .35); o.frequency.linearRampToValueAtTime(hi * .78, t + dur); osc('sine', 6, t, dur + .3, mod(o.frequency, 18));
    },
    wolf(t, p) { LIFE.coyote(t, p, 360, 640, 2.4); },
    bubble(t, p) { const b = bus(p, .25); for (let i = 0; i < 5; i++) { const t0 = t + i * rr(.08, .2), g = gain(filt('lowpass', 600, 0, b)); env(g, t0, .005, .06, .09); const o = osc('sine', rr(110, 180), t0, .12, g); o.frequency.exponentialRampToValueAtTime(rr(240, 380), t0 + .08); } },
    steam(t, p) { const g = gain(filt('highpass', 3000, 0, bus(p, .3))); env(g, t, .08, .04, .6, .2); nz(t, 1, g); },
    icecrack(t, p) { const b = bus(p, .5), g = gain(filt('bandpass', 2600, 2, b)); env(g, t, .001, .14, .12); nz(t, .2, g); const th = gain(filt('lowpass', 200, 0, b)); env(th, t, .005, .06, .3); osc('sine', 70, t, .4, th); },
    whale(t, p) { const b = bus(p, .85), g = gain(filt('lowpass', 900, 1, b)); env(g, t, .6, .035, 1.6, .5); const o = osc('sine', 220, t, 3, g); o.frequency.linearRampToValueAtTime(340, t + 1.1); o.frequency.linearRampToValueAtTime(250, t + 2.6); osc('sine', 4, t, 3, mod(o.frequency, 6)); },
    whir(t, p) { const b = bus(p, .2), bp = filt('bandpass', 700, 6, b), g = gain(bp); env(g, t, .3, .028, .8, .6); nz(t, 2, g); bp.frequency.setValueAtTime(500, t); bp.frequency.linearRampToValueAtTime(1100, t + .9); bp.frequency.linearRampToValueAtTime(600, t + 1.7); }
  };
  // [sound, average seconds between, 'd' day only / 'n' night only]
  const WORLD_LIFE = {
    jungle: [['parrot', 9, 'd'], ['whistle', 6, 'd'], ['frog', 7], ['roar', 48], ['crickets', 3, 'n'], ['owl', 16, 'n']],
    park: [['chirps', 6, 'd'], ['chime', 9], ['bell', 38], ['crickets', 3, 'n'], ['owl', 22, 'n']],
    snow: [['caw', 15, 'd'], ['tinkle', 8], ['creak', 18], ['owl', 14, 'n']],
    tornado: [['moo', 26, 'd'], ['creak', 10], ['rumble', 14], ['chirps', 12, 'd'], ['crickets', 4, 'n']],
    beach: [['gull', 7, 'd'], ['splash', 9], ['buoy', 30], ['crickets', 5, 'n']],
    hurricane: [['creak', 8], ['horn', 28], ['buoy', 15], ['rumble', 10]],
    station: [['beep', 5], ['ping', 7], ['teletype', 12], ['whir', 14], ['crickets', 5, 'n']],
    city: [['carby', 4], ['chatter', 4], ['coo', 7, 'd'], ['carhorn', 6], ['crosswalk', 12, 'd'], ['bikebell', 17, 'd'], ['busbrake', 16], ['siren', 32], ['chirps', 20, 'd'], ['crickets', 8, 'n']],
    desert: [['hawk', 14, 'd'], ['rattle', 19], ['chime', 16], ['coyote', 12, 'n'], ['crickets', 6, 'n']],
    volcano: [['bubble', 5], ['steam', 9], ['rumble', 11], ['parrot', 13, 'd'], ['whistle', 9, 'd'], ['crickets', 6, 'n']],
    fjord: [['icecrack', 9], ['whale', 22], ['wolf', 18, 'n'], ['tinkle', 8], ['owl', 20, 'n']]
  };
  // the steady background sound of each world: filter, pitch, loudness, swell speed and depth
  const BEDS = {
    jungle: {buf: 'white', type: 'bandpass', f: 5200, q: 8, vol: .02, lfo: 6.5, depth: .6},        // insects
    park: {buf: 'white', type: 'bandpass', f: 450, q: .8, vol: .022, lfo: .13, depth: .7},          // soft breeze
    snow: {buf: 'white', type: 'bandpass', f: 700, q: 7, vol: .024, lfo: .09, depth: .8, fm: 220, fmRate: .07},   // mountain wind
    tornado: {buf: 'brown', type: 'lowpass', f: 220, q: .5, vol: .09, lfo: .2, depth: .5},          // low rumble over the plains
    beach: {buf: 'white', type: 'lowpass', f: 850, q: .5, vol: .12, lfo: .11, depth: .9},         // surf rolling in
    hurricane: {buf: 'white', type: 'bandpass', f: 380, q: 1, vol: .04, lfo: .27, depth: .6, fm: 130, fmRate: .19},
    station: {buf: 'brown', type: 'lowpass', f: 300, q: .5, vol: .02, lfo: 0, depth: 0, hum: .006},  // instruments humming
    city: {buf: 'brown', type: 'lowpass', f: 480, q: .5, vol: .075, lfo: .07, depth: .35},          // traffic rumbling past, bright enough for phone speakers
    desert: {buf: 'white', type: 'bandpass', f: 900, q: 3, vol: .03, lfo: .12, depth: .8, fm: 300, fmRate: .08},   // wind whistling over the dunes
    volcano: {buf: 'brown', type: 'lowpass', f: 140, q: .7, vol: .055, lfo: .15, depth: .5},       // the mountain grumbling
    fjord: {buf: 'white', type: 'bandpass', f: 600, q: 6, vol: .034, lfo: .06, depth: .7, fm: 160, fmRate: .05}   // cold wind off the ice
  };
  function applyBed() {
    if (!ac) return;
    const b = BEDS[wid] || BEDS.park, t = ac.currentTime;
    try { bedF._white.disconnect(); bedF._brown.disconnect(); } catch (e) {}
    (b.buf === 'brown' ? bedF._brown : bedF._white).connect(bedF);
    bedF.type = b.type; bedF.frequency.setTargetAtTime(b.f, t, .3); bedF.Q.value = b.q;
    const v = b.vol * (night && wid === 'jungle' ? 1.4 : 1);
    bedG.gain.setTargetAtTime(v, t, .8);
    bedLfo.frequency.value = b.lfo || .1; bedLfoG.gain.setTargetAtTime(v * b.depth, t, .8);
    bedFm.frequency.value = b.fmRate || .1; bedFmG.gain.setTargetAtTime(b.fm || 0, t, .8);
    humG.gain.setTargetAtTime(b.hum || 0, t, .8);
    nextAt = {}; (WORLD_LIFE[wid] || []).forEach(([n, avg]) => { nextAt[n] = t + 1.5 + R() * avg; });
  }
  let dropT = 0;
  function drops(t, lv) {
    if (save.muted || lv < .05 || t < duckUntil) return;
    if (!dropT) dropT = t;
    const rate = Math.min(40, lv * 22);
    while (dropT < t + .1) {
      dropT += -Math.log(1 - R()) / rate;
      if (dropT < t) continue;
      const g = gain(filt('bandpass', rr(1800, 5200), 3, bus(side(), .12, amb))); env(g, dropT, .001, rr(.008, .03) * Math.min(1, lv), rr(.015, .04)); nz(dropT, .05, g);
    }
  }
  function life(t) {
    if (save.muted || t < duckUntil) return;
    for (const [n, avg, when] of WORLD_LIFE[wid] || []) {
      if (when === 'd' && night || when === 'n' && !night) continue;
      if (t >= nextAt[n]) { LIFE[n](t + .05, side()); nextAt[n] = t + avg * rr(.55, 1.45); }
    }
  }

  // ---------- weather events: each one sounds like what it does to the letters ----------
  function gust(t, dir, vol, dur) {
    const b = bus(-dir * .9, .2, sfx), bp = filt('bandpass', 250, 1.4, b), g = gain(bp);
    bp.frequency.setValueAtTime(250, t); bp.frequency.linearRampToValueAtTime(1200, t + dur * .45); bp.frequency.linearRampToValueAtTime(350, t + dur);
    env(g, t, dur * .4, vol, dur * .6); nz(t, dur, g);
    if (b._pan) { b._pan.setValueAtTime(-dir * .9, t); b._pan.linearRampToValueAtTime(dir * .9, t + dur); }   // the wind crosses the way the row slides
    const lg = gain(filt('lowpass', 180, 0, sfx)); env(lg, t, dur * .4, vol * .7, dur * .6); nz(t, dur, lg, brown);
  }
  function thunder(t) {
    // Built for phone speakers, which can't play deep bass: the crash lives in the 200 Hz to 4 kHz range,
    // with a sub-bass thump underneath for headphones.
    const sweep = (f, f0, f1, t0, dur) => { f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur); };
    // 1. the rip: a burst of crackles as the bolt tears the air
    for (let i = 0, t0 = t; i < 9; i++, t0 += rr(.012, .045)) {
      const g = gain(filt('bandpass', rr(1800, 4200), .8, bus(side() * .3, .25, sfx))); env(g, t0, .001, .22 * (1 - i * .07), rr(.03, .07)); nz(t0, .09, g);
    }
    // 2. the crash: bright noise whose filter sweeps down, so it opens loud and falls into a boom
    const cf = filt('lowpass', 6000, .7, bus(0, .45, sfx)), cg = gain(cf); sweep(cf, 6000, 380, t + .02, .9);
    env(cg, t + .015, .012, .5, 1.25); nz(t + .015, 1.4, cg);
    const bf = filt('bandpass', 420, .9, bus(0, .5, sfx)), bg = gain(bf); sweep(bf, 520, 240, t + .05, 1.4);
    env(bg, t + .03, .03, .52, 1.6); nz(t + .03, 1.8, bg, brown);
    // 3. sub thump for headphones
    const th = gain(filt('lowpass', 120, 0, sfx)); env(th, t + .02, .015, .22, .9); const so = osc('sine', 62, t + .02, 1, th); so.frequency.exponentialRampToValueAtTime(34, t + 1);
    // 4. the roll: rumbles that tumble away across the sky, each a little quieter and darker
    for (let i = 0; i < 5; i++) {
      const t0 = t + .55 + i * rr(.32, .55), f = filt('lowpass', rr(700, 1000) * (1 - i * .12), .6, bus(side() * .7, .55, sfx)), g = gain(f);
      sweep(f, f.frequency.value, 220, t0, 1.2); env(g, t0, .09, .32 * (1 - i * .15), 1.1); nz(t0, 1.3, g, brown);
    }
  }
  function patter(t, dur) { for (let i = 0; i < 45; i++) { const t0 = t + R() * dur, g = gain(filt('highpass', rr(2500, 5000), 0, bus(side(), .1, sfx))); env(g, t0, .001, rr(.015, .04), .025); nz(t0, .04, g); } }
  function rustle(t, dir) {
    for (let i = 0; i < 32; i++) { const f = i / 32, t0 = t + f * 1.1 + R() * .05, g = gain(filt('highpass', rr(2500, 4500), 0, bus(-dir + 2 * dir * f, .15, sfx))); env(g, t0, .002, rr(.03, .07), rr(.02, .07)); nz(t0, .1, g); }
    gust(t, dir, .07, 1.2);
  }
  function monkey(t) {
    const b = bus(side(), .25, sfx);
    [[0, 420, 700, .18], [.2, 460, 760, .18], [.45, 700, 1100, .12], [.6, 760, 1200, .12], [.75, 1300, 1750, .08], [.85, 1350, 1800, .08]].forEach(([d, f0, f1, l]) => {
      const g = gain(filt('bandpass', f1, 2, b)); env(g, t + d, .01, .09, l); const o = osc('sawtooth', f0, t + d, l + .05, g); o.frequency.exponentialRampToValueAtTime(f1, t + d + l * .6);
    });
  }
  function hush(t) { const g = gain(filt('highpass', 5000, 0, bus(0, .4, sfx))); env(g, t, .6, .05, 1.2); nz(t, 2, g); LIFE.tinkle(t + .3, side()); }
  function howl(t, dur) {
    const b = bus(0, .35, sfx), bp = filt('bandpass', 450, 9, b), g = gain(bp);
    bp.frequency.setValueAtTime(450, t); bp.frequency.linearRampToValueAtTime(1100, t + dur * .35); bp.frequency.linearRampToValueAtTime(600, t + dur * .7); bp.frequency.linearRampToValueAtTime(900, t + dur);
    env(g, t, dur * .3, .22, dur * .6); nz(t, dur, g);
    const lg = gain(filt('lowpass', 300, 0, sfx)); env(lg, t, dur * .3, .12, dur * .6); nz(t, dur, lg, brown);
    if (b._pan) { b._pan.setValueAtTime(-.7, t); b._pan.linearRampToValueAtTime(.7, t + dur); }
  }
  function flock(t) {
    const dir = R() < .5 ? -1 : 1;
    for (let i = 0; i < 18; i++) { const f = i / 18, t0 = t + i * .065, g = gain(filt('lowpass', 520, 0, bus(-dir + 2 * dir * f, .1, sfx))); env(g, t0, .005, .1, .05); nz(t0, .07, g); }
    for (let i = 0; i < 3; i++) LIFE.chirps(t + rr(0, 1), side());
  }
  function twister(t, dur) {
    const b = bus(0, .3, sfx), lp = filt('lowpass', 380, 0, b), g = gain(lp); env(g, t, dur * .35, .24, dur * .5); nz(t, dur, g, brown);
    const bp = filt('bandpass', 900, 3, b), g2 = gain(bp); env(g2, t, dur * .35, .12, dur * .5); nz(t, dur, g2);
    osc('sine', 2.2, t, dur, mod(bp.frequency, 420));            // the swirl
    if (b._pan) osc('sine', .55, t, dur, mod(b._pan, .7));       // spinning around you
  }
  function clatter(t) {
    for (let i = 0; i < 12; i++) {
      const t0 = t + R() * 2.4, b = bus(side(), .2, sfx), g = gain(b); env(g, t0, .002, .07, .06); osc('triangle', rr(180, 420), t0, .08, g);
      const c = gain(filt('bandpass', 2000, 2, b)); env(c, t0, .001, .08, .02); nz(t0, .03, c);
    }
  }
  function crash(t) {
    const b = bus(0, .3, sfx), lp = filt('lowpass', 300, .7, b), g = gain(lp);
    lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(3500, t + .5); lp.frequency.exponentialRampToValueAtTime(800, t + 3);
    env(g, t, .45, .28, 2.4); nz(t, 3.2, g);
    const h = gain(filt('highpass', 4000, 0, b)); env(h, t + .4, .3, .05, 2); nz(t + .4, 2.6, h);
  }
  function clicks(t) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const t0 = t + i * .25 + j * .06, g = gain(filt('bandpass', 3500, 4, bus(side() * .5, .1, sfx))); env(g, t0, .001, .2, .012); nz(t0, .02, g); }
  }
  function rush(t, dur) {
    const b = bus(0, .3, sfx), lp = filt('lowpass', 400, .7, b), g = gain(lp);
    lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(1600, t + dur * .4); lp.frequency.linearRampToValueAtTime(500, t + dur);
    env(g, t, 1.5, .2, dur - 1.5); nz(t, dur, g); const g2 = gain(filt('lowpass', 250, 0, b)); env(g2, t, 1.5, .15, dur - 1.5); nz(t, dur, g2, brown);
    for (let i = 0; i < 16; i++) { const t0 = t + .5 + R() * (dur - 1), bg = gain(bus(side(), .2, sfx)); env(bg, t0, .003, .035, .06); const o = osc('sine', rr(300, 700), t0, .08, bg); o.frequency.exponentialRampToValueAtTime(rr(900, 1400), t0 + .06); }
  }
  function calm(t) {           // the eye: the world goes quiet for a moment
    duckUntil = t + 3.2; amb.gain.setTargetAtTime(.12, t, .15); amb.gain.setTargetAtTime(.9, t + 3, .5);
    windG.gain.setTargetAtTime(0, t, .1);
    [220, 330, 440].forEach((f, i) => { const g = gain(bus(0, .7, sfx)); env(g, t + i * .15, 1, .025, 2); osc('sine', f, t + i * .15, 3.2, g); });
  }
  function sunny(t) {
    [72, 76, 79, 84, 88].forEach((m, i) => { const g = gain(bus(0, .5, sfx)); env(g, t + i * .08, .005, .05, 1.5); osc('sine', mtof(m), t + i * .08, 1.6, g); });
    LIFE.chirps(t + .4, side()); LIFE.chirps(t + .9, side());
  }

  function tickMusic(playing) {
    if (!ac || save.muted || save.musicOff) return;
    const tempo = [.42, .3, .5, .27, .55, .22, .34, .46, .38, .62][scaleW], sc = SCALES[scaleW];
    while (nextNote < ac.currentTime + .3) {
      if (playing && R() < .62) {
        const m = sc[(R() * sc.length) | 0] - (R() < .2 ? 12 : 0);
        if (scaleW === 0) tone(mtof(m), nextNote, 1.3, 'triangle', .05, music, 2);
        else if (scaleW === 1) tone(mtof(m), nextNote, .45, 'sine', .07, music, 4);
        else if (scaleW === 2) tone(mtof(m + 12), nextNote, 2.4, 'sine', .035, music, 2.76);
        else if (scaleW === 3) tone(mtof(m), nextNote, .4, 'triangle', .06, music, 3);
        else if (scaleW === 4) tone(mtof(m), nextNote, 1.8, 'sine', .05, music, 1.5);
        else if (scaleW === 5) tone(mtof(m + 12), nextNote, .18, 'square', .018, music);
        else if (scaleW === 6) tone(mtof(m), nextNote, .32, 'triangle', .055, music, 2);
        else if (scaleW === 7) tone(mtof(m), nextNote, 1.4, 'sine', .05, music, 3);
        else if (scaleW === 8) tone(mtof(m - 12), nextNote, .7, 'triangle', .06, music, 1.5);
        else tone(mtof(m + 12), nextNote, 2.6, 'sine', .032, music, 2.76);
      }
      if (step % 16 === 0) { const root = sc[0] - 24; tone(mtof(root), nextNote, tempo * 14, 'sine', playing ? .045 : .025, music); tone(mtof(root + 7), nextNote, tempo * 14, 'sine', playing ? .03 : .018, music); }
      nextNote += tempo; step++;
    }
  }
  return {
    init,
    setWorld(i, isNight) { const w = WORLDS[i]; scaleW = w ? w.music : 0; const nw = w ? w.id : 'park', nn = !!isNight; if (nw !== wid || nn !== night) { wid = nw; night = nn; applyBed(); } },
    frame(rainLv, wind, playing) {
      if (!ac) return;
      const t = ac.currentTime;
      rainG.gain.setTargetAtTime(Math.min(.07, rainLv * .03), t, .3);
      windG.gain.setTargetAtTime(t < duckUntil ? 0 : Math.min(.16, Math.abs(wind) * .15), t, .25);
      drops(t, rainLv);
      windF.frequency.setTargetAtTime(300 + Math.abs(wind) * 500 + Math.sin(t * .7) * 80, t, .2);
      if (t >= duckUntil) amb.gain.setTargetAtTime(state === 'paused' ? .2 : playing ? .9 : .65, t, .4);
      life(t);
      tickMusic(playing);
    },
    event(type, o = {}) {
      if (!ac || save.muted || save.fxOff) return;
      const t = ac.currentTime + .02;
      ({
        wind: () => gust(t, o.dir || 1, .22, 1.3),
        gale: () => { gust(t, 1, .26, 1.6); gust(t + .25, -1, .24, 1.6); LIFE.rumble(t, 0, .09, 2.5); },
        rain: () => patter(t, 2.2),
        warn: () => LIFE.rumble(t, 0, .06, 1.4),
        bolt: () => thunder(t),
        frond: () => rustle(t, o.dir || 1),
        monkey: () => monkey(t),
        snow: () => hush(t),
        blizzard: () => howl(t, 5.5),
        birds: () => flock(t),
        twister: () => twister(t, 6.5),
        debris: () => clatter(t),
        wave: () => crash(t),
        crab: () => clicks(t),
        surge: () => rush(t, 7),
        eye: () => calm(t),
        sun: () => sunny(t),
        miss: () => { const g = gain(sfx); env(g, t, .005, .05, .14); const o = osc('triangle', 240, t, .18, g); o.frequency.exponentialRampToValueAtTime(150, t + .14); },
        litter: () => { rustle(t, R() < .5 ? -1 : 1); gust(t, 1, .08, 1.2); },
        pigeons: () => { flock(t); LIFE.coo(t + .3, side()); LIFE.coo(t + 1, side()); },
        bin: () => { const g = gain(filt('bandpass', 900, 3, sfx)); env(g, t, .002, .12, .35); osc('triangle', 310, t, .4, g); osc('triangle', 467, t, .3, g); },
        drift: () => { howl(t, 3); patter(t, 2.5); },
        mirage: () => { [880, 1108, 1318].forEach((f, i) => { const g = gain(bus(0, .7, sfx)); env(g, t + i * .12, .4, .02, 1.4); osc('sine', f, t + i * .12, 2, g); osc('sine', 7, t, 2, mod(g.gain, .01)); }); },
        devil: () => twister(t, 4),
        ash: () => { hush(t); LIFE.rumble(t, 0, .05, 2); },
        crack: () => { thunder(t); LIFE.steam(t + .2, 0); LIFE.bubble(t + .5, side()); },
        tremor: () => { LIFE.rumble(t, 0, .16, 3); const g = gain(filt('lowpass', 90, 0, sfx)); env(g, t, .2, .25, 2.6, .5); osc('sine', 38, t, 3.4, g); osc('sine', 9, t, 3.4, mod(g.gain, .12)); },
        night: () => { [196, 247, 294].forEach((f, i) => { const g = gain(bus(0, .8, sfx)); env(g, t + i * .3, 1.2, .025, 3); osc('sine', f, t + i * .3, 4.6, g); }); },
        ice: () => { LIFE.icecrack(t, side()); LIFE.icecrack(t + .25, side()); LIFE.tinkle(t + .4, side()); },
        icetap: () => LIFE.icecrack(t, 0),
        floe: () => { LIFE.creak(t, side(), 120); LIFE.splash(t + .2, side()); },
        gustword: () => [79, 84, 88, 91, 96].forEach((m, i) => { const g = gain(bus(0, .5, sfx)); env(g, t + .15 + i * .06, .004, .06, .9); osc('triangle', mtof(m), t + .15 + i * .06, 1, g); })
      }[type] || (() => {}))();
    },
    click(i) { if (ac) tone(mtof(SCALES[scaleW][i % 8] + 12), ac.currentTime, .12, 'sine', .07); },
    found() { if (!ac) return; const t = ac.currentTime, sc = SCALES[scaleW]; [0, 2, 4, 7].forEach((d, i) => tone(mtof(sc[d % 8] + 12 + (d >= 8 ? 12 : 0)), t + i * .07, .6, 'triangle', .09, sfx, 2)); },
    bonus() { if (!ac) return; const t = ac.currentTime; [0, 4, 7, 12, 16, 19].forEach((d, i) => tone(mtof(72 + d), t + i * .055, .7, 'sine', .08, sfx, 3)); },
    thunder() { if (ac) thunder(ac.currentTime + .02); },
    whoosh() { if (ac) gust(ac.currentTime + .02, R() < .5 ? -1 : 1, .14, 1); },
    brush() { if (!ac) return; const g = gain(filt('highpass', 2200, 0, sfx)); env(g, ac.currentTime, .005, .12, .34); nz(ac.currentTime, .22, g); },   // a soft whoosh, loud enough to hear over the weather
    swap() { if (!ac) return; const t = ac.currentTime; tone(520, t, .1, 'square', .03); tone(780, t + .09, .12, 'square', .03); },
    celebrate() {
      if (!ac || save.muted) return; const t = ac.currentTime + .05;
      [0, 4, 7, 12, 16, 19, 24].forEach((d, i) => tone(mtof(72 + d), t + i * .06, 1.1, 'sine', .07, sfx, 3));
      (WORLD_LIFE[wid] || []).filter(([, , when]) => when !== 'n').slice(0, 2).forEach(([n], i) => { try { LIFE[n](t + .5 + i * .45, side()); } catch (e) {} });
    },
    win() { if (!ac) return; const t = ac.currentTime, sc = SCALES[scaleW]; [0, 1, 2, 3, 4, 5, 6, 7].forEach((d, i) => tone(mtof(sc[d] + 12), t + i * .09, .9, 'triangle', .08, sfx, 2)); },
    mute(m) { save.muted = m; if (!m && save.musicOff && save.fxOff) save.musicOff = save.fxOff = false; persist(); if (master) master.gain.setTargetAtTime(m ? 0 : 1.5, ac.currentTime, .05); this.apply(); },
    setMusic(on) { save.musicOff = !on; this.sync(); },
    setFx(on) { save.fxOff = !on; this.sync(); },
    sync() { save.muted = !!(save.musicOff && save.fxOff); persist(); if (master) master.gain.setTargetAtTime(save.muted ? 0 : 1.5, ac.currentTime, .05); this.apply(); },
    apply() { if (!ac) return; music.gain.setTargetAtTime(save.musicOff ? 0 : .5, ac.currentTime, .05); fxG.gain.setTargetAtTime(save.fxOff ? 0 : 1, ac.currentTime, .05); },
    _ctx: () => ac, _tap: () => master
  };
})();

