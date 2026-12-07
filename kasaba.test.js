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
assert.equal(KS.roomKind('Çalışma odası'), 'calisma');
assert.equal(KS.roomKind('Ofis odası'), 'is');
assert.equal(KS.roomKind('Balkon'), 'balkon');
assert.equal(KS.roomKind('Bebek odası'), 'bebek');
assert.equal(KS.roomKind('Amigurumi bebek'), 'orgu');
assert.equal(KS.KINDS.hobi[0], 'doll', 'hobi odasının ilk eşyası bebek');
const OY = require('./oyun-mantik.js');
for (const k in KS.KINDS) {
  assert.ok(KS.KINDS[k].length >= OY.STAGES.length, `${k}: her aşamaya bir eşya`);
  for (const it of KS.KINDS[k]) assert.ok(KS.items[it], `${k}: ${it} çizimi yok`);
  KS.KINDS[k].forEach((it, i) => { if (KS.ON[it]) assert.ok(KS.KINDS[k].slice(0, i).includes(KS.ON[it]), `${k}: ${it}, ${KS.ON[it]} eşyasından sonra gelmeli`); });
  for (const it of KS.KINDS[k]) {
    const x = KS.POS[k][KS.ON[it] || it];
    assert.ok(x >= 4 && x <= KS.RW - 12, `${k}: ${it} odanın içinde bir yerde`);
  }
}
for (const s of KS.SHOP) if (s.place === 'ground') assert.ok(KS.deco[s.id], `${s.id} çizimi yok`);

// Satın alma
const S = { coins: 1000, deco: [], log: [] };
assert.equal(KS.buy(S, 'kedi', '2026-12-04'), true);
assert.equal(S.coins, 0);
assert.deepEqual(S.deco, ['kedi']);
assert.equal(S.log[0].type, 'deco');
assert.equal(KS.buy(S, 'saksi', '2026-12-04'), false, 'jeton yetmez');
S.coins = 5000;
assert.equal(KS.buy(S, 'kedi', '2026-12-04'), false, 'aynı süs iki kez alınmaz');
assert.equal(S.coins, 5000);

// Sahne: odalar, kule, kütüphane ve süsler çizilir
const areas = [{ id: 'ev', name: 'Ev', parent: null }, { id: 'm', name: 'Mutfak', parent: 'ev' }, { id: 'h', name: 'Hobi', parent: null }];
const hist = Array.from({ length: 5 }, () => ({ d: '2026-12-03', a: 'h' }));
const sc = KS.scene({ areas, hist, today: '2026-12-04', hour: 12, streak: 8, deco: KS.SHOP.map(s => s.id), odak: { n: 0, last: '' }, hafiza: { n: 3, last: '2026-11-01' } });
assert.ok(sc.svg.startsWith('<svg') && sc.W > 0 && sc.H > 0);
for (const n of ['Mutfak', 'Odak Kulesi', 'Kütüphane', 'Hobi']) assert.ok(sc.svg.includes(n), n);
assert.ok(!sc.svg.includes('NaN') && !sc.svg.includes('undefined'));
assert.ok(sc.svg.includes('opacity=".5"'), 'bir aydır seans yok: kütüphane solgun');

