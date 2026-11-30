// Letter Weather · the puzzle, weather events, input, screens and flow
// Plain JavaScript, loaded in order by index.html. Files share one global scope.
// ================= the puzzle =================
let wi = 0, si = 0, W_ = WORLDS[0];
let base = [], foundColor = [], words = [], found = new Set(), state = 'map';
let placeAt = {}, hinted = [], usedHint = false;
const stat = () => save.stats = save.stats || {words: 0, gusts: 0, hints: 0, rounds: 0, cleared: 0, bestCombo: 0, fastest: 0, fastestAt: '', bestStreak: 0, time: 0};
let daily = null, relaxed = false;   // daily: today's shared puzzle; relaxed: no timer
// a seeded random number generator, so everyone gets the same daily board
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
const dayKey = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const DAILY_EMOJI = {jungle: '🌴', park: '🌸', snow: '❄️', tornado: '🌪️', beach: '🌊', hurricane: '🌀', station: '⚡'};
function dailyWorld(key) { return Math.floor(seeded('world:' + key)() * WORLDS.filter(w => !w.pack).length); }
let timeLeft = 120, timeMax = 120, st = 0, nextEvent = 0, nextType = null, warnFor = 0, score = 0, combo = 0, lastFind = -99;
let litter = new Set(), iceHits = new Map(), mirage = new Map();   // pack weather: litter on tiles, frozen tiles, fake letters
let wordCells = null, twistRing = null, rowShift = {}, colShift = {}, scr = null, swap = new Map(), smudged = new Set(), snowCover = new Set(), effects = [], gustPlans = [], bonusFound = [];
let cells = [];
const grid = $('grid');
function setupGrid(c, r) {
  COLS = c; ROWS = r; cells = []; grid.innerHTML = '';
  grid.style.gridTemplateColumns = 'repeat(' + COLS + ', minmax(0, 1fr))'; grid.parentElement.style.setProperty('--ratio', (COLS / ROWS).toFixed(3));
  grid.style.gap = COLS >= 9 ? '4px' : '5px';
  const fs = {6: 'clamp(22px,7vw,30px)', 7: 'clamp(20px,6.2vw,27px)', 8: 'clamp(18px,5.4vw,24px)', 9: 'clamp(16px,4.8vw,21px)'}[COLS];
  for (let i = 0; i < ROWS * COLS; i++) { const d = document.createElement('div'); d.className = 'cell'; d.style.fontSize = fs; grid.appendChild(d); cells.push(d); }
}
setupGrid(8, 9);
const cellEl = (r, c) => cells[r * COLS + c];
const k = (r, c) => r * COLS + c;

// ---------- how long each round lasts ----------
// Time comes from the actual work: how many words, how big the board, how many directions words can run,
// and how stormy the level is. Each world then has its own generosity: the jungle is very forgiving,
// the weather station gives you just enough if you stay focused.
const DIR_COST = {2: .6, 3: .75, 4: .85, 6: 1, 8: 1.15};
const GENEROUS = [1.9, 1.6, 1.4, 1.3, 1.22, 1.15, 1.08, 1.12, 1.1, 1.08, 1.14];
function roundTime() {
  const L = level(), perWord = 3 + .08 * COLS * ROWS * DIR_COST[dirsFor(L).length], storms = 1 + .035 * L;
  let t = words.length * perWord * storms * (daily ? 1.15 : GENEROUS[wi]) + 15;
  t = Math.round(t / 5) * 5;
  if (!daily && wi === 0) t = Math.max(t, 90);       // first world: plenty of time to learn the ropes
  if (!daily && W_.id === 'snow') t = Math.round(t * 1.15 / 5) * 5;   // snow makes you stop and brush: a little extra time
  t = Math.min(t, 240);                                // never longer than four minutes
  if (!daily && (W_.id === 'hurricane' || W_.id === 'station')) t = Math.round(t * .85 / 5) * 5;   // playtest: the last free worlds had too much spare time
  if (!daily && W_.id === 'station' && si >= 2) t = Math.round(t * .8 / 5) * 5;   // playtest: the station's last three levels (long, easy-to-spot words) still ran easy
  return t;
}
function level() { return daily ? 5 : si + wi * 2; }             // 0..12, drives difficulty
function dirsFor(L) {
  const d = [[0, 1], [1, 0]];
  if (L >= 1) d.push([1, 1]);
  if (L >= 3) d.push([-1, 1]);
  if (L >= 4) d.push([0, -1], [-1, 0]);
  if (L >= 6) d.push([-1, -1], [1, -1]);
  return d;
}
function fillBoard(g, placed) {
  const filler = [];
  for (let r = 0; r < g.length; r++) for (let c = 0; c < g[r].length; c++) if (!g[r][c]) { g[r][c] = FILL[rand() * FILL.length | 0]; filler.push(r + ',' + c); }
  // the level's own words (and gust words) may contain a blocked word read backwards; anything else must go
  wordCells = Object.entries(placeAt).map(([w, [r0, c0, dr, dc]]) => new Set([...w].map((_, i) => (r0 + dr * i) + ',' + (c0 + dc * i))))
    .concat(gustPlans.map(p => new Set((p.cells || []).map(c => p.r + ',' + c))));
  const clean = cleanBoard(g, new Set(filler));
  wordCells = null;
  base = g;
  words = placed.sort();
  return clean;
}
// Random letters must never spell a blocked word in any direction, including after the wind slides a row or column.
// Only filler letters are changed; the level's own words are clean already.
function badSpots(g, filler) {
  const R = g.length, Cn = g[0].length, lines = [];
  for (let r = 0; r < R; r++) { const cells = []; for (let c = 0; c < Cn; c++) cells.push([r, c]); lines.push(cells.concat(cells)); }   // doubled: every slide of the row
  for (let c = 0; c < Cn; c++) { const cells = []; for (let r = 0; r < R; r++) cells.push([r, c]); lines.push(cells.concat(cells)); }
  for (const [dr, dc] of [[1, 1], [1, -1]]) for (let r0 = 0; r0 < R; r0++) for (let c0 = 0; c0 < Cn; c0++) {
    if (r0 - dr >= 0 && c0 - dc >= 0 && c0 - dc < Cn) continue;       // start only at a diagonal's first cell
    const cells = []; for (let r = r0, c = c0; r < R && c >= 0 && c < Cn; r += dr, c += dc) cells.push([r, c]);
    if (cells.length > 2) lines.push(cells);
  }
  for (const cells of lines) for (const seq of [cells, cells.slice().reverse()]) {
    const str = seq.map(([r, c]) => g[r][c]).join('');
    for (const b of BLOCK) { let i = str.indexOf(b); while (i >= 0) {
      const cells = seq.slice(i, i + b.length).map(([r, c]) => r + ',' + c);
      if (!(wordCells && wordCells.some(s => cells.every(x => s.has(x))))) return cells.filter(x => filler.has(x));   // [] = made only of word letters: can't be fixed here
      i = str.indexOf(b, i + 1);
    } }
  }
  return null;
}
function shownGrid() { const out = []; for (let r = 0; r < ROWS; r++) { const row = []; for (let c = 0; c < COLS; c++) { const [sr, sc] = src(r, c); row.push(base[sr][sc]); } out.push(row); } return out; }
function badCount(g) {   // every blocked word visible in any direction, counted
  const all = new Set(); for (let r = 0; r < g.length; r++) for (let c = 0; c < g[0].length; c++) all.add(r + ',' + c);
  let n = 0, gg = g.map(x => x.slice()), f = new Set(all);
  for (let i = 0; i < 30; i++) { const hit = badSpots(gg, f); if (!hit || !hit.length) break; n++; hit.forEach(x => f.delete(x)); }
  return n;
}
// monkeys, crabs and pigeons never leave a blocked word behind: a pair that would spell one isn't swapped
function applySwaps(pairs) {
  const before = badCount(shownGrid());
  for (let i = pairs.length - 1; i >= 0; i--) {
    const [r, c] = pairs[i]; swap.set(k(r, c), [r, c + 1]); swap.set(k(r, c + 1), [r, c]);
    if (badCount(shownGrid()) > before) { swap.delete(k(r, c)); swap.delete(k(r, c + 1)); pairs.splice(i, 1); }
  }
}
function cleanBoard(g, filler) {
  for (let n = 0; n < 400; n++) {
    const hit = badSpots(g, filler); if (!hit) return true;
    if (!hit.length) return false;
    const [r, c] = hit[rand() * hit.length | 0].split(',').map(Number);
    g[r][c] = FILL[rand() * FILL.length | 0];
  }
  return false;
}
// Two words on one board must never sit inside each other (EAGLE/EAGLES, MOSS/MOSSY, OWL/HOWL): it reads like a trick.
const nests = (a, b) => a.includes(b) || b.includes(a);
function build() {
  const L = level(), goal = daily ? 8 : Math.min(12, 4 + si + wi * 2);
  for (let attempt = 0; attempt < 60; attempt++) {
    const want = attempt < 30 ? goal : attempt < 45 ? goal - 1 : goal - 2;
    const g = Array.from({length: ROWS}, () => Array(COLS).fill(null));
    const hasGusts = W_.pool(si).includes("wind");
    // plant two hidden gust words that only read correctly while their row is shifted
    gustPlans = [];
    const rows = [...Array(ROWS).keys()].sort(() => rand() - .5);
    // each level owns two of its world's ten gust words, so they never repeat from level to level;
    // the rest are a backup only if a word would nest inside one of this level's words
    const own = W_.bonus.filter((_, i) => i % 5 === si), rest = W_.bonus.filter((_, i) => i % 5 !== si).sort(() => rand() - .5);
    const stageWords = W_.stages[si].words, ok = w => !stageWords.some(x => nests(x, w));
    const bonusPool = own.filter(ok).concat(rest.filter(ok), own.filter(w => !ok(w)));
    const gusts = [];
    for (const w of bonusPool) { if (gusts.length < 2 && !gusts.some(x => nests(x, w))) gusts.push(w); }
    for (let b = 0; b < 2 && hasGusts; b++) {
      const r = rows[b], w = gusts[b], dir = rand() < .5 ? 1 : -1, Lw = w.length;
      const srcCols = dir > 0 ? [COLS - 1, ...Array.from({length: Lw - 1}, (_, i) => i)] : [...Array.from({length: Lw - 1}, (_, i) => COLS - Lw + 1 + i), 0];
      srcCols.forEach((c, i) => { g[r][c] = w[i]; });
      gustPlans.push({r, dir, word: w, used: false, cells: srcCols.slice()});
    }
    const pool = W_.stages[si].words.slice().sort(() => rand() - .5), placed = [], dirs = dirsFor(L); placeAt = {};
    // a good mix of directions: words take turns being across, down and diagonal (diagonals are the hardest to fit,
    // so left to chance they mostly lose out); a word only falls back to another direction if its turn won't fit
    const kind = ([dr, dc]) => dr === 0 ? 0 : dc === 0 ? 1 : 2;
    const groups = [0, 1, 2].map(g => dirs.filter(d => kind(d) === g)).filter(g => g.length);
    const turnOrder = groups.slice().sort(() => rand() - .5).sort((a, b2) => (kind(b2[0]) === 2) - (kind(a[0]) === 2));   // diagonals go first, while the board is emptiest
    for (const w of pool) {
      if (placed.length >= want) break;
      if (placed.some(x => nests(x, w)) || gustPlans.some(p => nests(p.word, w))) continue;   // no nested words
      const mine = turnOrder[placed.length % turnOrder.length];
      let ok = false;
      for (let t = 0; t < 400 && !ok; t++) {
        const [dr, dc] = t < 300 ? mine[rand() * mine.length | 0] : dirs[rand() * dirs.length | 0];
        const r0 = rand() * ROWS | 0, c0 = rand() * COLS | 0, r1 = r0 + dr * (w.length - 1), c1 = c0 + dc * (w.length - 1);
        if (r1 < 0 || r1 >= ROWS || c1 < 0 || c1 >= COLS) continue;
        let fits = true;
        for (let i = 0; i < w.length; i++) { const ch = g[r0 + dr * i][c0 + dc * i]; if (ch && ch !== w[i]) { fits = false; break; } }
        if (!fits) continue;
        for (let i = 0; i < w.length; i++) g[r0 + dr * i][c0 + dc * i] = w[i];
        placed.push(w); placeAt[w] = [r0, c0, dr, dc]; ok = true;
      }
    }
    if (placed.length >= want) {
      if (!fillBoard(g, placed) && attempt < 59) continue;   // two words crossed into a blocked word: build again
      return;
    }
  }
  // A fresh board with independent horizontal paths always fits the shorter words.
  const placed = W_.stages[si].words.filter(w => w.length <= COLS).reduce((a, w) => (a.some(x => nests(x, w)) ? a : a.concat(w)), []).slice(0, Math.min(goal, ROWS));
  for (let tryN = 0; tryN < 40; tryN++) {   // slide the words around until no blocked word shows up
    const g = Array.from({length: ROWS}, () => Array(COLS).fill(null));
    gustPlans = [];
    placeAt = {};
    placed.forEach((w, r) => {
      const c0 = rand() * (COLS - w.length + 1) | 0;
      placeAt[w] = [r, c0, 0, 1];
      for (let i = 0; i < w.length; i++) g[r][c0 + i] = w[i];
    });
    if (fillBoard(g, placed.slice()) || tryN === 39) return;
  }
}
function src(r, c) {
  let rr = r, cc = c;
  if (twistRing) { const i = twistRing.idx.get(k(rr, cc)); if (i != null) { const L = twistRing.ring.length, m = twistRing.ring[(i - twistRing.step % L + L) % L]; rr = m[0]; cc = m[1]; } }
  if (swap.has(k(rr, cc))) { const m = swap.get(k(rr, cc)); rr = m[0]; cc = m[1]; }
  if (scr && scr.map.has(k(rr, cc))) { const m = scr.map.get(k(rr, cc)); rr = m[0]; cc = m[1]; }
  if (rowShift[rr]) cc = (cc - rowShift[rr] + COLS) % COLS;
  if (colShift[cc]) rr = (rr - colShift[cc] + ROWS) % ROWS;
  return [rr, cc];
}
function render() {
  const ge = effects.find(e => e.type === 'wind' && e.bonus && gustPlans.some(p => !p.found && p.r === e.i)), glowRow = ge ? ge.i : -1;
  // gust words get harder as you go: the first worlds light up the whole word, the middle ones its first letter, the last ones only the row
  const gp = ge && gustPlans.find(p => !p.found && p.r === ge.i), gCols = new Set();
  if (gp && !daily && wi <= 3) { const n = wi <= 1 ? gp.word.length : 1, c0 = gp.dir > 0 ? 0 : COLS - gp.word.length; for (let j = 0; j < n; j++) gCols.add(gp.dir > 0 ? c0 + j : c0 + j); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const [sr, sc] = src(r, c), el = cellEl(r, c), fc = foundColor[sr][sc], sk = k(sr, sc);
    const shown = !fc && mirage.has(sk) ? mirage.get(sk) : base[sr][sc];
    if (el._l !== shown) { el._l = shown; el.textContent = shown; }
    const ci = fc ? COLORS.indexOf(fc) : -1;
    el.style.background = !fc ? '' : save.cb && ci >= 0 ? COLORS_CB[ci] : fc;   // colorblind option: safer colors
    if (save.cb && ci >= 0) el.dataset.p = ci % 5; else delete el.dataset.p;     // ...plus a stripe pattern per word
    el.classList.toggle('found', !!fc);
    el.classList.toggle('snowy', snowCover.has(sk) && !fc);
    el.classList.toggle('littered', litter.has(sk) && !fc);
    el.classList.toggle('iced', iceHits.has(sk) && !fc);
    el.classList.toggle('cracked', iceHits.get(sk) === 1 && !fc);
    el.classList.toggle('mirage', mirage.has(sk) && !fc);
    el.classList.toggle('smudge', smudged.has(sk) && !fc && !snowCover.has(sk));
    el.classList.toggle('hinted', hinted.some(h => h.k.includes(sk)));   // shows even on a found word's tiles
    el.classList.toggle('gustglow', r === glowRow);
    el.classList.toggle('gustword', r === glowRow && gCols.has(c) && !fc);
  }
  setT($('coins'), (save.coins || 0).toLocaleString());
  $('hintBtn').classList.toggle('broke', (save.coins || 0) < 30);   // still tappable, so it can explain
  const wordsHtml = words.map(w => '<span class="glass chip' + (found.has(w) ? ' done' : '') + '">' + w + '</span>').join('') +
    (gustPlans.length ? (gustPlans.every(p => p.found) ? '<span class="gustlbl all">✓ All gust words found!</span>' : '<span class="gustlbl">🌬️ Gust words: wait for the wind to line them up</span>') : '') +
    gustPlans.map(p => '<span class="chip bonus' + (p.found ? ' got' : glowRow === p.r ? ' live' : '') + '">' + (p.found ? p.word : '🌬️ ' + '?'.repeat(p.word.length)) + '</span>').join('');
  if ($('words')._h !== wordsHtml) { $('words')._h = wordsHtml; $('words').innerHTML = wordsHtml; }
  setT($('found'), found.size + '/' + words.length);
}

