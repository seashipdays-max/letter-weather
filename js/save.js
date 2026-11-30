// Letter Weather · saved progress and ranks
// Plain JavaScript, loaded in order by index.html. Files share one global scope.
// ================= saved progress =================
const KEY = 'storm-search-v1';
let save = {stars: {park: [0, 0, 0, 0, 0], jungle: [0, 0, 0, 0, 0], snow: [0, 0, 0, 0, 0], tornado: [0, 0, 0, 0, 0], beach: [0, 0, 0, 0, 0], hurricane: [0, 0, 0, 0, 0], station: [0, 0, 0, 0, 0]}, best: {}, muted: false, seenHelp: false, xp: 0, coins: 120};
const RANKS = [[0, 'Drizzle'], [8000, 'Breeze'], [20000, 'Squall'], [40000, 'Gale'], [70000, 'Storm Chaser'], [110000, 'Tempest'], [160000, 'Hurricane'], [230000, 'Legend of the Storm'], [400000, 'Eye of the Storm'], [1000000, 'Master of the Skies']];
function rankOf(xp) { let i = 0; while (i + 1 < RANKS.length && xp >= RANKS[i + 1][0]) i++; return i; }
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.stars) save = Object.assign(save, s); } catch (e) {}
WORLDS.forEach(w => { if (!save.stars[w.id]) save.stars[w.id] = [0, 0, 0, 0, 0]; });
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
// The Far Skies pack ($0.99) opens with the purchase; its first world needs no free world finished.
const ownsPack = () => PACK_PREVIEW || !!save.ownsPack;
// a world or level you've already earned suns in never locks again, even if the world order changes in an update
const worldOpen = wi => TESTING || wi === 0 || (WORLDS[wi].id === 'jungle' && save.stars.park && save.stars.park[4] > 0) ||   // early testers who finished Cherry Park (then world 1) keep the Jungle
  (!WORLDS[wi].pack && WORLDS.some((w, j) => j > wi && !w.pack && save.stars[w.id].some(n => n > 0))) ||   // you've played past this world in an older order
  (!WORLDS[wi].pack && save.stars[WORLDS[wi].id].some(n => n > 0)) || (WORLDS[wi].pack && ownsPack() && save.stars[WORLDS[wi].id].some(n => n > 0)) || (WORLDS[wi].pack ? ownsPack() && (!WORLDS[wi - 1].pack || save.stars[WORLDS[wi - 1].id][4] > 0) : save.stars[WORLDS[wi - 1].id][4] > 0);
const stageOpen = (wi, si) => TESTING || (worldOpen(wi) && (si === 0 || save.stars[WORLDS[wi].id][si - 1] > 0 || save.stars[WORLDS[wi].id][si] > 0));