// Oda bilgisi ve seçili oda
const hist2 = [{ d: '2026-12-01', a: 'm', t: 'sil' }, { d: '2026-11-20', a: 'm', t: 'x' }, { d: '2026-12-02', a: 'h', t: 'x' }]; // sıra karışık: tarihe göre dizilmeli
const ctx2 = { areas: areas.concat({ id: 'b', name: 'Banyo', parent: 'ev' }), hist: hist2, today: '2026-12-04', odak: { n: 2, last: '2026-12-04' }, hafiza: { n: 0, last: '' } };
const mi = KS.roomInfo(ctx2, [{ id: 'x', title: 'Bulaşık' }], 'm');
assert.equal(mi.name, 'Ev · Mutfak');
assert.equal(mi.n, 2); assert.equal(mi.stage, 1); assert.equal(mi.need, 3);
assert.equal(mi.last, '2026-12-01');
assert.deepEqual(mi.recent.map(r => r.title), ['silinmiş iş', 'Bulaşık'], 'en yenisi önce, silinen iş adıyla');
assert.equal(KS.roomInfo(ctx2, [], 'b').n, 0, 'boş oda');
assert.equal(KS.roomInfo(ctx2, [], 'ev').name, 'Ev (genel)');
assert.equal(KS.roomInfo(ctx2, [], 'odak').unit, 'oturum');
assert.equal(KS.roomInfo(ctx2, [], 'yok'), null);
assert.deepEqual(mi.pal, OY.areaColor(ctx2.areas, 'm'), 'evin ilk odası evin rengini alır');
{ // aynı evde her oda (genel dahil) ayrı renk, 6'dan fazla odada da
  const ar = [{ id: 'e', name: 'Ev', parent: null }].concat(Array.from({ length: 9 }, (_, i) => ({ id: 'k' + i, name: 'O' + i, parent: 'e' })));
  const cs = ar.map(x => KS.roomPal(ar, x.id)[0]);
  assert.equal(new Set(cs).size, cs.length, 'aynı evde renk tekrar etmez');
  assert.equal(KS.roomPal(areas, 'h')[0], OY.areaColor(areas, 'h')[0], 'tek odalı ev kendi renginde');
} assert.ok(KS.roomSvg(mi).includes(mi.pal[1]), 'alt duvar şeridi alan renginde');
assert.equal(mi.kind, 'mutfak'); assert.equal(KS.roomInfo(ctx2, [], 'ev').kind, 'genel');
assert.deepEqual(KS.roomInfo(ctx2, [], 'odak').per.months, Array(12).fill(0), 'günlük kaydı olmayan kule boş');

// Dönem sayıları: bugün 2026-12-04 perşembe, hafta 30 Kasım pazartesi başlar
const per = KS.periodCounts({ '2026-12-04': 2, '2026-11-30': 1, '2026-11-29': 4, '2026-12-01': 1, '2026-01-15': 3, '2025-12-31': 5, '2026-12-09': 7 }, '2026-12-04');
assert.equal(per.day, 2); assert.equal(per.week, 4); assert.equal(per.month, 3); assert.equal(per.year, 11, 'geçen yıl ve gelecek gün sayılmaz');
assert.equal(per.months[0], 3); assert.equal(per.months[10], 5); assert.equal(per.months[11], 3);
assert.deepEqual(KS.roomInfo(ctx2, [], 'm').per.months.slice(10), [1, 1]);
// Dönem ödülleri: bugün 2026-12-04 perşembe
const HM = require('./hedef-mantik.js'), bd = {};
const week3 = (day, n = 1) => { const m = HM.weekOf(day); for (let i = 0; i < 3; i++) bd[HM.shiftDay(m, i)] = n; }; // pzt-salı-çarşamba
week3('2026-12-02');                                    // bu hafta 3 gün: çiçek, perşembesi aralıkta
bd['2026-11-23'] = 5; bd['2026-11-24'] = 1;             // 2 farklı gün: kaç iş olursa olsun çiçek yok
week3('2026-11-16'); week3('2026-11-09');               // kasım: 2 çiçek → tablo
week3('2025-12-31'); week3('2026-01-14');               // 29-31 Aralık 2025 haftasının perşembesi 1 Ocak: ocağa sayılır
for (const m of ['01', '02', '03', '04']) { week3(`2025-${m}-08`); week3(`2025-${m}-15`); } // 2025: 4 tablo → bronz
for (const m of ['05', '06', '07']) { week3(`2024-${m}-08`); week3(`2024-${m}-15`); }       // 2024: 3 tablo → plaket yok
bd['2026-12-07'] = bd['2026-12-08'] = bd['2026-12-09'] = 1; // gelecek günler sayılmaz
const rw = KS.periodRewards(bd, '2026-12-04');
assert.equal(rw.weekDays, 3); assert.equal(rw.weekFlower, true); assert.equal(rw.monthFlowers, 1);
assert.deepEqual(rw.paintings.map(Number), [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0], 'ocak (ay sınırı haftasıyla) ve kasım');
assert.deepEqual(rw.plaques, [{ y: '2025', n: 4, tier: 'bronz' }]);
assert.equal(KS.periodRewards({}, '2026-12-04').weekFlower, false);
for (const [n, t] of [[12, 'altın'], [8, 'gümüş']]) {
  const b = {}; for (let m = 1; m <= n; m++) for (const d of ['08', '15']) { const mo = HM.weekOf(`2023-${String(m).padStart(2, '0')}-${d}`); for (let i = 0; i < 3; i++) b[HM.shiftDay(mo, i)] = 1; }
  assert.equal(KS.periodRewards(b, '2026-12-04').plaques[0].tier, t, t);
}
const full = KS.roomSvg(Object.assign({}, mi, { rew: Object.assign(rw, { monthFlowers: 5, plaques: [1, 2, 3, 4, 5, 6, 7].map(i => ({ y: '202' + i, n: 12, tier: 'altın' })) }) }));
assert.ok(!full.includes('NaN') && !full.includes('undefined') && full.includes('>2022<') && !full.includes('>2021<'), 'son 6 plaket rafta');
const emptyRew = { paintings: Array(12).fill(false), plaques: [], monthFlowers: 0 };
for (const k in KS.KINDS) {
  const sv = KS.roomSvg({ name: k, kind: k, n: 300, stage: OY.STAGES.length, rew: emptyRew });
  assert.ok(!sv.includes('NaN') && !sv.includes('undefined'), `${k}: tam dolu oda çizilir`);
}
const big = KS.roomSvg(mi);
assert.ok(big.startsWith('<svg') && !big.includes('data-room') && !big.includes('NaN') && !big.includes('undefined'), 'büyük çizim dokunulamaz');

