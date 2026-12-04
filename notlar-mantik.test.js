const assert = require('assert');
const NT = require('./notlar-mantik.js');

const N = { v: 1, groups: [{ id: 'a', name: 'Örgü' }, { id: 'b', name: 'Alışveriş' }], notes: [
  { id: '1', g: 'a', title: 'Şiş', text: '4 numara', ts: 1, upd: 1 },
  { id: '2', g: 'a', title: '', text: 'Lastik 2x2', ts: 2, upd: 5 },
  { id: '3', g: '', title: '', text: 'grupsuz', ts: 3, upd: 3 },
  { id: '4', g: 'yok', title: '', text: 'silinmiş gruba bağlı', ts: 4, upd: 4 }
] };

let G = NT.grouped(N);
assert.deepEqual(G.map(x => x.g && x.g.name), ['Örgü', 'Alışveriş', null], 'gruplar sırayla, grupsuzlar en sonda');
assert.deepEqual(G[0].notes.map(n => n.id), ['2', '1'], 'son değişen not üstte');
assert.equal(G[1].notes.length, 0, 'boş grup da görünür');
assert.deepEqual(G[2].notes.map(n => n.id), ['4', '3'], 'olmayan gruba bağlı not grupsuz sayılır');

NT.delGroup(N, 'a');
assert.equal(N.groups.length, 1);
assert.equal(N.notes.length, 4, 'grup silinince not silinmez');
assert.ok(N.notes.filter(n => n.id === '1' || n.id === '2').every(n => n.g === ''), 'notlar grupsuz olur');

assert.deepEqual(NT.grouped({ groups: [], notes: [] }), [], 'boş defter');

console.log('Tüm not testleri geçti');
