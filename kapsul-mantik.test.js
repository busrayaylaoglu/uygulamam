const assert = require('assert');
const KP = require('./kapsul-mantik.js');
const PX = require('./piksel.js');
const D = KP.DAY, T0 = Date.UTC(2026, 11, 11);

const K = KP.parse(null);
assert.equal(KP.add(K, '   \n ', 'iyi', T0, 0), null, 'boş mektup konmaz');
const a = KP.add(K, '  Merhaba\r\ngelecek  ', 'kotu', T0, 0);
assert.equal(a.t, 'Merhaba\ngelecek', 'satır sonları kalır, baştaki/sondaki boşluk kırpılır');
assert.equal(a.mood, 'kotu'); assert.equal(a.op, 0);
assert.equal(a.at, T0 + KP.MIN_D * D, 'rnd 0: en erken 14 gün sonra');
const b = KP.add(K, 'ikinci', 'bilinmeyen', T0 + 1, 1);
assert.equal(b.mood, ''); assert.equal(b.at, T0 + 1 + KP.MAX_D * D, 'rnd 1: en geç bir yıl sonra');
assert.notEqual(a.id, b.id);
assert.equal(KP.add(K, 'x'.repeat(9000), '', T0, 0.5).t.length, KP.MAX);

// Açılış anları rastgele: bir yılın içinde kalır.
for (let i = 0; i < 200; i++) {
  const c = KP.add({ caps: [] }, 'x', '', T0, Math.random());
  assert.ok(c.at >= T0 + 14 * D && c.at <= T0 + 365 * D);
}

// Sonra yazılan önce gelebilir: zamanı gelmeyen görünmez, gelen bir kez bulunur.
const L = { v: 1, caps: [] };
const ilk = KP.add(L, 'ilk yazılan', '', T0, 0.9), son = KP.add(L, 'sonra yazılan', 'iyi', T0 + D, 0);
assert.deepEqual(KP.due(L, T0 + 10 * D), [], 'zamanı gelmeden hiçbiri görünmez');
assert.equal(KP.waiting(L, T0 + 10 * D), 2);
assert.deepEqual(KP.open(L, son.at).map(c => c.t), ['sonra yazılan'], 'sonra yazılan önce açılır');
assert.equal(KP.waiting(L, son.at), 1);
assert.deepEqual(KP.due(L, son.at + D), [], 'bulunan bir daha bildirilmez');
KP.open(L, ilk.at + 5);
assert.deepEqual(KP.opened(L).map(c => c.t), ['ilk yazılan', 'sonra yazılan'], 'son bulunan üstte');
assert.equal(KP.waiting(L, ilk.at + 5), 0);

// Uygulama uzun süre açılmazsa birikenler birlikte, yazılış sırasıyla gelir.
const M = { v: 1, caps: [] };
KP.add(M, 'b', '', T0 + 5, 0.2); KP.add(M, 'a', '', T0, 0.6);
assert.deepEqual(KP.open(M, T0 + 400 * D).map(c => c.t), ['a', 'b']);

// Geri yükleme birleştirir: iki taraftaki mektuplar da kalır, bulunmuş olan bulunmuş kalır.
const loc = { v: 1, caps: [{ id: 'x', t: 'yerel', mood: '', ts: 1, at: 5, op: 0 }, { id: 'y', t: 'yeni', mood: '', ts: 2, at: 6, op: 9 }] };
const bak = { v: 1, caps: [{ id: 'x', t: 'yerel', mood: '', ts: 1, at: 5, op: 7 }, { id: 'z', t: 'eski', mood: 'iyi', ts: 0.5, at: 4, op: 0 }, { id: 'bozuk' }] };
const R = JSON.parse(KP.mergeRaw(JSON.stringify(loc), JSON.stringify(bak))).caps;
assert.deepEqual(R.map(c => c.id).sort(), ['x', 'y', 'z'], 'bozuk girdi alınmaz, hiçbir mektup kaybolmaz');
assert.equal(R.find(c => c.id === 'x').op, 7, 'yedekte bulunmuş olan bulunmuş sayılır');
assert.equal(R.find(c => c.id === 'y').op, 9, 'eski yedek yeni bulunanı geri kapatmaz');
assert.equal(JSON.parse(KP.mergeRaw(null, JSON.stringify(bak))).caps.length, 2, 'cihazda kayıt yoksa yedek gelir');
assert.deepEqual(KP.parse('bozuk'), { v: 1, caps: [] });

assert.equal(PX.ICONS.kapsul.length, 8);
assert.ok(PX.ICONS.kapsul.every(r => r.length === 8 && [...r].every(c => c === '.' || PX.COL[c])));

console.log('Tüm kapsül testleri geçti');
