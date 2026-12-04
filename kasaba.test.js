// Çalıştır: node kasaba.test.js
const assert = require('node:assert/strict');
const KS = require('./kasaba.js');

// Oda türü adından; "dikiş" iş odası sayılmaz
assert.equal(KS.roomKind('Mutfak'), 'mutfak');
assert.equal(KS.roomKind('Yatak odası'), 'yatak');
assert.equal(KS.roomKind('Dikiş'), 'dikis');
assert.equal(KS.roomKind('İş'), 'is');
assert.equal(KS.roomKind('Amigurumi'), 'orgu');
assert.equal(KS.roomKind('Oyun tasarımı'), 'oyun');
assert.equal(KS.roomKind('Bahçe'), 'genel');
assert.equal(KS.KINDS.hobi[0], 'doll', 'hobi odasının ilk eşyası bebek');
for (const k in KS.KINDS) for (const it of KS.KINDS[k]) assert.ok(KS.items[it], `${k}: ${it} çizimi yok`);
for (const s of KS.SHOP) if (s.place === 'ground') assert.ok(KS.deco[s.id], `${s.id} çizimi yok`);

// Satın alma
const S = { coins: 100, deco: [], log: [] };
assert.equal(KS.buy(S, 'kedi', '2026-12-04'), true);
assert.equal(S.coins, 0);
assert.deepEqual(S.deco, ['kedi']);
assert.equal(S.log[0].type, 'deco');
assert.equal(KS.buy(S, 'saksi', '2026-12-04'), false, 'jeton yetmez');
S.coins = 500;
assert.equal(KS.buy(S, 'kedi', '2026-12-04'), false, 'aynı süs iki kez alınmaz');
assert.equal(S.coins, 500);

// Sahne: odalar, kule, kütüphane ve süsler çizilir
const areas = [{ id: 'ev', name: 'Ev', parent: null }, { id: 'm', name: 'Mutfak', parent: 'ev' }, { id: 'h', name: 'Hobi', parent: null }];
const hist = Array.from({ length: 5 }, () => ({ d: '2026-12-03', a: 'h' }));
const sc = KS.scene({ areas, hist, today: '2026-12-04', hour: 12, streak: 8, deco: KS.SHOP.map(s => s.id), odak: { n: 0, last: '' }, hafiza: { n: 3, last: '2026-11-01' } });
assert.ok(sc.svg.startsWith('<svg') && sc.W > 0 && sc.H > 0);
for (const n of ['Mutfak', 'Odak Kulesi', 'Kütüphane', 'Hobi']) assert.ok(sc.svg.includes(n), n);
assert.ok(!sc.svg.includes('NaN') && !sc.svg.includes('undefined'));
assert.ok(sc.svg.includes('opacity=".5"'), 'bir aydır seans yok: kütüphane solgun');

// Piksel ikonlar: 8x8 ve her harfin rengi tanımlı
const PX = require('./piksel.js');
for (const [n, rows] of Object.entries(PX.ICONS)) {
  assert.equal(rows.length, 8, n);
  for (const row of rows) { assert.equal(row.length, 8, `${n}: ${row}`); for (const c of row) assert.ok(c === '.' || PX.COL[c], `${n}: ${c}`); }
}

console.log('Tüm kasaba testleri geçti');
