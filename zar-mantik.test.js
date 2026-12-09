const assert = require('assert');
const ZR = require('./zar-mantik.js');
const PX = require('./piksel.js');

assert.deepEqual(ZR.parseOpts(' Makarna \n\npizza, Pizza ,  çorba\nÇORBA'), ['Makarna', 'pizza', 'çorba'], 'boşlar ve tekrarlar atılır');
assert.equal(ZR.parseOpts(Array.from({ length: 20 }, (_, i) => 's' + i).join('\n')).length, ZR.MAX_OPT);

const Z = ZR.parse(null);
assert.equal(ZR.start(Z, 'x', ['tek']), false, 'tek seçenekle zar atılmaz');
assert.equal(ZR.start(Z, ' Akşam  ne yesem? ', ['A', 'B', 'C']), true);
assert.equal(Z.cur.q, 'Akşam ne yesem?');
assert.equal(ZR.accept(Z, 1), null, 'zar atılmadan kabul edilemez');

// İlk atış reddetme sayılmaz; her "tekrar at" gelen sonucu bir kez reddeder.
assert.equal(ZR.roll(Z, 0), 0);
assert.deepEqual(Z.cur.rej, [0, 0, 0]);
ZR.roll(Z, 0.99); assert.equal(Z.cur.last, 2);
ZR.roll(Z, 0); ZR.roll(Z, 0.5);
assert.deepEqual(Z.cur.rej, [2, 0, 1], 'A iki kez, C bir kez reddedildi');
assert.equal(ZR.roll(Z, 1), 2, 'rnd 1 olsa da taşmaz');
ZR.roll(Z, 0.4);
const h = ZR.accept(Z, 5);
assert.equal(h.pick, 1); assert.equal(Z.cur, null); assert.equal(Z.hist[0], h);
assert.deepEqual(h.rej, [2, 1, 2]);
assert.deepEqual(ZR.rejected(h, h.pick).map(x => [x.o, x.n]), [['A', 2], ['C', 2]], 'seçilen listede yok, en çok reddedilen üstte');
assert.deepEqual(ZR.rejected(h).map(x => x.o), ['A', 'C', 'B']);

// Geçmiş en çok 50 karar tutar.
for (let i = 0; i < 60; i++) { ZR.start(Z, '', ['a', 'b']); ZR.roll(Z, 0); ZR.accept(Z, i); }
assert.equal(Z.hist.length, 50); assert.equal(Z.hist[0].ts, 59);

assert.deepEqual(ZR.parse('bozuk'), { v: 1, cur: null, hist: [] });
assert.deepEqual(ZR.parse(JSON.stringify({ v: 1, cur: { opts: ['a'], rej: [] }, hist: [] })).cur, null, 'tutarsız açık karar boş sayılır');
assert.deepEqual(ZR.parse(JSON.stringify(Z)), JSON.parse(JSON.stringify(Z)));

// Zar ikonu 8x8 ve bilinen renklerle
assert.equal(PX.ICONS.zar.length, 8);
assert.ok(PX.ICONS.zar.every(r => r.length === 8 && [...r].every(c => c === '.' || PX.COL[c])));

console.log('Tüm zar testleri geçti');
