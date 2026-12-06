// Çalıştır: node proje-mantik.test.js
const assert = require('node:assert/strict');
const PM = require('./proje-mantik.js');

// Kol: 1–20 lastik, 21–80 düz örgü (ilk sıra düz), 25'ten 77'ye 4 sırada bir +2 ilmek, 48 ilmekle başlar.
const kol = {
  base: 48, row: 1, sections: [
    { id: 'a', name: 'Lastik', start: 1, end: 20, pattern: 'same', every: 0 },
    { id: 'b', name: 'Gövde', start: 21, end: 80, pattern: 'duz', every: 4, incFrom: 25, incTo: 77, by: 2 }
  ]
};
let I = PM.rowInfo(kol, 1);
assert.equal(I.sec.name, 'Lastik');
assert.equal(I.kind, null, 'lastikte düz/ters yazılmaz');
assert.equal(I.inc, false);
assert.equal(I.next, 25);
assert.equal(I.after, 48);
assert.equal(I.last, 80);

assert.equal(PM.rowInfo(kol, 21).kind, 'DÜZ');
assert.equal(PM.rowInfo(kol, 21).n, 1);
assert.equal(PM.rowInfo(kol, 22).kind, 'TERS');
assert.equal(PM.rowInfo(kol, 24).inc, false);

I = PM.rowInfo(kol, 25);
assert.equal(I.inc, true);
assert.equal(I.after, 50, 'artırma sırası bitince +2');
assert.equal(I.next, 29, 'artırma sırasındayken sonraki artırma 4 sıra sonra');

I = PM.rowInfo(kol, 37);
assert.equal(I.inc, true);
assert.equal(I.incDone, 4);   // 25, 29, 33, 37
assert.equal(I.incTotal, 14); // 25'ten 77'ye
assert.equal(I.after, 56);
assert.equal(I.next, 41);
assert.equal(PM.rowInfo(kol, 38).after, 56, 'artırmasız sırada ilmek değişmez');

I = PM.rowInfo(kol, 80);
assert.equal(I.next, null);
assert.equal(I.after, 48 + 14 * 2);
assert.equal(PM.rowInfo(kol, 81).sec, null, 'son bölümden sonra bölüm yok');
assert.equal(PM.rowInfo({ base: 0, sections: kol.sections }, 30).after, null, 'başlangıç ilmeği yoksa hesap yok');

// İlk sırası ters başlayan bölüm
assert.equal(PM.rowInfo({ sections: [{ start: 5, end: 9, pattern: 'ters', every: 0 }] }, 5).kind, 'TERS');
assert.equal(PM.rowInfo({ sections: [{ start: 5, end: 9, pattern: 'ters', every: 0 }] }, 6).kind, 'DÜZ');

// Çakışma
assert.equal(PM.overlaps(kol, 81, 90), false);
assert.equal(PM.overlaps(kol, 15, 25), true);
assert.equal(PM.overlaps(kol, 80, 80), true);

// Adet listesi: hedefi aşan sayılmaz
assert.deepEqual(PM.adetSum({ items: [{ target: 12, done: 5 }, { target: 4, done: 6 }] }), { done: 9, total: 16 });

// Taşıma
const a = ['A', 'B', 'C', 'D'];
assert.equal(PM.move(a, 2, -1), true); assert.deepEqual(a, ['A', 'C', 'B', 'D']);
assert.equal(PM.move(a, 1, 1), true);  assert.deepEqual(a, ['A', 'B', 'C', 'D']);
assert.equal(PM.move(a, 3, 'top'), true); assert.deepEqual(a, ['D', 'A', 'B', 'C']);
assert.equal(PM.move(a, 0, -1), false, 'en üstteki yukarı gitmez');
assert.equal(PM.move(a, 3, 1), false, 'en alttaki aşağı gitmez');
assert.equal(PM.move(a, 0, 'top'), false);
assert.equal(PM.move(a, -1, 1), false, 'bulunamayan öğe');
assert.deepEqual(a, ['D', 'A', 'B', 'C']);

// İlerleme kaydı
const pr = {};
PM.logWork(pr, 'sira', 1, '2026-12-01'); PM.logWork(pr, 'sira', 1, '2026-12-01'); PM.logWork(pr, 'parca', 1, '2026-12-03');
PM.logWork(pr, 'sira', 1, '2026-12-08');
assert.deepEqual(PM.weekWork(pr, '2026-11-30', '2026-12-06'), { sira: 2, parca: 1, adim: 0, days: 2 });
PM.logWork(pr, 'parca', -1, '2026-12-03');
assert.equal(pr.hist.some(h => h.k === 'parca'), false, 'sıfıra inen kayıt silinir');
PM.logWork(pr, 'adim', -1, '2026-12-04');
assert.equal(pr.hist.some(h => h.k === 'adim'), false, 'o gün kaydı yoksa geri alma eksiye düşürmez');
assert.deepEqual(PM.weekWork({}, '2026-11-30', '2026-12-06'), { sira: 0, parca: 0, adim: 0, days: 0 }, 'eski projelerde kayıt yok');

