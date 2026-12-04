const assert = require('assert');
const NT = require('./notlar-mantik.js');

const N = { v: 1, cur: 'b', groups: [{ id: 'a', name: 'Örgü' }, { id: 'b', name: 'Alışveriş' }], notes: [
  { id: '1', g: 'a', title: 'Şiş', text: '4 numara', ts: 1, upd: 1 },
  { id: '2', g: 'a', title: '', text: 'Lastik 2x2', ts: 2, upd: 5 },
  { id: '3', g: 'b', title: '', text: 'ip al', ts: 3, upd: 3 }
] };
const names = X => NT.tabs(X).map(t => t.name);

assert.deepEqual(names(N), ['Örgü', 'Alışveriş'], 'grupsuz not yokken Genel sekmesi çıkmaz');
assert.deepEqual(NT.notesOf(N, 'a').map(n => n.id), ['2', '1'], 'son değişen not üstte');
assert.equal(NT.curTab(N), 'b', 'son açılan sekme hatırlanır');

N.notes.push({ id: '4', g: 'yok', title: '', text: 'silinmiş gruba bağlı', ts: 4, upd: 4 });
assert.deepEqual(names(N), ['Örgü', 'Alışveriş', 'Genel'], 'olmayan gruba bağlı not Genel sekmesini açar');
assert.deepEqual(NT.notesOf(N, '').map(n => n.id), ['4']);

NT.delGroup(N, 'b');
assert.equal(N.notes.length, 4, 'grup silinince not silinmez');
assert.equal(N.notes.find(n => n.id === '3').g, '', 'notu Genel\'e geçer');
assert.equal(NT.curTab(N), 'a', 'açık sekme silindiyse ilk sekme açılır');
assert.deepEqual(NT.notesOf(N, '').map(n => n.id), ['4', '3']);

const bos = { groups: [], notes: [], cur: '' };
assert.deepEqual(NT.tabs(bos), [{ id: '', name: 'Genel' }], 'hiç grup yokken notlar Genel\'e yazılır');
assert.equal(NT.curTab(bos), '');

console.log('Tüm not testleri geçti');
