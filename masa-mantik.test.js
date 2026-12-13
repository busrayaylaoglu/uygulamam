const assert = require('assert');
const MO = require('./masa-mantik.js');

// Puan tablosu: ceza kategorisi düşülür, boş kutu 0 sayılır, eksi yazılsa da ceza bir kez düşer.
const cats = ['Kuşlar', 'Yumurta', '- Kalan kart'];
const sheet = { g: 'w', names: ['Ben', 'Ali', 'Ayşe'], v: [{ 'Kuşlar': 30, 'Yumurta': '5', '- Kalan kart': 2 }, { 'Kuşlar': 25, '- Kalan kart': -1 }, { 'Kuşlar': 35, 'Yumurta': -2 }] };
assert.deepEqual(MO.totals(sheet, cats), [33, 24, 33]);
assert.deepEqual(MO.leaders([33, 24, 33]), [0, 2], 'beraberlikte iki kazanan');

// Turlar: 1. tur eski anahtarla, sonrakiler "N. tur · kategori" anahtarıyla toplanır; ceza her turda düşer.
const tur = { g: 'x', names: ['Ben', 'Ali'], r: 3, v: [{ 'Puan': 10, '2. tur · Puan': 5, '3. tur · Puan': '7' }, { 'Puan': 3 }] };
assert.deepEqual(MO.rows(tur, ['Puan']).map(x => x.label), ['1. tur', '2. tur', '3. tur'], 'tek kategoride satır adı sadece tur');
assert.deepEqual(MO.totals(tur, ['Puan']), [22, 3]);
assert.deepEqual(MO.totals({ r: 2, v: [{ 'A': 4, '- B': 1, '2. tur · A': 6, '2. tur · - B': 2 }] }, ['A', '- B']), [7]);
MO.dropRound(tur, ['Puan']);
assert.deepEqual([tur.r, MO.totals(tur, ['Puan'])], [2, [15, 3]], 'son tur puanlarıyla silinir');
MO.dropRound(tur, ['Puan']); MO.dropRound(tur, ['Puan']);
assert.equal(tur.r, 1, 'ilk tur silinmez');
assert.deepEqual(MO.leaders([]), []);
assert.deepEqual(MO.catsOf({ cats: [] }), ['Puan'], 'kategorisi olmayan oyunda tek satır');
assert.ok(MO.isMinus('−Ceza') && !MO.isMinus('Kuşlar'));

const M = MO.fresh();
M.games.push({ id: 'w', name: 'Wingspan', coop: false, owned: true, cats }, { id: 'p', name: 'Pandemi', coop: true, owned: false, cats: [] });
M.plays.push(
  { id: '1', g: 'w', d: '2026-12-01', p: [{ n: 'Ben', s: 70 }, { n: 'Ali', s: 80 }], w: ['Ali'] },
  { id: '2', g: 'w', d: '2026-12-03', p: [{ n: 'ben ', s: 90 }, { n: 'Ali', s: null }], w: ['Ben'] },
  { id: '3', g: 'p', d: '2026-12-02', p: [{ n: 'Ben', s: null }, { n: 'Ayşe', s: null }], w: true },
  { id: '4', g: 'p', d: '2026-12-04', p: [{ n: 'Ben', s: null }, { n: 'Ayşe', s: null }], w: false });

assert.deepEqual(MO.gameStats(M), { w: { n: 2, last: '2026-12-03' }, p: { n: 2, last: '2026-12-04' } });
assert.deepEqual(MO.names(M), ['Ben', 'Ali', 'Ayşe'], 'büyük-küçük harf ve boşluk farkı aynı kişi');
assert.equal(MO.findGame(M, ' wingspan').id, 'w');

const S = MO.stats(M);
assert.deepEqual(S.coop, { won: 1, n: 2 });
const ben = S.people.find(x => x.n === 'Ben');
assert.deepEqual([ben.games, ben.comp, ben.wins, ben.coop, ben.coopWon], [4, 2, 1, 2, 1]);
assert.equal(S.people.find(x => x.n === 'Ali').wins, 1);
assert.deepEqual(S.best.w, { s: 90, n: 'ben', d: '2026-12-03' });
assert.equal(S.best.p, undefined, 'puansız oyunda en yüksek puan yok');
assert.deepEqual(S.top.map(t => t.game.name), ['Pandemi', 'Wingspan'], 'eşit sayıda ada göre');

M.sheet = { g: 'p', names: [], v: [] };
MO.delGame(M, 'p');
assert.equal(M.plays.length, 2, 'silinen oyunun kayıtları da gider');
assert.equal(M.sheet, null, 'açık puan tablosu kapanır');

console.log('masa-mantik: tamam');
