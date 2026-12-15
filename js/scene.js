// Letter Weather · the scene: sky, trees, weather, drawn on canvas
// Plain JavaScript, loaded in order by index.html. Files share one global scope.
// ================= the scene: sky, trees, weather =================
const scene = (() => {
  const bgC = $('bg'), fxC = $('fx'), b = bgC.getContext('2d'), f = fxC.getContext('2d');
  const PAL = [
    {sky: ['#8fbfe8', '#cfe3f2', '#fbe6ea'], hill: ['#a9bcd4', '#8ea7c2'], ground: ['#7fa36b', '#56794c'], bark: '#4a3434', bloom: ['#ffd9e5', '#ffc4d8', '#ffeaf1', '#f6a9c5'], dark: 'rgba(40,50,70,', rain: 'rgba(255,255,255,'},
    {sky: ['#6f7f99', '#a9b3c4', '#dcd8d6'], hill: ['#8a95a8', '#6f7b90'], ground: ['#6b8a5e', '#4b6644'], bark: '#3e2e30', bloom: ['#ffd0de', '#ffbdd2', '#ffe4ec', '#f0a2bf'], dark: 'rgba(40,45,60,', rain: 'rgba(255,255,255,'},
    {sky: ['#2c3466', '#8d6f9e', '#f2a98f', '#ffd7b0'], hill: ['#6b5a86', '#4b3f66'], ground: ['#3c3350', '#272038'], bark: '#2e2027', bloom: ['#ffc6d3', '#f7a3bb', '#ffdccc', '#e98aa8'], dark: 'rgba(30,20,45,', rain: 'rgba(255,235,225,'},
    {sky: ['#0d0a16', '#211633', '#3d1f3c'], hill: ['#120d1b', '#0b0812'], ground: ['#151019', '#0b080e'], bark: '#1d1418', bloom: ['#ffb6d3', '#ff9fc6', '#ffd6e8', '#f48bb7'], dark: 'rgba(5,3,10,', rain: 'rgba(215,200,255,'},
    {sky: ['#3a3f73', '#c98aa0', '#ffb48a', '#ffe3b0'], hill: ['#7a6a95', '#5a4c78'], ground: ['#4a4060', '#2e2640'], bark: '#3a2830', bloom: ['#ffd0dc', '#ffb3c9', '#ffe6da', '#f29ab6'], dark: 'rgba(40,30,60,', rain: 'rgba(255,245,235,'}
  ];
  const JPAL = [
    {sky: ['#9fd3c7', '#d8efe2', '#f4f7e6'], layers: ['#8fc2a6', '#5a9a72', '#336f4c'], mist: .3, ground: '#22503a', leaf: ['#6fbf5a', '#4fa64a', '#8fd26a', '#3e8f45'], dark: 'rgba(20,45,35,', rain: 'rgba(255,255,255,', palm: '#4a3424', frond: ['#2f8a42', '#58b552', '#1f6e35']},
    {sky: ['#5fb6e0', '#bfe6f0', '#eef6d6'], layers: ['#79b48e', '#468a5c', '#286540'], mist: .15, ground: '#1f4c33', leaf: ['#7acb5e', '#58b04c', '#9bd86e', '#41944a'], dark: 'rgba(20,45,35,', rain: 'rgba(255,255,255,', palm: '#4a3424', frond: ['#2f8a42', '#62c058', '#1f6e35']},
    {sky: ['#43544f', '#77877f', '#a3ae9f'], layers: ['#55705f', '#3a5a45', '#22402d'], mist: .35, ground: '#183626', leaf: ['#5aa850', '#3f8f45', '#74b862', '#2f7a3d'], dark: 'rgba(15,30,25,', rain: 'rgba(235,245,240,', palm: '#3a2a1e', frond: ['#2a7a3c', '#4f9f4a', '#1b5e2e']},
    {sky: ['#04100b', '#0b2117', '#123022'], layers: ['#0f2a1e', '#0a2017', '#06140e'], mist: .08, ground: '#040c08', leaf: ['#2f6b3c', '#24593a', '#3d7a45', '#1d4a2c'], dark: 'rgba(0,5,3,', rain: 'rgba(190,230,210,', palm: '#120c08', frond: ['#0f3a22', '#1a4f2e', '#0a2a18']},
    {sky: ['#3d4a6b', '#c99a7a', '#ffcf8a', '#ffe8b8'], layers: ['#8a8f6a', '#5f7a4e', '#3a5a36'], mist: .25, ground: '#2a4428', leaf: ['#8ccf62', '#6ab655', '#a8d870', '#4e9a4a'], dark: 'rgba(40,35,30,', rain: 'rgba(255,245,230,', palm: '#3a2818', frond: ['#3c8a40', '#78b852', '#255f30']}
  ];
  const SPAL = [
    {sky: ['#9ec9ef', '#dbeefa', '#f6f9fc'], peaks: ['#c4d3e6', '#98aecb', '#71899f'], snow: '#ffffff', pine: '#2e4a45', field: ['#f2f7fc', '#d9e5f1'], dark: 'rgba(40,55,80,', flake: 'rgba(255,255,255,'},
    {sky: ['#8a9bb3', '#c4cfdc', '#e6ebf1'], peaks: ['#aebbcc', '#8495ac', '#62738d'], snow: '#f4f7fb', pine: '#28403d', field: ['#e9eff6', '#cdd8e4'], dark: 'rgba(40,50,70,', flake: 'rgba(255,255,255,'},
    {sky: ['#b8c2cc', '#d6dde3', '#eef1f4'], peaks: ['#ccd4dd', '#b2bdc9', '#97a4b3'], snow: '#f8fafc', pine: '#3a4e4c', field: ['#f1f4f7', '#dbe2e9'], dark: 'rgba(120,130,145,', flake: 'rgba(255,255,255,'},
    {sky: ['#060b1c', '#0e1a38', '#1b2b52'], peaks: ['#22304f', '#18233d', '#10192d'], snow: '#9fb2d6', pine: '#0a1420', field: ['#3a4a70', '#1e2a46'], dark: 'rgba(0,3,10,', flake: 'rgba(220,230,255,'},
    {sky: ['#4a5a8a', '#e3a3a0', '#ffd0a0', '#fff1d8'], peaks: ['#cdb6c8', '#a894b0', '#7f7196'], snow: '#fff3ea', pine: '#3a3a4a', field: ['#fff4ec', '#f0d9d0'], dark: 'rgba(60,45,70,', flake: 'rgba(255,250,245,'}
  ];
  const TPAL = [
    {sky: ['#8ec5f0', '#cfe8f7', '#fdf1d8'], far: '#9fb37a', field: ['#ecc65e', '#c99a32'], barn: '#b5312a', dark: 'rgba(60,50,30,', rain: 'rgba(255,255,255,', leaf: ['#e8c25a', '#d4a73c', '#f0d77a', '#9ac46a'], cloud: 'rgba(255,255,255,.8)'},
    {sky: ['#c9b58f', '#e6d3a6', '#f3e2b8'], far: '#b8a676', field: ['#e6be5a', '#c2922e'], barn: '#a52e27', dark: 'rgba(90,70,40,', rain: 'rgba(255,245,225,', leaf: ['#d9b45a', '#c49a40', '#e8cf86', '#a88a4a'], cloud: 'rgba(240,225,195,.7)'},
    {sky: ['#2b3634', '#56665a', '#8c9a7c'], far: '#56654a', field: ['#a8923f', '#7d6a2a'], barn: '#7d2420', dark: 'rgba(20,28,22,', rain: 'rgba(225,235,225,', leaf: ['#b39a48', '#8c7834', '#c8b060', '#6f8a46'], cloud: 'rgba(40,50,45,.75)'},
    {sky: ['#0b0f1a', '#1a2236', '#2c3550'], far: '#151b18', field: ['#4a4228', '#2c2716'], barn: '#4a1714', dark: 'rgba(0,0,5,', rain: 'rgba(200,210,235,', leaf: ['#6a5a30', '#544624', '#7d6c3a', '#3d4a2a'], cloud: 'rgba(30,34,50,.8)'},
    {sky: ['#79b9ef', '#bfe2f7', '#fff3d6'], far: '#9cc27a', field: ['#f0cc62', '#cfa33a'], barn: '#c13a30', dark: 'rgba(60,50,30,', rain: 'rgba(255,255,255,', leaf: ['#f0cc62', '#e2b44a', '#f6de8a', '#a6cf74'], cloud: 'rgba(255,255,255,.9)'}
  ];
  const BPAL = [
    {sky: ['#7cc8f2', '#bfe8f7', '#fff5dc'], sea: ['#2bb3d1', '#1a7fa8'], sand: ['#f6dfa8', '#e8c27e'], dark: 'rgba(30,60,80,', rain: 'rgba(255,255,255,', leaf: ['#7ccf6a', '#5ab35a', '#a0dc7a', '#3f9a4a'], sun: [.8, .2], cloud: 'rgba(255,255,255,.85)'},
    {sky: ['#4fb2f0', '#9fd8f7', '#e6f6ff'], sea: ['#1fa9cf', '#127a9e'], sand: ['#fbe4b0', '#efc988'], dark: 'rgba(30,60,80,', rain: 'rgba(255,255,255,', leaf: ['#7ccf6a', '#5ab35a', '#a0dc7a', '#3f9a4a'], sun: [.5, .1], cloud: 'rgba(255,255,255,.9)'},
    {sky: ['#7fa9c9', '#b9d3e3', '#e4eef3'], sea: ['#3a8fa8', '#24647a'], sand: ['#e9d3a2', '#d3b27a'], dark: 'rgba(30,50,70,', rain: 'rgba(255,255,255,', leaf: ['#6fb860', '#4f9a4f', '#8fca72', '#3a8a45'], sun: null, cloud: 'rgba(240,245,250,.85)'},
    {sky: ['#07142a', '#10284a', '#1d3d66'], sea: ['#0f3550', '#081e30'], sand: ['#4a4658', '#2c2a36'], dark: 'rgba(0,5,15,', rain: 'rgba(200,220,255,', leaf: ['#2f5a3a', '#244a30', '#3a6a44', '#1d3a28'], sun: null, moon: true, cloud: 'rgba(30,45,70,.7)'},
    {sky: ['#4a3f86', '#e0708a', '#ffb06a', '#ffe2a0'], sea: ['#d0807a', '#6a4a7a'], sand: ['#efb88e', '#c98a6a'], dark: 'rgba(60,30,50,', rain: 'rgba(255,240,230,', leaf: ['#8ac66a', '#6aa858', '#a8d47a', '#4f8a4a'], sun: [.3, .43], cloud: 'rgba(255,200,180,.7)'}
  ];
  const HPAL = [
    {sky: ['#6d7f93', '#a6b4c2', '#d6dcdf'], sea: ['#4f6f80', '#2f4a5a'], land: '#3a4a50', house: ['#c9b89a', '#9aa7b0', '#b39a8a'], dark: 'rgba(30,40,50,', rain: 'rgba(235,240,245,', leaf: ['#5a8a5a', '#4a7a4a', '#6a9a6a', '#3a6a40'], palm: '#4a3424', frond: ['#2e6e3e', '#4f9a4f', '#1f5230'], beam: 0},
    {sky: ['#4c5b6b', '#76848f', '#a3abb0'], sea: ['#3b5666', '#223644'], land: '#2c3a40', house: ['#a99a80', '#7f8b94', '#94806f'], dark: 'rgba(20,30,40,', rain: 'rgba(230,235,240,', leaf: ['#4f7a4f', '#3f6a40', '#5f8a5f', '#30583a'], palm: '#3a2a1e', frond: ['#2a643a', '#468a48', '#1a4a2a'], beam: .5},
    {sky: ['#14191f', '#262f38', '#3f4a54'], sea: ['#1c2a32', '#0c151a'], land: '#141c20', house: ['#4a4438', '#3a4046', '#463a32'], dark: 'rgba(0,5,10,', rain: 'rgba(210,220,230,', leaf: ['#2f4a34', '#243a2a', '#3a5a40', '#1a3020'], palm: '#1a120c', frond: ['#143a22', '#20502e', '#0c2a18'], beam: 1},
    {sky: ['#3d6fa8', '#7fa8cf', '#bcd4e6'], sea: ['#2f5f78', '#1c3e50'], land: '#2a3a40', house: ['#c0b090', '#9aa8b2', '#ae9884'], dark: 'rgba(20,35,50,', rain: 'rgba(240,245,250,', leaf: ['#5a8a5a', '#4a7a4a', '#6a9a6a', '#3a6a40'], palm: '#4a3424', frond: ['#2e6e3e', '#4f9a4f', '#1f5230'], beam: 0, eyewall: true},
    {sky: ['#7fb8e8', '#cbe3f2', '#ffeccc'], sea: ['#3fa3c0', '#246f8a'], land: '#4a5a48', house: ['#f0d6a8', '#bfd2de', '#e8b8a0'], dark: 'rgba(30,50,60,', rain: 'rgba(255,255,255,', leaf: ['#7ccf6a', '#5ab35a', '#a0dc7a', '#3f9a4a'], palm: '#5a4028', frond: ['#3a8a44', '#62b058', '#2a6a36'], beam: 0}
  ];
  const WPAL = [
    {sky: ['#8fc3ea', '#cfe6f5', '#f4f8ee'], hill: ['#7fb86a', '#5c9550'], far: ['#a7c3d6', '#8aa9c0'], dark: 'rgba(30,50,40,', rain: 'rgba(255,255,255,', leaf: ['#7fb86a', '#5c9550', '#9fd080', '#4a8a46'], flake: 'rgba(255,255,255,'},
    {sky: ['#7fa6c8', '#b8cfe0', '#e3ebf0'], hill: ['#6fa660', '#4f8848'], far: ['#9ab4c6', '#7d98ac'], dark: 'rgba(30,45,55,', rain: 'rgba(255,255,255,', leaf: ['#6fa660', '#4f8848', '#8fc078', '#3f7a40'], flake: 'rgba(255,255,255,'},
    {sky: ['#2d2a3a', '#5a4f66', '#8a7a86'], hill: ['#46603e', '#2e4628'], far: ['#5a5868', '#45434f'], dark: 'rgba(20,10,20,', rain: 'rgba(235,225,240,', leaf: ['#4f6a46', '#3a5236', '#607a56', '#2e4628'], flake: 'rgba(240,235,245,', alert: true},
    {sky: ['#060a18', '#101a33', '#1e2c4e'], hill: ['#18261c', '#0e1812'], far: ['#1a2440', '#121a30'], dark: 'rgba(0,3,10,', rain: 'rgba(200,215,255,', leaf: ['#2a3a2e', '#1e2c22', '#34483a', '#142018'], flake: 'rgba(220,230,255,', stars: true},
    {sky: ['#69b6f0', '#b9e0f8', '#fff2d0'], hill: ['#86c46e', '#60a252'], far: ['#a8d0e6', '#8ab8d4'], dark: 'rgba(30,50,40,', rain: 'rgba(255,255,255,', leaf: ['#86c46e', '#60a252', '#a6d88a', '#4f9446'], flake: 'rgba(255,255,255,', sun: true}
  ];
  let world = 'park', sweep = null, monkey = null, flies = [], fog = null, stars = [], flock = null, twist = null, mill = 0, wave = null, surge = null, crab = null, pings = [], spin = 0, eyeCalm = 0;
  let W = 0, H = 0, dpr = 1, S = 100, GY = 0, BX = 0, tod = 0, t = 0;
  let tree = null, blossoms = [], petals = [], rain = [], clouds = [], bgImg = null, sprites = [], pspr = [];
  let rainLv = .2, rainT = .2, wind = 0, windT = 0, flash = 0, bolt = null, warm = 0, base = .2, clearSky = false;
  function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let x = Math.imul(s ^ s >>> 15, 1 | s); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
  let trees = [];
  function growAll() {
    blossoms = [];
    trees = [[5, .12, .55, 6], [23, .9, .52, 6], [11, .5, 1, 8]].map(([seed, fx, sc, md]) => ({t: grow(seed, sc, md), fx, sc}));
    tree = trees[trees.length - 1].t;
  }
  function grow(seed, sc, md) {
    const R = rng(seed);
    function seg(a, len, w, d) {
      const s = {a, len, w, d, bend: (R() - .5) * .5, ph: R() * 6.28, kids: [], bl: []};
      if (d >= md - 4) { const n = d >= md - 2 ? 3 + (R() * 4 | 0) : 1 + (R() * 2 | 0); for (let i = 0; i < n; i++) { const o = {u: .35 + R() * .75, ox: (R() - .5) * .5, oy: (R() - .5) * .35, s: (.7 + R() * .6) * Math.max(.75, sc), k: R() * 4 | 0, alive: true, x: 0, y: 0, z: R()}; s.bl.push(o); blossoms.push(o); } }
      if (d < md && len > .06) { const n = d < 1 ? 2 : R() < .72 ? 2 : 3; for (let i = 0; i < n; i++) { const side = n === 2 ? (i ? 1 : -1) : i - 1; let sp = side * (.32 + R() * .38); if (d >= 2) sp += Math.sign(sp || 1) * .025 * (d - 1); s.kids.push(seg(sp + (R() - .5) * .2, len * (.7 + R() * .14), w * .68, d + 1)); } }
      return s;
    }
    return seg(-.05 + (R() - .5) * .2, 1, .16, 0);
  }
  function flower(col) {
    const c = document.createElement('canvas'), n = 48; c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2);
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * Math.PI * 2 / 5); const gr = g.createLinearGradient(0, 0, 0, -n * .45); gr.addColorStop(0, '#fff6f9'); gr.addColorStop(1, col);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-n * .22, -n * .14, -n * .2, -n * .4, -n * .05, -n * .44); g.lineTo(0, -n * .38); g.lineTo(n * .05, -n * .44); g.bezierCurveTo(n * .2, -n * .4, n * .22, -n * .14, 0, 0); g.fillStyle = gr; g.globalAlpha = .92; g.fill(); g.restore(); }
    g.globalAlpha = 1; g.beginPath(); g.arc(0, 0, n * .07, 0, 7); g.fillStyle = '#d6577f'; g.fill(); return c;
  }
  function petal(col) {
    const c = document.createElement('canvas'), n = 24; c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2);
    const gr = g.createLinearGradient(0, n * .4, 0, -n * .4); gr.addColorStop(0, '#fff5f8'); gr.addColorStop(1, col);
    g.beginPath(); g.moveTo(0, n * .42); g.bezierCurveTo(-n * .42, n * .1, -n * .3, -n * .42, -n * .06, -n * .38); g.lineTo(0, -n * .28); g.lineTo(n * .06, -n * .38); g.bezierCurveTo(n * .3, -n * .42, n * .42, n * .1, 0, n * .42); g.fillStyle = gr; g.fill(); return c;
  }
  function canvasFor() { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
  function skyFill(g, cols, h) { const sky = g.createLinearGradient(0, 0, 0, h); cols.forEach((col, i) => sky.addColorStop(i / (cols.length - 1), col)); g.fillStyle = sky; g.fillRect(0, 0, W, H); }
  function buildPark() {
    const P = PAL[tod], [c, g] = canvasFor();
    skyFill(g, P.sky, GY);
    if (tod === 2 || tod === 4) { const sx = tod === 2 ? W * .8 : W * .25, sy = H * .28; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, H * .45); sg.addColorStop(0, 'rgba(255,200,150,.9)'); sg.addColorStop(.12, 'rgba(255,160,120,.5)'); sg.addColorStop(1, 'rgba(255,150,120,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(sx, sy, Math.min(W, H) * .07, 0, 7); g.fillStyle = '#ffe2bd'; g.fill(); }
    const R = rng(99), HZ = H * .62;
    if (tod === 3) {
      let x = -10;
      while (x < W + 20) { const bw = 24 + R() * 50, bh = H * (.14 + R() * .3); g.fillStyle = R() < .5 ? '#160f22' : '#1b1328'; g.fillRect(x, HZ - bh, bw, H);
        g.fillStyle = 'rgba(255,205,130,.55)'; for (let yy = HZ - bh + 8; yy < H; yy += 10) for (let xx = x + 5; xx < x + bw - 6; xx += 9) if (R() < .2) g.fillRect(xx, yy, 3.5, 4.5);
        if (R() < .25) { g.fillStyle = '#ff4f7a'; g.fillRect(x + bw / 2 - 1, HZ - bh - 14, 2, 14); } x += bw + 2 + R() * 6; }
    } else {
      P.hill.forEach((col, i) => { g.beginPath(); g.moveTo(0, H); g.lineTo(0, HZ);
        for (let xx = 0; xx <= W; xx += 8) g.lineTo(xx, HZ + i * H * .05 - Math.sin(xx / W * 3 + i * 2) * H * .04 - Math.sin(xx / W * 9 + i) * H * .012);
        g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); });
    }
    const gg = g.createLinearGradient(0, GY - 20, 0, H); gg.addColorStop(0, P.ground[0]); gg.addColorStop(1, P.ground[1]);
    g.beginPath(); g.moveTo(0, GY); g.quadraticCurveTo(W / 2, GY - 16, W, GY); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = gg; g.fill();
    bgImg = c;
  }
  function buildJungle() {
    const P = JPAL[tod], [c, g] = canvasFor();
    skyFill(g, P.sky, H * .7);
    if (tod === 4) { const sx = W * .3, sy = H * .36, sg = g.createRadialGradient(sx, sy, 0, sx, sy, H * .5); sg.addColorStop(0, 'rgba(255,215,150,.95)'); sg.addColorStop(.15, 'rgba(255,190,120,.5)'); sg.addColorStop(1, 'rgba(255,170,110,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); }
    if (tod === 3) { g.beginPath(); g.arc(W * .75, H * .14, Math.min(W, H) * .05, 0, 7); g.fillStyle = '#e8f3d8'; g.shadowColor = '#cfe8c0'; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; }
    const R = rng(7 + tod);
    P.layers.forEach((col, li) => {
      const top = H * (.42 + li * .13);
      if (li === 0 && tod === 4) { g.fillStyle = col; const tx = W * .62, tw = W * .16; g.fillRect(tx, top - H * .12, tw, H * .2); g.fillRect(tx + tw * .15, top - H * .17, tw * .7, H * .06); g.fillRect(tx + tw * .32, top - H * .21, tw * .36, H * .05); }
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
      for (let x = -20; x <= W + 40; x += 18 + R() * 22) { const r = 22 + R() * 30 + li * 8; g.lineTo(x, top - r * .4 - R() * 18); }
      g.lineTo(W, H); g.closePath(); g.fill();
      for (let x = -10; x < W + 30; x += 26 + R() * 26) { g.beginPath(); g.arc(x, top + R() * 10, 20 + R() * 26 + li * 6, Math.PI, 0); g.fill(); }
      if (li < 2) { const m = g.createLinearGradient(0, top - H * .02, 0, top + H * .12); m.addColorStop(0, 'rgba(255,255,255,0)'); m.addColorStop(.5, 'rgba(240,250,245,' + P.mist + ')'); m.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = m; g.fillRect(0, top - H * .02, W, H * .14); }
    });
    g.fillStyle = P.ground; g.fillRect(0, H * .9, W, H * .1);
    bgImg = c;
  }
  function buildSnow() {
    const P = SPAL[tod], [c, g] = canvasFor();
    skyFill(g, P.sky, H * .65);
    const R = rng(31 + tod);
    if (tod === 3) { stars = Array.from({length: 120}, () => ({x: R() * W, y: R() * H * .5, r: R() * 1.4 + .3, p: R() * 6})); g.beginPath(); g.arc(W * .2, H * .12, Math.min(W, H) * .045, 0, 7); g.fillStyle = '#eef2ff'; g.shadowColor = '#c9d6ff'; g.shadowBlur = 30; g.fill(); g.shadowBlur = 0; } else stars = [];
    if (tod === 4) { const sx = W * .7, sy = H * .42, sg = g.createRadialGradient(sx, sy, 0, sx, sy, H * .5); sg.addColorStop(0, 'rgba(255,225,170,.95)'); sg.addColorStop(.14, 'rgba(255,190,150,.5)'); sg.addColorStop(1, 'rgba(255,170,140,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, H); }
    P.peaks.forEach((col, li) => {
      const base = H * (.5 + li * .1), pts = [];
      let x = -40;
      while (x < W + 60) { const w = 60 + R() * 90 + li * 20, h = H * (.12 + R() * .16 - li * .02); pts.push([x, base], [x + w / 2, base - h], [x + w, base]); x += w * (.55 + R() * .3); }
      g.fillStyle = col; g.beginPath(); g.moveTo(-40, H);
      pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(W + 60, H); g.closePath(); g.fill();
      g.fillStyle = P.snow; g.globalAlpha = li === 0 ? .85 : .95;
      for (let i = 0; i < pts.length; i += 3) {
        const [ax, ay] = pts[i], [px, py] = pts[i + 1], [bx] = pts[i + 2], k = .34;
        g.beginPath(); g.moveTo(px, py); g.lineTo(px + (ax - px) * k, py + (ay - py) * k);
        g.lineTo(px + (ax - px) * k * .6, py + (ay - py) * k * .85); g.lineTo(px, py + (ay - py) * k * .7);
        g.lineTo(px + (bx - px) * k * .55, py + (ay - py) * k * .9); g.lineTo(px + (bx - px) * k, py + (ay - py) * k); g.closePath(); g.fill();
      }
      g.globalAlpha = 1;
      if (li === 2) for (let i = 0; i < 9; i++) { const px = R() * W, ph = 18 + R() * 26, py = base + R() * H * .06; g.fillStyle = P.pine; g.beginPath(); g.moveTo(px, py - ph); g.lineTo(px - ph * .3, py); g.lineTo(px + ph * .3, py); g.closePath(); g.fill(); }
    });
    const fg = g.createLinearGradient(0, H * .82, 0, H); fg.addColorStop(0, P.field[0]); fg.addColorStop(1, P.field[1]);
    g.beginPath(); g.moveTo(0, H * .86); g.quadraticCurveTo(W * .5, H * .8, W, H * .87); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = fg; g.fill();
    bgImg = c;
  }
  function buildTornado() {
    const P = TPAL[tod], [c, g] = canvasFor(), HZ = H * .6;
    skyFill(g, P.sky, HZ);
    if (tod === 3) { const R0 = rng(5); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (.3 + R0() * .6) + ')'; g.fillRect(R0() * W, R0() * HZ * .8, 1.4, 1.4); } }
    if (tod === 4) { [['#ff6b6b', 0], ['#ffb347', 1], ['#ffe066', 2], ['#7ed957', 3], ['#5ab0ff', 4], ['#9b7bff', 5]].forEach(([col, i]) => { g.beginPath(); g.arc(W * .62, HZ + H * .05, W * (.62 - i * .035), Math.PI, 0); g.lineWidth = W * .035; g.strokeStyle = col; g.globalAlpha = .32; g.stroke(); }); g.globalAlpha = 1; }
    const R = rng(77 + tod);
    for (let i = 0; i < 7; i++) { const cx = R() * W, cy = H * (.08 + R() * .2), r = 40 + R() * 70; g.fillStyle = P.cloud; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + (k - 2) * r * .45, cy + Math.abs(k - 2) * 6, r * (.5 + R() * .3), 0, 7); g.fill(); } }
    if (tod === 2 || tod === 3) { const wg = g.createLinearGradient(0, 0, 0, H * .32); wg.addColorStop(0, 'rgba(15,20,18,.85)'); wg.addColorStop(1, 'rgba(15,20,18,0)'); g.fillStyle = wg; g.fillRect(0, 0, W, H * .32); }
    g.fillStyle = P.far; g.beginPath(); g.moveTo(0, HZ); for (let x = 0; x <= W; x += 20) g.lineTo(x, HZ - 6 - Math.sin(x / 50) * 4 - R() * 4); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    const fg = g.createLinearGradient(0, HZ, 0, H); fg.addColorStop(0, P.field[0]); fg.addColorStop(1, P.field[1]); g.fillStyle = fg; g.fillRect(0, HZ + 4, W, H);
    g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 2;
    for (let i = 1; i < 14; i++) { const y = HZ + 4 + Math.pow(i / 14, 1.8) * (H - HZ); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // barn and silo
    const bx = W * .08, by = HZ + H * .035, bw = W * .2, bh = bw * .62;
    g.fillStyle = P.barn; g.fillRect(bx, by - bh, bw, bh);
    g.beginPath(); g.moveTo(bx - bw * .06, by - bh); g.lineTo(bx + bw / 2, by - bh * 1.55); g.lineTo(bx + bw * 1.06, by - bh); g.closePath(); g.fillStyle = tod === 3 ? '#1a1012' : '#3a2a24'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.strokeRect(bx + bw * .35, by - bh * .62, bw * .3, bh * .62);
    g.beginPath(); g.moveTo(bx + bw * .35, by - bh * .62); g.lineTo(bx + bw * .65, by); g.moveTo(bx + bw * .65, by - bh * .62); g.lineTo(bx + bw * .35, by); g.stroke();
    g.fillStyle = tod === 3 ? '#3a3f4a' : '#b8bec6'; g.fillRect(bx + bw * 1.1, by - bh * 1.6, bw * .26, bh * 1.6);
    g.beginPath(); g.arc(bx + bw * 1.23, by - bh * 1.6, bw * .13, Math.PI, 0); g.fill();
    if (tod === 3) { g.fillStyle = '#ffcf6a'; g.fillRect(bx + bw * .12, by - bh * .8, bw * .12, bh * .16); }
    // fence
    g.strokeStyle = tod === 3 ? '#2a221a' : '#7a5a3a'; g.lineWidth = 3;
    const fy = HZ + H * .1;
    g.beginPath(); g.moveTo(0, fy - 10); g.lineTo(W, fy - 14); g.moveTo(0, fy - 2); g.lineTo(W, fy - 6); g.stroke();
    for (let x = 6; x < W; x += 34) { g.beginPath(); g.moveTo(x, fy + 4); g.lineTo(x, fy - 18 - (x / W) * 4); g.stroke(); }
    bgImg = c;
  }
  function windmill(x, y, h) {
    const col = tod === 3 ? '#2a2f3a' : '#6b6f78';
    b.strokeStyle = col; b.lineWidth = 2;
    b.beginPath(); b.moveTo(x - h * .16, y); b.lineTo(x - h * .03, y - h); b.moveTo(x + h * .16, y); b.lineTo(x + h * .03, y - h);
    for (let k = 1; k < 6; k++) { const yy = y - h * k / 6, w = h * (.16 - .13 * k / 6); b.moveTo(x - w, yy); b.lineTo(x + w, yy); }
    b.stroke();
    mill += (.6 + Math.abs(wind) * 9) * .016;
    for (let i = 0; i < 12; i++) { const a = mill + i * Math.PI / 6; b.beginPath(); b.moveTo(x, y - h); b.lineTo(x + Math.cos(a) * h * .32, y - h + Math.sin(a) * h * .32); b.lineWidth = h * .035; b.strokeStyle = tod === 3 ? '#4a505e' : '#e6e8ec'; b.stroke(); }
    b.beginPath(); b.moveTo(x, y - h); b.lineTo(x + (wind >= 0 ? -1 : 1) * h * .3, y - h - h * .04); b.lineTo(x + (wind >= 0 ? -1 : 1) * h * .3, y - h + h * .08); b.closePath(); b.fillStyle = col; b.fill();
  }
  function wheat() {
    const P = TPAL[tod];
    for (let i = 0; i < 46; i++) {
      const x = (i / 45) * W, h = S * (.5 + ((i * 37) % 10) / 22), y = H + 4, lean = wind * .45 + Math.sin(t * 2 + i * .7) * .08;
      const tx = x + Math.sin(lean) * h, ty = y - Math.cos(lean) * h;
      b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x, y - h * .5, tx, ty); b.lineWidth = 2; b.strokeStyle = P.field[1]; b.stroke();
      b.beginPath(); b.ellipse(tx, ty, h * .05, h * .14, lean, 0, 7); b.fillStyle = P.field[0]; b.fill();
    }
  }
  function distantTwister() {
    const x0 = W * .66 + Math.sin(t * .3) * W * .05, top = H * .2, bot = H * .6;
    b.beginPath();
    for (let k = 0; k <= 20; k++) { const q = k / 20, y = top + (bot - top) * q, w = (1 - q) * W * .1 + 4, x = x0 + Math.sin(q * 6 + t * 1.5) * 10 * q; b[k ? 'lineTo' : 'moveTo'](x - w, y); }
    for (let k = 20; k >= 0; k--) { const q = k / 20, y = top + (bot - top) * q, w = (1 - q) * W * .1 + 4, x = x0 + Math.sin(q * 6 + t * 1.5) * 10 * q; b.lineTo(x + w, y); }
    b.closePath(); b.fillStyle = tod === 3 ? 'rgba(70,76,96,.55)' : 'rgba(60,64,58,.55)'; b.fill();
  }
  function sunGlow(g, sx, sy, warmCol) {
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, H * .45); sg.addColorStop(0, warmCol || 'rgba(255,225,170,.95)'); sg.addColorStop(.12, 'rgba(255,200,150,.45)'); sg.addColorStop(1, 'rgba(255,180,140,0)');
    g.fillStyle = sg; g.fillRect(0, 0, W, H); g.beginPath(); g.arc(sx, sy, Math.min(W, H) * .065, 0, 7); g.fillStyle = '#fff1cf'; g.fill();
  }
  function puffs(g, R, col, n, y0, y1) { for (let i = 0; i < n; i++) { const cx = R() * W, cy = H * (y0 + R() * (y1 - y0)), r = 34 + R() * 60; g.fillStyle = col; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(cx + (k - 2) * r * .45, cy + Math.abs(k - 2) * 6, r * (.5 + R() * .3), 0, 7); g.fill(); } } }
  function buildBeach() {
    const P = BPAL[tod], [c, g] = canvasFor(), HZ = H * .5, SH = H * .74, R = rng(201 + tod);
    skyFill(g, P.sky, HZ);
    if (P.sun) sunGlow(g, W * P.sun[0], H * P.sun[1] + (tod === 4 ? HZ * .75 : 0));
    if (P.moon) { for (let i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .6) + ')'; g.fillRect(R() * W, R() * HZ * .85, 1.4, 1.4); } g.beginPath(); g.arc(W * .72, H * .14, Math.min(W, H) * .05, 0, 7); g.fillStyle = '#f3f1e6'; g.shadowColor = '#fff'; g.shadowBlur = 26; g.fill(); g.shadowBlur = 0; }
    puffs(g, R, P.cloud, 5, .06, .3);
    const sg = g.createLinearGradient(0, HZ, 0, SH); sg.addColorStop(0, P.sea[0]); sg.addColorStop(1, P.sea[1]); g.fillStyle = sg; g.fillRect(0, HZ, W, SH - HZ + 10);
    g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.moveTo(W * .62, HZ); g.quadraticCurveTo(W * .72, HZ - H * .035, W * .84, HZ); g.fill();
    if (P.moon || tod === 4) { g.fillStyle = P.moon ? 'rgba(255,255,240,.18)' : 'rgba(255,220,160,.3)'; for (let y = HZ + 4; y < SH; y += 6) { const w = (y - HZ) * .5 + 10; g.fillRect(W * (P.moon ? .72 : .3) - w / 2 + (R() - .5) * 10, y, w * (.4 + R() * .6), 2); } }
    const dg = g.createLinearGradient(0, SH, 0, H); dg.addColorStop(0, P.sand[0]); dg.addColorStop(1, P.sand[1]);
    g.fillStyle = dg; g.beginPath(); g.moveTo(0, SH + 6); g.quadraticCurveTo(W * .5, SH - 8, W, SH + 4); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    for (let i = 0; i < 26; i++) { g.fillStyle = ['#fff4ee', '#f7c7b8', '#e9d7c0'][i % 3]; g.beginPath(); g.ellipse(R() * W, SH + 20 + R() * (H - SH - 20), 3 + R() * 3, 2 + R() * 2, R() * 3, 0, 7); g.fill(); }
    // lifeguard tower
    const lx = W * .1, ly = SH + H * .03, lh = S * 1.4;
    g.strokeStyle = P.moon ? '#3a3a48' : '#e9e2d4'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(lx - lh * .22, ly); g.lineTo(lx - lh * .12, ly - lh * .6); g.moveTo(lx + lh * .22, ly); g.lineTo(lx + lh * .12, ly - lh * .6); g.moveTo(lx - lh * .18, ly - lh * .3); g.lineTo(lx + lh * .18, ly - lh * .3); g.stroke();
    g.fillStyle = P.moon ? '#5a3a3a' : '#e8553f'; g.fillRect(lx - lh * .2, ly - lh * .85, lh * .4, lh * .26);
    g.beginPath(); g.moveTo(lx - lh * .28, ly - lh * .85); g.lineTo(lx, ly - lh * 1.02); g.lineTo(lx + lh * .28, ly - lh * .85); g.closePath(); g.fillStyle = P.moon ? '#3a3a48' : '#f4f0e6'; g.fill();
    bgImg = c;
  }
  function beachLive() {
    const P = BPAL[tod], HZ = H * .5, SH = H * .74;
    b.strokeStyle = 'rgba(255,255,255,' + (P.moon ? .12 : .35) + ')'; b.lineWidth = 1.5;
    for (let i = 0; i < 14; i++) { const y = HZ + 6 + i * (SH - HZ) / 14, x = ((t * (12 + i * 3) + i * 97) % (W + 120)) - 60; b.beginPath(); b.moveTo(x, y); b.lineTo(x + 30 + i * 3, y); b.stroke(); }
    const sh = SH + 4 + Math.sin(t * .8) * H * .012;
    b.beginPath(); b.moveTo(0, sh); for (let x = 0; x <= W; x += 10) b.lineTo(x, sh + Math.sin(x / 26 + t * 2) * 3); b.lineTo(W, sh + 14); b.lineTo(0, sh + 14); b.closePath(); b.fillStyle = 'rgba(255,255,255,' + (P.moon ? .25 : .7) + ')'; b.fill();
    const bx = W * .55 + Math.sin(t * .12) * W * .2, by = HZ + 4 + Math.sin(t * 1.4) * 2;
    b.fillStyle = P.moon ? '#1c2a40' : '#f6f4ee'; b.beginPath(); b.moveTo(bx, by - 28); b.lineTo(bx, by - 4); b.lineTo(bx + 18, by - 4); b.closePath(); b.fill();
    b.fillStyle = P.moon ? '#0c1626' : '#3a4a5a'; b.fillRect(bx - 10, by - 4, 32, 5);
    const ux = W * .86, uy = H * .99, uh = S * 1.5, lean = wind * .2 + Math.sin(t * 2.5) * .02 * (1 + Math.abs(wind) * 4);
    b.save(); b.translate(ux, uy); b.rotate(lean);
    b.fillStyle = P.moon ? '#555' : '#ddd'; b.fillRect(-2, -uh, 4, uh);
    const cols = P.moon ? ['#5a3a4a', '#3a3a5a'] : ['#ff5f6d', '#fff4e8'];
    for (let i = 0; i < 6; i++) { b.beginPath(); b.moveTo(0, -uh - 8); b.lineTo(-uh * .55 + i * uh * .183, -uh + 12); b.lineTo(-uh * .55 + (i + 1) * uh * .183, -uh + 12); b.closePath(); b.fillStyle = cols[i % 2]; b.fill(); }
    b.restore();
  }
  function buildHurricane() {
    const P = HPAL[tod], [c, g] = canvasFor(), HZ = H * .52, R = rng(301 + tod);
    skyFill(g, P.sky, HZ);
    if (P.eyewall) { const eg = g.createRadialGradient(W * .5, H * .18, H * .08, W * .5, H * .18, W * .9); eg.addColorStop(0, 'rgba(0,0,0,0)'); eg.addColorStop(.45, 'rgba(40,50,60,.2)'); eg.addColorStop(.8, 'rgba(25,30,38,.85)'); g.fillStyle = eg; g.fillRect(0, 0, W, HZ); }
    if (tod === 4) sunGlow(g, W * .25, HZ * .7);
    puffs(g, R, tod === 2 ? 'rgba(10,14,18,.75)' : tod === 4 ? 'rgba(255,255,255,.85)' : 'rgba(60,70,80,.6)', 7, .03, .3);
    const sg = g.createLinearGradient(0, HZ, 0, H); sg.addColorStop(0, P.sea[0]); sg.addColorStop(1, P.sea[1]); g.fillStyle = sg; g.fillRect(0, HZ, W, H);
    // town on stilts, left
    g.fillStyle = P.land; g.beginPath(); g.moveTo(0, HZ - 4); g.lineTo(W * .5, HZ + 2); g.lineTo(W * .5, H); g.lineTo(0, H); g.closePath(); g.globalAlpha = .9; g.fill(); g.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const hx = W * (.02 + i * .095), hw = W * .08, hh = hw * (.7 + R() * .3), hy = HZ - 2 + i * 1.2 - 10;
      g.fillStyle = P.house[i % 3]; g.fillRect(hx, hy - hh, hw, hh);
      g.beginPath(); g.moveTo(hx - 3, hy - hh); g.lineTo(hx + hw / 2, hy - hh - hw * .4); g.lineTo(hx + hw + 3, hy - hh); g.closePath(); g.fillStyle = 'rgba(40,30,28,.85)'; g.fill();
      g.fillStyle = tod === 2 ? 'rgba(255,200,110,.85)' : 'rgba(40,50,60,.55)'; g.fillRect(hx + hw * .3, hy - hh * .65, hw * .3, hh * .3);
      g.fillStyle = 'rgba(30,25,22,.9)'; g.fillRect(hx + 3, hy, 3, 14); g.fillRect(hx + hw - 6, hy, 3, 14);
    }
    // lighthouse, right
    const lx = W * .82, ly = HZ + 6, lh = S * 2.2;
    g.fillStyle = 'rgba(30,30,34,.9)'; g.beginPath(); g.ellipse(lx, ly + 6, lh * .3, lh * .06, 0, 0, 7); g.fill();
    for (let k = 0; k < 6; k++) { const y0 = ly - lh * k / 6, y1 = ly - lh * (k + 1) / 6, w0 = lh * (.14 - k * .012), w1 = lh * (.14 - (k + 1) * .012); g.beginPath(); g.moveTo(lx - w0, y0); g.lineTo(lx - w1, y1); g.lineTo(lx + w1, y1); g.lineTo(lx + w0, y0); g.closePath(); g.fillStyle = k % 2 ? '#c8382e' : '#f2eee6'; g.fill(); }
    g.fillStyle = '#2a2a2e'; g.fillRect(lx - lh * .09, ly - lh * 1.12, lh * .18, lh * .12);
    g.fillStyle = '#ffe9a0'; g.fillRect(lx - lh * .06, ly - lh * 1.1, lh * .12, lh * .08);
    bgImg = c;
  }
  function hurricaneLive() {
    const P = HPAL[tod], HZ = H * .52, rough = .3 + Math.abs(wind) + rainLv * .3;
    b.strokeStyle = 'rgba(255,255,255,' + Math.min(.7, .2 + rough * .3) + ')'; b.lineWidth = 2;
    for (let i = 0; i < 22; i++) { const y = HZ + 8 + (i * 37 % 100) / 100 * (H - HZ), x = ((t * (30 + rough * 40) * (wind < 0 ? -1 : 1) + i * 131) % (W + 80) + W + 80) % (W + 80) - 40; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + 10, y - 4 - rough * 4, x + 22, y); b.stroke(); }
    if (P.beam || rainLv > 1) {
      const lx = W * .82, ly = HZ + 6 - S * 2.2 * 1.06, a = t * 1.3, len = W * 1.2;
      b.save(); b.globalCompositeOperation = 'lighter'; b.beginPath(); b.moveTo(lx, ly); b.lineTo(lx + Math.cos(a) * len, ly + Math.sin(a) * len * .25 - 20); b.lineTo(lx + Math.cos(a + .12) * len, ly + Math.sin(a + .12) * len * .25 + 20); b.closePath();
      const bg2 = b.createRadialGradient(lx, ly, 0, lx, ly, len); bg2.addColorStop(0, 'rgba(255,240,180,.35)'); bg2.addColorStop(1, 'rgba(255,240,180,0)'); b.fillStyle = bg2; b.fill(); b.restore();
    }
    palmP(P, -W * .04, H + 10, W * .12, H * .58, 1); palmP(P, W * 1.05, H + 10, W * .92, H * .62, -1);
  }
  function buildStation() {
    const P = WPAL[tod], [c, g] = canvasFor(), R = rng(401 + tod), HZ = H * .55;
    skyFill(g, P.sky, HZ);
    if (P.stars) { for (let i = 0; i < 110; i++) { g.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .7) + ')'; g.fillRect(R() * W, R() * HZ * .9, 1.5, 1.5); } }
    if (P.sun) sunGlow(g, W * .78, H * .16);
    puffs(g, R, P.alert ? 'rgba(20,16,26,.75)' : P.stars ? 'rgba(30,40,60,.5)' : 'rgba(255,255,255,.8)', 5, .05, .3);
    P.far.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, HZ + i * H * .04 - Math.sin(x / W * 4 + i) * H * .035); g.lineTo(W, H); g.closePath(); g.fill(); });
    const hg = g.createLinearGradient(0, H * .66, 0, H); hg.addColorStop(0, P.hill[0]); hg.addColorStop(1, P.hill[1]);
    g.fillStyle = hg; g.beginPath(); g.moveTo(0, H * .8); g.quadraticCurveTo(W * .5, H * .62, W, H * .78); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    // station hut
    const sx = W * .3, sy = H * .7, sw = W * .2, shh = sw * .6;
    g.fillStyle = P.stars ? '#c8ccd8' : '#f4f2ee'; g.fillRect(sx, sy - shh, sw, shh);
    g.fillStyle = P.stars ? '#6a7080' : '#7a8aa0'; g.fillRect(sx - 4, sy - shh - 6, sw + 8, 8);
    g.fillStyle = P.stars ? '#ffd46a' : '#9ec4e0'; g.fillRect(sx + sw * .12, sy - shh * .7, sw * .3, shh * .35);
    g.fillStyle = '#5a6a7a'; g.fillRect(sx + sw * .62, sy - shh * .75, sw * .24, shh * .75);
    // radar dome on a tower
    const rx = W * .62, ry = H * .64;
    g.strokeStyle = '#8a92a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(rx - 14, ry + H * .06); g.lineTo(rx, ry); g.lineTo(rx + 14, ry + H * .06); g.moveTo(rx - 9, ry + H * .03); g.lineTo(rx + 9, ry + H * .03); g.stroke();
    g.beginPath(); g.arc(rx, ry - 6, S * .32, Math.PI * .95, Math.PI * 2.05); g.closePath(); g.fillStyle = '#f4f6fa'; g.fill(); g.strokeStyle = 'rgba(0,0,0,.15)'; g.lineWidth = 1; g.stroke();
    for (let a = -.8; a <= .8; a += .4) { g.beginPath(); g.moveTo(rx + Math.sin(a) * S * .32, ry - 6 - Math.cos(a) * S * .32); g.lineTo(rx + Math.sin(a) * S * .32, ry - 6); g.stroke(); }
    // satellite dish
    const dx = W * .14, dy = H * .76;
    g.fillStyle = '#8a92a0'; g.fillRect(dx - 2, dy - 26, 4, 26);
    g.save(); g.translate(dx, dy - 30); g.rotate(-.6); g.beginPath(); g.ellipse(0, 0, 22, 9, 0, 0, Math.PI); g.closePath(); g.fillStyle = '#e8ecf2'; g.fill(); g.restore();
    bgImg = c;
  }
  function stationLive() {
    const P = WPAL[tod];
    spin += (1 + Math.abs(wind) * 10 + spinBoost) * .016; spinBoost *= .96;
    // anemometer
    const ax = W * .82, ay = H * .78, ah = S * 1.9;
    b.strokeStyle = '#7a828e'; b.lineWidth = 3; b.beginPath(); b.moveTo(ax, ay); b.lineTo(ax, ay - ah); b.stroke();
    for (let i = 0; i < 3; i++) { const a = spin + i * 2.094, cx = ax + Math.cos(a) * ah * .2, cy = ay - ah + Math.sin(a) * ah * .06; b.beginPath(); b.moveTo(ax, ay - ah); b.lineTo(cx, cy); b.lineWidth = 2; b.stroke(); b.beginPath(); b.arc(cx, cy, ah * .05, 0, 7); b.fillStyle = Math.cos(a) > 0 ? '#e6e9ee' : '#b8bec8'; b.fill(); }
    // wind vane on the hut
    const vx = W * .4, vy = H * .7 - W * .12 - 30, dir = wind >= 0 ? 1 : -1;
    b.strokeStyle = '#5a6270'; b.lineWidth = 2; b.beginPath(); b.moveTo(vx, vy + 26); b.lineTo(vx, vy); b.stroke();
    b.beginPath(); b.moveTo(vx - 16 * dir, vy); b.lineTo(vx + 16 * dir, vy); b.stroke();
    b.beginPath(); b.moveTo(vx + 16 * dir, vy); b.lineTo(vx + 10 * dir, vy - 5); b.lineTo(vx + 10 * dir, vy + 5); b.closePath(); b.fillStyle = '#5a6270'; b.fill();
    b.fillRect(vx - 18 * dir - (dir < 0 ? 6 : 0), vy - 6, 6, 12);
    // antenna mast with a blinking light
    const mx = W * .93, my = H * .74;
    b.strokeStyle = '#8a929e'; b.lineWidth = 2; b.beginPath(); b.moveTo(mx - 10, my); b.lineTo(mx, my - S * 2.6); b.lineTo(mx + 10, my); b.stroke();
    const on = Math.sin(t * 4) > .2; b.beginPath(); b.arc(mx, my - S * 2.6, 4, 0, 7); b.fillStyle = on ? '#ff3b3b' : '#5a1a1a'; b.shadowColor = '#ff3b3b'; b.shadowBlur = on ? 14 : 0; b.fill(); b.shadowBlur = 0;
    if (P.alert) { b.fillStyle = 'rgba(255,40,60,' + (.06 + .05 * Math.sin(t * 3)) + ')'; b.fillRect(0, 0, W, H); }
    // radar pings when you find words
    const rx = W * .62, ry = H * .64 - 6;
    for (let i = pings.length - 1; i >= 0; i--) { const pg = pings[i]; pg.t += .016; const r = pg.t * S * 3; b.beginPath(); b.arc(rx, ry, r, 0, 7); b.strokeStyle = 'rgba(120,255,190,' + Math.max(0, .8 - pg.t * .6) + ')'; b.lineWidth = 3; b.stroke(); if (pg.t > 1.4) pings.splice(i, 1); }
    const sweepA = t * 2; b.beginPath(); b.moveTo(rx, ry); b.arc(rx, ry, S * .3, sweepA, sweepA + .6); b.closePath(); b.fillStyle = 'rgba(120,255,190,.25)'; b.fill();
  }
  let spinBoost = 0, snowNow = 0, windBase = 0;
  // ================= World pack 1: Far Skies =================
  const CPAL = [   // City Block: rush hour, lunch break, rainy commute, city lights, Sunday morning
    {sky: ['#f6b44b', '#f8cf86', '#fde7c4'], far: '#c98a6a', bld: ['#8a3f34', '#5d3a4f', '#9c4a3a', '#4f3550', '#7a4a3a', '#6a3f48'], win: 'rgba(255,217,121,', lit: .15, street: '#3b2d3f', walk: '#b9a5a0', dark: 'rgba(60,40,30,', rain: 'rgba(255,255,255,', leaf: ['#f4f0e6', '#e8dcc4', '#d6d0c4', '#f9e9a8'], sun: [.82, .2]},
    {sky: ['#7cc0ee', '#bfe3f7', '#f2f7f8'], far: '#9fb4c4', bld: ['#a8513f', '#6f4a62', '#b45e48', '#5f4565', '#8e5a45', '#7d4f5a'], win: 'rgba(200,230,250,', lit: .1, street: '#4a4250', walk: '#c8bab4', dark: 'rgba(40,50,70,', rain: 'rgba(255,255,255,', leaf: ['#f4f0e6', '#e8dcc4', '#ffffff', '#f9e9a8'], sun: [.5, .08]},
    {sky: ['#6d7684', '#9aa2ad', '#c5c9cd'], far: '#7d838c', bld: ['#6e3a33', '#4c3646', '#7d4237', '#433248', '#62403a', '#563a44'], win: 'rgba(255,210,140,', lit: .35, street: '#2c2a33', walk: '#8a8288', dark: 'rgba(30,35,45,', rain: 'rgba(230,235,245,', leaf: ['#e8e4da', '#d6ccb8', '#c8c4bc', '#ece0b0']},
    {sky: ['#0c0a1c', '#1d1736', '#3a2650'], far: '#1c1830', bld: ['#2a1c2c', '#1e1626', '#30202c', '#1a1424', '#261a28', '#22182a'], win: 'rgba(255,214,120,', lit: .62, street: '#120e18', walk: '#3a3240', dark: 'rgba(5,3,12,', rain: 'rgba(210,200,255,', leaf: ['#d8d2c4', '#c0b8a8', '#b0aaa0', '#e0d49a'], stars: true, neon: true},
    {sky: ['#a8d4f2', '#e8eef2', '#ffe9c8'], far: '#b8a8a0', bld: ['#a65a48', '#77526a', '#b86a50', '#6a4e70', '#94604c', '#865a64'], win: 'rgba(255,240,200,', lit: .08, street: '#4e4654', walk: '#d0c2bc', dark: 'rgba(50,50,60,', rain: 'rgba(255,255,255,', leaf: ['#f4f0e6', '#ffd6e0', '#ffffff', '#f9e9a8'], sun: [.2, .14]}
  ];
  const DPAL = [   // Sandstorm Mesa: dawn ride, high noon, sandstorm, starry desert, oasis
    {sky: ['#4a5d9a', '#e49a7a', '#ffd39a'], mesa: ['#9a4a3a', '#7a3a30'], dune: ['#d98a4e', '#e9a964'], cactus: '#4f6a3a', dark: 'rgba(60,30,20,', rain: 'rgba(240,205,150,', leaf: ['#e9c27a', '#d9a85a', '#c98a4a', '#b8763a'], sun: [.2, .5]},
    {sky: ['#6fb4e8', '#bfe0f2', '#fff2d2'], mesa: ['#c0623e', '#a24e34'], dune: ['#e8a35e', '#f4c07a'], cactus: '#4f7a3a', dark: 'rgba(90,50,20,', rain: 'rgba(245,215,160,', leaf: ['#f0cf8a', '#e2b46a', '#d49a52', '#c2803e'], sun: [.5, .08], shimmer: true},
    {sky: ['#a8784a', '#c8955e', '#ddb07a'], mesa: ['#8a5236', '#74432c'], dune: ['#c98a52', '#d8a066'], cactus: '#5a5a32', dark: 'rgba(110,70,30,', rain: 'rgba(225,175,110,', leaf: ['#d8a868', '#c8904e', '#b87a40', '#e0b878']},
    {sky: ['#050816', '#101634', '#2a2346'], mesa: ['#1c1424', '#130e1a'], dune: ['#2a2232', '#3a2e3e'], cactus: '#1c2418', dark: 'rgba(0,0,8,', rain: 'rgba(200,190,220,', leaf: ['#6a5a6a', '#5a4a5a', '#7a6a7a', '#4a3a4a'], stars: true, moon: [.74, .16]},
    {sky: ['#5a6aa8', '#f0a070', '#ffd27a'], mesa: ['#a8503a', '#86402e'], dune: ['#e09a5a', '#f0b872'], cactus: '#4f7a3a', dark: 'rgba(80,40,30,', rain: 'rgba(245,210,160,', leaf: ['#7ccf6a', '#e9c27a', '#a0dc7a', '#d9a85a'], sun: [.75, .44], oasis: true, palm: '#5a3a24', frond: ['#3a8a44', '#62b058', '#2a6a36']}
  ];
  const VPAL = [   // Ember Island: smoke rising, ash cloud, eruption, lava night, new land
    {sky: ['#7a9ac0', '#c4cbd4', '#f2d8c4'], sea: ['#3a6e8a', '#24485e'], cone: '#3a2c34', lava: '#ff8a2b', glow: .35, smoke: 'rgba(150,145,150,', dark: 'rgba(40,30,35,', rain: 'rgba(170,160,165,', flake: 'rgba(150,140,150,', leaf: ['#ff8a2b', '#ffb54d', '#ff5a1f', '#ffd27a'], palm: '#4a3424', frond: ['#2e6e3e', '#4f9a4f', '#1f5230']},
    {sky: ['#6a6468', '#8c8488', '#aea6a6'], sea: ['#3c4a52', '#262f36'], cone: '#2a2228', lava: '#ff7a2b', glow: .4, smoke: 'rgba(110,104,110,', dark: 'rgba(40,36,40,', rain: 'rgba(150,145,150,', flake: 'rgba(140,132,140,', leaf: ['#9a9298', '#b4acb0', '#ff8a2b', '#7a7278'], palm: '#3a2a20', frond: ['#3a5a3a', '#4f6f4a', '#2a4430']},
    {sky: ['#2a0e18', '#6a1e24', '#c8462e'], sea: ['#2a1c2a', '#140c16'], cone: '#1c1218', lava: '#ff6a1a', glow: 1, smoke: 'rgba(70,50,55,', dark: 'rgba(30,5,5,', rain: 'rgba(120,100,100,', flake: 'rgba(110,95,100,', leaf: ['#ff6a1a', '#ffa03a', '#ff3a12', '#ffd06a'], palm: '#1c120c', frond: ['#1a3a22', '#26502e', '#10281a'], erupting: true},
    {sky: ['#08060e', '#1a0c16', '#3a1420'], sea: ['#140e1c', '#08060c'], cone: '#0e080c', lava: '#ff5a12', glow: .85, smoke: 'rgba(50,30,35,', dark: 'rgba(0,0,0,', rain: 'rgba(160,120,120,', flake: 'rgba(120,100,105,', leaf: ['#ff6a1a', '#ffa03a', '#ff3a12', '#ffd06a'], palm: '#0c0806', frond: ['#0e2414', '#163420', '#081a0e'], stars: true},
    {sky: ['#6fbcef', '#bfe6f7', '#f4fbe8'], sea: ['#2fa8c6', '#1a7a9a'], cone: '#4a3c40', lava: '#ff9a3a', glow: .12, smoke: 'rgba(230,230,235,', dark: 'rgba(30,50,60,', rain: 'rgba(255,255,255,', flake: 'rgba(200,200,205,', leaf: ['#7ccf6a', '#5ab35a', '#a0dc7a', '#3f9a4a'], palm: '#5a4028', frond: ['#3a8a44', '#62b058', '#2a6a36'], green: true}
  ];
  const APAL = [   // Aurora Fjord: blue hour, ice floes, polar night, northern lights, midnight sun
    {sky: ['#1a2a5a', '#3f5a8f', '#9ab0d0'], mtn: ['#2a3a66', '#1e2c52'], snow: '#dfe8f8', sea: ['#1e3460', '#122244'], aurora: .2, dark: 'rgba(10,15,35,', rain: 'rgba(235,242,255,', flake: 'rgba(240,246,255,', leaf: ['#e8f4ff', '#cfe6f7', '#ffffff', '#b8d8f0'], lights: true},
    {sky: ['#8ac4ee', '#cfe8f7', '#f2f8fc'], mtn: ['#5a7290', '#46607e'], snow: '#ffffff', sea: ['#2f7aa8', '#1d5680'], aurora: 0, dark: 'rgba(30,50,70,', rain: 'rgba(255,255,255,', flake: 'rgba(255,255,255,', leaf: ['#e8f4ff', '#cfe6f7', '#ffffff', '#b8d8f0'], sun: [.7, .14]},
    {sky: ['#03050f', '#070c22', '#0e1634'], mtn: ['#0e1630', '#0a1024'], snow: '#56648a', sea: ['#070c1e', '#040712'], aurora: .45, dark: 'rgba(0,0,6,', rain: 'rgba(200,210,240,', flake: 'rgba(210,220,245,', leaf: ['#9aa8c8', '#7a88aa', '#b8c4dc', '#6a789a'], stars: true, lights: true},
    {sky: ['#040818', '#0a1636', '#16264e'], mtn: ['#121c3c', '#0c1430'], snow: '#6a7aa4', sea: ['#0a1430', '#060c1e'], aurora: 1, dark: 'rgba(0,2,10,', rain: 'rgba(210,230,255,', flake: 'rgba(220,235,255,', leaf: ['#b8f0d8', '#c8b8f8', '#e8f4ff', '#a0e0c8'], stars: true, lights: true},
    {sky: ['#f2a46a', '#f8cc8a', '#fde8c0'], mtn: ['#7a6a80', '#5e5068'], snow: '#fff3e6', sea: ['#c88a6a', '#8a5a58'], aurora: 0, dark: 'rgba(60,40,40,', rain: 'rgba(255,245,235,', flake: 'rgba(255,250,240,', leaf: ['#ffd8a8', '#ffe8c8', '#ffffff', '#f8c898'], sun: [.5, .55]}
  ];
  let binFill = 0, taxi = -1, taxiWait = 50, pig = null, nightK = 0, quakeT = 0, eruptT = 0, blobs = [], plumes = [], floes = [];
  function buildCity() {
    const P = CPAL[tod], [c, g] = canvasFor(), R = rng(501 + tod), SY = H * .86, HZ = H * .6;
    skyFill(g, P.sky, HZ + H * .1);
    if (P.stars) for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .6) + ')'; g.fillRect(R() * W, R() * HZ * .7, 1.3, 1.3); }
    if (P.sun) sunGlow(g, W * P.sun[0], H * P.sun[1]);
    // far skyline
    g.fillStyle = P.far; let x = 0;
    while (x < W) { const w = S * (.4 + R() * .6), h = H * (.12 + R() * .2); g.fillRect(x, HZ - h, w, h + H * .3); if (R() < .3) g.fillRect(x + w * .4, HZ - h - S * .4, 3, S * .4); x += w + 2; }
    // main buildings, windows and awnings
    x = -S * .2; let k = 0;
    while (x < W) {
      const w = S * (1 + R() * .9), top = H * (.32 + R() * .2); g.fillStyle = P.bld[k % P.bld.length]; g.fillRect(x, top, w, SY - top);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, top, w, 6);
      for (let wy = top + S * .2; wy < SY - S * .55; wy += S * .32) for (let wx = x + S * .14; wx < x + w - S * .2; wx += S * .26) { g.fillStyle = R() < P.lit ? P.win + '.95)' : 'rgba(20,15,30,.35)'; g.fillRect(wx, wy, S * .13, S * .17); }
      const aw = ['#2f7a55', '#c8382e', '#2f5a9a', '#d08a12'][k % 4]; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4efe6' : aw; g.fillRect(x + S * .12 + i * (w - S * .24) / 6, SY - S * .52, (w - S * .24) / 6 + 1, S * .14); }
      x += w + S * .04; k++;
    }
    // sidewalk, street, crosswalk, hydrant
    g.fillStyle = P.walk; g.fillRect(0, SY - 6, W, H * .05); g.fillStyle = P.street; g.fillRect(0, SY + H * .04, W, H);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 7; i++) g.fillRect(W * .42 + i * S * .18, SY + H * .06, S * .1, H * .08);
    g.fillStyle = '#c8382e'; g.fillRect(W * .3, SY - S * .3, S * .12, S * .28); g.beginPath(); g.arc(W * .3 + S * .06, SY - S * .3, S * .07, Math.PI, 0); g.fill();
    bgImg = c;
  }
  function cityLive(dt) {
    const P = CPAL[tod], SY = H * .86;
    // streetlamp
    const lx = W * .12; b.fillStyle = '#2a2430'; b.fillRect(lx - 2, SY - S * 1.9, 4, S * 1.9); b.fillRect(lx - 2, SY - S * 1.9, S * .34, 4);
    if (P.stars || tod === 2) { const g = b.createRadialGradient(lx + S * .3, SY - S * 1.82, 0, lx + S * .3, SY - S * 1.82, S * 1.4); g.addColorStop(0, 'rgba(255,220,140,.55)'); g.addColorStop(1, 'rgba(255,220,140,0)'); b.fillStyle = g; b.fillRect(lx - S, SY - S * 3, S * 3, S * 3.4); }
    b.fillStyle = '#ffe9a0'; b.fillRect(lx + S * .26, SY - S * 1.86, S * .1, S * .08);
    if (P.neon) { b.fillStyle = 'rgba(255,90,160,' + (.55 + .35 * Math.sin(t * 5)) + ')'; b.font = 'bold ' + Math.round(S * .26) + 'px sans-serif'; b.fillText('DINER', W * .58, SY - S * .7); }
    // a taxi drives past right after the scene opens, then every 5 to 12 seconds; it takes about 6.5 s to cross
    if (taxi < 0 && --taxiWait <= 0) { taxi = 0; taxiWait = 300 + rand() * 420; }
    if (taxi >= 0) { taxi += Math.min(dt || .016, .05); const tx = -S * 1.2 + taxi / 6.5 * (W + S * 2.4), ty = SY + H * .055; b.fillStyle = '#f2c230'; b.fillRect(tx, ty - S * .28, S * 1.1, S * .26); b.fillRect(tx + S * .22, ty - S * .44, S * .6, S * .18); b.fillStyle = '#1a1a1a'; b.beginPath(); b.arc(tx + S * .26, ty, S * .1, 0, 7); b.arc(tx + S * .84, ty, S * .1, 0, 7); b.fill(); if (P.stars) { b.fillStyle = 'rgba(255,240,180,.8)'; b.fillRect(tx + S * 1.05, ty - S * .22, S * .08, S * .06); } if (taxi > 6.5) taxi = -1; }
    // the bin fills up with every word that sweeps up litter
    const bx = W * .84, by = SY;
    b.fillStyle = '#2f7a55'; b.fillRect(bx - S * .2, by - S * .5, S * .4, S * .5); b.fillStyle = '#3c9268'; b.fillRect(bx - S * .24, by - S * .56, S * .48, S * .08);
    for (let i = 0; i < Math.min(8, binFill); i++) { b.save(); b.translate(bx - S * .14 + (i % 4) * S * .09, by - S * .58 - (i >> 2) * S * .06); b.rotate((i % 3 - 1) * .5); b.fillStyle = i % 2 ? '#f4efe6' : '#e6dcc4'; b.fillRect(-S * .05, -S * .08, S * .1, S * .12); b.restore(); }
  }
  function buildDesert() {
    const P = DPAL[tod], [c, g] = canvasFor(), R = rng(601 + tod), HZ = H * .64;
    skyFill(g, P.sky, HZ);
    if (P.stars) for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,255,255,' + (.25 + R() * .75) + ')'; g.fillRect(R() * W, R() * HZ * .9, 1.4, 1.4); }
    if (P.moon) { g.beginPath(); g.arc(W * P.moon[0], H * P.moon[1], Math.min(W, H) * .045, 0, 7); g.fillStyle = '#f3efe0'; g.shadowColor = '#fff'; g.shadowBlur = 24; g.fill(); g.shadowBlur = 0; }
    if (P.sun) sunGlow(g, W * P.sun[0], H * P.sun[1]);
    // mesas: flat tops, steep sides
    [[.0, .2, .5], [.28, .44, .36], [.6, .86, .46]].forEach(([a, z, hh], i) => { g.fillStyle = P.mesa[i % 2]; const top = HZ - H * .17 * hh * 1.6; g.beginPath(); g.moveTo(W * a - S * .4, HZ + 4); g.lineTo(W * a, top); g.lineTo(W * z, top); g.lineTo(W * z + S * .5, HZ + 4); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(W * a, top + S * .25, W * (z - a), 3); });
    // dunes
    P.dune.forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, HZ + H * (.04 + i * .08)); for (let x = 0; x <= W; x += 12) g.lineTo(x, HZ + H * (.04 + i * .08) - Math.sin(x / W * (3 + i) + i * 2) * H * .03); g.lineTo(W, H); g.closePath(); g.fill(); });
    // oasis pool
    if (P.oasis) { g.fillStyle = '#3fa8b8'; g.beginPath(); g.ellipse(W * .62, H * .83, W * .2, H * .025, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(W * .5, H * .826, W * .12, 2); }
    // saguaros
    [[.12, 1.5], [.86, 1.9], [.72, 1.1]].forEach(([fx, sc]) => { const x = W * fx, y = H * .93, h = S * sc, w = S * .16; g.fillStyle = P.cactus; g.fillRect(x - w / 2, y - h, w, h); g.beginPath(); g.arc(x, y - h, w / 2, Math.PI, 0); g.fill();
      g.fillRect(x - w * 2, y - h * .62, w * .8, h * .3); g.fillRect(x - w * 2, y - h * .62 + h * .22, w * 1.6, w * .7); g.fillRect(x + w * 1.2, y - h * .78, w * .8, h * .34); g.fillRect(x + w * .4, y - h * .78 + h * .26, w * 1.6, w * .7); });
    bgImg = c;
  }
  function desertLive() {
    const P = DPAL[tod], HZ = H * .64;
    if (P.shimmer || warm > 0) { b.strokeStyle = 'rgba(255,250,235,' + (.18 + warm * .2) + ')'; b.lineWidth = 2; for (let i = 0; i < 7; i++) { const y = HZ - 4 + i * 5; b.beginPath(); for (let x = 0; x <= W; x += 14) b.lineTo(x, y + Math.sin(x / 30 + t * 4 + i) * 2.5); b.stroke(); } }
    if (P.oasis) { palmP(P, W * .5, H * .86, W * .46, H * .66, -1); palmP(P, W * .74, H * .86, W * .8, H * .63, 1); }
  }
  function buildVolcano() {
    const P = VPAL[tod], [c, g] = canvasFor(), R = rng(701 + tod), HZ = H * .64, cx = W * .55, top = H * .3;
    skyFill(g, P.sky, HZ);
    if (P.stars) for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,230,220,' + (.2 + R() * .6) + ')'; g.fillRect(R() * W, R() * HZ * .6, 1.3, 1.3); }
    if (P.green) sunGlow(g, W * .18, H * .14);
    const sg = g.createLinearGradient(0, HZ, 0, H); sg.addColorStop(0, P.sea[0]); sg.addColorStop(1, P.sea[1]); g.fillStyle = sg; g.fillRect(0, HZ, W, H);
    // the cone
    g.fillStyle = P.cone; g.beginPath(); g.moveTo(cx - W * .55, HZ + H * .1); g.lineTo(cx - W * .08, top); g.lineTo(cx + W * .08, top); g.lineTo(cx + W * .6, HZ + H * .1); g.closePath(); g.fill();
    if (P.green) { g.fillStyle = 'rgba(80,150,80,.55)'; g.beginPath(); g.moveTo(cx - W * .55, HZ + H * .1); g.lineTo(cx - W * .25, HZ - H * .1); g.lineTo(cx + W * .3, HZ - H * .08); g.lineTo(cx + W * .6, HZ + H * .1); g.closePath(); g.fill(); }
    // lava rivers glowing down the slope
    g.strokeStyle = P.lava; g.lineCap = 'round'; g.globalAlpha = .4 + P.glow * .6;
    [[-.03, -.2], [.02, .14], [.05, .32]].forEach(([dx, ex]) => { g.lineWidth = S * (.04 + P.glow * .05); g.beginPath(); g.moveTo(cx + W * dx, top + 6); g.quadraticCurveTo(cx + W * (dx + ex) * .5, top + (HZ - top) * .5, cx + W * ex, HZ + H * .06); g.stroke(); });
    g.globalAlpha = 1;
    // black sand beach
    g.fillStyle = P.green ? '#3a3236' : '#1c161a'; g.beginPath(); g.moveTo(0, H * .86); g.quadraticCurveTo(W * .5, H * .8, W, H * .87); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    bgImg = c;
  }
  function volcanoLive() {
    const P = VPAL[tod], cx = W * .55, top = H * .3, pulse = P.glow * (.7 + .3 * Math.sin(t * 2.3)) + eruptT * .4;
    const cg = b.createRadialGradient(cx, top, 0, cx, top, S * 2.4); cg.addColorStop(0, 'rgba(255,170,60,' + Math.min(.9, pulse) + ')'); cg.addColorStop(1, 'rgba(255,120,40,0)'); b.fillStyle = cg; b.fillRect(cx - S * 2.4, top - S * 2.4, S * 4.8, S * 4.8);
    // smoke rising from the crater
    if (rand() < .08 + P.glow * .1) plumes.push({x: cx + (rand() - .5) * S * .4, y: top - 4, r: S * (.2 + rand() * .2), a: 1});
    for (let i = plumes.length - 1; i >= 0; i--) { const q = plumes[i]; q.y -= S * .5 * .016; q.x += (wind * 30 + 6) * .016; q.r += S * .12 * .016; q.a -= .004; if (q.a <= 0) { plumes.splice(i, 1); continue; } b.fillStyle = P.smoke + (q.a * .55) + ')'; b.beginPath(); b.arc(q.x, q.y, q.r, 0, 7); b.fill(); }
    // eruption: lava bombs arc out of the crater
    if (eruptT > 0) { eruptT -= .016; if (rand() < .5) blobs.push({x: cx, y: top, vx: (rand() - .5) * S * 5, vy: -S * (3 + rand() * 3), a: 1}); }
    for (let i = blobs.length - 1; i >= 0; i--) { const q = blobs[i]; q.vy += S * 6 * .016; q.x += q.vx * .016; q.y += q.vy * .016; if (q.y > H * .7) { blobs.splice(i, 1); continue; } b.fillStyle = '#ffb04a'; b.shadowColor = '#ff7a1a'; b.shadowBlur = 12; b.beginPath(); b.arc(q.x, q.y, S * .06, 0, 7); b.fill(); b.shadowBlur = 0; }
    palmP(P, -W * .04, H + 10, W * .1, H * .6, 1); palmP(P, W * 1.05, H + 10, W * .92, H * .64, -1);
  }
  function buildFjord() {
    const P = APAL[tod], [c, g] = canvasFor(), R = rng(801 + tod), HZ = H * .64;
    skyFill(g, P.sky, HZ);
    if (P.stars) for (let i = 0; i < 150; i++) { g.fillStyle = 'rgba(255,255,255,' + (.3 + R() * .7) + ')'; g.fillRect(R() * W, R() * HZ * .85, 1.4, 1.4); }
    if (P.sun) sunGlow(g, W * P.sun[0], H * P.sun[1], 'rgba(255,210,150,.95)');
    // the fjord walls: steep mountains on both sides, snow on top
    [[0, .46, .24, 0], [.54, 1, .2, 1]].forEach(([a, z, pk, side]) => {
      g.fillStyle = P.mtn[side]; g.beginPath(); g.moveTo(W * a, HZ + 6);
      const peaks = 3; for (let i = 0; i <= peaks; i++) { const x = W * (a + (z - a) * i / peaks), y = H * (pk + R() * .12) + (side ? (peaks - i) : i) * H * .05; g.lineTo(x, y); }
      g.lineTo(W * z, HZ + 6); g.closePath(); g.fill();
      g.fillStyle = P.snow; for (let i = 0; i <= peaks; i++) { const x = W * (a + (z - a) * i / peaks), y = H * (pk + .03) + (side ? (peaks - i) : i) * H * .05; g.beginPath(); g.moveTo(x - S * .45, y + S * .5); g.lineTo(x, y - S * .1); g.lineTo(x + S * .45, y + S * .5); g.closePath(); g.fill(); }
    });
    const sg = g.createLinearGradient(0, HZ, 0, H); sg.addColorStop(0, P.sea[0]); sg.addColorStop(1, P.sea[1]); g.fillStyle = sg; g.fillRect(0, HZ, W, H);
    // a little village on the shore
    for (let i = 0; i < 4; i++) { const hx = W * (.05 + i * .07), hy = HZ + 2, hw = S * .5, hh = S * .36; g.fillStyle = ['#b8382e', '#e8b84a', '#3a6a9a', '#c8c8c0'][i]; g.fillRect(hx, hy - hh, hw, hh); g.fillStyle = 'rgba(30,25,30,.9)'; g.beginPath(); g.moveTo(hx - 3, hy - hh); g.lineTo(hx + hw / 2, hy - hh - hw * .4); g.lineTo(hx + hw + 3, hy - hh); g.closePath(); g.fill(); if (P.lights) { g.fillStyle = 'rgba(255,214,120,.95)'; g.fillRect(hx + hw * .35, hy - hh * .65, hw * .3, hh * .3); } }
    bgImg = c;
  }
  function fjordLive() {
    const P = APAL[tod], HZ = H * .64, k = Math.min(1, P.aurora + nightK * .15);
    if (k > 0) { b.save(); b.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 3; j++) { b.beginPath(); for (let x = -20; x <= W + 20; x += 14) { const y = H * (.12 + j * .07) + Math.sin(x / W * 3.4 + t * .35 + j * 1.7) * H * .05 + Math.sin(x / W * 9 + t * .9) * H * .012; x > -20 ? b.lineTo(x, y) : b.moveTo(x, y); }
        b.lineWidth = H * (.07 - j * .015); b.strokeStyle = ['rgba(70,240,170,', 'rgba(120,200,255,', 'rgba(180,120,255,'][j] + (.22 * k) + ')'; b.stroke(); }
      b.restore(); }
    if (!floes.length) floes = Array.from({length: 5}, (_, i) => ({x: rand() * W, y: HZ + H * (.04 + i * .06), w: S * (.5 + rand() * .7), v: 6 + rand() * 10}));
    for (const fl of floes) { fl.x += (fl.v + wind * 20) * .016; if (fl.x > W + fl.w) fl.x = -fl.w; b.fillStyle = tod === 2 || tod === 3 ? '#6a7aa4' : '#eef6fc'; b.beginPath(); b.moveTo(fl.x - fl.w / 2, fl.y); b.lineTo(fl.x - fl.w * .3, fl.y - fl.w * .14); b.lineTo(fl.x + fl.w * .32, fl.y - fl.w * .12); b.lineTo(fl.x + fl.w / 2, fl.y); b.closePath(); b.fill(); }
    b.strokeStyle = 'rgba(255,255,255,' + (tod === 1 || tod === 4 ? .3 : .12) + ')'; b.lineWidth = 1.5;
    for (let i = 0; i < 10; i++) { const y = HZ + 10 + i * (H - HZ) / 10, x = ((t * (8 + i * 2) + i * 113) % (W + 100)) - 50; b.beginPath(); b.moveTo(x, y); b.lineTo(x + 24 + i * 3, y); b.stroke(); }
  }
  function pigeonsLive() {   // pigeons hop along a row of the board, then flap away
    pig.t += .016; const p = pig.t / 2.6, r = pig.rect;
    for (let i = 0; i < 3; i++) { const q = p - i * .1; if (q < 0 || q > 1) continue; const x = r.left - 20 + q * (r.width + 40), y = pig.y + 6 - Math.abs(Math.sin(q * 26 + i)) * 8;
      f.save(); f.translate(x, y); f.fillStyle = ['#7d7f91', '#9a9cab', '#6a6c7e'][i];
      f.beginPath(); f.ellipse(0, 0, 13, 8, -.15, 0, 7); f.fill(); f.beginPath(); f.arc(11, -7, 5, 0, 7); f.fill();
      f.fillStyle = '#5a9a7a'; f.beginPath(); f.arc(9, -3, 3.4, 0, 7); f.fill(); f.fillStyle = '#e0a040'; f.beginPath(); f.moveTo(15, -7); f.lineTo(20, -6); f.lineTo(15, -5); f.fill();
      f.fillStyle = '#111'; f.beginPath(); f.arc(12, -8, 1.2, 0, 7); f.fill(); f.restore(); }
    if (pig.t > 3.4) pig = null;
  }
  function palmP(P, bx, by, cx, cy, dir) {
    const swayA = wind * .35 + Math.sin(t * 1.1 + bx) * .05 * (1 + Math.abs(wind) * 2), tx = cx + wind * S * .6, ty = cy;
    b.beginPath(); b.moveTo(bx, by); b.quadraticCurveTo(bx + dir * W * .02 + wind * S * .3, (by + ty) / 2, tx, ty); b.lineWidth = Math.max(6, S * .09); b.strokeStyle = P.palm; b.stroke();
    for (let i = 0; i < 9; i++) frond(b, tx, ty, -Math.PI * (.08 + i * .105) + swayA + Math.sin(t * 1.4 + i) * .03, S * (1.3 + (i % 3) * .22), P.frond, .35);
  }
  function frond(g, x, y, ang, L, cols, droop) {
    g.save(); g.translate(x, y); g.rotate(ang);
    const N = 22;
    for (let i = 2; i <= N; i++) {
      const s = i / N, px = s * L, py = droop * L * s * s, ra = Math.atan(2 * droop * s), ll = L * (.07 + .2 * Math.sin(Math.PI * Math.min(1, s * 1.05)));
      for (const side of [-1, 1]) {
        const a = ra + side * (1.05 - .35 * s) + .3, tx = px + Math.cos(a) * ll, ty = py + Math.sin(a) * ll, w = ll * .13;
        g.beginPath(); g.moveTo(px, py);
        g.quadraticCurveTo((px + tx) / 2 - Math.sin(a) * w, (py + ty) / 2 + Math.cos(a) * w, tx, ty);
        g.quadraticCurveTo((px + tx) / 2 + Math.sin(a) * w, (py + ty) / 2 - Math.cos(a) * w, px, py);
        g.fillStyle = cols[(i + (side > 0 ? 1 : 0)) % 2]; g.fill();
      }
    }
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L / 2, 0, L, droop * L); g.lineWidth = Math.max(1.5, L * .018); g.strokeStyle = cols[2]; g.stroke();
    g.restore();
  }
  function palm(bx, by, cx, cy, dir) {
    const P = JPAL[tod], swayA = wind * .22 + Math.sin(t * 1.1 + bx) * .04, tx = cx + wind * S * .3, ty = cy;
    b.beginPath(); b.moveTo(bx, by); b.quadraticCurveTo(bx + dir * W * .02, (by + ty) / 2, tx, ty); b.lineWidth = Math.max(6, S * .09); b.strokeStyle = P.palm; b.stroke();
    for (let i = 0; i < 9; i++) frond(b, tx, ty, -Math.PI * (.08 + i * .105) + swayA + Math.sin(t * 1.4 + i) * .03, S * (1.5 + (i % 3) * .25), P.frond, .35);
  }
  function vines() {
    const P = JPAL[tod];
    for (let v = 0; v < 6; v++) {
      const x0 = W * (.06 + v * .18), len = H * (.16 + (v % 3) * .08), off = k => Math.sin(t * .9 + k * .35 + v) * k * 1.4 * (1 + Math.abs(wind) * 2) + wind * k * 5;
      b.beginPath(); b.moveTo(x0, -5);
      for (let k = 1; k <= 10; k++) b.lineTo(x0 + off(k), k * len / 10);
      b.lineWidth = 2.5; b.strokeStyle = P.frond[2]; b.stroke();
      for (let k = 2; k <= 10; k += 2) { b.beginPath(); b.ellipse(x0 + off(k) + 5, k * len / 10, 7, 3.5, .5 + wind * .5, 0, 7); b.fillStyle = P.frond[k % 2]; b.fill(); }
    }
  }
  function pine(x, y, h, swayK) {
    const P = SPAL[tod], lean = (wind * .12 + Math.sin(t * 1.2 + x) * .015) * swayK;
    b.fillStyle = '#3a2a22'; b.fillRect(x - h * .03, y - h * .12, h * .06, h * .14);
    for (let i = 0; i < 4; i++) {
      const ty = y - h * (.12 + i * .22), tw = h * (.42 - i * .08), tip = ty - h * .32, sx = lean * (h - (y - tip)) * -.5 + lean * h * .6 * (i + 1) / 4;
      b.beginPath(); b.moveTo(x + sx, tip); b.lineTo(x - tw / 2 + sx * .3, ty); b.lineTo(x + tw / 2 + sx * .3, ty); b.closePath(); b.fillStyle = P.pine; b.fill();
      b.beginPath(); b.moveTo(x + sx, tip); b.lineTo(x - tw * .22 + sx * .6, ty - h * .14); b.lineTo(x + sx * .8, ty - h * .1); b.lineTo(x + tw * .22 + sx * .6, ty - h * .14); b.closePath(); b.fillStyle = 'rgba(255,255,255,.85)'; b.fill();
    }
  }
  function birch(x, y, h, k) {
    const lean = (wind * .1 + Math.sin(t * 1.1 + x) * .02) * k, tx = x + lean * h * .5, ty = y - h;
    b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + lean * h * .1, y - h * .5, tx, ty); b.lineWidth = Math.max(4, h * .05); b.strokeStyle = tod === 3 ? '#b9c0d6' : '#efebe3'; b.stroke();
    for (let i = 1; i < 9; i++) { const q = i / 9, mx = x + (tx - x) * q * q, my = y - h * q; b.fillStyle = '#3a3433'; b.fillRect(mx - h * .022, my, h * .016 * ((i % 3) + 1), h * .007); }
    b.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const q = .3 + i * .085, bx = x + (tx - x) * q * q, by = y - h * q, side = i % 2 ? 1 : -1, L = h * (.3 - i * .025), ex = bx + side * L * .8 + lean * L * .6, ey = by - L * .55;
      b.beginPath(); b.moveTo(bx, by); b.quadraticCurveTo(bx + side * L * .4, by - L * .1, ex, ey); b.lineWidth = Math.max(1.2, h * .012); b.strokeStyle = tod === 3 ? '#8f97ad' : '#b9b1a6'; b.stroke();
      b.beginPath(); b.moveTo(bx + side * L * .5, by - L * .25); b.lineTo(bx + side * L * .58, by - L * .62); b.lineWidth = Math.max(1, h * .007); b.stroke();
      b.beginPath(); b.ellipse(bx + side * L * .42, by - L * .2, L * .2, L * .045, side * -.35, 0, 7); b.fillStyle = 'rgba(255,255,255,.95)'; b.fill();
    }
  }
  function boulder(x, y, w) {
    b.beginPath(); b.ellipse(x, y, w, w * .55, 0, Math.PI, 0); b.fillStyle = tod === 3 ? '#2a3550' : '#8e97a8'; b.fill();
    b.beginPath(); b.ellipse(x - w * .05, y - w * .45, w * .72, w * .17, 0, 0, 7); b.fillStyle = SPAL[tod].snow; b.fill();
  }
  function sway(s) { const d = Math.pow(s.d / 8, 1.3); return (wind * .1 + Math.sin(t * (1.3 + s.d * .12) + s.ph) * (.012 + rainLv * .006 + Math.abs(wind) * .03)) * d; }
  let BS = 1;
  function branch(s, x, y, ang) {
    ang += s.a + sway(s);
    const L = s.len * S * BS, x2 = x + Math.sin(ang) * L, y2 = y - Math.cos(ang) * L, mx = (x + x2) / 2 + Math.cos(ang) * s.bend * L * .3, my = (y + y2) / 2 + Math.sin(ang) * s.bend * L * .3, w = Math.max(.7, s.w * S * BS);
    b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(mx, my, x2, y2); b.lineWidth = w; b.strokeStyle = PAL[tod].bark; b.stroke();
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (const o of s.bl) { const al = o.u * L; o.x = x + sa * al + ca * o.ox * L; o.y = y - ca * al + sa * o.ox * L + o.oy * L; }
    for (const k of s.kids) branch(k, x2, y2, ang);
  }
  function shed(o) { o.alive = false; for (let i = 0; i < 2; i++) petals.push({x: o.x, y: o.y, vx: 0, vy: 0, rot: rand() * 6.3, spin: (rand() - .5) * 6, fl: rand() * 6.3, fs: 4 + rand() * 6, sz: S * (.06 + rand() * .04), k: rand() * 4 | 0}); }
  function rebuild() { ({park: buildPark, jungle: buildJungle, snow: buildSnow, tornado: buildTornado, beach: buildBeach, hurricane: buildHurricane, station: buildStation, city: buildCity, desert: buildDesert, volcano: buildVolcano, fjord: buildFjord})[world](); }
  function fit() {
    dpr = Math.min(1.5, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    [bgC, fxC].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
    GY = H * .93; BX = W * .5; S = Math.min(H * .135, W * .24);
    clouds = Array.from({length: 6}, (_, i) => ({x: (i / 6) * W * 1.3, y: H * (.06 + (i % 3) * .06), r: Math.max(W, H) * (.22 + (i % 2) * .1)}));
    flies = Array.from({length: 28}, () => ({x: rand() * W, y: H * (.3 + rand() * .6), ph: rand() * 6.3}));
    rebuild();
  }
  function frame(dt) {
    t += dt;
    rainLv += (rainT - rainLv) * Math.min(1, dt * 1.2); wind += (windT + Math.sin(t * 2.1) * .05 - wind) * Math.min(1, dt * 1.8);
    flash = Math.max(0, flash - dt * 2.5); warm = Math.max(0, warm - dt * .5);
    const force = Math.abs(wind), snowy = world === 'snow', sandy = world === 'desert';
    nightK = Math.max(0, nightK - dt); quakeT = Math.max(0, quakeT - dt);
    if (world === 'park') for (const o of blossoms) if (o.alive && rand() < dt * (.0006 + Math.max(0, force - .4) * .03 + rainLv * .0008)) shed(o);
    const wpx = wind * S * 2.2;
    for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.vx += (wpx - p.vx) * Math.min(1, dt * 1.2); p.vy += (S * .35 - p.vy) * Math.min(1, dt * .8);
      p.x += p.vx * dt + Math.sin(t * 2 + p.fl) * dt * 14; p.y += p.vy * dt; p.rot += p.spin * dt; p.fl += p.fs * dt; if (p.y > H + 20 || p.x < -60 || p.x > W + 60) petals.splice(i, 1); }
    if (!snowy && rand() < dt * (1 + force * (world === 'tornado' ? 14 : 8))) { const fromL = wind >= 0; petals.push({x: fromL ? -10 : W + 10, y: rand() * H * .7, vx: 0, vy: 0, rot: rand() * 6, spin: 3, fl: 0, fs: 6, sz: S * .08, k: rand() * 4 | 0}); }
    if (!isFinite(rainLv)) rainLv = 0; if (!isFinite(wind)) wind = 0;
    const want = Math.round(rainLv * (snowy ? 160 : 220));
    while (rain.length < want) rain.push({x: rand() * W * 1.8 - W * .4, y: rand() * -H, sp: .9 + rand() * .5, l: .6 + rand() * .6, ph: rand() * 6});
    if (rain.length > want) rain.length = want;
    snowNow = Math.max(0, snowNow - dt);
    const flaky = snowy || world === 'fjord' || world === 'volcano' || (world === 'station' && snowNow > 0), fall = sandy ? H * .22 : flaky ? H * .16 : H * 1.2, drift = sandy ? 3.4 : flaky ? 1.1 : 1.5;
    for (const r of rain) { r.y += fall * r.sp * dt; r.x += (wpx * drift + (flaky ? Math.sin(t * 1.5 + r.ph) * 20 : 0)) * dt; if (r.y > H) { r.y = -20 - rand() * 60; r.x = rand() * W * 1.8 - W * .4 - wpx * .6; } }
    for (const c of clouds) { c.x += (wpx * .25 + 6) * dt; if (c.x - c.r > W) c.x = -c.r; if (c.x + c.r < 0) c.x = W + c.r; }
    if (bolt) { bolt.t += dt; if (bolt.t > .4) bolt = null; }
    // back layer
    const qx = quakeT > 0 ? (rand() - .5) * 6 : 0, qy = quakeT > 0 ? (rand() - .5) * 5 : 0;
    b.setTransform(dpr, 0, 0, dpr, qx * dpr, qy * dpr); b.drawImage(bgImg, -4, -4, W + 8, H + 8);
    const P = ({park: PAL, jungle: JPAL, snow: SPAL, tornado: TPAL, beach: BPAL, hurricane: HPAL, station: WPAL, city: CPAL, desert: DPAL, volcano: VPAL, fjord: APAL})[world][tod], st01 = Math.min(1, rainLv / 1.6);
    if (stars.length) for (const s of stars) { b.globalAlpha = .5 + .5 * Math.sin(t * 1.5 + s.p); b.fillStyle = '#fff'; b.fillRect(s.x, s.y, s.r, s.r); }
    b.globalAlpha = 1;
    if (snowy && tod === 3) {
      b.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 3; k++) {
        b.beginPath(); for (let x = 0; x <= W; x += 12) { const y = H * (.16 + k * .06) + Math.sin(x / W * 4 + t * .4 + k) * H * .04; x ? b.lineTo(x, y) : b.moveTo(x, y); }
        b.lineWidth = H * .05; b.strokeStyle = ['rgba(80,255,170,.12)', 'rgba(90,200,255,.1)', 'rgba(170,120,255,.08)'][k]; b.stroke();
      }
      b.globalCompositeOperation = 'source-over';
    }
    eyeCalm = Math.max(0, eyeCalm - dt);
    if (st01 > 0) { b.fillStyle = P.dark + st01 * (snowy ? .25 : .4) * (eyeCalm > 0 ? .3 : 1) + ')'; b.fillRect(0, 0, W, H); }
    if (!snowy) for (const c of clouds) { const g = b.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); g.addColorStop(0, tod === 3 ? 'rgba(40,30,55,' + .5 * st01 + ')' : 'rgba(70,75,95,' + .5 * st01 + ')'); g.addColorStop(1, 'rgba(70,75,95,0)'); b.fillStyle = g; b.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2); }
    b.lineCap = 'round';
    if (world === 'jungle') {
      vines(); palm(-W * .06, H + 10, W * .1, H * .4, 1); palm(W * 1.06, H + 10, W * .9, H * .32, -1);
      const F = P.frond, sw = wind * .15;
      [[.05, -1.2], [.22, -1.75], [.4, -1.35], [.6, -1.8], [.78, -1.5], [.95, -1.95]].forEach(([fx, fa], i) => frond(b, W * fx, H + 6, fa + sw + Math.sin(t * 1.3 + i) * .04, S * (1.1 + (i % 2) * .35), i % 2 ? F : [F[1], F[0], F[2]], .28));
    } else if (world === 'beach') { beachLive();
    } else if (world === 'hurricane') { hurricaneLive();
    } else if (world === 'station') { stationLive();
    } else if (world === 'city') { cityLive(dt);
    } else if (world === 'desert') { desertLive();
    } else if (world === 'volcano') { volcanoLive();
    } else if (world === 'fjord') { fjordLive();
    } else if (world === 'tornado') {
      if (tod === 2 || tod === 3) distantTwister();
      windmill(W * .86, H * .66, S * 1.7); wheat();
    } else if (snowy) {
      boulder(W * .16, H * .995, S * .8); boulder(W * .82, H * 1.0, S * 1.05); boulder(W * .5, H * 1.02, S * .5);
      birch(W * .05, H * .99, S * 3.4, 1); birch(W * .95, H * 1.0, S * 3.0, 1); birch(W * .86, H * .995, S * 2.1, 1.2); birch(W * .14, H * 1.0, S * 1.7, 1.3);
    } else {
      for (const tr of trees) { BS = tr.sc; branch(tr.t, W * tr.fx, GY + 4 - (1 - tr.sc) * H * .02, 0); }
      BS = 1;
      const bs = S * .14;
      for (const o of blossoms) { if (!o.alive) continue; const sz = bs * o.s * (.85 + o.z * .3); b.globalAlpha = .72 + o.z * .28; b.drawImage(sprites[o.k], o.x - sz / 2, o.y - sz / 2, sz, sz); }
      b.globalAlpha = 1;
    }
    if (warm > 0) { b.fillStyle = 'rgba(255,214,140,' + warm * .25 + ')'; b.fillRect(0, 0, W, H); }
    if (nightK > 0) { b.fillStyle = 'rgba(4,6,20,' + Math.min(.55, nightK * .2) + ')'; b.fillRect(-10, -10, W + 20, H + 20); }
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    // front layer
    f.setTransform(dpr, 0, 0, dpr, 0, 0); f.clearRect(0, 0, W, H);
    for (const p of petals) { f.save(); f.translate(p.x, p.y); f.rotate(p.rot); f.scale(Math.cos(p.fl), 1); f.drawImage(pspr[p.k], -p.sz / 2, -p.sz / 2, p.sz, p.sz); f.restore(); }
    if (world === 'jungle' && tod === 3) { f.globalCompositeOperation = 'lighter'; for (const fl of flies) { fl.ph += dt; const x = fl.x + Math.sin(fl.ph * .7) * 30, y = fl.y + Math.cos(fl.ph * .5) * 20, a = .4 + .6 * Math.max(0, Math.sin(fl.ph * 2)); const g = f.createRadialGradient(x, y, 0, x, y, 10); g.addColorStop(0, 'rgba(220,255,140,' + a + ')'); g.addColorStop(1, 'rgba(220,255,140,0)'); f.fillStyle = g; f.fillRect(x - 10, y - 10, 20, 20); } f.globalCompositeOperation = 'source-over'; }
    if (sweep) {
      sweep.t += dt; const T = sweep.t, e = x => x * x * (3 - 2 * x);
      const k = T < .55 ? e(T / .55) : T > sweep.dur - .55 ? e(Math.max(0, (sweep.dur - T) / .55)) : 1;
      const ang = -1.4 + k * 1.45 + Math.sin(T * 3.2) * .05 * k;
      f.save(); f.translate(sweep.side > 0 ? -W * .06 : W * 1.06, sweep.y); f.scale(sweep.side, 1);
      f.shadowColor = 'rgba(0,0,0,.35)'; f.shadowBlur = 18; f.shadowOffsetY = 8;
      frond(f, 0, 0, ang, sweep.L, JPAL[tod].frond, .22); frond(f, 0, 14, ang + .12, sweep.L * .86, [JPAL[tod].frond[1], JPAL[tod].frond[0], JPAL[tod].frond[2]], .26);
      f.restore(); f.shadowBlur = 0; f.shadowOffsetY = 0;
      if (T > sweep.dur) sweep = null;
    }
    if (monkey) {
      // a family of monkeys: each drops in on a vine, hangs on the pair it swapped, then swings away
      monkey.t += dt; let alive = false;
      const drawMonkey = (x, y, s, face) => {
        f.save(); f.translate(x, y); f.scale(s * face, s);
        f.fillStyle = '#5a3a24';
        f.beginPath(); f.ellipse(6, 30, 15, 18, .3, 0, 7); f.fill();
        f.beginPath(); f.arc(2, 10, 12, 0, 7); f.fill();
        f.beginPath(); f.arc(-9, 6, 5, 0, 7); f.arc(13, 6, 5, 0, 7); f.fill();
        f.beginPath(); f.ellipse(3, 13, 7.5, 6, 0, 0, 7); f.fillStyle = '#d9a877'; f.fill();
        f.fillStyle = '#1a100a'; f.beginPath(); f.arc(0, 9, 1.6, 0, 7); f.arc(6, 9, 1.6, 0, 7); f.fill();
        f.beginPath(); f.moveTo(18, 42); f.quadraticCurveTo(40, 50, 34, 26); f.lineWidth = 4; f.strokeStyle = '#5a3a24'; f.stroke();
        f.restore();
      };
      for (const m of monkey.troop) {
        const T = monkey.t - m.d; if (T < 0) { alive = true; continue; } if (T > 1.9) continue; alive = true;
        let x = m.x, y = m.y;
        if (T < .35) { const q = 1 - Math.pow(1 - T / .35, 3); y = -60 + (m.y + 60) * q; }                     // drop in
        else if (T < 1.15) { x = m.x + Math.sin((T - .35) * 9) * 3; }                                      // hang and wobble
        else { const q = (T - 1.15) / .75; x = m.x + q * q * (W * .7); y = m.y - Math.sin(q * Math.PI * .5) * (m.y + 80); }   // swing away
        f.beginPath(); f.moveTo(x - 6, 0); f.quadraticCurveTo(x - 14, y * .5, x + 2, y + 4); f.lineWidth = 3; f.strokeStyle = '#2a5a30'; f.stroke();
        drawMonkey(x - 2, y - 2, m.s, m.face);
      }
      if (!alive) monkey = null;
    }
    if (rain.length) {
      if (snowy || (world === 'station' && snowNow > 0)) { f.fillStyle = (P.flake || 'rgba(255,255,255,') + '.9)'; f.beginPath(); for (const r of rain) { f.moveTo(r.x + r.l * 2.4, r.y); f.arc(r.x, r.y, r.l * 2.4, 0, 7); } f.fill(); }
      else if (sandy) { f.strokeStyle = P.rain + (.25 + st01 * .35) + ')'; f.lineWidth = 1.6; f.beginPath(); for (const r of rain) { const L = S * .35 * r.l; f.moveTo(r.x, r.y); f.lineTo(r.x - L * (wind >= 0 ? 1 : -1), r.y - L * .12); } f.stroke(); }
      else { const dx = wpx * 1.5 / (H * 1.2); f.strokeStyle = P.rain + (tod === 3 ? .3 : world === 'jungle' && tod === 2 ? .5 : .38) + ')'; f.lineWidth = 1.2; f.beginPath();
        for (const r of rain) { const L = H * .035 * r.l; f.moveTo(r.x, r.y); f.lineTo(r.x - dx * L, r.y - L); } f.stroke(); }
    }
    if (fog) {
      fog.t += dt; const k = Math.min(1, fog.t / .8, Math.max(0, (fog.dur - fog.t) / .8)), r = fog.rect;
      for (const bl of fog.blobs) {
        bl.x += (bl.v + wind * 60) * dt; if (bl.x > r.right + 80) bl.x = r.left - 80; if (bl.x < r.left - 80) bl.x = r.right + 80;
        const fc = fog.col || 'rgba(248,251,255,', g = f.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, bl.r); g.addColorStop(0, fc + .95 * k * (fog.col ? .55 : 1) + ')'); g.addColorStop(1, fc + '0)');
        f.fillStyle = g; f.fillRect(bl.x - bl.r, bl.y - bl.r, bl.r * 2, bl.r * 2);
      }
      if (fog.t > fog.dur) fog = null;
    }
    if (twist) {
      twist.t += dt; const T = twist.t, k = Math.min(1, T / .6, Math.max(0, (twist.dur - T) / .6)), cx = twist.x, cy = twist.y, r = twist.r;
      f.save(); f.globalAlpha = .55 * k;
      f.beginPath();
      for (let q = 0; q <= 1.0001; q += .05) { const y = q * cy, w = r * (.35 + (1 - q) * 2.4), x = cx + Math.sin(q * 7 + T * 4) * 12 * (1 - q); f[q ? 'lineTo' : 'moveTo'](x - w, y); }
      for (let q = 1; q >= -.0001; q -= .05) { const y = q * cy, w = r * (.35 + (1 - q) * 2.4), x = cx + Math.sin(q * 7 + T * 4) * 12 * (1 - q); f.lineTo(x + w, y); }
      f.closePath(); const fg = f.createLinearGradient(0, 0, 0, cy); fg.addColorStop(0, 'rgba(70,72,70,.9)'); fg.addColorStop(1, 'rgba(150,140,120,.6)'); f.fillStyle = fg; f.fill();
      f.globalAlpha = .7 * k; f.strokeStyle = 'rgba(255,255,255,.35)'; f.lineWidth = 2;
      for (let i = 0; i < 6; i++) { const y = cy * (.25 + i * .13), w = r * (.35 + (1 - y / cy) * 2.4); f.beginPath(); f.ellipse(cx, y, w, w * .18, 0, (T * 3 + i) % 6.28, (T * 3 + i) % 6.28 + 2.4); f.stroke(); }
      f.globalAlpha = k;
      for (let i = 0; i < 14; i++) { const a = T * 5 + i * .45, rr = r * (1.2 + (i % 4) * .25); f.fillStyle = i % 3 ? 'rgba(120,90,50,.9)' : 'rgba(230,190,90,.95)'; f.save(); f.translate(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .45); f.rotate(a * 2); f.fillRect(-4, -1.5, 8, 3); f.restore(); }
      f.restore();
      if (T > twist.dur) twist = null;
    }
    if (wave) {
      wave.t += dt; const T = wave.t, r = wave.rect, k = T < 1 ? Math.sin(T / 1 * Math.PI / 2) : T > wave.dur - 1 ? Math.max(0, (wave.dur - T)) : 1;
      const top = r.bottom - r.height * .42 * k;
      f.save(); f.beginPath(); f.rect(r.left - 14, 0, r.width + 28, r.bottom + 12); f.clip();
      f.beginPath(); f.moveTo(r.left - 30, r.bottom + 12); f.lineTo(r.left - 30, top);
      for (let x = r.left - 30; x <= r.right + 30; x += 8) f.lineTo(x, top + Math.sin(x / 22 + T * 4) * 6 * k);
      f.lineTo(r.right + 30, r.bottom + 12); f.closePath();
      const wg = f.createLinearGradient(0, top, 0, r.bottom + 40); wg.addColorStop(0, 'rgba(120,220,235,.85)'); wg.addColorStop(1, 'rgba(20,130,170,.92)'); f.fillStyle = wg; f.fill();
      f.strokeStyle = 'rgba(255,255,255,.9)'; f.lineWidth = 5; f.beginPath();
      for (let x = r.left - 30; x <= r.right + 30; x += 8) f[x === r.left - 30 ? 'moveTo' : 'lineTo'](x, top + Math.sin(x / 22 + T * 4) * 6 * k); f.stroke();
      f.restore();
      if (T > wave.dur) wave = null;
    }
    if (surge) {
      surge.t += dt; const T = surge.t, r = surge.rect, k = Math.min(1, T / 3, Math.max(0, (surge.dur - T) / 1.5));
      const top = r.bottom - r.height * .58 * k;
      const fb = r.bottom + 12;
      f.save(); f.beginPath(); f.rect(0, 0, W, fb); f.clip();
      f.beginPath(); f.moveTo(0, fb); f.lineTo(0, top);
      for (let x = 0; x <= W; x += 10) f.lineTo(x, top + Math.sin(x / 30 + T * 3) * 5 + Math.sin(x / 11 - T * 5) * 2);
      f.lineTo(W, fb); f.closePath();
      const sg = f.createLinearGradient(0, top, 0, H); sg.addColorStop(0, 'rgba(90,110,100,.88)'); sg.addColorStop(1, 'rgba(50,64,60,.95)'); f.fillStyle = sg; f.fill();
      f.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 12; i++) { const x = ((T * 40 + i * 53) % W), y = top + 10 + (i * 29) % 60; f.fillRect(x, y, 14, 2); }
      f.restore();
      if (T > surge.dur) surge = null;
    }
    if (crab) {
      // one crab per swapped pair: scuttle in sideways, pinch the two letters, scuttle back out
      crab.t += dt; let alive = false;
      for (const c of crab.troop) {
        const T = crab.t - c.d; if (T < 0) { alive = true; continue; } if (T > 2) continue; alive = true;
        let x, pinch = 0;
        if (T < .6) { const q = 1 - Math.pow(1 - T / .6, 2); x = c.x0 + (c.x - c.x0) * q; }
        else if (T < 1.3) { x = c.x; pinch = Math.abs(Math.sin((T - .6) * 14)); }
        else { const q = (T - 1.3) / .7; x = c.x + (c.x0 - c.x) * q * q; }
        const y = c.y + (pinch ? 0 : Math.abs(Math.sin(T * 30)) * -3);
        f.save(); f.translate(x, y); f.scale(c.s, c.s);
        f.strokeStyle = '#c2321e'; f.lineWidth = 3; for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 3; j++) { f.beginPath(); f.moveTo(i * 8, 2 + j * 2); f.lineTo(i * (16 + j * 2), 9 + j * 3 + Math.sin(crab.t * 20 + j) * 2); f.stroke(); }
        f.beginPath(); f.ellipse(0, 0, 14, 9, 0, 0, 7); f.fillStyle = '#ff5a3c'; f.fill();
        for (const i of [-1, 1]) { const cx = i * (18 + pinch * 5), cy = -10 - pinch * 3; f.beginPath(); f.arc(cx, cy, 6, 0, 7); f.fill(); f.beginPath(); f.moveTo(i * 10, -4); f.lineTo(cx - i * 2, cy + 2); f.stroke();
          f.beginPath(); f.moveTo(cx, cy - 2); f.lineTo(cx + i * 6 * (1 - pinch * .6), cy - 7); f.lineWidth = 3; f.stroke(); }
        f.fillStyle = '#fff'; f.beginPath(); f.arc(-4, -8, 3, 0, 7); f.arc(4, -8, 3, 0, 7); f.fill(); f.fillStyle = '#111'; f.beginPath(); f.arc(-4, -8, 1.4, 0, 7); f.arc(4, -8, 1.4, 0, 7); f.fill();
        f.restore();
      }
      if (!alive) crab = null;
    }
    if (pig) pigeonsLive();
    if (flock && flock.kind === 'debris') {
      flock.t += dt;
      for (const bd of flock.birds) {
        const p = (flock.t - bd.d) / flock.dur; if (p < 0 || p > 1) continue;
        const x = flock.dir > 0 ? -60 + p * (W + 120) : W + 60 - p * (W + 120), y = bd.y + Math.sin(p * 7 + bd.ph) * 18, rot = flock.t * (3 + bd.c % 4) * flock.dir + bd.ph, sz = bd.s;
        f.save(); f.translate(x, y); f.rotate(rot);
        const kind = bd.c % 4;
        if (kind === 0) { f.fillStyle = '#e2b84a'; f.fillRect(-sz, -sz * .6, sz * 2, sz * 1.2); f.strokeStyle = '#a8822a'; f.lineWidth = 2; f.beginPath(); f.moveTo(-sz * .4, -sz * .6); f.lineTo(-sz * .4, sz * .6); f.moveTo(sz * .4, -sz * .6); f.lineTo(sz * .4, sz * .6); f.stroke(); }
        else if (kind === 1) { f.fillStyle = '#8a5a32'; f.fillRect(-sz * 1.4, -sz * .22, sz * 2.8, sz * .44); f.fillStyle = '#5a3a20'; f.fillRect(-sz * .9, -sz * .06, sz * .12, sz * .12); }
        else if (kind === 2) { f.fillStyle = '#7a9a4a'; f.beginPath(); f.ellipse(0, 0, sz * .7, sz * .3, 0, 0, 7); f.fill(); }
        else { f.strokeStyle = '#9a7a4a'; f.lineWidth = 1.5; f.beginPath(); for (let a = 0; a < 6.28; a += .9) { f.moveTo(0, 0); f.lineTo(Math.cos(a) * sz * .8, Math.sin(a) * sz * .8); } f.stroke(); f.beginPath(); f.arc(0, 0, sz * .7, 0, 7); f.stroke(); }
        f.restore();
      }
      if (flock.t > flock.dur + 1.6) flock = null;
    }
    if (flock) {
      flock.t += dt;
      const cols = world === 'jungle' ? ['#e2412f', '#2f9ad6', '#f2c230', '#3fae4a'] : world === 'snow' ? ['#5b6470', '#e9eef4', '#7d8794'] : world === 'beach' ? ['#f4f4f0', '#dfe4e8', '#f8f8f4'] : world === 'city' ? ['#7d7f91', '#9a9cab', '#5f6172'] : world === 'fjord' ? ['#f4f6fa', '#dfe6ee', '#cdd6e2'] : world === 'desert' ? ['#3a2a22', '#4a3a2a', '#5a4632'] : tod === 3 ? ['#2a2036', '#3a2f4a'] : ['#2f2a35', '#463c4d', '#5a4d5e'];
      for (const bd of flock.birds) {
        const p = (flock.t - bd.d) / flock.dur; if (p < 0 || p > 1) continue;
        const x = flock.dir > 0 ? -60 + p * (W + 120) : W + 60 - p * (W + 120), y = bd.y + Math.sin(p * 9 + bd.ph) * 10, flap = Math.sin(flock.t * 14 + bd.ph), sz = bd.s;
        const col = cols[bd.c % cols.length], wy = -sz * (.1 + .7 * flap), ty = -sz * (.05 + .95 * flap);
        f.save(); f.translate(x, y);
        f.beginPath(); f.moveTo(-sz * 1.25, ty);
        f.quadraticCurveTo(-sz * .6, wy - sz * .3, -sz * .1, 0); f.quadraticCurveTo(0, sz * .1, sz * .1, 0);
        f.quadraticCurveTo(sz * .6, wy - sz * .3, sz * 1.25, ty);
        f.quadraticCurveTo(sz * .6, wy + sz * .12, sz * .08, sz * .2); f.quadraticCurveTo(0, sz * .45, -sz * .08, sz * .2);
        f.quadraticCurveTo(-sz * .6, wy + sz * .12, -sz * 1.25, ty); f.closePath();
        f.fillStyle = col; f.fill(); f.lineWidth = 1.6; f.strokeStyle = (world === 'snow' && bd.c % 3 === 1) || world === 'beach' ? 'rgba(60,70,90,.6)' : 'rgba(255,255,255,.75)'; f.stroke();
        f.beginPath(); f.arc(0, -sz * .02, sz * .17, 0, 7); f.fill();
        if (world === 'jungle') { f.beginPath(); f.moveTo(-sz * .06, sz * .3); f.lineTo(0, sz * .95); f.lineTo(sz * .06, sz * .3); f.fill(); }
        f.restore();
      }
      if (flock.t > flock.dur + 1.6) flock = null;
    }
    if (bolt) { const a = 1 - bolt.t / .4; f.beginPath(); f.moveTo(bolt.x, 0); for (let k = 1; k <= 8; k++) f.lineTo(bolt.x + (k % 2 ? -18 : 18) * (1 - k / 8) + bolt.j[k], H * .55 * k / 8);
      f.globalAlpha = a; f.strokeStyle = '#fffbe0'; f.lineWidth = 3.5; f.shadowColor = '#fff'; f.shadowBlur = 18; f.stroke(); f.shadowBlur = 0; f.globalAlpha = 1; }
    return {rainLv, wind};
  }
  addEventListener('resize', fit);
  return {
    init() { fit(); growAll(); this.setTod(0, 'jungle'); },
    thumb(id, i, tall) {    // a still picture of a world, for the map
      this.setTod(i, id); rainT = 0; rainLv = 0; windT = 0; wind = 0; rain = []; petals = [];
      frame(.016);
      const c = document.createElement('canvas'), tw = tall ? 300 : 480, th = tall ? 440 : 200; c.width = tw * 2; c.height = th * 2;
      // crop a piece of the scene with the card's shape, always inside the picture (wide screens used to crop past the edge into black)
      const g = c.getContext('2d'), focus = {park: .55, jungle: .3, snow: .5, tornado: .46, beach: .4, hurricane: .36, station: .48, city: .42, desert: .4, volcano: .26, fjord: .3}[id];
      let sw = W, sh = W * th / tw;
      if (sh > H) { sh = H; sw = H * tw / th; }
      const sx = (W - sw) / 2, sy = Math.max(0, Math.min(H - sh, H * focus));
      g.drawImage(bgC, sx * dpr, sy * dpr, sw * dpr, sh * dpr, 0, 0, tw * 2, th * 2);
      return c.toDataURL('image/jpeg', .8);
    },
    setTod(i, w) {
      world = w || 'park'; tod = i; sweep = null; monkey = null; fog = null; petals = []; clearSky = false;
      if (world === 'park') { sprites = PAL[i].bloom.map(flower); pspr = PAL[i].bloom.map(petal); blossoms.forEach(o => o.alive = true); }
      else if (world === 'jungle') pspr = JPAL[i].leaf.map(petal);
      else if (world === 'tornado') pspr = TPAL[i].leaf.map(petal);
      else if (world !== 'snow') pspr = ({beach: BPAL, hurricane: HPAL, station: WPAL, city: CPAL, desert: DPAL, volcano: VPAL, fjord: APAL})[world][i].leaf.map(petal);
      pig = null; blobs = []; plumes = []; floes = []; eruptT = 0; nightK = 0; quakeT = 0; taxi = -1; taxiWait = 50; binFill = 0;
      wave = surge = crab = null; pings = []; snowNow = 0;
      rebuild();
      base = world === 'jungle' && i === 2 ? .6 : world === 'snow' ? .5 + i * .15 : world === 'tornado' ? [0, .05, .5, .45, 0][i] : world === 'beach' ? [0, 0, .3, .1, 0][i] : world === 'hurricane' ? [.5, .9, 1.4, .1, 0][i] : world === 'station' ? [.15, .3, .8, .3, 0][i] : world === 'city' ? [0, 0, 1.3, .15, 0][i] : world === 'desert' ? [.1, 0, .9, 0, 0][i] : world === 'volcano' ? [.15, .9, .5, .3, 0][i] : world === 'fjord' ? [.25, .1, .45, .2, 0][i] : .15 + i * .12; rainT = base;
      windBase = world === 'hurricane' ? [.2, .4, .6, 0, 0][i] : world === 'desert' ? [.2, .15, .7, 0, .1][i] : 0; windT = windBase;
    },
    calmScene() { rainT = clearSky ? 0 : world === 'snow' ? .35 : world === 'desert' ? 0 : .1; windT = 0; nightK = 0; },
    frame,
    gust(dir) { windT = dir * .9; }, calm() { windT = windBase; },
    wave(rect, dur) { wave = {t: 0, dur, rect}; },
    surge(rect, dur) { surge = {t: 0, dur, rect}; rainT = Math.max(rainT, 1.6); },
    crab(rect, spots) {
      const pts = spots && spots.length ? spots : [{x: rect.left + rect.width / 2, y: rect.bottom - 20}];
      crab = {t: 0, troop: pts.map((q, i) => { const left = q.x < rect.left + rect.width / 2; return {x: q.x, y: q.y + 4, x0: left ? rect.left - 40 : rect.right + 40, d: i * .25, s: i % 3 === 2 ? .85 : 1}; })};
    },
    eye() { eyeCalm = 3.2; rainT = .05; windT = 0; },
    gale(dir) { windT = dir * 1.1; rainT = 2; },
    react() { pings.push({t: 0}); spinBoost += 12; },
    snowing(d) { snowNow = d; rainT = Math.max(rainT, 1.6); },
    pour() { rainT = world === 'jungle' ? 2.2 : world === 'snow' ? 2 : 1.7; }, ease() { rainT = clearSky ? 0 : base; },
    strike() { flash = 1; bolt = {t: 0, x: W * (.2 + rand() * .6), j: Array.from({length: 9}, () => (rand() - .5) * 16)}; },
    sun() { rainT = 0; windT = 0; warm = 1; setTimeout(() => { rainT = clearSky ? 0 : base; }, 4000); },
    victory(rect) {   // you beat the storm: the weather clears, warm light floods in, and the birds come back
      rainT = 0; windT = 0; fog = null; sweep = null; monkey = null; crab = null; twist = null; nightK = 0; clearSky = true; warm = 1.6; rainLv = Math.min(rainLv, .2); wind *= .3;
      if (rect) this.birds(rect, 7);
    },
    sweep(side, rect) { sweep = {t: 0, dur: 5.5, side, y: rect.top + rect.height * (.25 + rand() * .5), L: W * .95}; },
    monkey(spots) {
      const pts = spots && spots.length ? spots : [{x: W * .5, y: H * .3}];
      monkey = {t: 0, troop: pts.map((q, i) => ({x: q.x, y: q.y - 26, d: i * .22, s: i % 3 === 2 ? .8 : 1, face: i % 2 ? -1 : 1}))};
    },
    twister(rect, cx, cy, cell, dur) { twist = {t: 0, dur, x: cx, y: cy, r: cell * .9}; windT = (rand() < .5 ? -1 : 1) * .7; },
    calmTwist() { windT = 0; },
    debris(rect, n) { const dir = wind < 0 ? -1 : 1; flock = {kind: 'debris', t: 0, dur: 2.6, dir, birds: Array.from({length: n}, (_, i) => ({d: rand() * 1.2, y: rect.top + rect.height * (.05 + rand() * .9), s: 9 + rand() * 9, ph: rand() * 6, c: i}))}; windT = dir * .8; },
    birds(rect, n) { const dir = rand() < .5 ? 1 : -1; flock = {t: 0, dur: 3.2, dir, birds: Array.from({length: n}, (_, i) => ({d: rand() * 1.4, y: rect.top + rect.height * (.08 + rand() * .84), s: 12 + rand() * 12, ph: rand() * 6, c: i}))}; },
    blizzard(rect, dur) { windT = (rand() < .5 ? -1 : 1) * .8; rainT = 3; fog = {t: 0, dur, rect, blobs: Array.from({length: 14}, () => ({x: rect.left + rand() * rect.width, y: rect.top + rand() * rect.height, r: rect.width * (.18 + rand() * .2), v: (rand() - .5) * 40}))}; },
    endBlizzard() { windT = 0; rainT = clearSky ? 0 : base; },
    litter() { const dir = rand() < .5 ? -1 : 1; windT = dir * .7; setTimeout(() => { windT = windBase; }, 2200); for (let i = 0; i < 26; i++) petals.push({x: dir > 0 ? -10 - rand() * 80 : W + 10 + rand() * 80, y: rand() * H * .8, vx: 0, vy: 0, rot: rand() * 6, spin: 4, fl: 0, fs: 7, sz: S * .14, k: rand() * 4 | 0}); },
    bin(n) { binFill += n; },
    pigeons(rect, y) { pig = {t: 0, rect, y}; },
    sandstorm(rect, dur) { windT = (rand() < .5 ? -1 : 1) * .9; rainT = 2.2; fog = {t: 0, dur, rect, col: 'rgba(225,170,105,', blobs: Array.from({length: 12}, () => ({x: rect.left + rand() * rect.width, y: rect.top + rand() * rect.height, r: rect.width * (.18 + rand() * .2), v: (rand() - .5) * 60}))}; setTimeout(() => { rainT = base; windT = windBase; }, dur * 1000 + 1500); },
    haze() { warm = 1; },
    ashfall() { rainT = 2.2; },
    erupt() { eruptT = 2.6; flash = .6; rainT = Math.max(rainT, 1.2); },
    quake() { quakeT = 3.5; },
    night(d) { nightK = d; }
  };
})();
scene.init();