// ---------- selecting ----------
let sel = null;
function cellAt(x, y) {
  const rc = grid.getBoundingClientRect();
  const cw = (cells[COLS - 1].offsetLeft - cells[0].offsetLeft) / (COLS - 1);
  const rh = (cells[(ROWS - 1) * COLS].offsetTop - cells[0].offsetTop) / (ROWS - 1);
  const c = Math.round((x - rc.left - cells[0].offsetWidth / 2) / cw);
  const r = Math.round((y - rc.top - cells[0].offsetHeight / 2) / rh);
  return [Math.max(0, Math.min(ROWS - 1, r)), Math.max(0, Math.min(COLS - 1, c))];
}
function line(a, b2) {
  const dr = b2[0] - a[0], dc = b2[1] - a[1];
  if (!dr && !dc) return [a];
  const ang = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)), ur = Math.round(Math.sin(ang * Math.PI / 4)), uc = Math.round(Math.cos(ang * Math.PI / 4));
  const len = Math.max(Math.abs(dr), Math.abs(dc)), out = [];
  for (let i = 0; i <= len; i++) { const r = a[0] + ur * i, c = a[1] + uc * i; if (r < 0 || r >= ROWS || c < 0 || c >= COLS) break; out.push([r, c]); }
  return out;
}
let kb = null;   // keyboard cursor [row, col]
function showKb() { cells.forEach(e => e.classList.remove('kbd')); if (kb && grid.matches(':focus-visible')) cellEl(...kb).classList.add('kbd'); }
grid.addEventListener('focus', () => { if (!kb) kb = [0, 0]; showKb(); });
grid.addEventListener('blur', () => { cells.forEach(e => e.classList.remove('kbd')); if (sel && sel.kb) { sel = null; showSel(); } });
grid.addEventListener('keydown', e => {
  if (state !== 'play') return;
  const d = {ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1]}[e.key];
  if (!kb) kb = [0, 0];
  if (d) {
    e.preventDefault();
    kb = [Math.max(0, Math.min(ROWS - 1, kb[0] + d[0])), Math.max(0, Math.min(COLS - 1, kb[1] + d[1]))];
    if (sel && sel.kb) { const p = line(sel.a, kb); if (p.length !== sel.path.length) audio.click(p.length - 1); sel.path = p; showSel(); }
    showKb(); return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault(); audio.init();
    if (sel && sel.kb) endSel();
    else if (!sel) { sel = {a: kb.slice(), path: [kb.slice()], kb: true}; showSel(); audio.click(0); }
    return;
  }
  if (e.key === 'Escape') { e.preventDefault(); if (sel && sel.kb) { sel = null; showSel(); } else $('pause').click(); }
});
function swipePath(a, x, y) {
  const rc = grid.getBoundingClientRect();
  const cw = (cells[COLS - 1].offsetLeft - cells[0].offsetLeft) / (COLS - 1), rh = (cells[(ROWS - 1) * COLS].offsetTop - cells[0].offsetTop) / (ROWS - 1);
  const fr = (y - rc.top - cells[0].offsetHeight / 2) / rh - a[0], fc = (x - rc.left - cells[0].offsetWidth / 2) / cw - a[1];
  if (Math.abs(fr) < .5 && Math.abs(fc) < .5) { sel.dirK = null; return [a]; }
  const ang = Math.atan2(fr, fc), step = Math.PI / 4;
  let k = Math.round(ang / step);
  if (sel.dirK != null) { let d = Math.abs(ang - sel.dirK * step); d = Math.min(d, 2 * Math.PI - d); if (d < .55) k = sel.dirK; }   // hold the direction within about 30 degrees
  sel.dirK = k;
  const ur = Math.round(Math.sin(k * step)), uc = Math.round(Math.cos(k * step));
  const len = Math.round(ur && uc ? (Math.abs(fr) + Math.abs(fc)) / 2 : Math.abs(ur ? fr : fc)), out = [];
  for (let i = 0; i <= len; i++) { const r = a[0] + ur * i, c = a[1] + uc * i; if (r < 0 || r >= ROWS || c < 0 || c >= COLS) break; out.push([r, c]); }
  return out;
}
function showSel() { cells.forEach(e => e.classList.remove('sel')); if (sel) sel.path.forEach(([r, c]) => cellEl(r, c).classList.add('sel')); }
grid.addEventListener('pointerdown', e => {
  if (guide) guide.classList.add('hold');
  if (state !== 'play' || !e.isPrimary || e.button !== 0 || sel) return;
  audio.init(); grid.setPointerCapture(e.pointerId);
  const a = cellAt(e.clientX, e.clientY);
  if (covered(a)) { sel = {a, path: [a], pointerId: e.pointerId, brush: true, done: new Set(), lx: e.clientX, ly: e.clientY}; brushCell(a); return; }   // starting on snow: brush mode
  sel = {a, path: [a], pointerId: e.pointerId}; showSel(); audio.click(0);
});
// Snow, ash and ice can be brushed off: drag a finger across them to clear every covered tile you pass over.
let brushAt = 0;
function brushSound() { const n = performance.now(); if (n - brushAt > 70) { brushAt = n; audio.brush(); } }
function covered([r, c]) { const [sr, sc] = src(r, c), kk = k(sr, sc); return snowCover.has(kk) || iceHits.has(kk) || litter.has(kk) || smudged.has(kk) || mirage.has(kk); }   // sand, rain smudges and mirages brush off too
function brushCell(a) {
  const [sr, sc] = src(...a), kk = k(sr, sc);
  if (sel && sel.done) { if (sel.done.has(kk)) return; sel.done.add(kk); }
  if (snowCover.has(kk)) { snowCover.delete(kk); burst(cellEl(...a), 'snow'); brushSound(); render(); }
  else if (litter.has(kk)) { litter.delete(kk); if (W_.id === 'city') scene.bin(1); brushSound(); render(); }   // swipe litter into the bin
  else if (mirage.has(kk)) { mirage.delete(kk); burst(cellEl(...a), 'gold'); brushSound(); render(); }   // swipe the heat haze away to see the real letter
  else if (smudged.has(kk)) { smudged.delete(kk); burst(cellEl(...a), W_.id === 'desert' ? 'gold' : 'snow'); brushSound(); render(); }   // wipe off sand or a rain smudge
  else if (iceHits.has(kk)) { const h = iceHits.get(kk) - 1; if (h > 0) iceHits.set(kk, h); else iceHits.delete(kk); burst(cellEl(...a), 'snow'); audio.event('icetap'); render(); }
}
grid.addEventListener('pointermove', e => {
  if (sel?.pointerId !== e.pointerId) return;
  if (sel.brush) {   // sample along the finger's path so a quick swipe doesn't skip tiles
    const dx = e.clientX - sel.lx, dy = e.clientY - sel.ly, step = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (cells[0].offsetWidth * .4)));
    for (let i = 1; i <= step; i++) brushCell(cellAt(sel.lx + dx * i / step, sel.ly + dy * i / step));
    sel.lx = e.clientX; sel.ly = e.clientY; return;
  }
  const p = swipePath(sel.a, e.clientX, e.clientY);
  if (p.length !== sel.path.length) audio.click(p.length - 1);
  sel.path = p; showSel();
  if (!sel.done) sel.done = new Set();
  p.forEach(a => { if (covered(a)) brushCell(a); });   // a word swipe through snow brushes it off too
});
function endSel() {
  if (guide) guide.classList.remove('hold');
  if (!sel) return;
  const path = sel.path, wasBrush = sel.brush; sel = null; showSel();
  if (state !== 'play' || wasBrush) return;   // a brush stroke already cleared what it touched
  if (path.length === 1) return;
  if (path.length < 3) return;
  const s = path.map(([r, c]) => { const [sr, sc] = src(r, c); return base[sr][sc]; }).join(''), rev = s.split('').reverse().join('');
  const gp = gustPlans.find(p => !p.found && rowShift[p.r] === p.dir && (p.word === s || p.word === rev));
  if (gp) {
    gp.found = true; stat().gusts++; const pts = Math.round((400 * (1 + wi) + si * 100) * (relaxed ? 1 / 3 : 1)); score += pts;
    path.forEach(([r, c]) => { const el = cellEl(r, c); el.classList.remove('goldflash'); void el.offsetWidth; el.classList.add('goldflash'); burst(el, 'gold'); });
    const gk = (daily ? 'd' + daily.key : W_.id + si) + ':' + gp.word, gs = save.gustsFound = save.gustsFound || {}, firstGust = !gs[gk];
    if (firstGust) { gs[gk] = 1; save.coins = (save.coins || 0) + 10; } persist();   // coins only the first time you catch each gust word
    audio.bonus(); buzz([30, 40, 30]); hideCoach(); toast(gustPlans.every(p => p.found) ? 'All gust words found! +' + pts : 'Gust word! +' + pts + (firstGust ? ' and 10 coins' : '')); render(); return;
  }
  const w = words.find(x => !found.has(x) && (x === s || x === rev));
  if (!w) {
    path.forEach(([r, c]) => { const el = cellEl(r, c); el.classList.remove('miss'); void el.offsetWidth; el.classList.add('miss'); setTimeout(() => el.classList.remove('miss'), 400); });
    audio.event('miss'); return;
  }
  found.add(w);
  const col = COLORS[found.size % COLORS.length];
  let swept = 0;
  path.forEach(([r, c]) => { const [sr, sc] = src(r, c), kk = k(sr, sc); if (litter.delete(kk)) swept++; iceHits.delete(kk); smudged.delete(kk); mirage.delete(kk); });
  if (swept && W_.id === 'city') { scene.bin(swept); audio.event('bin'); }
  path.forEach(([r, c]) => { const [sr, sc] = src(r, c); foundColor[sr][sc] = col; snowCover.delete(k(sr, sc)); const el = cellEl(r, c); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); burst(el, W_.id === 'snow' ? 'snow' : ''); });
  combo = st - lastFind < 8 ? Math.min(5, combo + 1) : 1; lastFind = st;
  { const S = stat(); S.words++; S.bestCombo = Math.max(S.bestCombo, combo); }
  if (guide) { hideGuide(); save.seenGuide = true; persist(); }
  hinted = hinted.filter(h => h.w !== w); setTimeout(saveRound, 0);
  if (!daily) { const wc = save.wordCoins = save.wordCoins || {}, list = wc[W_.id + si] = wc[W_.id + si] || [];   // +2 coins the first time you find each word on a level
    if (!list.includes(w)) { list.push(w); save.coins = (save.coins || 0) + 2; persist(); } }
  const pts = Math.round((w.length * 20 * (1 + level() * .25) | 0) * combo * (relaxed ? 1 / 3 : 1)); score += pts;
  audio.found(); buzz(18); if (W_.id === 'station') scene.react(); render();
  if (found.size === words.length) cleared();
  else if (words.length - found.size === 1) toast('1 word left! +' + pts);
  else toast(combo > 1 ? 'Combo x' + combo + '! +' + pts : ['Nice!', 'Got it!', 'Sharp eyes!', 'Yes!'][rand() * 4 | 0] + ' +' + pts);
}
grid.addEventListener('pointerup', e => {
  if (sel?.pointerId !== e.pointerId) return;
  sel.path = swipePath(sel.a, e.clientX, e.clientY);
  endSel();
});
for (const type of ['pointercancel', 'lostpointercapture']) {
  grid.addEventListener(type, e => {
    if (sel?.pointerId !== e.pointerId) return;
    sel = null;
    showSel();
  });
}
function burst(el, kind) {
  const rc = el.getBoundingClientRect();
  for (let i = 0; i < 3; i++) {
    const p = document.createElement('div'); p.className = 'burst' + (kind ? ' ' + kind : '');
    p.style.left = rc.left + rc.width / 2 + 'px'; p.style.top = rc.top + rc.height / 2 + 'px';
    p.style.setProperty('--bx', (rand() - .5) * 120 + 'px'); p.style.setProperty('--by', (rand() - .3) * 120 + 'px');
    document.body.appendChild(p); setTimeout(() => p.remove(), 950);
  }
}

