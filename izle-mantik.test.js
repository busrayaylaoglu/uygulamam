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

// --- sıralar ---
{
  let n = 0;
  const opt = { uid: () => 'u' + ++n, now: 1, day: '2026-12-21' }, D = '2026-12-21';
  const imp = (Z, t, o) => IZ.importOrders(Z, t, { ...opt, ...o });
  const by = (Z, name) => Z.items.find(x => x.name === name);
  const next = Z => { const r = IZ.orderRows(Z, Z.orders[0]).find(x => !x.on); return r && (r.s ? `${r.it.name} ${r.s}x${r.e}` : r.it.name); };

  // okuma: biçimler, aralık, numara, okunamayan
  const P = IZ.parseOrders('İşte liste:\n```\nSIRA: Karma\n- Fire 1x01 - Pilot\n**Fire S01E02**\nFire 1x03-05\nGaladan Sonra (2004) 1x01\n9. Bölge (2009)\nBaşlık\nFire 1x05-03\nFire 1x22-2x01\n```\nSıra: İki\n1. Dune (2021)\n2. Dune: Part Two (2024)');
  assert.deepEqual(P.orders.map(o => o.name), ['Karma', 'İki']);
  assert.deepEqual(P.orders[0].entries, [
    { name: 'Fire', year: null, kind: 'dizi', s: 1, from: 1, to: 1 }, { name: 'Fire', year: null, kind: 'dizi', s: 1, from: 2, to: 2 },
    { name: 'Fire', year: null, kind: 'dizi', s: 1, from: 3, to: 5 }, { name: 'Galadan Sonra', year: 2004, kind: 'dizi', s: 1, from: 1, to: 1 },
    { name: '9. Bölge', year: 2009, kind: 'film' }]);
  assert.deepEqual(P.orders[1].entries.map(e => e.name), ['Dune', 'Dune: Part Two'], 'satır numarası atılır');
  assert.deepEqual(P.bad, ['İşte liste:', 'Başlık', 'Fire 1x05-03', 'Fire 1x22-2x01']);
  assert.deepEqual(imp({ v: 1, items: [] }, 'Fire 1x01').names, [], 'SIRA satırı yoksa eklenmez');

  // var olan dizinin sayacı kullanılır; işaretleyince sayaç ilerler
  let Z = { v: 1, items: [mk({ id: 'f', name: 'Chicago Fire', year: null, seasons: 1, seen: 0, ep: 1, st: 'izliyor' })] };
  const T = 'SIRA: Chicago\nChicago Fire 1x01-02\nChicago P.D. 1x01\nChicago Fire 1x03\nChicago PD 1x02';
  imp(Z, T);
  assert.equal(Z.items.length, 2, 'P.D. ile PD aynı kayıt');
  assert.equal(next(Z), 'Chicago Fire 1x2');
  IZ.markNext(Z, Z.orders[0], D); IZ.markNext(Z, Z.orders[0], D);
  assert.deepEqual([by(Z, 'Chicago Fire').ep, by(Z, 'Chicago P.D.').ep, by(Z, 'Chicago P.D.').st], [2, 1, 'izliyor']);
  IZ.markNext(Z, Z.orders[0], D);
  assert.equal(by(Z, 'Chicago Fire').st, 'bitti');
  // yeniden yapıştırma: sezon büyür, yeni bölüm izlenmemiş kalır, eskisi korunur
  imp(Z, T + '\nChicago Fire 1x04\nChicago Fire 2x01');
  assert.equal(Z.orders.length, 1);
  const F = by(Z, 'Chicago Fire');
  assert.deepEqual([F.seasons, F.seen, F.ep, F.st, F.eps], [2, 0, 3, 'izliyor', [4, 1]]);
  assert.equal(next(Z), 'Chicago P.D. 1x2');
  // düzenleme metni geri okununca sıra aynı kalır
  const lines = JSON.stringify(Z.orders[0].lines);
  imp(Z, IZ.orderText(Z, Z.orders[0]).replace('SIRA: Chicago', 'SIRA: One Chicago'), { id: Z.orders[0].id });
  assert.deepEqual([Z.orders.length, Z.orders[0].name, JSON.stringify(Z.orders[0].lines)], [1, 'One Chicago', lines]);

  // numara sırası dışındaki izleme sırası: atlanan bölümler izlendi sayılmaz
  Z = { v: 1, items: [] };
  const C = 'SIRA: Klon\nKlon 2x01\nKlon 1x02\nKlon 1x01';
  imp(Z, C);
  IZ.markNext(Z, Z.orders[0], D);
  assert.deepEqual([by(Z, 'Klon').seen, next(Z)], [0, 'Klon 1x2']);
  imp(Z, C);
  assert.equal(next(Z), 'Klon 1x2', 'işaret yenilemede korunur');
  IZ.markNext(Z, Z.orders[0], D); IZ.markNext(Z, Z.orders[0], D);
  assert.deepEqual([by(Z, 'Klon').st, next(Z)], ['bitti', undefined]);
  assert.equal(IZ.markNext(Z, Z.orders[0], D), null);

  // devamı sona eklenir: sezon ortasından bölünse de kalınan yer korunur, SIRA satırı ve satır numarası sorun olmaz
  const half = 'SIRA: B\nA 1x01-03\nB 1x01';
  const watched = () => { const Y = { v: 1, items: [] }; imp(Y, half); while (IZ.markNext(Y, Y.orders[0], D)); return Y; };
  Z = watched();
  let R = IZ.appendOrder(Z, Z.orders[0], '**SIRA: B**\n1. A 1x04\n2. B 1x02\n3. Film (2001)', opt);
  assert.deepEqual([R.bad, R.gaps, Z.orders.length, Z.orders[0].lines.length, next(Z)], [[], [], 1, 7, 'A 1x4']);
  assert.deepEqual(IZ.orderRows(Z, Z.orders[0]).map(r => r.on), [true, true, true, true, false, false, false]);
  const same = JSON.stringify(Z);
  assert.deepEqual(IZ.appendOrder(Z, Z.orders[0], 'okunmaz', opt).names, []);
  assert.equal(JSON.stringify(Z), same, 'okunamayan parça sırayı değiştirmez');
  // yalnız devam parçası aynı adla yapıştırılırsa yeni bölümler izlenmiş sayılmaz
  Z = watched();
  imp(Z, 'SIRA: B\nA 1x04-05\nB 1x02');
  assert.deepEqual(IZ.orderRows(Z, Z.orders[0]).map(r => r.on), [false, false, false]);

  // eksik bölüm bildirilir, sezonun bölüm sayısı uydurulmaz
  Z = { v: 1, items: [] };
  assert.deepEqual(imp(Z, 'SIRA: X\nA 1x01\nA 1x03').gaps, ['A 1x02']);
  assert.equal(IZ.epCount(by(Z, 'A'), 1), 0);

  // film; silince yalnız sıranın eklediği ve başlanmamış kayıtlar gider
  Z = { v: 1, items: [mk({ id: 'k', kind: 'film', name: 'İki Kule', year: 2002, seasons: null, st: 'liste' })] };
  imp(Z, 'SIRA: Yüzük\nYüzük Kardeşliği (2001)\nİki Kule (2002)\nKralın Dönüşü (2003)');
  IZ.markNext(Z, Z.orders[0], D);
  assert.deepEqual([by(Z, 'Yüzük Kardeşliği').done, next(Z)], [D, 'İki Kule']);
  assert.equal(IZ.inOrder(Z, 'k').name, 'Yüzük');
  IZ.removeOrder(Z, Z.orders[0].id);
  assert.deepEqual(Z.items.map(x => x.name), ['İki Kule', 'Yüzük Kardeşliği']);
}

console.log('izle-mantik: tamam');
