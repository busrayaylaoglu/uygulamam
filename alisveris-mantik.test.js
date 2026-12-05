const assert = require('assert');
const AL = require('./alisveris-mantik.js');

const A = AL.fresh();
assert.deepEqual(AL.tabs(A).map(t => t.name), ['Tümü', 'Manav', 'Market', 'Temizlik'], 'Tümü en başta, hazır bölümler, Diğer yok');
assert.equal(AL.curTab(A), 'manav');

assert.equal(AL.add(A, 'manav', 'Domates', '1'), 'yeni');
assert.equal(AL.add(A, 'manav', 'Biber', '2'), 'yeni');
assert.equal(AL.add(A, 'market', 'Süt', '3'), 'yeni');
assert.equal(AL.add(A, 'manav', 'domates', '4'), 'var', 'aynı ürün aynı bölümde iki kez eklenmez');
assert.equal(AL.add(A, 'market', 'Domates', '5'), 'yeni', 'başka bölümde eklenebilir');
assert.equal(AL.left(A, 'manav'), 2);
assert.equal(AL.left(A, AL.ALL), 4, 'Tümü bütün bölümleri sayar');

A.items.find(it => it.id === '1').done = true;
assert.deepEqual(AL.itemsOf(A, 'manav').map(it => it.name), ['Biber', 'Domates'], 'alınan alta iner');
assert.equal(AL.left(A, 'manav'), 1);
assert.equal(AL.add(A, 'manav', 'DOMATES', '6'), 'geri', 'alınmış ürün tekrar eklenince alınacak olur');
assert.deepEqual(AL.itemsOf(A, 'manav').map(it => [it.name, it.done]), [['Biber', false], ['Domates', false]], 'sona geçer');

A.items.forEach(it => { if (it.g === 'manav') it.done = true; });
assert.equal(AL.clearDone(A, 'manav'), 2);
assert.equal(AL.itemsOf(A, 'manav').length, 0);
assert.equal(AL.itemsOf(A, 'market').length, 2, 'başka bölüm etkilenmez');

A.cur = 'market';
AL.delGroup(A, 'market');
assert.equal(A.items.length, 2, 'bölüm silinince ürün silinmez');
assert.deepEqual(AL.tabs(A).map(t => t.name), ['Tümü', 'Manav', 'Temizlik', 'Diğer'], 'bölümsüz ürünler Diğer sekmesinde');
assert.equal(AL.curTab(A), AL.ALL, 'açık bölüm silindiyse Tümü');
assert.deepEqual(AL.itemsOf(A, '').map(it => it.name), ['Süt', 'Domates']);

assert.deepEqual(AL.tabs({ groups: [], items: [] }), [{ id: AL.ALL, name: 'Tümü' }, { id: '', name: 'Diğer' }], 'hiç bölüm yokken ürünler Diğer\'e yazılır');

// Tümü'nde "Alınanları listeden kaldır" bütün bölümlerde çalışır
const B = AL.fresh();
AL.add(B, 'manav', 'Elma', 'a'); AL.add(B, 'market', 'Süt', 'b'); AL.add(B, 'temizlik', 'Sabun', 'c');
B.items[0].done = B.items[1].done = true;
assert.equal(AL.clearDone(B, AL.ALL), 2);
assert.deepEqual(B.items.map(it => it.name), ['Sabun']);

console.log('Tüm alışveriş testleri geçti');