// Eksiltme ve bölüme kendi başlangıç ilmeği: kol ağzı 3. sırada 6 ilmek kapatılıp 90 ilmekle sürüyor,
// sonra 2 sırada bir −2, 3 kez.
const yaka = {
  base: 100, sections: [
    { name: 'Gövde', start: 1, end: 2, pattern: 'duz', every: 0 },
    { name: 'Kol ağzı', start: 3, end: 12, pattern: 'duz', every: 2, incFrom: 3, incTo: 7, by: -2, base: 90 }
  ]
};
assert.equal(PM.rowInfo(yaka, 2).after, 100, 'kapatmadan önce eski sayı');
I = PM.rowInfo(yaka, 3);
assert.equal(I.inc, true); assert.equal(I.by, -2);
assert.equal(I.after, 88, 'bölüm 90 ile başlar, ilk eksiltmeyle 88');
assert.equal(PM.rowInfo(yaka, 7).after, 84);
assert.equal(PM.rowInfo(yaka, 12).after, 84);
assert.equal(PM.rowInfo(yaka, 4).nextBy, -2);

// Desen tekrarı
const burgu = { sections: [{ start: 11, end: 40, pattern: 'duz', every: 0, rep: 8 }] };
assert.equal(PM.rowInfo(burgu, 11).rep, 1);
assert.equal(PM.rowInfo(burgu, 18).rep, 8);
assert.equal(PM.rowInfo(burgu, 19).rep, 1);
assert.equal(PM.rowInfo(kol, 21).rep, null, 'desen tekrarı girilmediyse yok');

// Uyarılar: önceki bölüm 20. sırada TERS bitiyor; yeni bölüm 21'de ters başlarsa yüz kayar.
const iki = { sections: [{ start: 1, end: 20, pattern: 'duz', every: 0 }] };
assert.equal(PM.secWarnings(iki, { start: 21, end: 30, pattern: 'duz', every: 0 }).length, 0, 'düz ile devam doğru');
assert.match(PM.secWarnings(iki, { start: 21, end: 30, pattern: 'ters', every: 0 })[0], /önceki sıra da TERS/);
assert.match(PM.secWarnings(iki, { start: 21, end: 40, pattern: 'duz', every: 3, incFrom: 21, incTo: 39, by: 2 })[0], /TERS sıraya/, '3 sırada bir: 24 ters');
assert.equal(PM.secWarnings(iki, { start: 21, end: 40, pattern: 'duz', every: 4, incFrom: 21, incTo: 37, by: 2 }).length, 0);
assert.equal(PM.secWarnings(kol, { start: 81, end: 90, pattern: 'same', every: 0 }).length, 0, 'hep aynı bölümde uyarı yok');

// Üç durumlu hücre
const tb = { cols: [{ id: 'k' }, { id: 't' }] }, sat = { done: [] };
assert.equal(PM.cellNext(sat, 'k'), 1); assert.deepEqual(sat.done, ['k']);
assert.equal(PM.rowDone(tb, sat), false);
assert.equal(PM.cellNext(sat, 't'), 1); assert.equal(PM.cellNext(sat, 't'), -1, 'yapıldı → gerekmez: ilerlemeden düşer');
assert.deepEqual(sat.na, ['t']);
assert.equal(PM.rowDone(tb, sat), true, 'gerekmez sayılan aşama satırı bitirir');
assert.equal(PM.cellNext(sat, 't'), 0); assert.deepEqual(sat.na, []); assert.deepEqual(sat.done, ['k']);
assert.equal(PM.rowDone(tb, { done: ['k', 't'] }), true, 'eski kayıtta na yok');

// Tur yapıştırma
const tr = PM.parseRounds('1: sihirli halkaya 6 sık (6)\n\n  2: her ilmeğe artırma (12)\nR4-8: 30 sc [30]\n3. tur: (1 sık, 1 artırma) x6 (18)\nTur 9–10: azaltma\nkapat');
assert.equal(tr.length, 1 + 1 + 5 + 1 + 2 + 1);
assert.deepEqual(tr[0], { text: '1: sihirli halkaya 6 sık (6)', n: 6 });
assert.equal(tr[1].n, 12);
assert.equal(tr[2].n, 30); assert.equal(tr[6].text, 'R4-8: 30 sc [30]');
assert.equal(tr[7].n, 18, '"3. tur" aralık sayılmaz');
assert.equal(tr[8].n, null); assert.equal(tr[9].text, 'Tur 9–10: azaltma');
assert.equal(tr[10].text, 'kapat');
assert.equal(PM.parseRounds('').length, 0);
assert.equal(PM.parseRounds('1-99999: sık').length, 200, 'aşırı aralık sınırlanır');

