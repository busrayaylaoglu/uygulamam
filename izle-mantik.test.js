const assert = require('assert');
const IZ = require('./izle-mantik.js');

function mk(over) {
  return Object.assign({ id: '1', kind: 'dizi', name: 'Test', year: 2020, seasons: 3, seen: 0, st: 'liste', added: 100, done: null }, over);
}

// key: kırpma, çoklu boşluk, Türkçe küçük harf
assert.equal(IZ.key('  Düğün   Dernek  '), 'düğün dernek');
assert.equal(IZ.key('IŞIK'), 'işik'); // ı ile i aynı sayılır (yabancı adlar için)

// dup: aynı tür + aynı ad (key) + aynı yıl; null yılı null ile eşleşir
const Z = { v: 1, items: [mk({ id: 'a', kind: 'dizi', name: 'Dark', year: null }), mk({ id: 'b', kind: 'film', name: 'Dark', year: 2010, st: 'bitti', seen: 0, seasons: null })] };
assert.equal(IZ.dup(Z, 'dizi', ' dark ', null).id, 'a', 'null yıl eşleşir');
assert.equal(IZ.dup(Z, 'dizi', 'Dark', 2010), undefined, 'null vs 2010 farklı');
assert.equal(IZ.dup(Z, 'film', 'Dark', 2010).id, 'b');
assert.equal(IZ.dup(Z, 'film', 'Dark', null), undefined);
assert.equal(IZ.dup(Z, 'dizi', 'Dark', null, 'a'), undefined, 'exceptId kendini dışlar');
assert.equal(IZ.dup(Z, 'film', 'Başka', 2010), undefined);

// setSeen: clamp 0..seasons
let it = mk({ seasons: 3, seen: 0, st: 'izliyor' });
IZ.setSeen(it, 5, '2026-12-01');
assert.deepEqual([it.seen, it.st, it.done], [3, 'bitti', '2026-12-01'], 'üste clamp + bitti');
IZ.setSeen(it, -2, '2026-12-02');
assert.deepEqual([it.seen, it.st, it.done], [0, 'izliyor', null], 'alta clamp, bitti geri alınır');

// bitti olurken mevcut done korunur
it = mk({ seasons: 2, seen: 1, st: 'izliyor', done: null });
IZ.setSeen(it, 2, '2026-12-05');
assert.equal(it.done, '2026-12-05');
IZ.setSeen(it, 2, '2026-12-09');
assert.equal(it.done, '2026-12-05', 'mevcut done korunur');

// liste öğesi 0'da liste kalır
it = mk({ seasons: 5, seen: 0, st: 'liste' });
IZ.setSeen(it, 0, '2026-12-01');
assert.equal(it.st, 'liste', 'liste 0\'da liste kalır');
IZ.setSeen(it, 1, '2026-12-01');
assert.equal(it.st, 'izliyor');
IZ.setSeen(it, 0, '2026-12-01');
assert.equal(it.st, 'izliyor', 'bir kez başlanmış 0\'a inince izliyor kalır');

// bitti durumundan geri alma izliyor yapar
it = mk({ seasons: 2, seen: 2, st: 'bitti', done: '2026-01-01' });
IZ.setSeen(it, 1, '2026-12-01');
assert.deepEqual([it.st, it.done], ['izliyor', null]);

// tapSeason: son izlenen sezona basınca geri alır, başka sezona basınca oraya gider
it = mk({ seasons: 4, seen: 2, st: 'izliyor' });
IZ.tapSeason(it, 2, '2026-12-01');
assert.equal(it.seen, 1, 'son izleneni geri al');
IZ.tapSeason(it, 3, '2026-12-01');
assert.equal(it.seen, 3, 'başka sezona zıpla');
IZ.tapSeason(it, 1, '2026-12-01');
assert.equal(it.seen, 1);

// addSeason: artırır, 99'da durur, bitmişi yeniden açar
it = mk({ seasons: 2, seen: 2, st: 'bitti', done: '2026-01-01' });
IZ.addSeason(it);
assert.deepEqual([it.seasons, it.st, it.done], [3, 'izliyor', null], 'bitti yeniden açılır');
IZ.addSeason(it);
assert.equal(it.seasons, 4);
it = mk({ seasons: 99, seen: 0, st: 'liste' });
IZ.addSeason(it);
assert.equal(it.seasons, 99, '99 üst sınır');