const sc2 = KS.scene(Object.assign({ hour: 12, streak: 0, deco: [], sel: 'm' }, ctx2));
// Akşam: 18-20 gün batımı, 20-21 alacakaranlık, sonra gece
const skyAt = hr => KS.scene(Object.assign({ hour: hr, streak: 0, deco: [] }, ctx2)).svg;
assert.ok(skyAt(19).includes('#ee9a7a') && skyAt(20).includes('#414c74') && !skyAt(21).includes('kgok') && !skyAt(12).includes('kgok'));
// Dış cephe: tabela evin adını taşır, pencere aşamayla süslenir (8. aşamada tente ve fener zinciri)
const full8 = KS.scene(Object.assign({ hour: 12, streak: 0, deco: [] }, ctx2, { hist: Array.from({ length: 200 }, () => ({ d: '2026-12-03', a: 'm' })) }));
const one = KS.scene(Object.assign({ hour: 12, streak: 0, deco: [] }, ctx2, { hist: [{ d: '2026-12-03', a: 'm' }] }));
assert.ok(full8.svg.includes('>Ev<') && full8.svg.includes('q2 2.2 4 0') && !one.svg.includes('q2 2.2 4 0'), 'tente sadece son aşamalarda');
assert.ok(!full8.svg.includes('NaN') && !KS.scene(Object.assign({ hour: 23, streak: 0, deco: ['isiklar'] }, ctx2)).svg.includes('undefined'), 'gece ve fener zinciriyle çizilir');
assert.ok(sc2.svg.includes('data-room="m"') && sc2.svg.includes('data-room="odak"'));

// Piksel ikonlar: 8x8 ve her harfin rengi tanımlı
const PX = require('./piksel.js');
for (const [n, rows] of Object.entries(PX.ICONS)) {
  assert.equal(rows.length, 8, n);
  for (const row of rows) { assert.equal(row.length, 8, `${n}: ${row}`); for (const c of row) assert.ok(c === '.' || PX.COL[c], `${n}: ${c}`); }
}

console.log('Tüm kasaba testleri geçti');