// Toplu ekleme
assert.deepEqual(PM.parseLines('- Ön beden · kumaş katlı, 1 kat\n\n  Kol ×2\nArka · a · b', 'tablo'),
  [{ name: 'Ön beden', note: 'kumaş katlı, 1 kat' }, { name: 'Kol ×2', note: '' }, { name: 'Arka', note: 'a · b' }]);
assert.deepEqual(PM.parseLines('15 cm kare · 12\n• Göbek · x\nKenar · 99999', 'adet'),
  [{ name: '15 cm kare', n: 12 }, { name: 'Göbek', n: 1 }, { name: 'Kenar', n: 10000 }]);
assert.deepEqual(PM.parseLines('1. Pens dik\n2) Omuz · yan\n2 düz 2 ters', 'liste').map(x => x.name), ['Pens dik', 'Omuz · yan', '2 düz 2 ters']);
assert.equal(PM.parseLines(' · not', 'tablo').length, 0, 'adsız satır atlanır');
assert.equal(PM.parseLines('a\n'.repeat(300), 'liste').length, 200);

// Döngülü sıra notları: bölüm 21'de başlar, 2 sıralık döngü (tek / çift); 4 sıralık döngüde boş not.
const notlu = { sections: [
  { start: 21, end: 30, pattern: 'duz', every: 0, rep: 2, notes: ['2 düz 2 ters', 'göründüğü gibi'] },
  { start: 31, end: 40, pattern: 'same', every: 0, rep: 4, notes: ['burgu çaprazla', '', 'düz'] }
] };
assert.equal(PM.rowInfo(notlu, 21).note, '2 düz 2 ters');
assert.equal(PM.rowInfo(notlu, 22).note, 'göründüğü gibi');
assert.equal(PM.rowInfo(notlu, 29).note, '2 düz 2 ters');
assert.equal(PM.rowInfo(notlu, 31).note, 'burgu çaprazla');
assert.equal(PM.rowInfo(notlu, 32).note, '', 'boş bırakılan döngü sırası');
assert.equal(PM.rowInfo(notlu, 34).note, '', 'notu yazılmamış son döngü sırası');
assert.equal(PM.rowInfo(notlu, 35).note, 'burgu çaprazla');
assert.equal(PM.rowInfo(notlu, 35).rep, 1);
assert.equal(PM.rowInfo(burgu, 12).note, '', 'notsuz eski döngü');
assert.equal(PM.rowInfo(notlu, 41).note, '', 'bölüm dışı');

// Projeden jeton: günün bütün projelerdeki ilerlemesinden, günde en çok 40
const pj1 = { hist: [] }, pj2 = { hist: [] }, jd = '2026-12-04';
for (let i = 0; i < 9; i++) PM.logWork(pj1, 'sira', 1, jd);
assert.equal(PM.dayCoins([pj1, pj2], jd), 0, '9 sıra henüz jeton vermez');
PM.logWork(pj2, 'sira', 1, jd);
assert.equal(PM.dayCoins([pj1, pj2], jd), 5, '10. sıra başka projede de olsa sayılır');
PM.logWork(pj1, 'parca', 1, jd); PM.logWork(pj1, 'adim', 1, jd);
assert.equal(PM.dayCoins([pj1, pj2], jd), 10);
PM.logWork(pj2, 'sira', -1, jd);
assert.equal(PM.dayCoins([pj1, pj2], jd), 5, 'geri alınca jeton da düşer');
assert.equal(PM.dayCoins([pj1, pj2], '2026-12-05'), 0, 'başka günün kaydı sayılmaz');
PM.logWork(pj1, 'parca', 50, jd);
assert.equal(PM.dayCoins([pj1, pj2], jd), PM.WORK_CAP, 'günlük üst sınır');

// Üç adımlı sıra: başladım, bitirdim, saydım; sadece üçüncüsü ilerletir
const adim = { row: 4 };
assert.deepEqual([PM.rowStep(adim), adim.step, PM.rowStep(adim), adim.step, PM.rowStep(adim), adim.step], [false, 1, false, 2, true, 0]);
assert.equal(PM.rowStep({}), false, 'eski kayıtta step yok');


// Sekme içinde taşıma: küçük harfler bir sekmede, büyükler ötekinde; büyükler yerinde kalır.
const low = x => x === x.toLowerCase();
const m = ['a', 'B', 'c', 'D', 'e'];
assert.equal(PM.moveWithin(m, 'c', -1, low), true); assert.deepEqual(m, ['c', 'B', 'a', 'D', 'e']);
assert.equal(PM.moveWithin(m, 'e', 'top', low), true); assert.deepEqual(m, ['e', 'B', 'c', 'D', 'a']);
assert.equal(PM.moveWithin(m, 'a', 1, low), false, 'sekmenin en alttaki aşağı gitmez');
assert.equal(PM.moveWithin(m, 'B', 1, low), false, 'başka sekmedeki öğe taşınmaz');
console.log('Tüm testler geçti');