// start: film biter, dizi izleniyor olur (seen değişmez)
const film = mk({ kind: 'film', seasons: null, seen: 0, st: 'liste' });
IZ.start(film, '2026-12-05');
assert.deepEqual([film.st, film.done, film.seen], ['bitti', '2026-12-05', 0]);
const dizi = mk({ kind: 'dizi', seasons: 3, seen: 0, st: 'liste' });
IZ.start(dizi, '2026-12-05');
assert.deepEqual([dizi.st, dizi.done, dizi.seen], ['izliyor', null, 0], 'dizi seen değişmez');

// lists: filtreler, sıralar, orijinal sırayı bozmaz
const items = [
  mk({ id: 'f1', kind: 'film', name: 'F1', year: 2000, seasons: null, st: 'bitti', done: '2026-01-01', added: 1 }),
  mk({ id: 'f2', kind: 'film', name: 'F2', year: 2001, seasons: null, st: 'bitti', done: '2026-06-01', added: 2 }),
  mk({ id: 'f3', kind: 'film', name: 'F3', year: 2002, seasons: null, st: 'liste', done: null, added: 3 }),
  mk({ id: 's1', kind: 'dizi', name: 'S1', year: 2010, seasons: 2, seen: 1, st: 'izliyor', done: null, added: 10 }),
  mk({ id: 's2', kind: 'dizi', name: 'S2', year: 2011, seasons: 2, seen: 2, st: 'bitti', done: '2026-03-01', added: 20 }),
  mk({ id: 's3', kind: 'dizi', name: 'S3', year: 2012, seasons: 1, seen: 0, st: 'izliyor', done: null, added: 30 }),
  mk({ id: 's4', kind: 'dizi', name: 'S4', year: 2013, seasons: 1, seen: 1, st: 'bitti', done: '2026-07-01', added: 5 }),
  mk({ id: 'w1', kind: 'dizi', name: 'W1', year: 2014, seasons: 1, seen: 0, st: 'liste', done: null, added: 50 }),
];
const Z2 = { v: 1, items: items.slice() };
const snap = Z2.items.map(x => x.id).join(',');
const L = IZ.lists(Z2);
assert.deepEqual(L.films.map(x => x.id), ['f2', 'f1'], 'filmler done desc');
assert.deepEqual(L.series.map(x => x.id), ['s3', 's1', 's4', 's2'], 'izliyor added desc, sonra bitti done desc');
assert.deepEqual(L.want.map(x => x.id), ['w1', 'f3'], 'liste added desc');
assert.equal(Z2.items.map(x => x.id).join(','), snap, 'Z.items sırası bozulmaz');

