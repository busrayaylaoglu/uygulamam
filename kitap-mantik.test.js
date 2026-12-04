// Çalıştır: node kitap-mantik.test.js
const assert = require('node:assert/strict');
const HM = require('./hedef-mantik.js');
const KT = require('./kitap-mantik.js');

// Sayfa girişi: kalan azalır, kitap bitince bittiği gün yazılır, fazlası sayılmaz
const b = { id: 'k', title: 'Kürk Mantolu Madonna', author: 'Sabahattin Ali', pages: 100, read: 0, log: [], done: null };
assert.equal(KT.addPages(b, 30, '2026-12-04'), 30);
assert.equal(KT.left(b), 70);
assert.equal(KT.addPages(b, 90, '2026-12-05'), 70, 'kitabın sonundan fazlası eklenmez');
assert.equal(b.done, '2026-12-05');
assert.equal(KT.addPages(b, 5, '2026-12-06'), 0, 'biten kitaba sayfa eklenmez');
assert.deepEqual(KT.undoLast(b), { d: '2026-12-05', n: 70 });
assert.equal(b.read, 30); assert.equal(b.done, null, 'geri alınınca kitap yeniden okunuyor olur');
assert.equal(KT.undoLast({ read: 0, pages: 10, log: [] }), null);

// Günün sayfası bütün kitaplardan toplanır
const b2 = { pages: 300, read: 0, log: [], done: null };
KT.addPages(b2, 12, '2026-12-04');
assert.equal(KT.dayPages([b, b2], '2026-12-04'), 42);

// Okuma jetonu ve Hedefler geçmişi: günde tek satır, fark jetona yansır, sınır 40
assert.equal(KT.coinsFor(9), 0); assert.equal(KT.coinsFor(42), 20); assert.equal(KT.coinsFor(500), KT.CAP);
const S = HM.seed();
const room = S.areas.find(a => a.key === 'kitap');
assert.equal(S.areas.find(a => a.id === room.parent).name, 'Kişisel', 'yeni kurulumda Kişisel ev ve Kitap okuma odası var');
assert.equal(KT.syncHist(S, [b, b2], '2026-12-04'), 20);
assert.equal(S.coins, 20);
assert.deepEqual(S.hist.map(h => [h.d, h.a, h.n, h.c]), [['2026-12-04', room.id, 42, 20]]);
KT.addPages(b2, 20, '2026-12-04');
assert.equal(KT.syncHist(S, [b, b2], '2026-12-04'), 10, 'aynı gün ikinci giriş aynı satırı büyütür');
assert.equal(S.hist.length, 1);
KT.undoLast(b2); KT.undoLast(b2);
assert.equal(KT.syncHist(S, [b, b2], '2026-12-04'), -15, 'geri alınınca jeton düşer');
KT.undoLast(b);
assert.equal(KT.syncHist(S, [b, b2], '2026-12-04'), -15);
assert.equal(S.hist.length, 0, 'o gün hiç sayfa kalmayınca satır silinir');
assert.equal(S.coins, 0);
assert.equal(HM.histTitle([], { p: 'kitap', n: 42 }), 'Kitap: 42 sayfa okundu');

// Eski kayda Kişisel ev bir kez eklenir; var olan "Kişisel" yeniden açılmaz; silinirse geri gelmez
const old = { areas: [{ id: 'x', name: 'kişisel', parent: null }] };
assert.equal(HM.addKitap(old), true);
assert.deepEqual(old.areas.map(a => [a.name, a.parent, a.key]), [['kişisel', null, undefined], ['Kitap okuma', 'x', 'kitap']]);
old.areas.pop();
assert.equal(HM.addKitap(old), false, 'silinen oda geri gelmez');
assert.equal(old.areas.length, 1);

// Kitaplık rafı: son 20 biten kitap, eskiden yeniye; 21.'de en eskisi iner
const many = Array.from({ length: 23 }, (_, i) => ({ id: 'b' + i, title: 'K' + i, pages: 50 + i * 40, read: 0, log: [], added: i,
  done: '2026-11-' + String(i + 1).padStart(2, '0') }));
many.push({ id: 'okunuyor', title: 'Yarım', pages: 100, read: 10, log: [], done: null });
const raf = KT.shelfBooks(many);
assert.equal(raf.length, KT.SHELF_MAX);
assert.equal(raf[0].id, 'b3', 'en eski üç kitap raftan iner');
assert.equal(raf[19].id, 'b22', 'en yenisi sonda');
assert.ok(!raf.some(b => b.id === 'okunuyor'), 'okunan kitap rafta değil');
const svg = KT.shelfSvg(many);
assert.equal((svg.match(/data-k=/g) || []).length, 20);
assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
for (const m of svg.matchAll(/<rect x="(\d+)" y="\d+" width="(\d+)"/g)) assert.ok(+m[1] + +m[2] <= 127 || +m[1] === 0, 'kitap rafın dışına taşmaz');
assert.equal(KT.shelfSvg([]).includes('data-k'), false, 'boş raf');
assert.equal((KT.shelfSvg(many, 'b22').match(/#f0b84a/g) || []).length, 1, 'yeni biten kitabın üstünde tek işaret');
assert.ok(!svg.includes('#f0b84a'), 'işaret istenmezse yok');

console.log('Tüm kitap testleri geçti');
