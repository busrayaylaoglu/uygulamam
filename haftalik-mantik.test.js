// Çalıştır: node haftalik-mantik.test.js
const assert = require('node:assert/strict');
require('./hedef-mantik.js'); require('./proje-mantik.js'); // globalThis.HM ve PM
const HG = require('./haftalik-mantik.js');

// Hangi hafta: 6 Aralık 2026 pazar, 7 Aralık pazartesi, 9 Aralık çarşamba
assert.equal(HG.reviewWeek('2026-12-06'), '2026-11-30', 'pazar: bu hafta');
assert.equal(HG.reviewWeek('2026-12-07'), '2026-11-30', 'pazartesi: geçen hafta');
assert.equal(HG.reviewWeek('2026-12-09'), '2026-12-07', 'hafta içi: bu hafta');
assert.equal(HG.weekEnd('2026-11-30'), '2026-12-06');
assert.equal(HG.prioDue('2026-11-30'), '2026-12-13', 'öncelikler gelecek haftanın pazarına');

// Hatırlatma
const R = { reviews: [] };
assert.equal(HG.isDue(R, '2026-12-06'), true);
assert.equal(HG.isDue(R, '2026-12-07'), true);
assert.equal(HG.isDue(R, '2026-12-09'), false, 'hafta içi hatırlatma yok');
R.reviews.push({ w: '2026-11-30' });
assert.equal(HG.isDue(R, '2026-12-06'), false, 'yapıldıysa hatırlatma yok');
assert.equal(HG.isDue(R, '2026-12-07'), false);
assert.equal(HG.isDue(R, '2026-12-13'), true, 'sonraki pazar yeni hafta');

// Özet: 30 Kas – 6 Ara haftası, bugün 3 Aralık perşembe (4 gün geçti)
const S = {
  tasks: [
    { id: 'su', title: 'Su iç', period: 'day' },
    { id: 'yuru', title: 'Yürüyüş', period: 'day' },
    { id: 'fatura', title: 'Fatura', period: 'once', due: '2026-12-01', done: null },
    { id: 'kargo', title: 'Kargo', period: 'once', due: '2026-12-01', done: 'tek' },
    { id: 'yarin', title: 'Yarın', period: 'once', due: '2026-12-04', done: null }
  ],
  hist: [
    { d: '2026-11-29', t: 'su', a: 'ev', c: 10 }, // önceki hafta
    { d: '2026-11-30', t: 'su', a: 'ev', c: 10 },
    { d: '2026-12-01', t: 'su', a: 'ev', c: 10 },
    { d: '2026-12-02', t: 'su', a: 'ev', c: 10 },
    { d: '2026-12-03', t: 'su', a: 'ev', c: 10 },
    { d: '2026-12-02', t: 'yuru', a: '', c: 10 },
    { d: '2026-12-01', t: 'kargo', a: 'is', c: 20 }
  ],
  full: ['2026-11-29', '2026-12-02']
};
const projects = [
  { id: 'p1', name: 'Kazak', hist: [{ d: '2026-12-01', k: 'sira', n: 12 }, { d: '2026-12-03', k: 'sira', n: 8 }] },
  { id: 'p2', name: 'Eski', hist: [{ d: '2026-11-20', k: 'parca', n: 3 }] }
];
const mods = { odakByDay: { '2026-12-01': 2, '2026-11-28': 1 }, hafizaByDay: { '2026-12-02': 1 } };
const s = HG.summary(S, projects, mods, '2026-11-30', '2026-12-03');
assert.equal(s.done, 6, 'önceki haftanın işi sayılmaz');
assert.equal(s.coins, 70);
assert.deepEqual(s.byArea, { ev: 4, '': 1, is: 1 });
assert.equal(s.full, 1);
assert.deepEqual(s.weak, [{ id: 'yuru', title: 'Yürüyüş', n: 1, of: 4 }], 'her gün yapılan su aksamaz; yürüyüş 4 günün 1\'inde');
assert.deepEqual(s.late.map(t => t.id), ['fatura'], 'bitmiş ve gelecekteki iş gecikmiş sayılmaz');
assert.equal(s.odak, 2);
assert.equal(s.hafiza, 1);
assert.deepEqual(s.proj, [{ id: 'p1', name: 'Kazak', sira: 20, parca: 0, adim: 0, days: 2 }], 'bu hafta çalışılmayan proje listelenmez');

// Hafta bittikten sonra (pazartesi) bütün 7 gün sayılır
assert.equal(HG.summary(S, [], {}, '2026-11-30', '2026-12-07').weak.find(x => x.id === 'su').of, 7);

// Belli günlerdeki ve N günde birlik hedef sadece kendi günlerinden sayılır; adım satırları iş değil ama jetonu sayılır
S.tasks.push({ id: 'pc', title: 'Pzt-Çar', period: 'day', days: [1, 3] }, { id: 'iki', title: 'İki günde bir', period: 'day', every: 2 });
S.hist.push({ d: '2026-11-30', t: 'pc', a: '', c: 10 }, { d: '2026-12-01', t: 'iki', a: '', c: 3, s: 'x' });
const s2 = HG.summary(S, [], {}, '2026-11-30', '2026-12-03');
assert.deepEqual(s2.weak.map(x => [x.id, x.n, x.of]), [['iki', 0, 2], ['yuru', 1, 4], ['pc', 1, 2]]);
assert.equal(s2.done, 7);
assert.equal(s2.coins, 83);

console.log('Tüm testler geçti');