// ---------- weather ----------
let lastWindAt = 0, hintHold = 0;   // after a hint, the storm holds off for a few seconds so you can use it
function planNext() {
  const p = W_.pool(si); nextType = p[rand() * p.length | 0];
  // bonus words only line up in row wind: if some are still hidden and the wind has been away a while, send it
  if (p.includes('wind') && st - lastWindAt > 14 && gustPlans.some(g => !g.found && (g.tries || 0) < 3)) nextType = 'wind';
  nextEvent = st + Math.max(3.5, 9 - si * 1.1 - Math.min(wi, 6) * .9 + rand() * 3) * (relaxed ? 1.8 : 1);   // relaxed mode: gentler weather
  if (nextType === 'bolt') { warnFor = {r0: rand() * (ROWS - 2) | 0, c0: rand() * (COLS - 2) | 0}; }
}
function unfoundCells() { const a = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!foundColor[r][c]) a.push(k(r, c)); return a.sort(() => rand() - .5); }
// Creatures that swap letters leave a mark on each swapped tile until they swap back.
function markSwaps(pairs, kind, landAt) {
  const spots = [];
  pairs.forEach(([r, c], i) => {
    const ra = cellEl(r, c).getBoundingClientRect(), rb = cellEl(r, c + 1).getBoundingClientRect();
    spots.push({x: (ra.left + rb.right) / 2, y: ra.top + ra.height / 2});
    [c, c + 1].forEach(cc => { const el = cellEl(r, cc); el.classList.add('swapped', 'sw-' + kind);
      setTimeout(() => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }, landAt(i)); });
  });
  return spots;
}
function clearSwapMarks() { document.querySelectorAll('.cell.swapped').forEach(x => x.classList.remove('swapped', 'sw-paw', 'sw-claw', 'sw-feet')); }
// Wind blows away whatever is lying on the row or column it slides: snow, sand, litter, ash, frost and mirages.
function blowClean(isCol, i) {
  const n = isCol ? ROWS : COLS;
  for (let j = 0; j < n; j++) { const [sr, sc] = isCol ? src(j, i) : src(i, j), kk = k(sr, sc); snowCover.delete(kk); smudged.delete(kk); litter.delete(kk); iceHits.delete(kk); mirage.delete(kk); }
}
function fire(type) {
  // While a gust word is lined up, the storm holds off anything that would scramble or cover its row (about 8 seconds).
  if ((st < hintHold || effects.some(e => e.type === 'wind' && e.bonus && gustPlans.some(g => g.r === e.i && !g.found))) &&
      ['twister', 'devil', 'monkey', 'crab', 'pigeons', 'bolt', 'mirage', 'drift', 'snow', 'ash', 'litter', 'ice', 'rain', 'debris', 'surge', 'wave', 'blizzard', 'night', 'crack', 'tremor', 'floe', 'tunnel'].includes(type)) {
    if (type === 'bolt') { cells.forEach(el => el.classList.remove('warn')); warnFor = 0; }
    return;
  }
  // Shared board state has one owner until its effect expires.
  const active = effects.some(e => e.type === type);
  const swappers = ['monkey', 'crab', 'pigeons'];
  if ((active && ['rain', 'bolt', 'drift', 'mirage', 'litter', 'ice', 'tremor', 'night'].includes(type)) ||
      (swappers.includes(type) && effects.some(e => swappers.includes(e.type)))) {
    if (type === 'bolt') {
      cells.forEach(el => el.classList.remove('warn'));
      warnFor = 0;
    }
    return;
  }
  if (type === 'wind') {
    if (Object.keys(rowShift).length || Object.keys(colShift).length || st < hintHold) return;
    lastWindAt = st;
    const left = gustPlans.filter(p => !p.found && (p.tries || 0) < 3), plan = left.sort((a, b2) => (a.tries || 0) - (b2.tries || 0))[0];
    let dir, useCol = false, i;
    if (plan && rand() < .8) { plan.tries = (plan.tries || 0) + 1; dir = plan.dir; i = plan.r; }
    else { dir = rand() < .5 ? -1 : 1; useCol = level() >= 4 && rand() < .4; i = useCol ? rand() * COLS | 0 : rand() * ROWS | 0; }
    (useCol ? colShift : rowShift)[i] = dir;
    const lined = !useCol && gustPlans.some(p => !p.found && p.r === i && p.dir === dir), GUST_T = 8;
    blowClean(useCol, i);   // every gust blows its row (or column) clean
    animateShift(useCol, i, dir); effects.push({type, until: st + (lined ? GUST_T : 6), useCol, i, dir, bonus: lined});
    if (!lined) gustBar(useCol, i);   // a lined-up gust word gets the gold glow instead, so no wind icons sweep over its letters
    scene.gust(dir); audio.event('wind', {dir});
    if (lined) {
      audio.event('gustword');
      const go = () => { const tb = document.createElement('div'); tb.className = 'gustrow gusttime'; tb.style.top = ((i + 1) / ROWS * 100) + '%'; tb.style.setProperty('--gd', GUST_T + 's'); grid.appendChild(tb); };
      go();
    }
  } else if (type === 'rain') {
    unfoundCells().slice(0, 7 + si * 2 + Math.min(wi, 6) * 2).forEach(x => smudged.add(x)); scene.pour(); audio.event('rain');
    effects.push({type, until: st + 6});
  } else if (type === 'bolt') {
    const {r0, c0} = warnFor, pos = [];
    for (let r = r0; r < r0 + 3; r++) for (let c = c0; c < c0 + 3; c++) pos.push([r, c]);
    const before = badCount(shownGrid());
    for (let n = 0; n < 12; n++) {   // reshuffle if the scramble would spell a blocked word
      const shuffled = pos.slice().sort(() => rand() - .5);
      scr = {map: new Map(pos.map((p, i) => [k(p[0], p[1]), shuffled[i]]))};
      if (badCount(shownGrid()) <= before) break;
      scr = null;
    }
    if (!scr) scr = {map: new Map()};
    pos.forEach(([r, c]) => { const el = cellEl(r, c); el.classList.remove('warn', 'zap'); void el.offsetWidth; el.classList.add('zap'); });
    const fl = $('flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
    effects.push({type, until: st + 5}); warnFor = 0; scene.strike(); audio.event('bolt');
  } else if (type === 'frond') {
    const fd = rand() < .5 ? 1 : -1; scene.sweep(fd, grid.getBoundingClientRect()); audio.event('frond', {dir: fd});
    effects.push({type, until: st + 5.5});
  } else if (type === 'monkey') {
    const used = new Set(), pairs = [];
    for (let tries = 0; tries < 200 && pairs.length < 2 + Math.floor(si / 2); tries++) {
      const r = rand() * ROWS | 0, c = rand() * (COLS - 1) | 0, a = k(r, c), b2 = k(r, c + 1);
      if (used.has(a) || used.has(b2)) continue;
      const sa = src(r, c), sb = src(r, c + 1);
      if (foundColor[sa[0]][sa[1]] || foundColor[sb[0]][sb[1]]) continue;
      used.add(a); used.add(b2); pairs.push([r, c]);
    }
    applySwaps(pairs);
    const spots = markSwaps(pairs, 'paw', i => 330 + i * 220);   // each pair pops as its monkey lands
    effects.push({type, until: st + 7}); scene.monkey(spots); audio.event('monkey');
    toast(pairs.length > 1 ? 'Monkeys swapped ' + pairs.length + ' pairs!' : 'A monkey swapped 2 letters!');
  } else if (type === 'snow') {
    unfoundCells().filter(x => !snowCover.has(x)).slice(0, Math.max(0, Math.min((W_.id === 'snow' ? 3 : 4) + si, Math.floor(ROWS * COLS * (W_.id === 'snow' ? .15 : .2)) - snowCover.size))).forEach(x => snowCover.add(x));   // never more than a fifth of the board buried (Snowy Peak: less)
    if (W_.id === 'station') scene.snowing(4); else scene.pour(); audio.event('snow'); setTimeout(() => scene.ease(), 3000); toast('Snow! Swipe over it to brush it off');
  } else if (type === 'blizzard') {
    const bz = W_.id === 'snow' ? 4 : 5.5;   // Snowy Peak blizzards are shorter: the snow already slows you down
    scene.blizzard(grid.getBoundingClientRect(), bz); audio.event('blizzard');
    effects.push({type, until: st + bz});
  } else if (type === 'twister') {
    if (twistRing) return;
    const r = 1 + (rand() * (ROWS - 2) | 0), c = 1 + (rand() * (COLS - 2) | 0);
    const ring = [[r - 1, c - 1], [r - 1, c], [r - 1, c + 1], [r, c + 1], [r + 1, c + 1], [r + 1, c], [r + 1, c - 1], [r, c - 1]];
    twistRing = {ring, idx: new Map(ring.map((p, i) => [k(p[0], p[1]), i])), step: 0, next: st + .8};
    const rc = grid.getBoundingClientRect(), cw = rc.width / COLS, ch = rc.height / ROWS;
    scene.twister(rc, rc.left + (c + .5) * cw, rc.top + (r + .5) * ch, cw, 6.5); audio.event('twister');
    effects.push({type, until: st + 6.5});
  } else if (type === 'wave') {
    scene.wave(grid.getBoundingClientRect(), 4.5); audio.event('wave'); effects.push({type, until: st + 4.5});
  } else if (type === 'crab') {
    const used = new Set(), pairs = [];
    for (let tries = 0; tries < 200 && pairs.length < 2 + Math.floor(si / 2); tries++) {
      const r = ROWS - 1 - (rand() * 3 | 0), c = rand() * (COLS - 1) | 0, a = k(r, c), b2 = k(r, c + 1);
      if (used.has(a) || used.has(b2)) continue;
      const sa = src(r, c), sb = src(r, c + 1);
      if (foundColor[sa[0]][sa[1]] || foundColor[sb[0]][sb[1]]) continue;
      used.add(a); used.add(b2); pairs.push([r, c]);
    }
    applySwaps(pairs);
    const spots = markSwaps(pairs, 'claw', i => 600 + i * 250);   // each pair pops as its crab pinches
    scene.crab(grid.getBoundingClientRect(), spots); audio.event('crab');
    toast(pairs.length > 1 ? 'Crabs pinched ' + pairs.length + ' pairs!' : 'A crab pinched 2 letters!'); effects.push({type, until: st + 7});
  } else if (type === 'surge') {
    scene.surge(grid.getBoundingClientRect(), 7); audio.event('surge'); effects.push({type, until: st + 7});
  } else if (type === 'eye') {
    if (Object.keys(rowShift).length || Object.keys(colShift).length) return;
    clearEffects(); scene.eye(); audio.event('eye'); toast('The eye passes over. It is calm… for now'); effects.push({type, until: st + 3.2});
  } else if (type === 'debris') {
    scene.debris(grid.getBoundingClientRect(), 10 + si * 2); audio.event('debris'); effects.push({type, until: st + 4});
  } else if (type === 'birds') {
    scene.birds(grid.getBoundingClientRect(), 10 + si * 3 + Math.min(wi, 6) * 3); audio.event('birds'); effects.push({type, until: st + 4.5});
  } else if (type === 'tunnel') {        // City Block: gusts between the buildings slide a whole column
    if (Object.keys(rowShift).length || Object.keys(colShift).length) return;
    const dir = rand() < .5 ? -1 : 1, i = rand() * COLS | 0;
    colShift[i] = dir; effects.push({type: 'wind', until: st + 6, useCol: true, i, dir, bonus: false});
    blowClean(true, i);
    colMark(i); gustBar(true, i); scene.gust(dir); audio.event('wind', {dir});
  } else if (type === 'litter') {        // City Block: paper blows onto tiles until a word sweeps it up
    unfoundCells().filter(x => !litter.has(x)).slice(0, 4 + si).forEach(x => litter.add(x));
    scene.litter(); audio.event('litter'); effects.push({type, until: st + 8});
  } else if (type === 'pigeons') {       // City Block: pigeons hop along one row, pecking letters out of place
    const r = rand() * ROWS | 0, pairs = [];
    for (let c = rand() * 2 | 0; c < COLS - 1 && pairs.length < 2 + (si >> 1); c += 2 + (rand() * 2 | 0)) { const sa = src(r, c), sb = src(r, c + 1); if (!foundColor[sa[0]][sa[1]] && !foundColor[sb[0]][sb[1]]) pairs.push([r, c]); }
    if (!pairs.length) return;
    applySwaps(pairs);
    markSwaps(pairs, 'feet', i => 200 + (pairs[i][1] / COLS) * 2400);   // pops as the pigeons hop past
    const rc = grid.getBoundingClientRect(); scene.pigeons(rc, rc.top + (r + .5) * rc.height / ROWS); audio.event('pigeons'); effects.push({type, until: st + 7});
  } else if (type === 'drift') {         // Sandstorm Mesa: sand fades tiles until a word through them clears it
    unfoundCells().slice(0, 8 + si * 2).forEach(x => smudged.add(x)); scene.sandstorm(grid.getBoundingClientRect(), 4); audio.event('drift'); effects.push({type, until: st + 9});
  } else if (type === 'mirage') {        // Sandstorm Mesa: heat shimmer shows a fake letter for a few seconds
    // three shimmering strips: top left, middle, bottom right, each 3-4 tiles of fake letters
    const len = COLS >= 8 ? 4 : 3, jig = () => (rand() * 3 | 0) - 1;
    [[Math.min(1, ROWS - 1), 0], [(ROWS >> 1) + jig(), (COLS - len) >> 1], [Math.max(0, ROWS - 2), COLS - len]].forEach(([r0, c0]) => {
      const r = Math.max(0, Math.min(ROWS - 1, r0));
      for (let c = c0; c < c0 + len; c++) { if (foundColor[r][c]) continue; let fake; do fake = FILL[rand() * FILL.length | 0]; while (fake === base[r][c] || 'AEIOUYKXSF'.includes(fake)); mirage.set(k(r, c), fake); }   // consonant-only fakes can't spell a word
    });
    scene.haze(); audio.event('mirage'); effects.push({type, until: st + 5});
  } else if (type === 'devil') {         // Sandstorm Mesa: a little whirlwind spins a 2x2 block of letters
    if (twistRing) return;
    const r = rand() * (ROWS - 1) | 0, c = rand() * (COLS - 1) | 0, ring = [[r, c], [r, c + 1], [r + 1, c + 1], [r + 1, c]];
    twistRing = {ring, idx: new Map(ring.map((q, i) => [k(q[0], q[1]), i])), step: 0, next: st + .8};
    const rc = grid.getBoundingClientRect(), cw = rc.width / COLS, ch = rc.height / ROWS;
    scene.twister(rc, rc.left + (c + 1) * cw, rc.top + (r + 1) * ch, cw * .45, 5); audio.event('devil'); effects.push({type, until: st + 5});
  } else if (type === 'ash') {           // Ember Island: ash settles on tiles; tap to blow it off
    unfoundCells().filter(x => !snowCover.has(x)).slice(0, Math.max(0, Math.min((W_.id === 'snow' ? 3 : 4) + si, Math.floor(ROWS * COLS * (W_.id === 'snow' ? .15 : .2)) - snowCover.size))).forEach(x => snowCover.add(x));   // never more than a fifth of the board buried (Snowy Peak: less)
    scene.ashfall(); audio.event('ash'); setTimeout(() => scene.ease(), 3000);
  } else if (type === 'crack') {         // Ember Island: a lava fissure splits the board; the right half drops a row
    if (Object.keys(rowShift).length || Object.keys(colShift).length) return;
    const half = Math.ceil(COLS / 2), cols2 = [];
    for (let c = half; c < COLS; c++) { colShift[c] = 1; cols2.push(c); }
    const cr = document.createElement('div'); cr.className = 'fx-crack'; cr.style.left = 'calc(' + (half / COLS * 100) + '% - 6px)'; grid.appendChild(cr);
    scene.erupt(); audio.event('crack'); effects.push({type, until: st + 6, cols: cols2});
  } else if (type === 'tremor') {        // Ember Island: the ground shakes and the letters jitter
    const bd = document.querySelector('.board'); bd.classList.remove('quake'); void bd.offsetWidth; bd.classList.add('quake');
    scene.quake(); audio.event('tremor'); effects.push({type, until: st + 3.5});
  } else if (type === 'night') {         // Aurora Fjord: the board goes dark except where the aurora's light passes
    const wrap = document.createElement('div'); wrap.className = 'fx-polar'; wrap.innerHTML = '<div></div>'; grid.appendChild(wrap);
    scene.night(8); audio.event('night'); effects.push({type, until: st + 8});
  } else if (type === 'ice') {           // Aurora Fjord: tiles freeze over; tap twice, or find a word through them
    unfoundCells().filter(x => !iceHits.has(x) && !snowCover.has(x)).slice(0, 4 + si).forEach(x => iceHits.set(x, 2));
    audio.event('ice'); effects.push({type, until: st + 14});
  } else if (type === 'floe') {          // Aurora Fjord: a row drifts one step at a time, like ice on the water
    if (Object.keys(rowShift).length || Object.keys(colShift).length) return;
    const i = rand() * ROWS | 0, dir = rand() < .5 ? -1 : 1;
    rowShift[i] = dir; animateShift(false, i, dir); gustBar(false, i); audio.event('floe'); effects.push({type, until: st + 7.5, i, dir, next: st + 2.4, steps: 1});
  } else if (type === 'sun') {
    clearEffects(); snowCover.clear(); timeLeft += 5; toast(W_.id === 'snow' ? 'Sunshine melts the snow! +5s' : 'Sunshine! +5s'); scene.sun(); audio.event('sun');
  }
  if (!(type === 'wind' && effects.some(e => e.type === 'wind' && e.bonus))) tipOnce(type);
  render();
}
function endEffect(e, followUp = true) {
  if (e.type === 'wind') { delete (e.useCol ? colShift : rowShift)[e.i]; animateShift(e.useCol, e.i, -e.dir); document.querySelectorAll('.gustrow').forEach(g => g.remove()); scene.calm(); }
  if (e.type === 'rain') { smudged.clear(); scene.ease(); }
  if (e.type === 'bolt') scr = null;
  if (e.type === 'monkey' || e.type === 'crab') { swap.clear(); clearSwapMarks(); }
  if (e.type === 'twister') { twistRing = null; scene.calmTwist(); }
  if (e.type === 'eye' && followUp && state === 'play') {      // the far side of the eyewall: the wind comes back the other way
    const r1 = rand() * ROWS | 0; let r2 = rand() * ROWS | 0; if (r2 === r1) r2 = (r1 + 3) % ROWS;
    rowShift[r1] = 1; rowShift[r2] = -1; animateShift(false, r1, 1); animateShift(false, r2, -1); gustBar(false, r1); gustBar(false, r2); blowClean(false, r1); blowClean(false, r2);
    scene.gale(rand() < .5 ? -1 : 1); audio.event('gale');
    effects.push({type: 'gale', until: st + 5.5, rows: [r1, r2]});
  }
  if (e.type === 'gale') { e.rows.forEach(r => delete rowShift[r]); e.rows.forEach((r, i) => animateShift(false, r, i ? 1 : -1)); document.querySelectorAll('.gustrow').forEach(g => g.remove()); scene.calm(); scene.ease(); }
  if (e.type === 'blizzard') scene.endBlizzard();
  if (e.type === 'litter') litter.clear();
  if (e.type === 'pigeons') { swap.clear(); clearSwapMarks(); }
  if (e.type === 'drift') { smudged.clear(); scene.ease(); }
  if (e.type === 'mirage') mirage.clear();
  if (e.type === 'devil') { twistRing = null; scene.calmTwist(); }
  if (e.type === 'crack') { e.cols.forEach(c => delete colShift[c]); document.querySelectorAll('.fx-crack').forEach(x => x.remove()); }
  if (e.type === 'tremor') document.querySelector('.board').classList.remove('quake');
  if (e.type === 'night') document.querySelectorAll('.fx-polar').forEach(x => x.remove());
  if (e.type === 'ice') iceHits.clear();
  if (e.type === 'floe') { delete rowShift[e.i]; animateShift(false, e.i, -e.dir); document.querySelectorAll('.gustrow').forEach(g => g.remove()); }
}
function colMark(i) {         // a short flash down the column the wind tunnel just slid
  for (let r = 0; r < ROWS; r++) { const el = cellEl(r, i); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
function clearEffects() { effects.forEach(e => endEffect(e, false)); effects = []; if (base.length) render(); }
function animateShift(isCol, i, dir) {
  if (isCol) return;
  for (let c = 0; c < COLS; c++) { const el = cellEl(i, c); el.classList.remove('sl', 'sr'); void el.offsetWidth; el.classList.add(dir > 0 ? 'sr' : 'sl'); }
}
const WISP = '<svg viewBox="0 0 64 40" aria-hidden="true"><path d="M4 13 H38 A7 7 0 1 0 31 6"/><path d="M10 21 H50"/><path d="M4 29 H34 A7 7 0 1 1 27 36"/></svg>';
const WISP_V = '<svg viewBox="0 0 40 64" aria-hidden="true"><g transform="translate(40 0) rotate(90)"><path d="M4 13 H38 A7 7 0 1 0 31 6"/><path d="M10 21 H50"/><path d="M4 29 H34 A7 7 0 1 1 27 36"/></g></svg>';
function gustBar(isCol, i) {
  const b2 = document.createElement('div');
  if (isCol) {   // a column is moving: the gusts blow down (or up) it
    b2.className = 'gustrow wisps col' + ((colShift[i] || 1) < 0 ? ' up' : '');
    b2.style.left = (i / COLS * 100) + '%'; b2.style.width = (100 / COLS) + '%';
    b2.innerHTML = [0, 1].map(k => '<i style="animation-delay:' + (k * .7) + 's">' + WISP_V + '</i>').join('');
  } else {
    b2.className = 'gustrow wisps' + ((rowShift[i] || 1) < 0 ? ' left' : '');
    b2.style.top = (i / ROWS * 100) + '%'; b2.style.height = (100 / ROWS) + '%';
    b2.innerHTML = [0, 1].map(k => '<i style="animation-delay:' + (k * .7) + 's">' + WISP + '</i>').join('');
  }
  grid.appendChild(b2);
}

// ---------- flow ----------
const FINAL_CALM = 10;   // seconds of guaranteed clear weather at the end of every level
let finalCalm = false;
function tick(dt) {
  st += dt; if (!relaxed) timeLeft -= dt; stat().time += dt;
  if (guide) { nextEvent += dt; if (!relaxed) timeLeft += dt; }   // first-level guide: the clock and the weather wait
  // While a finger is on the board, the weather waits: no new events, no endings, no twister steps,
  // so the letters under the swipe cannot change. The clock still runs.
  if (sel) { nextEvent += dt; effects.forEach(e => { e.until += dt; if (e.next) e.next += dt; }); if (twistRing) twistRing.next += dt; }
  if (!finalCalm && timeLeft <= FINAL_CALM) {
    finalCalm = true; clearEffects(); snowCover.clear(); smudged.clear(); litter.clear(); iceHits.clear(); mirage.clear();
    cells.forEach(el => el.classList.remove('warn')); warnFor = 0;
    document.querySelectorAll('.gustrow').forEach(g => g.remove());
    scene.calmScene(); render(); toast('The storm is clearing. Last chance!');
  }
  if (twistRing && st >= twistRing.next) { twistRing.step++; twistRing.next = st + .8; twistRing.ring.forEach(([r, c]) => { const el = cellEl(r, c); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }); render(); }
  for (const e of effects) if (e.type === 'floe' && e.steps < 3 && st >= e.next) { rowShift[e.i] += e.dir; e.steps++; e.next = st + 2.4; animateShift(false, e.i, e.dir); audio.event('floe'); render(); }
  for (const e of effects.slice()) if (st >= e.until) { endEffect(e); effects.splice(effects.indexOf(e), 1); render(); }
  if (nextType === 'bolt' && warnFor && nextEvent - st < 1.3 && !warnFor.snd) { warnFor.snd = 1; audio.event('warn'); tipOnce('warn'); }
  if (nextType === 'bolt' && warnFor && nextEvent - st < 1.3) for (let r = warnFor.r0; r < warnFor.r0 + 3; r++) for (let c = warnFor.c0; c < warnFor.c0 + 3; c++) cellEl(r, c).classList.add('warn');
  if (st >= nextEvent) { if (timeLeft > FINAL_CALM + 7) fire(nextType); planNext(); }
  if (timeLeft <= 0) { timeLeft = 0; timeUp(); }
}
const setT = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v; } };
const LIVE = {rain: 'Rain is smudging letters', bolt: 'Lightning scrambled a patch', frond: 'A palm frond is blowing over', monkey: 'Monkey business! Letters swapped', blizzard: 'Whiteout! Hold on', twister: 'Twister! Letters are spinning', debris: 'Debris flying across!', wave: 'A big wave is washing in!', crab: 'Crab on the loose! Letters swapped', surge: 'Storm surge! The water is rising', eye: 'The eye: calm before the other side', gale: 'The eyewall! Two rows are sliding', birds: 'A flock of birds is flying past!', litter: 'Litter is blowing onto the board', pigeons: 'Pigeons are pecking letters', drift: 'Sand is drifting over letters', mirage: 'A mirage! One letter is fake', devil: 'Dust devil! Four letters spinning', crack: 'Lava crack! Half the board dropped', tremor: 'Tremor! Hold steady', night: 'Polar night: read by aurora light', ice: 'Ice is locking tiles', floe: 'An ice floe is drifting'};
function hud() {
  if (state === 'map') return;
  const s = Math.ceil(timeLeft);
  setT($('time'), relaxed ? '∞' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'));
  setT($('stageLbl'), daily ? 'Puzzle of the day' : 'Level ' + (wi * 5 + si + 1) + ' · ' + W_.stages[si].name + (relaxed ? ' · Relaxed' : ''));
  setT($('scoreLbl'), 'Score ' + score.toLocaleString() + (combo > 1 && st - lastFind < 8 ? ' · x' + combo : ''));
  const live = effects[effects.length - 1], wx = $('wx'), inS = Math.max(0, Math.ceil(nextEvent - st));
  let html, gold = false;
  if (live) {
    if (live.type === 'wind') { const plan = live.bonus && gustPlans.find(p => p.r === live.i && !p.found); gold = !!plan; html = ICON.wind + '<span>' + (plan ? 'Gust word lined up!' : 'Gust! A ' + (live.useCol ? 'column' : 'row') + ' slid') + '</span>'; }
    else html = ICON[live.type] + '<span>' + (live.type === 'rain' && W_.id === 'jungle' ? 'Monsoon rain! Letters smudged' : LIVE[live.type]) + '</span>';
  } else if (state === 'play' && finalCalm) html = ICON.sun + '<span>Skies clearing. Last chance!</span>';
  else if (state === 'play' && nextType && timeLeft - inS > FINAL_CALM + 7) html = ICON[nextType] + '<span>' + WX_NAME[nextType] + ' in ' + inS + 's</span>';
  else html = '<span>Calm skies</span>';
  if (wx._h !== html) { wx._h = html; wx.innerHTML = html; }
  wx.classList.toggle('gold', gold || (state === 'play' && finalCalm)); wx.classList.toggle('live', !gold && !finalCalm && (!!live || inS <= 1));
}
let last = 0;
// Hinted tiles get a ring on a layer above all the weather (twisters, birds, fronds are drawn over the board),
// following the tile every frame so it stays put even while a row slides.
let hintLayer = null;
function placeHintRings() {
  const on = !$('game').hidden && (state === 'play' || state === 'paused') ? cells.filter(e => e.classList.contains('hinted')) : [];
  if (!hintLayer) { if (!on.length) return; hintLayer = document.createElement('div'); hintLayer.className = 'hintlayer'; hintLayer.setAttribute('aria-hidden', 'true'); document.body.appendChild(hintLayer); }
  while (hintLayer.children.length < on.length) hintLayer.appendChild(document.createElement('i'));
  [...hintLayer.children].forEach((ring, i) => {
    const el = on[i]; ring.hidden = !el; if (!el) return;
    const r = el.getBoundingClientRect(); ring.style.transform = 'translate(' + (r.left - 5) + 'px,' + (r.top - 5) + 'px)'; ring.style.width = (r.width + 10) + 'px'; ring.style.height = (r.height + 10) + 'px';
  });
}
function loop(now) {
  const dt = Math.max(0, Math.min(.1, (now - (last || now)) / 1000)); last = now;   // never negative, even right after a resume
  if (state === 'play') tick(dt);
  let sc = {rainLv: 0, wind: 0};
  if (state !== 'paused') sc = scene.frame(dt);
  audio.frame(sc.rainLv, sc.wind, state === 'play');
  hud(); placeHintRings();
  requestAnimationFrame(loop);
}
function startDaily() {
  const key = dayKey(), w = dailyWorld(key), real = WORLDS[w];
  const words = [...new Set(real.stages.flatMap(st2 => st2.words))].filter(x => x.length <= 8);
  daily = {key, world: w};
  startStage(w, 2, {name: 'Puzzle of the day', night: false, words});
}
function restart() { if (daily) startDaily(); else startStage(wi, si); }
// ---------- first-level guide ----------
// A brand-new player's first level: a finger traces a real word on the board until they find one.
let guide = null;
function showGuide() {
  hideGuide();
  const w = words.includes('PARK') ? 'PARK' : words.slice().sort((a, b2) => a.length - b2.length)[0]; if (!w) return;
  const [r0, c0, dr, dc] = placeAt[w], a = cellEl(r0, c0).getBoundingClientRect(), b2 = cellEl(r0 + dr * (w.length - 1), c0 + dc * (w.length - 1)).getBoundingClientRect();
  guide = document.createElement('div'); guide.className = 'guide'; guide.setAttribute('aria-hidden', 'true');
  guide.innerHTML = '<i class="trail"></i><b class="hand">👆</b><span class="glabel">Swipe across a word</span>';
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b2.left + b2.width / 2, y1 = b2.top + b2.height / 2;
  guide.style.setProperty('--x0', x0 + 'px'); guide.style.setProperty('--y0', y0 + 'px'); guide.style.setProperty('--x1', x1 + 'px'); guide.style.setProperty('--y1', y1 + 'px');
  const tr = guide.querySelector('.trail'), len = Math.hypot(x1 - x0, y1 - y0);
  tr.style.left = x0 + 'px'; tr.style.top = y0 + 'px'; tr.style.width = len + 'px'; tr.style.transform = 'rotate(' + Math.atan2(y1 - y0, x1 - x0) + 'rad)';
  const lb = guide.querySelector('.glabel'), gr = grid.getBoundingClientRect(), below = Math.max(y0, y1) + a.height * .9;
  lb.style.left = Math.max(80, Math.min(innerWidth - 80, (x0 + x1) / 2)) + 'px';
  lb.style.top = (below + 30 < gr.bottom ? below : Math.min(y0, y1) - a.height * 1.35) + 'px';   // stay on the board, never over the word list
  document.body.appendChild(guide);
}
function hideGuide() { if (guide) { guide.remove(); guide = null; } }
addEventListener('resize', () => { if (guide) showGuide(); });

function startStage(w, s, dailyStage) {
  clearVictorySky(); closeSndPop(); stopAuto();
  sel = null; kb = null;
  if (!dailyStage) { daily = null; mapWorld = WORLDS[w].id; if (save.mapWorld !== mapWorld) { save.mapWorld = mapWorld; persist(); } }
  relaxed = !!save.relaxed && !daily;
  wi = w; si = s; W_ = WORLDS[wi];
  if (dailyStage) W_ = Object.assign({}, WORLDS[wi], {stages: WORLDS[wi].stages.map((x, i) => i === s ? dailyStage : x)});
  const T = W_.stages[si];
  scene.setTod(si, W_.id); audio.setWorld(wi, T.night); setBars(wi);
  $('game').classList.toggle('night', T.night);
  const gs = $('game').style; gs.setProperty('--wc', W_.color); gs.setProperty('--tile2', W_.tile2); gs.setProperty('--edge', W_.edge); hinted = []; usedHint = false;
  effects = []; twistRing = null; rowShift = {}; colShift = {}; scr = null; swap.clear(); smudged.clear(); snowCover.clear(); litter.clear(); iceHits.clear(); mirage.clear(); found = new Set(); score = 0;
  $('game').dataset.world = W_.id; document.querySelectorAll('.fx-crack,.fx-polar').forEach(x => x.remove()); document.querySelector('.board').classList.remove('quake');
  document.querySelectorAll('.gustrow').forEach(g => g.remove());
  const [gc, gr] = daily ? [8, 9] : SIZES[W_.id][si]; setupGrid(gc, gr);
  if (daily) { rand = seeded('board:' + daily.key); build(); rand = Math.random; } else build();
  if (!daily && !save.seenGuide && wi === 0 && si === 0 && W_.stages[0].words.includes('PARK')) for (let n = 0; n < 40 && !words.includes('PARK'); n++) build();   // everyone's very first word: PARK
  foundColor = Array.from({length: ROWS}, () => Array(COLS).fill(null));
  timeMax = timeLeft = roundTime(); st = 0; lastWindAt = 0; hintHold = 0; combo = 0; lastFind = -99; finalCalm = false; planNext(); nextEvent = 5;
  $('map').hidden = true; $('game').hidden = false; $('ov').hidden = true;
  $('hint').hidden = si !== 0 && !daily && !relaxed;
  $('hint').textContent = daily ? 'Today\'s board is the same for everyone. Weather: ' + WORLDS[wi].name : relaxed ? 'Relaxed mode: no timer. Pause and tap Finish when you are done' : wi === 0 && si === 0 ? 'Swipe across letters to find a word, in any direction it runs' : ({
    park: 'Thunderstorms in the blossoms: watch for the lightning glow',
    jungle: 'Fronds and monkeys love to get in the way. Look for the paw prints',
    snow: 'Swipe across snowy tiles to brush them all off',
    beach: 'Waves wash over the bottom rows. Crabs swap letters: look for claw marks',
    tornado: 'Twisters spin letters around in a ring. Watch the swirl!',
    hurricane: 'Storm surge floods the board. After the eye, the wind flips',
    station: 'Every kind of weather at once. Good luck, forecaster',
    city: 'Litter blows in: swipe across it to sweep it into the bin',
    desert: 'Sand drifts over letters: swipe to brush it off. Watch out for mirages',
    volcano: 'Ash falls: swipe across it to blow it off. The ground may crack',
    fjord: 'Polar night: read where the aurora shines. Tap or swipe ice twice to crack it'
  })[W_.id] || '';
  state = 'play'; render();
  hideGuide(); if (!save.seenGuide && !daily && wi === 0 && si === 0) requestAnimationFrame(showGuide);
}
let autoT = 0, autoNext = false;
function stopAuto() { clearInterval(autoT); autoT = 0; }
function showOv(o) {
  stopAuto();
  $('ovT').textContent = o.title; $('ovP').textContent = o.text || '';
  $('stars').hidden = o.stars == null; if (o.stars != null) $('stars').innerHTML = '<span class="sun"></span>'.repeat(o.stars) + '<span class="sun off"></span>'.repeat(3 - o.stars);
  $('ovL').hidden = !o.list; $('ovFine').hidden = !o.list; $('ovSet').hidden = !o.list; $('cbSw').setAttribute('aria-checked', !!save.cb); $('ovX').innerHTML = o.html || '';
  $('ovClose').hidden = !o.close; $('ovClose').onclick = o.close || null;   // info screens get a quick X
  [['ovA', o.a], ['ovB', o.b], ['ovC', o.c]].forEach(([id, v]) => { const el = $(id); el.hidden = !v; el.onclick = v ? v[1] : null; if (v) el.textContent = v[0]; });
  $('ov').hidden = false;
  setTimeout(() => { const b = ['ovA', 'ovB', 'ovC', 'ovClose'].map($).find(x => !x.hidden); if (b && !$('ov').hidden) b.focus({preventScroll: true}); }, 30);
}
function finish(title, text) {
  clearRound(); sel = null; showSel(); hideCoach();
  state = 'result'; clearEffects(); scene.calmScene();
  const pct = found.size / words.length, stars = pct === 1 ? 3 : pct >= .7 ? 2 : pct >= .4 ? 1 : 0;
  { const S = stat(); S.rounds++; if (pct === 1) { S.cleared++; if (!relaxed && (!S.fastest || st < S.fastest)) { S.fastest = Math.round(st); S.fastestAt = daily ? 'Puzzle of the day' : W_.name + ' ' + (si + 1); } } persist(); }
  if (daily) return finishDaily(title, text, stars);
  const id = W_.id, was = save.stars[id][si], key = id + si, wasWorldDone = wi < WORLDS.length - 1 && worldOpen(wi + 1);
  // Replays are welcome, but only improvement counts: rank points for beating your best, coins for new suns.
  const prevBest = save.best[key] || 0, gained = Math.max(0, score - prevBest), newSuns = Math.max(0, stars - was);
  const r0 = rankOf(save.xp || 0); save.xp = (save.xp || 0) + gained;
  save.stars[id][si] = Math.max(was, stars); save.best[key] = Math.max(save.best[key] || 0, score); persist();
  const r1 = rankOf(save.xp);
  if (stars) { audio.win(); confetti(); buzz([40, 60, 40, 60, 80]); }
  const noHintBonus = newSuns && !usedHint ? 10 : 0;   // earned new suns without a hint
  save.coins = (save.coins || 0) + newSuns * 10 + noHintBonus; persist();
  let extra = ' Score ' + score.toLocaleString() + (save.best[key] > score ? ' (best ' + save.best[key].toLocaleString() + ').' : save.best[key] === score && score ? ', a new best!' : '.');
  const gotBonus = gustPlans.filter(p => p.found).length;
  extra += ' Gust words: ' + gotBonus + ' of ' + gustPlans.length + '.';
  const nextOpen = si < 4 ? stageOpen(wi, si + 1) : wi < WORLDS.length - 1 && worldOpen(wi + 1);
  if (si === 4 && wi < WORLDS.length - 1 && !wasWorldDone && worldOpen(wi + 1)) extra += ' You unlocked ' + WORLDS[wi + 1].name + '!';
  extra += (gained ? ' +' + gained.toLocaleString() + ' rank points' + (prevBest ? ' for beating your best.' : '.') : prevBest ? ' Beat your best of ' + prevBest.toLocaleString() + ' to earn more rank points.' : '') + (newSuns ? ' +' + newSuns * 10 + ' coins for new suns' + (noHintBonus ? ', +10 for no hints.' : '.') : '') + (r1 > r0 ? ' Rank up: you are now a ' + RANKS[r1][1] + '!' : '');
  if (!stars) extra += ' Find at least 40% of the words to earn a sun and unlock the next stage.';
  if (r1 > r0) setTimeout(() => toast('Rank up! ' + RANKS[r1][1]), 300);
  const nextBtn = nextOpen ? ['Next level', () => si < 4 ? startStage(wi, si + 1) : startStage(wi + 1, 0)] : null;
  showOv({title, text: text + extra, stars, a: nextBtn, b: ['Map', showMap], c: ['Replay', () => startStage(wi, si)]});
  if (autoNext && nextBtn) {
    let n = 5; const btn = $('ovA'), label = () => { btn.textContent = 'Next level ▶ ' + n; };
    label();
    autoT = setInterval(() => { if (document.hidden) return; n--; if (n <= 0) { stopAuto(); nextBtn[1](); } else label(); }, 1000);
  }
  autoNext = false;
}
function yesterday(key) { const [y, m, d] = key.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); }
function finishDaily(title, text, stars) {
  const key = daily.key, log = save.daily = save.daily || {}, first = !log[key];
  if (first) {                 // only the first daily round counts; replays are practice
    save.xp = (save.xp || 0) + score; save.coins = (save.coins || 0) + stars * 10;
    log[key] = {score, found: found.size, total: words.length, stars, world: WORLDS[wi].id};
    save.streak = save.dailyLast === yesterday(key) ? (save.streak || 0) + 1 : 1; save.dailyLast = key; stat().bestStreak = Math.max(stat().bestStreak, save.streak);
    Object.keys(log).sort().slice(0, -60).forEach(k2 => delete log[k2]);
  } else log[key].best = Math.max(log[key].best || log[key].score, score);
  persist();
  if (stars) { audio.win(); confetti(); }
  const streak = save.streak || 1;
  const more = ' Score ' + score.toLocaleString() + '.' + (first ? ' Streak: ' + streak + (streak === 1 ? ' day.' : ' days in a row!') : ' Practice round: your first score today is the one that counts.') + ' A new board arrives tomorrow.';
  showOv({title, text: text + more, stars, a: ['Share', shareDaily], b: ['Map', showMap], c: ['Play again', startDaily]});
}
function shareDaily() {
  const key = dayKey(), r = (save.daily || {})[key]; if (!r) return;
  const [y, m, d] = key.split('-').map(Number), when = new Date(y, m - 1, d).toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
  const msg = 'Letter Weather · Puzzle of the day, ' + when + '\n' + DAILY_EMOJI[r.world] + ' ' + r.found + '/' + r.total + ' words · ' + r.score.toLocaleString() + ' points\n' +
    '☀️'.repeat(r.stars) + '▫️'.repeat(3 - r.stars) + '  🔥 ' + (save.streak || 1) + '-day streak\n' + location.origin + location.pathname;
  if (navigator.share) navigator.share({text: msg}).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(msg).then(() => toast('Copied! Paste it anywhere to share'), () => toast(msg));
  else toast(msg);
}
function confetti() {
  const cols = ['#ff5f8f', '#ffd34d', '#4cc9c0', '#7aa8ff', '#8bd17c', '#b48cff', '#ff8f6b'];
  for (let i = 0; i < 60; i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = rand() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDelay = rand() * .6 + 's';
    c.style.setProperty('--cx', (rand() - .5) * 200 + 'px'); c.style.setProperty('--cr', (rand() * 900 - 450) + 'deg');
    document.body.appendChild(c); setTimeout(() => c.remove(), 3000);
  }
}
function clearVictorySky() { const v = $('vsky'); if (v) v.remove(); document.querySelectorAll('.cell.goldwave').forEach(x => x.classList.remove('goldwave')); }
function cleared() {
  autoNext = true;
  const title = ['Brilliant!', 'Splendid!', 'Stormproof!', 'Magnificent!', 'Wonderful!'][rand() * 5 | 0];
  let text = 'All ' + words.length + ' words found.';
  if (!relaxed) { const bonus = Math.ceil(timeLeft) * 5 * (1 + level() * .2) | 0; score += bonus; text = 'All ' + words.length + ' words with ' + Math.ceil(timeLeft) + 's to spare. Time bonus +' + bonus.toLocaleString() + '.'; }
  // The storm breaks: weather clears, sunlight sweeps across, the birds come back, then the results.
  state = 'celebrate'; sel = null; showSel(); hideCoach(); hideGuide(); clearEffects();
  snowCover.clear(); smudged.clear(); litter.clear(); iceHits.clear(); mirage.clear(); render();   // the storm takes everything with it
  scene.victory(grid.getBoundingClientRect()); audio.celebrate(); buzz([30, 50, 30]);
  const sw = document.createElement('div'); sw.className = 'sunsweep'; sw.setAttribute('aria-hidden', 'true'); document.body.appendChild(sw); setTimeout(() => sw.remove(), 1900);
  // the sky behind the board: a turning sunburst and a rainbow arching across
  clearVictorySky();
  const sky = document.createElement('div'); sky.className = 'vsky'; sky.id = 'vsky'; sky.setAttribute('aria-hidden', 'true');
  const bands = ['#ff5a5f', '#ff9f43', '#ffd84d', '#5fd36a', '#4cb8ff', '#6c63ff', '#b06cff'];
  sky.innerHTML = '<i class="rays"></i><svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMax meet">' + bands.map((c, i) => '<path d="M' + (10 + i * 4.5) + ' 105 A' + (90 - i * 4.5) + ' ' + (90 - i * 4.5) + ' 0 0 1 ' + (190 - i * 4.5) + ' 105" fill="none" stroke="' + c + '" stroke-width="4.6" stroke-opacity=".8"/>').join('') + '</svg>';
  document.body.appendChild(sky);
  // a gold ripple runs through every word you found, one after another
  let d = 0;
  words.forEach(w => { const pa = placeAt[w]; if (!pa) return; const [r0, c0, dr, dc] = pa;
    for (let i = 0; i < w.length; i++) { const el = cellEl(r0 + dr * i, c0 + dc * i); if (!el) continue; el.classList.remove('goldwave'); void el.offsetWidth; el.style.setProperty('--d', (d * 22) + 'ms'); el.classList.add('goldwave'); d++; } });
  toast('The storm has passed!');
  setTimeout(() => { if (state === 'celebrate') finish(title, text); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 700 : Math.min(2600, 1700 + d * 22));
}
function timeUp() { finish('The storm passed', 'You found ' + found.size + ' of ' + words.length + ' words.'); }
$('hintBtn').addEventListener('click', () => {
  if (state !== 'play') return;
  if ((save.coins || 0) < 30) { toast('Not enough coins (hints cost 30)'); return; }
  const left = words.filter(w => !found.has(w) && !hinted.some(h => h.w === w));
  if (!left.length) { toast('Find the glowing word first'); return; }
  const intact = left.filter(w => { const [r0, c0, dr, dc] = placeAt[w]; return [...w].every((ch, i) => { const [sr, sc] = src(r0 + dr * i, c0 + dc * i); return sr === r0 + dr * i && sc === c0 + dc * i; }); });
  // best: a word whose first two tiles aren't part of a found word, so the glow is easy to see
  const fresh = (intact.length ? intact : left).filter(w => { const [r0, c0, dr, dc] = placeAt[w]; return [0, 1].every(i => !foundColor[r0 + dr * i][c0 + dc * i]); });
  const pool = fresh.length ? fresh : intact.length ? intact : left;
  const w = pool[rand() * pool.length | 0], [r0, c0, dr, dc] = placeAt[w];
  const ks = [0, 1].map(i => k(r0 + dr * i, c0 + dc * i));
  ks.forEach(x => { snowCover.delete(x); smudged.delete(x); });
  usedHint = true; hintHold = st + 8; stat().hints++; hinted.push({w, k: ks}); save.coins -= 30; persist(); audio.click(4); toast('A word starts where it glows'); render();
});
$('pause').addEventListener('click', () => {
  if (state !== 'play') return;
  sel = null; showSel();
  state = 'paused';
  hideCoach(); $('toast').classList.remove('pop');
  showOv({title: 'Paused', text: 'The storm will wait. Leaving now ends this round.', a: ['Resume', () => { state = 'play'; $('ov').hidden = true; last = performance.now(); }], b: ['Back to map', showMap], c: relaxed ? ['Finish', () => { state = 'play'; finish('Nice work', 'You found ' + found.size + ' of ' + words.length + ' words.'); }] : ['Restart', restart]});
});
document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') $('pause').click(); if (document.hidden) saveRound(); });
let coachT = 0;
function coach(html, ms) {
  let el = $('coach'); if (!el) { el = document.createElement('div'); el.id = 'coach'; el.className = 'coach'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  // tips sit at the top, between the pause and sound buttons: never over the board, the words, or the buttons
  const r = document.querySelector('#game .hud').getBoundingClientRect(), pb = $('pause').getBoundingClientRect(), sb = $('sndG').getBoundingClientRect();
  el.innerHTML = '<span>' + html + '</span>'; el.style.top = r.top + 'px'; el.style.height = r.height + 'px';
  el.style.left = (pb.right + 8) + 'px'; el.style.width = Math.max(120, sb.left - pb.right - 16) + 'px'; el.hidden = false;
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  coachUntil = performance.now() + ms; clearTimeout(coachT); coachT = setTimeout(() => { el.hidden = true; }, ms);
}
// the first time each kind of weather shows up, a short tip explains it (without stopping the game)
const WX_TIP = {
  tunnel: '<b>Wind tunnel!</b> A whole column slid. It slides back soon.',
  litter: '<b>Litter!</b> Swipe across it to sweep it into the bin.',
  pigeons: '<b>Pigeons!</b> Letters with little footprints got pecked out of place. They swap back soon.',
  drift: '<b>Sand drift!</b> Swipe across sandy tiles to brush them clean.',
  mirage: '<b>Mirage!</b> The hazy letter is fake. Swipe it away to see the real one.',
  devil: '<b>Dust devil!</b> Four letters spin. Wait for yours.',
  ash: '<b>Ash fall!</b> Swipe across ashy tiles to blow them clean.',
  crack: '<b>Lava crack!</b> The right half dropped a row. It slides back.',
  tremor: '<b>Tremor!</b> The letters shake for a moment. Hold steady.',
  night: '<b>Polar night!</b> Read the letters where the aurora shines.',
  ice: '<b>Ice lock!</b> Tap or swipe frozen tiles twice to crack them.',
  floe: '<b>Ice floe!</b> A row drifts a step at a time.',
  wind: '<b>Wind!</b> A row slid sideways. It slides back soon.',
  rain: '<b>Rain!</b> Swipe across smudged letters to wipe them clear.',
  warn: '<b>Lightning coming!</b> Flashing tiles are about to scramble.',
  bolt: '<b>Lightning!</b> A patch scrambled. It settles back soon.',
  frond: '<b>Palm frond!</b> Peek around it as it blows past.',
  monkey: '<b>Monkeys!</b> Letters with paw prints got swapped. They swap back soon.',
  snow: '<b>Snow!</b> Swipe across snowy tiles to brush them all off.',
  blizzard: '<b>Whiteout!</b> The board clears in a few seconds.',
  birds: '<b>Birds!</b> They hide a few letters for a moment as they fly past.',
  twister: '<b>Twister!</b> Letters spin in a ring. Wait for yours.',
  debris: '<b>Debris!</b> It blows past quickly.',
  wave: '<b>Big wave!</b> The bottom rows clear in a moment.',
  crab: '<b>Crabs!</b> Letters with claw marks got swapped. They swap back soon.',
  surge: '<b>Storm surge!</b> Water is rising. Look up top.',
  eye: '<b>The eye!</b> Calm now. Then two rows slide.'
};
let coachUntil = 0;
function tipOnce(type) {
  if (!WX_TIP[type] || state !== 'play') return;
  save.seenWx = save.seenWx || {};
  if (save.seenWx[type] || performance.now() < coachUntil) return;
  save.seenWx[type] = 1; persist(); coach(WX_TIP[type], 5000); $('toast').classList.remove('pop');   // the tip already says it
}
const buzz = p => { try { if (navigator.vibrate && !save.muted) navigator.vibrate(p); } catch (e) {} };
function hideCoach() { const el = $('coach'); if (el) el.hidden = true; clearTimeout(coachT); coachUntil = 0; }
let toastT = 0;
function toast(m) { const el = $('toast');
  // during a level, messages sit on the weather bar above the board, never over the letters
  const wxr = !$('game').hidden && $('wx').getBoundingClientRect(); el.style.top = wxr && wxr.height ? (wxr.top + wxr.height / 2) + 'px' : ''; el.textContent = m; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('pop'), 1300); }

// ---------- pick up where you left off ----------
// A level in progress is saved as you play, so closing the app (or the phone closing it) doesn't lose it.
// Weather is not saved: you come back to a calm board with your words, score and time intact.
const RESUME_KEY = 'letter-weather-round';
function saveRound() {
  if (daily || !(state === 'play' || state === 'paused') || !base.length) return;
  try { localStorage.setItem(RESUME_KEY, JSON.stringify({v: 1, at: Date.now(), wi, si, relaxed, base, words, placeAt, gustPlans, foundColor,
    found: [...found], score, timeLeft, timeMax, st, finalCalm, hinted, usedHint})); } catch (e) {}
}
function clearRound() { try { localStorage.removeItem(RESUME_KEY); } catch (e) {} }
function loadRound() {
  try { const r = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null');
    if (!r || r.v !== 1 || !WORLDS[r.wi] || !WORLDS[r.wi].stages[r.si] || !stageOpen(r.wi, r.si) || Date.now() - r.at > 7 * 864e5) return null;
    return r; } catch (e) { return null; }
}
function resumeRound(r) {
  const keepRelaxed = save.relaxed; save.relaxed = r.relaxed;
  startStage(r.wi, r.si); save.relaxed = keepRelaxed;
  if (ROWS !== r.base.length || COLS !== r.base[0].length) { clearRound(); return; }   // the level changed in an update: start it fresh
  base = r.base; words = r.words; placeAt = r.placeAt; gustPlans = r.gustPlans; foundColor = r.foundColor; found = new Set(r.found);
  score = r.score; timeLeft = r.timeLeft; timeMax = r.timeMax; st = r.st; finalCalm = r.finalCalm; hinted = r.hinted || []; usedHint = !!r.usedHint;
  lastWindAt = st; nextEvent = st + 5; planNext(); render();
  state = 'paused';
  const tl = Math.max(0, timeLeft) | 0, clock = Math.floor(tl / 60) + ':' + String(tl % 60).padStart(2, '0');
  showOv({title: 'Welcome back!', text: W_.name + ', level ' + (si + 1) + ': ' + found.size + ' of ' + words.length + ' words found' + (relaxed ? '.' : ', ' + clock + ' left.'),
    a: ['Keep playing', () => { state = 'play'; $('ov').hidden = true; last = performance.now(); }], b: ['Back to map', showMap], c: ['Start over', restart]});
}
setInterval(saveRound, 3000);
addEventListener('pagehide', saveRound);

// ---------- map ----------
const THUMBS = {};
// Open on the world the player was last on; if we don't know, the furthest world they've reached.
function startWorld() {
  const saved = WORLDS.findIndex(w => w.id === save.mapWorld);
  if (saved >= 0 && worldOpen(saved)) return WORLDS[saved].id;
  let i = -1;
  WORLDS.forEach((w, j) => { if (worldOpen(j) && save.stars[w.id].some(n => n > 0)) i = j; });
  if (i < 0) return WORLDS[0].id;
  if (save.stars[WORLDS[i].id].every(n => n > 0) && i + 1 < WORLDS.length && worldOpen(i + 1)) i++;   // finished it: show the next one
  return WORLDS[i].id;
}
let mapWorld = startWorld();
// Phone bars (top and bottom) take the color of the world on screen.
function setBars(i) {
  const c = WORLDS[i].color, m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', c);
  document.documentElement.style.background = c; document.body.style.background = c;
}
const NODE_X = [24, 60, 80, 46, 22];          // where each level sits across the world's picture (%)
function nodeY(j) { return 62 + j * 94; }
function pathD() {
  const pts = NODE_X.map((x, j) => [x, nodeY(j)]);
  return pts.map(([x, y], j) => j ? 'C' + pts[j - 1][0] + ' ' + (pts[j - 1][1] + 47) + ',' + x + ' ' + (y - 47) + ',' + x + ' ' + y : 'M' + x + ' ' + y).join(' ');
}
let mapObs = null, mapSwitchT = 0, openWorlds = new Set();
function showWorldBg(i) {
  if (WORLDS[i].id === mapWorld && state === 'map' && scene._w === i) return;
  mapWorld = WORLDS[i].id; if (save.mapWorld !== mapWorld) { save.mapWorld = mapWorld; persist(); } scene._w = i; scene.setTod(0, WORLDS[i].id); scene.calmScene(); audio.setWorld(i); setBars(i);
}
function dailyCard() {
  const key = dayKey(), r = (save.daily || {})[key], w = WORLDS[dailyWorld(key)];
  const streak = save.dailyLast === key || save.dailyLast === yesterday(key) ? save.streak || 0 : 0;
  $('dailyCard').classList.toggle('done', !!r);
  $('dailySub').textContent = r ? 'Done today: ' + r.found + '/' + r.total + ' words' + (streak ? ' · 🔥 ' + streak : '') : w.name + ' weather today' + (streak ? ' · 🔥 ' + streak + '-day streak' : '');
  $('dailyGo').textContent = r ? 'Share' : 'Play';
}
function lockText(i) { return WORLDS[i].pack && !ownsPack() ? '🔒 Part of the Far Skies pack · $0.99' : '🔒 Finish ' + WORLDS[i - 1].name + ' to open'; }
function showMap() {
  clearVictorySky(); hideGuide(); closeSndPop(); clearRound(); stopAuto(); hideCoach(); clearTimeout(toastT); $('toast').classList.remove('pop');   // in-game tips never follow you to the map
  state = 'map'; daily = null; clearEffects(); $('ov').hidden = true; $('game').hidden = true; $('map').hidden = false;
  const mw = Math.max(0, WORLDS.findIndex(w => w.id === (mapWorld || WORLDS[0].id)));
  scene._w = mw; scene.setTod(0, WORLDS[mw].id); scene.calmScene(); audio.setWorld(mw); setBars(mw);
  const total = WORLDS.reduce((s, w) => s + save.stars[w.id].reduce((a, b2) => a + b2, 0), 0);
  $('totalStars').textContent = total + ' / ' + WORLDS.length * 15;
  const xp = save.xp || 0, ri = rankOf(xp), nx = RANKS[ri + 1];
  $('rankName').textContent = RANKS[ri][1]; $('rankName').classList.toggle('long', RANKS[ri][1].length > 12);
  $('rankBar').style.width = (nx ? (xp - RANKS[ri][0]) / (nx[0] - RANKS[ri][0]) * 100 : 100) + '%';
  $('rankNext').textContent = nx ? xp.toLocaleString() + ' points · ' + (nx[0] - xp).toLocaleString() + ' to ' + nx[1] : xp.toLocaleString() + ' points · top rank';
  dailyCard(); makeThumbs();
  $('relaxSw').setAttribute('aria-checked', save.relaxed ? 'true' : 'false');
  // the level you are up to: the first open level without a sun
  // (in the world you are on first, so the marker and the open card agree)
  let cur = null;
  WORLDS[mw].stages.forEach((x, j) => { if (!cur && stageOpen(mw, j) && !save.stars[WORLDS[mw].id][j]) cur = mw + ':' + j; });
  WORLDS.forEach((w, i) => w.stages.forEach((x, j) => { if (!cur && stageOpen(i, j) && !save.stars[w.id][j]) cur = i + ':' + j; }));
  openWorlds = new Set([mw]);           // only the world you are on starts open
  const d = pathD();
  $('worlds').innerHTML = WORLDS.map((w, i) => {
    const open = worldOpen(i), got = save.stars[w.id].reduce((a, b2) => a + b2, 0);
    const nodes = w.stages.map((x, j) => {
      const n = save.stars[w.id][j], ok = stageOpen(i, j);
      return '<button class="node' + (n ? ' done' : '') + (cur === i + ':' + j ? ' cur' : '') + '" style="left:' + NODE_X[j] + '%;top:' + nodeY(j) + 'px" data-w="' + i + '" data-s="' + j + '"' + (ok ? '' : ' disabled') + ' aria-label="Level ' + (i * 5 + j + 1) + ', ' + x.name + (ok ? (n ? ', ' + n + ' suns' : '') : ', locked') + '"><b>' + (ok ? i * 5 + j + 1 : '🔒') + '</b><i>' + (n ? '<span class="sun"></span>'.repeat(n) : '') + '</i><small>' + x.name + '</small></button>';
    }).join('');
    const packWorlds = WORLDS.filter(x => x.pack);
    const packHead = w.pack && !WORLDS[i - 1].pack ? '<div class="packhead" role="group" aria-label="Far Skies world pack">' +
      '<div class="pk-art" aria-hidden="true">' + packWorlds.map(x => '<i style="background-color:' + x.color + (THUMBS[x.id] ? ';background-image:url(' + THUMBS[x.id] + ')' : '') + '"></i>').join('') + '</div>' +
      '<div class="pk-body"><em class="pk-new">New world pack</em><h2>Far Skies</h2>' +
      '<span>' + packWorlds.length + ' new worlds · ' + packWorlds.length * 5 + ' levels · new weather' + (PACK_PREVIEW && !save.ownsPack ? '<br>$0.99 pack · open free for testing' : '') + '</span>' +
      '<div class="pk-chips">' + packWorlds.map(x => '<button type="button" class="pk-go" data-goto="' + WORLDS.indexOf(x) + '" style="--c:' + x.color + '">' + x.name + '</button>').join('') + '</div>' +
      '<button type="button" class="pk-cta" data-goto="' + WORLDS.indexOf(packWorlds[0]) + '">' + (ownsPack() || TESTING ? 'Play Far Skies' : 'Unlock for $0.99') + '</button>' +
      '<div class="pk-down" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + packWorlds.length + ' worlds below<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div></div>' : '';
    return packHead + '<section class="wmap' + (open ? '' : ' locked') + (openWorlds.has(i) ? '' : ' collapsed') + '" data-world="' + i + '" style="--wc:' + w.color + ';background-color:' + w.color + (THUMBS[w.id] ? ';background-image:url(' + THUMBS[w.id] + ')' : '') + '">' +
      '<header data-world="' + i + '" role="button" tabindex="0" aria-expanded="' + openWorlds.has(i) + '"><h2>' + w.name + '<span>' + (open ? w.blurb : lockText(i)) + '</span>' +
        '<div class="mini" aria-hidden="true">' + w.stages.map((x, j) => '<i class="' + (save.stars[w.id][j] ? 'on' : '') + '"></i>').join('') + '</div></h2><b class="big">' + got + '/15 <span class="sun"></span><span class="chev" aria-hidden="true">▾</span>' +
        (got === 15 ? '<em class="wbadge perfect">★ Perfect</em>' : save.stars[w.id].every(n => n > 0) ? '<em class="wbadge">✓ Cleared</em>' : '') + '</b></header>' +
      '<div class="wpath"><svg viewBox="0 0 100 516" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '" vector-effect="non-scaling-stroke"/></svg>' + nodes + '</div>' +
      (open ? '' : '<div class="wlock">' + lockText(i) + '</div>') + '</section>';
  }).join('');
}
function makeThumbs() {         // drawn once, just after the home screen first appears, so it opens without a stall
  if (THUMBS.park) return;
  setTimeout(() => {
    WORLDS.forEach(w => { THUMBS[w.id] = scene.thumb(w.id, 0, true); });
    const i = Math.max(0, WORLDS.findIndex(w => w.id === mapWorld)); scene._w = i; scene.setTod(0, WORLDS[i].id); scene.calmScene();
    document.querySelectorAll('.wmap').forEach(x => { x.style.backgroundImage = 'url(' + THUMBS[WORLDS[+x.dataset.world].id] + ')'; });
    const pk = WORLDS.filter(w => w.pack); document.querySelectorAll('.packhead .pk-art i').forEach((x, k) => { x.style.backgroundImage = 'url(' + THUMBS[pk[k].id] + ')'; });
  }, 120);
}
$('ov').addEventListener('pointerdown', e => { if (autoT && !e.target.closest('#ovA')) { stopAuto(); if (!$('ovA').hidden) $('ovA').textContent = 'Next level'; } });
$('worlds').addEventListener('click', e => {
  const go = e.target.closest('[data-goto]');
  if (go) { const k = +go.dataset.goto, el = document.querySelector('.wmap[data-world="' + k + '"]');
    if (el.classList.contains('collapsed')) openMapWorld(k); else { showWorldBg(k); el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); }
    return; }
  const h = e.target.closest('.wmap'), node = e.target.closest('.node');
  if (h && !node && (h.classList.contains('collapsed') || e.target.closest('header'))) { openMapWorld(+h.dataset.world); return; }
  const b2 = e.target.closest('.node'); if (!b2 || b2.disabled) return; audio.init(); startStage(+b2.dataset.w, +b2.dataset.s); });
function openMapWorld(i) {      // one world open at a time: the last one you tapped
  const el = document.querySelector('.wmap[data-world="' + i + '"]'), opening = el.classList.contains('collapsed');
  openWorlds = new Set(opening ? [i] : []);
  document.querySelectorAll('.wmap').forEach(x => { const on = openWorlds.has(+x.dataset.world); x.classList.toggle('collapsed', !on); x.querySelector('header').setAttribute('aria-expanded', on); });
  showWorldBg(i); audio.click(2);
  if (opening) setTimeout(() => el.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}), 30);
}
$('worlds').addEventListener('keydown', e => { const h = e.target.closest('header[data-world]'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openMapWorld(+h.dataset.world); } });
$('dailyCard').addEventListener('click', () => { audio.init(); if ((save.daily || {})[dayKey()]) shareDaily(); else startDaily(); });
$('relaxSw').addEventListener('click', () => { save.relaxed = !save.relaxed; persist(); $('relaxSw').setAttribute('aria-checked', save.relaxed ? 'true' : 'false'); toast(save.relaxed ? 'Relaxed mode on: no timer, 1/3 points' : 'Timed mode on: full points'); });
function setCb(on) { save.cb = on; persist(); document.body.classList.toggle('cb', on); if (base.length) render(); }
function closeHelp() { $('ov').hidden = true; save.seenHelp = true; persist(); audio.init(); }
function help() {
  showOv({title: 'How to play', text: 'Find the words before the storm does.', list: true, close: closeHelp});
}
$('help').addEventListener('click', help);
$('cbSw').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-checked') !== 'true'; e.currentTarget.setAttribute('aria-checked', on); setCb(on); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('ov').hidden && !$('ovClose').hidden) $('ovClose').click(); });
// Reset: wipes progress on this device after a clear "are you sure?" (sound setting is kept)
$('resetBtn').addEventListener('click', () => {
  showOv({title: 'Start over?', text: 'This erases all your suns, rank, coins, best scores and daily streak on this device, and starts the game from the first level. It can\'t be undone.',
    a: ['Keep my progress', help], b: ['Erase and start over', () => {
      const muted = save.muted;
      try { localStorage.removeItem(KEY); localStorage.removeItem(RESUME_KEY); if (muted) localStorage.setItem(KEY, JSON.stringify({muted: true, stars: {}})); } catch (e) {}
      location.reload();
    }]});
});
function statsHtml() {
  const S = stat(), suns = WORLDS.reduce((n, w) => n + save.stars[w.id].reduce((a, b2) => a + b2, 0), 0);
  const beaten = WORLDS.reduce((n, w) => n + save.stars[w.id].filter(x => x > 0).length, 0);
  const mins = Math.round(S.time / 60), played = mins >= 60 ? Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm' : mins + 'm';
  const fast = S.fastest ? Math.floor(S.fastest / 60) + ':' + String(S.fastest % 60).padStart(2, '0') : '–';
  const cells = [['Words found', S.words.toLocaleString()], ['Levels beaten', beaten + ' / ' + WORLDS.length * 5], ['Suns', suns + ' / ' + WORLDS.length * 15],
    ['Gust words', S.gusts], ['Best combo', S.bestCombo ? 'x' + S.bestCombo : '–'], ['Fastest clear', fast, S.fastestAt],
    ['Best daily streak', S.bestStreak ? S.bestStreak + (S.bestStreak === 1 ? ' day' : ' days') : '–'], ['Hints used', S.hints], ['Time played', played]];
  return '<h3 class="stath">Your stats</h3><div class="stats">' + cells.map(([k, v, sub]) => '<div><b>' + v + '</b><span>' + k + (sub ? '<br><i>' + sub + '</i>' : '') + '</span></div>').join('') + '</div><h3 class="stath">Ranks</h3>';
}
function showRanks() {
  const xp = save.xp || 0, ri = rankOf(xp), nx = RANKS[ri + 1];
  const rows = RANKS.map(([pts, name], i) => {
    const cls = i < ri ? 'got' : i === ri ? 'now' : i === RANKS.length - 1 ? 'top' : '';
    const note = i === ri ? 'you are here' : i === RANKS.length - 1 ? pts.toLocaleString() + ' · good luck' : pts.toLocaleString();
    return '<li class="' + cls + '"><b>' + name + '</b><span>' + note + '</span></li>';
  }).join('');
  showOv({title: 'Stats & ranks', close: () => { $('ov').hidden = true; }, text: 'Every point you score counts toward your rank. You have ' + xp.toLocaleString() + ' points' + (nx ? ', ' + (nx[0] - xp).toLocaleString() + ' to go until ' + nx[1] + '.' : '. You reached the top. Seriously?'), html: statsHtml() + '<ul class="ranks">' + rows + '</ul>'});
}
$('rankCard').addEventListener('click', showRanks);
$('rankCard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showRanks(); } });
function sndIcons() {
  [$('sndM'), $('sndG')].forEach(bn => {
    bn.innerHTML = (save.muted ? SND_OFF : SND_ON) + '<small>' + (save.muted ? 'Muted' : 'Sound') + '</small>';
    bn.classList.toggle('off', !!save.muted);
    bn.setAttribute('aria-label', save.muted ? 'Sound is off. Tap to turn it on' : 'Sound is on. Tap to mute'); bn.setAttribute('aria-pressed', save.muted ? 'false' : 'true');
  });
}
// The sound button is one tap: sound on or off.
function closeSndPop() {}
[$('sndM'), $('sndG')].forEach(bn => bn.addEventListener('click', () => {
  audio.init(); save.musicOff = save.fxOff = false; audio.mute(!save.muted); sndIcons();
  toast(save.muted ? 'Sound off' : 'Sound on! Check your volume');
}));
document.addEventListener('pointerdown', () => audio.init(), {once: true});
sndIcons(); document.body.classList.toggle('cb', !!save.cb);
foundColor = Array.from({length: ROWS}, () => Array(COLS).fill(null));
const pendingRound = loadRound();
showMap();
// ---------- opening: studio card (1.5s, tap to skip), then the title screen over the live weather ----------
// Returning players get "Continue" (back into a level left mid-round, or their next level); first-timers get "Play".
function nextLevel() {
  const mw = Math.max(0, WORLDS.findIndex(w => w.id === mapWorld));
  for (let i = mw; i < WORLDS.length; i++) for (let j = 0; j < 5; j++) if (stageOpen(i, j) && !save.stars[WORLDS[i].id][j]) return [i, j];
  return [mw, 4];
}
const returning = !!pendingRound || WORLDS.some(w => save.stars[w.id].some(n => n > 0));
function titleGo() {
  leaveTitle();
  if (pendingRound) { resumeRound(pendingRound); state = 'play'; $('ov').hidden = true; last = performance.now(); return; }   // Continue means continue: straight back in
  const [i, j] = returning ? nextLevel() : [0, 0];
  startStage(i, j);
}
let introDone = false;
function leaveTitle() {
  if (introDone) return; introDone = true;
  audio.init(); $('titleScr').hidden = true; $('studio').classList.add('out'); if (state === 'map') setBars(Math.max(0, WORLDS.findIndex(w => w.id === mapWorld))); document.body.classList.remove('intro');
  setTimeout(() => $('studio').hidden = true, 500);
}
function showTitle() {
  if (introDone || !$('titleScr').hidden) return;
  $('studio').classList.add('out'); setBars(Math.max(0, WORLDS.findIndex(w => w.id === mapWorld)));   // world colors return with the title
  const [i, j] = pendingRound ? [pendingRound.wi, pendingRound.si] : nextLevel();
  $('tsGo').textContent = returning ? 'Continue · ' + WORLDS[i].name + ' ' + (j + 1) : 'Play';
  $('titleScr').hidden = false; $('tsGo').focus({preventScroll: true});
}
document.body.classList.add('intro');
(() => { const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', '#140f1c'); document.documentElement.style.background = document.body.style.background = '#140f1c'; })();   // all black behind the studio card
const studioT = setTimeout(showTitle, 1500);
$('studio').addEventListener('pointerdown', () => { clearTimeout(studioT); showTitle(); });
$('tsGo').addEventListener('click', e => { e.stopPropagation(); titleGo(); });
$('tsMap').addEventListener('click', e => { e.stopPropagation(); leaveTitle(); });
$('titleScr').addEventListener('click', e => { if (!e.target.closest('.ts-btns')) titleGo(); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && !$('titleScr').hidden && document.activeElement === document.body) titleGo(); });
requestAnimationFrame(loop);
