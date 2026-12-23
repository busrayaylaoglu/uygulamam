// Çalıştır: node odalar.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
require('./hedef-mantik.js'); require('./proje-mantik.js'); // globalThis.HM ve PM
const EV = require('./odalar.js');

// Çizimler: her oda gündüz ve gece çizilir, bozuk sayı yok; eşyalar tuvalin içinde ve gerçek, internetsiz de açılan sayfalara gider.
const core = fs.readFileSync(__dirname + '/sw.js', 'utf8');
for (const r of EV.ROOMS) {
  for (const night of [false, true]) assert.doesNotMatch(EV.scene(r.id, { night, town: '<svg viewBox="0 0 9 9"></svg>' }), /undefined|NaN/, r.id);
  assert.notEqual(EV.scene(r.id, { night: true }), EV.scene(r.id, { night: false }));
  for (const [x, y, w, h, to] of r.hot) {
    assert.ok(x >= 0 && y >= 0 && x + w <= 390 && y + h <= 440, `${r.id}: ${to} tuvalin dışında`);
    if (to !== 'is') assert.ok(core.includes(`'${to}'`), to);
  }
}
assert.ok(core.includes("'odalar.js'"), 'internetsiz açılış');
assert.match(EV.scene('kitap', { town: '<svg id="kasabam"></svg>' }), /id="kasabam"/, 'pencerede kasaba');

// Her proje türü tam bir odada görünür; bitenler görünmez, son çalışılan önde
const P = (id, group, updated, status = 'devam') => ({ id, group, updated, status, blocks: [] });
const all = [P('a', 'orgu', 1), P('b', 'tig', 5), P('c', 'dikis', 2), P('d', 'diger', 3), P('e', undefined, 4), P('f', 'orgu', 9, 'bitti')];
const ids = id => EV.roomProjects(id, all).map(p => p.id).join('');
assert.deepEqual(['kis', 'dikis', 'tv', 'kitap', 'oyun'].map(ids), ['ba', 'c', '', 'ed', '']);

// Nerede kaldım
const proj = (blocks, last) => ({ id: 'p', blocks, last });
const say = { id: 's', type: 'sayac', title: 'Gövde', row: 43, sections: [{ start: 1, end: 120 }] };
assert.deepEqual(EV.lastAt(proj([say], { k: 's', r: null })), { label: 'Gövde', h: 'projeler.html#p=p&k=s', m: { done: 42, total: 120, unit: 'sıra' } });
assert.equal(EV.lastAt(proj([{ ...say, row: 121 }], { k: 's' })).m.done, 120, 'biten parça');
assert.equal(EV.lastAt(proj([{ ...say, sections: [] }], { k: 's' })).m, null, 'bölümsüz sayaç ölçülmez');
assert.equal(EV.lastAt(proj([say])), null, 'hiç iş yapılmamış');
assert.equal(EV.lastAt(proj([say], { k: 'yok' })), null, 'silinen kutu');
const tab = { id: 't', type: 'tablo', title: 'Parçalar', cols: [{ id: 'x' }, { id: 'y' }, { id: 'z' }], rows: [{ id: 'r', name: 'Kol', done: ['x'], na: ['y'] }] };
assert.deepEqual(EV.lastAt(proj([tab], { k: 't', r: 'r' })), { label: 'Kol', h: 'projeler.html#p=p&k=t&r=r', m: { done: 2, total: 3, unit: 'aşama' } });
assert.equal(EV.lastAt(proj([tab, { ...say, part: 't/r' }], { k: 't', r: 'r' })).m.unit, 'sıra', 'parçaya bağlı sayaç öne geçer');
assert.equal(EV.lastAt(proj([tab], { k: 't', r: 'yok' })), null, 'silinen parça');
const lis = { id: 'l', type: 'liste', title: 'Dikiş sırası', items: [{ done: true }, { done: false }, { done: false }] };
assert.deepEqual(EV.lastAt(proj([lis], { k: 'l' })).m, { done: 1, total: 3, unit: 'adım' });
assert.equal(EV.lastAt(proj([{ id: 'm', type: 'motif', title: 'Motifler', motifs: [{ id: 'q', name: 'Kare' }] }], { k: 'm', r: 'q' })).m, null);
console.log('Tüm testler geçti');
