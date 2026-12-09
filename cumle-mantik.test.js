const assert = require('assert');
const GC = require('./cumle-mantik.js');
const HM = require('./hedef-mantik.js');

// Gün 05:00'te değişir: gece 01:00'de yazılan önceki güne sayılır.
assert.equal(HM.dayKey(new Date(2026, 11, 10, 1, 0)), '2026-12-09');
assert.equal(HM.dayKey(new Date(2026, 11, 10, 5, 0)), '2026-12-10');

const C = { v: 1, d: {} };
assert.equal(GC.add(C, '2026-12-09', '  Bugün\nkar yağdı.  ', 1), true);
assert.equal(C.d['2026-12-09'].t, 'Bugün kar yağdı.', 'tek satıra iner, boşluklar kırpılır');
assert.equal(GC.add(C, '2026-12-09', 'İkinci cümle', 2), false, 'aynı gün ikinci kez yazılamaz');
assert.equal(C.d['2026-12-09'].t, 'Bugün kar yağdı.', 'ilk cümle değişmez');
assert.equal(GC.add(C, '2026-12-10', '   ', 3), false, 'boş cümle yazılmaz');
assert.equal(GC.add(C, '2026-12-10', 'x'.repeat(400), 3), true);
assert.equal(C.d['2026-12-10'].t.length, GC.MAX, 'uzun cümle sınırda kesilir');

// Aynı gün, önceki yıllar: yeni yıl üstte, başka günler karışmaz.
C.d['2027-12-09'] = { t: 'b', ts: 4 }; C.d['2028-12-09'] = { t: 'c', ts: 5 }; C.d['2027-12-08'] = { t: 'x', ts: 6 };
assert.deepEqual(GC.onDay(C, '2028-12-09').map(e => e.y), [2028, 2027, 2026]);

// 29 Şubat
C.d['2028-02-29'] = { t: 'artık', ts: 7 }; C.d['2028-02-28'] = { t: 'önce', ts: 8 }; C.d['2028-03-01'] = { t: 'sonra', ts: 9 };
assert.deepEqual(GC.onDay(C, '2029-02-28').map(e => [e.day, e.feb29]), [['2028-02-29', true], ['2028-02-28', false]],
  'artık olmayan yılın 28 Şubat\'ında 29 Şubat da görünür, etiketli');
assert.deepEqual(GC.onDay(C, '2032-02-28').map(e => e.day), ['2028-02-28'], 'artık yılın 28 Şubat\'ında 29 Şubat gelmez (kendi günü var)');
assert.deepEqual(GC.onDay(C, '2032-02-29').map(e => [e.day, e.feb29]), [['2028-02-29', false]]);
assert.deepEqual(GC.onDay(C, '2029-03-01').map(e => e.day), ['2028-03-01']);
assert.equal(GC.leap(2000), true); assert.equal(GC.leap(2100), false);

// Geri yükleme birleştirir: iki taraftaki cümleler de kalır, aynı günde önce yazılan kazanır.
const local = JSON.stringify({ v: 1, d: { '2026-12-09': { t: 'yerel', ts: 10 }, '2026-12-10': { t: 'yeni', ts: 20 } } });
const backup = JSON.stringify({ v: 1, d: { '2026-12-09': { t: 'yedek', ts: 5 }, '2026-12-01': { t: 'eski', ts: 1 }, '2026-12-02': { t: 3 } } });
const M = JSON.parse(GC.mergeRaw(local, backup)).d;
assert.deepEqual(Object.keys(M).sort(), ['2026-12-01', '2026-12-09', '2026-12-10'], 'bozuk girdi alınmaz, hiçbir cümle kaybolmaz');
assert.equal(M['2026-12-09'].t, 'yedek');
assert.equal(M['2026-12-10'].t, 'yeni', 'eski yedek yeni cümleyi silmez');
assert.deepEqual(JSON.parse(GC.mergeRaw(null, backup)).d['2026-12-01'].t, 'eski', 'cihazda kayıt yoksa yedek gelir');
assert.deepEqual(GC.parse('bozuk'), { v: 1, d: {} });

console.log('Tüm cümle testleri geçti');
