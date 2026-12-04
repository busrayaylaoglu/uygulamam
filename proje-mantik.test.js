// Çalıştır: node proje-mantik.test.js
const assert = require('node:assert/strict');
const PM = require('./proje-mantik.js');

// Kol: 1–20 lastik, 21–80 düz örgü (ilk sıra düz), 25'ten 77'ye 4 sırada bir +2 ilmek, 48 ilmekle başlar.
const kol = {
  base: 48, row: 1, sections: [
    { id: 'a', name: 'Lastik', start: 1, end: 20, pattern: 'same', every: 0 },
    { id: 'b', name: 'Gövde', start: 21, end: 80, pattern: 'duz', every: 4, incFrom: 25, incTo: 77, by: 2 }
  ]
};
let I = PM.rowInfo(kol, 1);
assert.equal(I.sec.name, 'Lastik');
assert.equal(I.kind, null, 'lastikte düz/ters yazılmaz');
assert.equal(I.inc, false);
assert.equal(I.next, 25);
assert.equal(I.after, 48);
assert.equal(I.last, 80);

assert.equal(PM.rowInfo(kol, 21).kind, 'DÜZ');
assert.equal(PM.rowInfo(kol, 21).n, 1);
assert.equal(PM.rowInfo(kol, 22).kind, 'TERS');
assert.equal(PM.rowInfo(kol, 24).inc, false);

I = PM.rowInfo(kol, 25);
assert.equal(I.inc, true);
assert.equal(I.after, 50, 'artırma sırası bitince +2');
assert.equal(I.next, 29, 'artırma sırasındayken sonraki artırma 4 sıra sonra');

I = PM.rowInfo(kol, 37);
assert.equal(I.inc, true);
assert.equal(I.incDone, 4);   // 25, 29, 33, 37
assert.equal(I.incTotal, 14); // 25'ten 77'ye
assert.equal(I.after, 56);
assert.equal(I.next, 41);
assert.equal(PM.rowInfo(kol, 38).after, 56, 'artırmasız sırada ilmek değişmez');

I = PM.rowInfo(kol, 80);
assert.equal(I.next, null);
assert.equal(I.after, 48 + 14 * 2);
assert.equal(PM.rowInfo(kol, 81).sec, null, 'son bölümden sonra bölüm yok');
assert.equal(PM.rowInfo({ base: 0, sections: kol.sections }, 30).after, null, 'başlangıç ilmeği yoksa hesap yok');

// İlk sırası ters başlayan bölüm
assert.equal(PM.rowInfo({ sections: [{ start: 5, end: 9, pattern: 'ters', every: 0 }] }, 5).kind, 'TERS');
assert.equal(PM.rowInfo({ sections: [{ start: 5, end: 9, pattern: 'ters', every: 0 }] }, 6).kind, 'DÜZ');

// Çakışma
assert.equal(PM.overlaps(kol, 81, 90), false);
assert.equal(PM.overlaps(kol, 15, 25), true);
assert.equal(PM.overlaps(kol, 80, 80), true);

// Adet listesi: hedefi aşan sayılmaz
assert.deepEqual(PM.adetSum({ items: [{ target: 12, done: 5 }, { target: 4, done: 6 }] }), { done: 9, total: 16 });

// Taşıma
const a = ['A', 'B', 'C', 'D'];
assert.equal(PM.move(a, 2, -1), true); assert.deepEqual(a, ['A', 'C', 'B', 'D']);
assert.equal(PM.move(a, 1, 1), true);  assert.deepEqual(a, ['A', 'B', 'C', 'D']);
assert.equal(PM.move(a, 3, 'top'), true); assert.deepEqual(a, ['D', 'A', 'B', 'C']);
assert.equal(PM.move(a, 0, -1), false, 'en üstteki yukarı gitmez');
assert.equal(PM.move(a, 3, 1), false, 'en alttaki aşağı gitmez');
assert.equal(PM.move(a, 0, 'top'), false);
assert.equal(PM.move(a, -1, 1), false, 'bulunamayan öğe');
assert.deepEqual(a, ['D', 'A', 'B', 'C']);

// İlerleme kaydı
const pr = {};
PM.logWork(pr, 'sira', 1, '2026-12-01'); PM.logWork(pr, 'sira', 1, '2026-12-01'); PM.logWork(pr, 'parca', 1, '2026-12-03');
PM.logWork(pr, 'sira', 1, '2026-12-08');
assert.deepEqual(PM.weekWork(pr, '2026-11-30', '2026-12-06'), { sira: 2, parca: 1, adim: 0, days: 2 });
PM.logWork(pr, 'parca', -1, '2026-12-03');
assert.equal(pr.hist.some(h => h.k === 'parca'), false, 'sıfıra inen kayıt silinir');
PM.logWork(pr, 'adim', -1, '2026-12-04');
assert.equal(pr.hist.some(h => h.k === 'adim'), false, 'o gün kaydı yoksa geri alma eksiye düşürmez');
assert.deepEqual(PM.weekWork({}, '2026-11-30', '2026-12-06'), { sira: 0, parca: 0, adim: 0, days: 0 }, 'eski projelerde kayıt yok');

console.log('Tüm testler geçti');