// load/save
const store = {};
globalThis.localStorage = {
  getItem: k => Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null,
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
assert.deepEqual(IZ.load(), { v: 1, items: [] }, 'boş durumda varsayılan');
IZ.save({ v: 1, items: [{ id: 'x' }] });
assert.deepEqual(IZ.load(), { v: 1, items: [{ id: 'x' }] }, 'kaydedilen geri okunur');
store[IZ.KEY] = '{bozuk';
assert.deepEqual(IZ.load(), { v: 1, items: [] }, 'bozuk JSON varsayılan');
store[IZ.KEY] = JSON.stringify({ v: 2, items: [] });
assert.deepEqual(IZ.load(), { v: 1, items: [] }, 'yanlış versiyon varsayılan');
store[IZ.KEY] = JSON.stringify({ v: 1, items: {} });
assert.deepEqual(IZ.load(), { v: 1, items: [] }, 'items dizi değilse varsayılan');

assert.equal(IZ.key('Inception'), IZ.key('inception'), 'yabancı adda I ile i aynı');

// --- bölüm takibi ---

// ep resets when a season chip changes seen
it = mk({ seasons: 3, seen: 1, st: 'izliyor', ep: 4 });
IZ.setSeen(it, 2, '2026-12-05');
assert.deepEqual([it.seen, it.ep], [2, 0], 'sezon değişince ep sıfırlanır');
it = mk({ seasons: 3, seen: 1, st: 'izliyor', ep: 4 });
IZ.setSeen(it, 1, '2026-12-05');
assert.equal(it.ep, 4, 'aynı sezona setSeen ep\'yi sıfırlamaz');

// tapEp marks up to k
it = mk({ seasons: 2, seen: 0, st: 'izliyor', eps: [10, 8] });
IZ.tapEp(it, 3, '2026-12-05');
assert.deepEqual([it.seen, it.ep, it.st], [0, 3, 'izliyor'], '3. bölüme kadar izlendi');

// tapping the same k un-watches one
IZ.tapEp(it, 3, '2026-12-05');
assert.equal(it.ep, 2, 'aynı bölüme tekrar basınca bir geri alır');

// with eps unknown tapEp never finishes the season
it = mk({ seasons: 2, seen: 0, st: 'izliyor' });
IZ.tapEp(it, 50, '2026-12-05');
assert.deepEqual([it.seen, it.ep, it.st], [0, 50, 'izliyor'], 'eps bilinmiyorsa sezon bitmez');
it = mk({ seasons: 2, seen: 0, st: 'izliyor', eps: [0, 8] });
IZ.tapEp(it, 20, '2026-12-05');
assert.deepEqual([it.seen, it.ep], [0, 20], 'eps 0 bilinmiyor sayılır');

// finishing the last episode advances seen and resets ep
it = mk({ seasons: 3, seen: 0, st: 'izliyor', eps: [3, 5, 2] });
IZ.tapEp(it, 3, '2026-12-05');
assert.deepEqual([it.seen, it.ep, it.st, it.done], [1, 0, 'izliyor', null], 'sezon bitince ilerler ve ep sıfırlanır');

// finishing the last episode of the last season makes st 'bitti'
it = mk({ seasons: 2, seen: 1, st: 'izliyor', eps: [3, 2] });
IZ.tapEp(it, 2, '2026-12-09');
assert.deepEqual([it.seen, it.ep, it.st, it.done], [2, 0, 'bitti', '2026-12-09'], 'son sezon bitince bitti');

// setEps fills earlier slots with 0 and clamps ep
it = mk({ seasons: 3, seen: 2, st: 'izliyor', ep: 8 }); // curSeason 3
IZ.setEps(it, 3, 5);
assert.deepEqual(it.eps, [0, 0, 5], 'önceki slotlar 0 ile dolar');
assert.equal(it.ep, 5, 'mevcut ep yeni üst sınıra kısılır');
it = mk({ seasons: 3, seen: 0, st: 'izliyor', ep: 2 }); // curSeason 1, farklı sezona setEps
IZ.setEps(it, 2, 4);
assert.deepEqual(it.eps, [0, 4]);
assert.equal(it.ep, 2, 'farklı sezonun eps\'i mevcut ep\'yi kısmaz');

// curSeason null when all seasons seen
it = mk({ seasons: 2, seen: 2, st: 'bitti' });
assert.equal(IZ.curSeason(it), null, 'tüm sezonlar bitince curSeason null');
assert.equal(IZ.curSeason(mk({ seasons: 2, seen: 1 })), 2, 'curSeason seen+1');
assert.equal(IZ.epCount(mk({ eps: [10, 8] }), 2), 8);
assert.equal(IZ.epCount(mk({}), 1), 0, 'eps yoksa 0');

// tapEp on a 'liste' item makes it 'izliyor'
it = mk({ seasons: 2, seen: 0, st: 'liste', eps: [10, 8] });
IZ.tapEp(it, 1, '2026-12-05');
assert.deepEqual([it.st, it.ep], ['izliyor', 1], 'liste öğede bölüm seçmek izliyor yapar');

// tapEp on finished series (curSeason null) no-op
it = mk({ seasons: 2, seen: 2, st: 'bitti', ep: 0, done: '2026-01-01' });
const before = JSON.stringify(it);
IZ.tapEp(it, 1, '2026-12-05');
assert.equal(JSON.stringify(it), before, 'bitmiş dizide tapEp değişiklik yapmaz');

console.log('izle-mantik: tamam');
