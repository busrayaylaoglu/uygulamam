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
// Projeyi metinden kur: uygulama belgesindeki cevap biçimi, kod blokları ve ** kalın yazıyla.
const kayit = `**PROJE**
Tür: Örgü (şiş)
Şablon: Kazak
Proje adı: Eşime Kazak
Malzemeler: 5 yumak Alize Lanagold
4,5 numara şiş
Nerede kaldım: …

PROJE KARTI
- Kütüphane kaydı: 011 - Eşime Kazak
- Örnek kare (10 cm: ilmek × sıra): 22 × 30
- (eklenecek yeni alan) Renk planı: kollar gri
- Tarif kaynağı: …

PARÇA × AŞAMA TABLOSU "Parçalar"
Sütunlar: (şablondakiler) + eklenecek: Yıkandı
Satırlar (Toplu ekle'ye yapıştır):
\`\`\`
Ön · 96 ilmek
Arka
Kol ×2 · verev
\`\`\`

SIRA SAYACI "Ön beden"  (parçaya bağla: Ön)
Başlangıç ilmeği: 96
Bölüm 1: Lastik · 1–20 · Hep aynı · not: "2 düz 2 ters"
Bölüm 2: Gövde · 21–90 · düz/ters ilk düz · Eksilt 2 ilmek, 10 sırada bir, 4 kez, ilk 31. sıra
Bölüm 3: Kol oyuntusu · 91–120 · düz/ters ilk düz · başlangıç ilmeği 80
Bölüm 4: Taşan · 100–130 · hep aynı

TUR SAYACI "Kafa"  (parçaya bağla: Kafa) · Spiral: hayır
1: sihirli halkaya 6 sık (6)
2-3: 6 sık (6)
…

YAPILACAKLAR "Birleştirme"
  Omuzları birleştir
  Yakayı ör

ADET LİSTESİ "Ponponlar"
  Büyük ponpon · 2
  Küçük

BİR DAHAKİNE NOTLARI
- Kolu 1,5 cm kısalt

YAPILIS.MD'YE EKLENECEK SATIR
> **Uygulamada:** Eşime Kazak`;
const R = PM.parseRecord(kayit);
assert.deepEqual([R.tur, R.sablon, R.name, R.mat, R.note], ['Örgü (şiş)', 'Kazak', 'Eşime Kazak', '5 yumak Alize Lanagold\n4,5 numara şiş', '']);
assert.deepEqual(R.fields.map(f => f.name + '=' + f.v), ['Kütüphane kaydı=011 - Eşime Kazak', 'Örnek kare (10 cm: ilmek × sıra)=22 × 30', 'Renk planı=kollar gri', 'Tarif kaynağı='],
  'parantez içindeki ":" alan adını bölmez, "…" boş değer');
assert.deepEqual(R.notes, ['Kolu 1,5 cm kısalt']);
assert.deepEqual(R.blocks.map(b => b.type + ':' + b.title), ['tablo:Parçalar', 'sayac:Ön beden', 'tur:Kafa', 'liste:Birleştirme', 'adet:Ponponlar']);
const [rTb, rSc, rTr, rLs, rAd] = R.blocks;
assert.deepEqual(rTb.cols, ['Yıkandı']);
assert.deepEqual(rTb.rows, [{ name: 'Ön', note: '96 ilmek' }, { name: 'Arka', note: '' }, { name: 'Kol ×2', note: 'verev' }]);
assert.equal(rSc.part, 'Ön'); assert.equal(rSc.base, 96);
assert.deepEqual(rSc.sections[0], { name: 'Lastik', start: 1, end: 20, pattern: 'same', every: 0, rep: 1, notes: ['2 düz 2 ters'] });
assert.deepEqual(rSc.sections[1], { name: 'Gövde', start: 21, end: 90, pattern: 'duz', every: 10, by: -2, incFrom: 31, incTo: 61 });
assert.deepEqual(rSc.sections[2], { name: 'Kol oyuntusu', start: 91, end: 120, pattern: 'duz', every: 0, base: 80 });
assert.equal(rSc.sections.length, 3, 'çakışan bölüm atlanır');
assert.equal(R.warn.length, 1); assert.match(R.warn[0], /Taşan.*çakışıyor/);
assert.equal(rTr.spiral, false); assert.deepEqual(rTr.rounds.map(x => x.n), [6, 6, 6]);
assert.deepEqual(rLs.items.map(x => x.name), ['Omuzları birleştir', 'Yakayı ör']);
assert.deepEqual(rAd.items, [{ name: 'Büyük ponpon', n: 2 }, { name: 'Küçük', n: 1 }]);
assert.deepEqual(PM.parseSec('Bölüm 1: Kol · 10–5 · hep aynı'), { err: 'Kol: sıralar 1–5000 arasında olmalı' });
assert.match(PM.parseSec('Gövde · 1–20 · düz/ters · Artır 2 ilmek, 10 sırada bir, 5 kez').err, /sığmıyor/);
assert.equal(PM.parseSec('Gövde · 1–20 · ters/düz ilk ters · not: a / b').rep, 2);

// Şablona uygulama: aynı adlı kutu doldurulur, kart alanı varsa değeri yazılır yoksa eklenir, sayaç parçaya bağlanır.
let n = 0; const id = () => 'i' + n++;
const Bk = {
  tablo: t => ({ id: id(), type: 'tablo', title: t || 'Parçalar', cols: [], rows: [] }), sayac: t => ({ id: id(), type: 'sayac', title: t || 'Sıra sayacı', row: 1, base: 0, sections: [] }),
  tur: t => ({ id: id(), type: 'tur', title: t || 'Tur sayacı', row: 1, spiral: true, rounds: [] }), liste: t => ({ id: id(), type: 'liste', title: t || 'Yapılacaklar', items: [] }),
  adet: t => ({ id: id(), type: 'adet', title: t || 'Adet listesi', items: [] }), kart: t => ({ id: id(), type: 'kart', title: t || 'Proje kartı', fields: [] }),
  notlar: t => ({ id: id(), type: 'notlar', title: t || 'Bir dahakine notları', notes: [] })
};
const bl = [{ ...Bk.tablo('Kesim ve dikiş'), cols: [{ id: 'c1', name: 'Örüldü' }, { id: 'c2', name: 'yıkandı' }], rows: [{ id: 'r0', name: 'Eski', note: '', done: [], na: [] }] },
  { ...Bk.liste('Birleştirme'), items: [{ id: 'x', name: 'Eski adım', done: false }] },
  { ...Bk.kart(), fields: [{ id: 'f1', name: 'Kütüphane kaydı', v: '' }] }];
const w = PM.applyRecord(bl, R, Bk, id);
assert.equal(bl[0].title, 'Parçalar', 'adı tutmayan şablon tablosu kullanılır, adı kayıttaki olur');
assert.deepEqual(bl[0].cols.map(c => c.name), ['Örüldü', 'yıkandı'], 'var olan sütun büyük/küçük harf farkıyla tekrar eklenmez');
assert.deepEqual(bl[0].rows.map(r => r.name), ['Ön', 'Arka', 'Kol ×2'], 'kayıttaki satırlar şablonunkilerin yerine geçer');
assert.deepEqual(bl[1].items.map(i => i.name), ['Omuzları birleştir', 'Yakayı ör']);
assert.equal(bl[2].fields[0].v, '011 - Eşime Kazak'); assert.equal(bl[2].fields.length, 4);
const sb = bl.find(b => b.title === 'Ön beden');
assert.equal(sb.part, bl[0].id + '/' + bl[0].rows[0].id); assert.equal(sb.sections.length, 3); assert.ok(sb.sections.every(s => s.id));
assert.equal(bl.find(b => b.title === 'Kafa').part, undefined);
assert.equal(w.length, 1); assert.match(w[0], /Kafa.*bulunamadı/);
assert.equal(bl.find(b => b.type === 'notlar').notes[0].text, 'Kolu 1,5 cm kısalt', 'not kutusu yoksa açılır');
assert.ok(bl.find(b => b.title === 'Ponponlar'));
const bos = []; PM.applyRecord(bos, PM.parseRecord('PROJE\nProje adı: X\nPARÇA × AŞAMA TABLOSU "Kesim"\nSütunlar: Kesildi, Dikildi\nÖn'), { ...Bk, tablo: t => ({ ...Bk.tablo(t), cols: [{ id: 'v', name: 'Bitti' }] }) }, id);
assert.deepEqual(bos[0].cols.map(c => c.name), ['Kesildi', 'Dikildi'], 'şablonsuz yeni tabloda varsayılan Bitti sütunu kalmaz');

// Biten işler: tablo hücre durumu, sayacın şu anki sırası, yapılmış adım
assert.deepEqual(PM.parseLines('Sol kol · 48 ilmek · Örüldü ✓, Bloklandı ✓\nSağ kol · Örüldü ✓, Yıkandı —\nÖn · a, b', 'tablo'), [
  { name: 'Sol kol', note: '48 ilmek', cells: [['Örüldü', '✓'], ['Bloklandı', '✓']] },
  { name: 'Sağ kol', note: '', cells: [['Örüldü', '✓'], ['Yıkandı', '—']] },
  { name: 'Ön', note: 'a, b' }]);
assert.deepEqual(PM.parseLines('✓ Omuzları birleştir\nKolları tak ✓\nYakayı ör', 'liste'), [{ name: 'Omuzları birleştir', done: true }, { name: 'Kolları tak', done: true }, { name: 'Yakayı ör' }]);
const yarim = PM.parseRecord(`PROJE\nProje adı: Y\nPARÇA × AŞAMA TABLOSU "Parçalar"\nSütunlar: Örüldü, Bloklandı\nSol kol · Örüldü ✓, Bloklandı —, Uçtu ✓\nSağ kol
SIRA SAYACI "Sağ kol"  (parçaya bağla: Sağ kol)\nŞu anki sıra: 66\nBölüm 1: Gövde · 1–90 · hep aynı
TUR SAYACI "Kafa"\nŞu anki tur: 9\n1: 6 sık (6)\n2: 12 (12)\nYAPILACAKLAR "Birleştirme"\n✓ Omuzlar\nYaka`);
assert.equal(yarim.blocks[1].row, 66); assert.equal(yarim.blocks[2].rounds.length, 2, '"Şu anki tur" tur sayılmaz');
const yb = []; const yw = PM.applyRecord(yb, yarim, Bk, id);
assert.deepEqual([yb[0].rows[0].done, yb[0].rows[0].na], [[yb[0].cols[0].id], [yb[0].cols[1].id]]);
assert.equal(yw.length, 1); assert.match(yw[0], /Uçtu.*sütunu yok/);
assert.equal(yb[1].row, 66); assert.equal(yb[2].row, 3, 'şu anki tur tur sayısını en çok 1 aşar');
assert.deepEqual(yb[3].items.map(x => x.done), [true, false]);

// Var olan projeye metinden ekle: hiçbir kutunun üstüne yazılmaz, parça var olan tabloda bulunur.
const proj = [{ ...Bk.tablo('Parçalar'), rows: [{ id: 'sk', name: 'Sağ kol', note: '', done: [], na: [] }] }, { ...Bk.sayac('Sağ kol'), sections: [{ id: 'eski' }] }];
const ek = []; PM.applyRecord(ek, PM.parseRecord('SIRA SAYACI "Sağ kol"  (parçaya bağla: Sağ kol)\nBölüm 1: Gövde · 1–90 · hep aynı'), Bk, id, proj);
assert.equal(ek.length, 1); assert.equal(ek[0].part, proj[0].id + '/sk'); assert.deepEqual(proj[1].sections, [{ id: 'eski' }]);
// Motif: papatya kare metinden okunur, tur sonları 12 / 12 / 48 / 60 çıkar, yazıya çevrilip geri okununca aynı kalır.
const papatya = `MOTİF "Papatya kare"
Tığ no: 4 mm
Kaynak: https://ornek.com/papatya
Bitmiş boy: …
Örülen adet: 2
Şu anki tur: 3
Tur 1: Sarı · başlangıç 3 zincir · 12 trabzan halkaya · kaydırma ilmekle kapat · tur sonu 12
Tur 2: Beyaz · başlangıç 4 zincir · 12 kez: 1 yaprak (3 çift trabzan birlikte) tek ilmeğe + 1 zincir · kaydırma ilmekle kapat
Tur 3: Zemin #b79bd6 · başlangıç 3 zincir · 4 kez: 3 trabzan boşluğa (köşe) + 2 zincir (köşe) + 3 trabzan aynı yere (köşe) + 3 trabzan boşluğa + 3 trabzan boşluğa · kaydırma ilmekle kapat
Tur 4: 4 kez: 3 trabzan boşluğa (köşe) + 2 zincir (köşe) + 3 trabzan aynı yere (köşe) + 3 trabzan boşluğa + 3 trabzan boşluğa + 3 trabzan boşluğa · not: kenar turu sonra`;
const mR = PM.parseRecord(papatya), mB = []; assert.deepEqual(mR.warn, []);
const Bm = { ...Bk, motif: t => ({ id: id(), type: 'motif', title: t || 'Motifler', motifs: [] }) };
PM.applyRecord(mB, mR, Bm, id);
const pap = mB[0].motifs[0];
assert.deepEqual([pap.name, pap.hook, pap.src, pap.size, pap.done, pap.row], ['Papatya kare', '4 mm', 'https://ornek.com/papatya', '', 2, 3]);
assert.deepEqual(pap.rounds.map(PM.roundN), [12, 12, 48, 60]);
assert.deepEqual(pap.rounds.map(r => r.color), ['#f2c230', '#ffffff', '#b79bd6', '#b79bd6'], 'renk adı bilinir, yazılmazsa önceki sürer');
assert.equal(pap.rounds[3].text, 'kenar turu sonra');
for (const r of pap.rounds) { const { r: b, bad } = PM.parseRound(PM.roundText(r)); assert.equal(bad, false); assert.deepEqual([b.items, b.rep, b.ch, b.ss], [r.items, r.rep, r.ch, r.ss]); }
PM.applyRecord([], PM.parseRecord('MOTİF "İkinci"\nTur 1: Mavi · 6 sık iğne halkaya'), Bm, id, mB);
assert.deepEqual(mB[0].motifs.map(m => m.name), ['Papatya kare', 'İkinci'], 'motif var olan Motifler kutusuna eklenir');
const kotu = PM.parseRecord('MOTİF "X"\nTur 1: Sarı · 5 uçan ilmek\nsaçma');
assert.equal(kotu.warn.length, 2); assert.equal(kotu.blocks[0].rounds[0].text, '5 uçan ilmek', 'okunamayan kısım nota yazılır');
// Şema: köşeler, ayna, vurgu
assert.deepEqual(pap.rounds.map(r => PM.layRound(r).nCorner), [0, 0, 4, 4]);
const cz = PM.motifChart(pap, { cur: 3 }), ay = PM.motifChart(pap, { mir: true });
assert.equal(cz.match(/<g data-r/g).length, 4); assert.equal(cz.match(/opacity/g).length, 3, 'o anki tur dışındakiler soluk');
assert.ok(!/NaN|undefined|Infinity/.test(cz + ay)); assert.notEqual(PM.motifChart(pap), ay);
const num = s => [...s.matchAll(/<text x="(-?[\d.]+)" y="(-?[\d.]+)"/g)].map(m => [+m[1], +m[2]]);
assert.deepEqual(num(PM.motifChart(pap)).map(([x, y]) => [-x, y]), num(ay), 'ayna sadece sağı solu değiştirir');
assert.deepEqual(PM.chartKey(pap).map(x => x[1]), ['sihirli halka', 'zincir', 'trabzan', 'kaydırma ilmek', 'yaprak: 3 çift trabzan birlikte']);
assert.equal(PM.motifChart({ rounds: [] }), ''); assert.equal(PM.motifChart({ rounds: [{ items: [], rep: 1, text: 'kenar' }] }), '');
assert.ok(!/NaN/.test(PM.motifChart({ rounds: [PM.parseRound('Mavi · 6 zincir').r, PM.parseRound('4 kez: 3 trabzan boşluğa + 2 zincir (köşe)').r, PM.parseRound('40 sık iğne').r] })), 'sadece zincir, zincirden köşe, kareden sonra köşesiz tur');
// Yarım trabzan, fıstık, patlamış mısır, piko: okunur, geri yazılır, çizilir; piko ilmek sayılmaz.
const yeni = PM.parseRound('Mavi · 6 kez: 1 yarım trabzan boşluğa + 1 fıstık (4 yarım trabzan birlikte) tek ilmeğe + 1 patlamış mısır boşluğa + 1 piko (3 zincir) + 1 piko');
assert.equal(yeni.bad, false);
assert.deepEqual(yeni.r.items, [{ s: 'ht', n: 1, at: 'bosluk' }, { s: 'yf', n: 1, c: 4, at: 'tek' }, { s: 'yp', n: 1, c: 5, at: 'bosluk' }, { s: 'pk', n: 1, c: 3 }, { s: 'pk', n: 1, c: 3 }]);
assert.equal(PM.roundSum(yeni.r), 18); assert.deepEqual(PM.parseRound(PM.roundText(yeni.r)).r.items, yeni.r.items);
for (const t of ['1 yaprak boşluğa', '1 trabzan (3 zincir) boşluğa', '1 piko (12 zincir)', '1 piko boşlukta']) assert.equal(PM.parseRound('Mavi · ' + t).bad, true, t);
const ym = { rounds: [PM.parseRound('Sarı · 12 yarım trabzan halkaya').r, yeni.r, PM.parseRound('36 sık iğne').r] };
assert.ok(!/NaN|undefined/.test(PM.motifChart(ym)));
assert.deepEqual(PM.chartKey(ym).map(x => x[1]), ['sihirli halka', 'yarım trabzan', 'fıstık: 4 yarım trabzan birlikte', 'patlamış mısır: 5 trabzan', 'piko: 3 zincir', 'sık iğne']);
// Menekşe kare: ilmek atlama, alt turdaki ilmeğe uzun sık iğne, ayakları iki ayrı yere giren yaprak.
const menekse = PM.parseRecord(`MOTİF "Menekşe kare"
Tur 1: Sarı · 8 sık iğne halkaya · kaydırma ilmekle kapat
Tur 2: Lacivert · 4 kez: 5 trabzan tek ilmeğe + 4 zincir + 1 ilmek atla · kaydırma ilmekle kapat
Tur 3: Mavi · 4 kez: 1 sık iğne alt turdaki ilmeğe + 4 zincir + 1 trabzan + 2 çift trabzan tek ilmeğe + 3 çift trabzan tek ilmeğe + 2 çift trabzan tek ilmeğe + 1 trabzan + 4 zincir
Tur 4: Beyaz · 4 kez: 1 yaprak (2 trabzan birlikte) tek ilmeğe (köşe) + 2 zincir (köşe) + 1 yaprak (2 çift trabzan birlikte) aynı yere (köşe) + 2 zincir (köşe) + 1 yaprak (2 trabzan birlikte) aynı yere (köşe) + 6 zincir + 3 ilmek atla + 1 yaprak (2 trabzan birlikte) iki ayrı yere + 6 zincir + 3 ilmek atla
Tur 5: 4 kez: 1 sık iğne (köşe) + 22 sık iğne`);
assert.deepEqual(menekse.warn, []);
const mk = { rounds: menekse.blocks[0].rounds };
assert.deepEqual(mk.rounds.map(PM.roundN), [8, 20, 40, 16, 92], 'atlama sayılmaz');
assert.deepEqual(mk.rounds[1].items[2], { s: 'atl', n: 1 });
assert.deepEqual(mk.rounds[3].items[7], { s: 'yt', n: 1, c: 2, at: 'iki' });
for (const r of mk.rounds) assert.deepEqual(PM.parseRound(PM.roundText(r)).r.items, r.items, PM.roundText(r));
for (const t of ['1 trabzan iki ayrı yere', '1 patlamış mısır iki ayrı yere']) assert.equal(PM.parseRound('Mavi · ' + t).bad, true, t);
assert.deepEqual(PM.layRound(mk.rounds[1]).skip, [1, 3, 5, 7]);
const [, t2, t3, t4] = PM.layMotif(mk), near = (a, b) => Math.abs(a - b - Math.round(a - b)) < 1e-6;
const ilm = q => q.E.filter(e => !PM.isFree(e.i.s)), up = (q, e) => q.top(e.x);
// 2. tur atlanmayan sık iğnelere, 3. turun uzun ilmeği atlanana; 4. turun köşesi yaprağın 5. ilmeğinin, ayakları yaprağın son ve sonrakinin ilk ilmeğinin üstünde.
assert.ok(near(t2.base(0), up(t2.p, ilm(t2.p)[0])) && near(t2.base(2), up(t2.p, ilm(t2.p)[2])));
const y3 = ilm(t3), kose = ilm(t4)[0], ayr = ilm(t4).find(e => e.pl2 !== undefined), at3 = i => up(t3, y3[i]);
assert.ok(y3[0].alt && Math.abs(up(t3, y3[0]) - t2.base(t2.skip[0])) < .01, 'uzun ilmek atlanan ilmeğin hizasında');
const k = y3.findIndex(e => near(up(t3, e), t4.base(kose.pl)));
assert.equal(k % 10, 5, 'köşe yaprağın ortasında');
assert.ok(near(t4.base(ayr.pl), at3((k + 4) % 40)) && near(t4.base(ayr.pl2), at3((k + 6) % 40)), 'ayakların arasında uzun ilmek kalır');
assert.ok(near(t4.top(t4.mid(kose.pl)), 1 / 8) && near(t4.base(kose.pl), 1 / 8), 'köşe köşegende, altındaki ilmek de');
const mc = PM.motifChart(mk) + PM.motifChart(mk, { mir: true, cur: 4 });
assert.ok(!/NaN|undefined|Infinity/.test(mc));
assert.deepEqual(PM.chartKey(mk).map(x => x[1]).filter(l => /uzun|yaprak/.test(l)), ['uzun sık iğne (alt tura)', 'yaprak: 2 trabzan birlikte', 'yaprak: 2 çift trabzan birlikte']);
// ---------- Şemada her ilmek gerçekten girdiği yere bağlanır ----------
// Yaygın motif yapıları. Yeni bir motif için çizim kuralı değişirse eskilerin bozulmadığını bunlar gösterir; bozulan motifin yapısını (tarifini değil) buraya ekle.
const tarif = a => { const R = PM.parseRecord('MOTİF "x"\n' + a.map((l, i) => `Tur ${i + 1}: ${l.startsWith('not') ? '' : 'Mor · '}${l}`).join('\n')); assert.deepEqual(R.warn, [], a.join('\n')); return R.blocks[0].rounds; };
// Turun bir tekrarındaki yerler: sayı = alttaki tekrarın kaçıncı ilmeği, tepe = yelpazenin tepesindeki boşluk, ara = öteki boşluklar.
const yer = (rounds, no) => {
  const q = PM.layMotif({ rounds }).find(z => z.no === no), st = q.p.E.filter(e => !PM.isFree(e.i.s));
  return q.fit && q.L.slice(0, q.L.length / q.r.rep).map(z => { const y = q.fit.to[z.pl]; return y.k === 's' ? st.indexOf(y.e) % (st.length / q.p.r.rep) + 1 : y.tip ? 'tepe' : 'ara'; }).join(' ');
};
const aci = (x, y) => Math.atan2(y, x) * 180 / Math.PI, fark = (a, b) => Math.abs((a - b + 540) % 360 - 180);
// Çizimin kendisi. Her trabzan için: b dip, t tepe, uzak: dibin alttaki turun en yakın ilmek tepesine, zincirine ya da iki ilmeğin arasına uzaklığı.
// Sık iğne düz çizgilerden ayırt edilemez, örneklerde kullanılmaz.
const cizim = rounds => {
  const G = [...PM.motifChart({ rounds }).matchAll(/<g data-r="\d+"><path d="([^"]*)"/g)].map(([, d]) => ({
    st: [...d.matchAll(/M(\S+) ([^\sQ]+)Q\S+ \S+ (\S+) (-?[\d.]+)/g)].map(m => ({ b: [+m[1], +m[2]], t: [+m[3], +m[4]] })),
    zn: [...d.matchAll(/M(\S+) ([^\sA]+)A\S+ \S+ \S+ 1 1 (\S+) ([^\sA]+)A/g)].map(m => [(+m[1] + +m[3]) / 2, (+m[2] + +m[4]) / 2]) }));
  assert.equal(G.length, rounds.length);
  return G.slice(1).map((g, n) => {
    const p = [...G[n].st.map(z => z.t), ...G[n].zn].sort((a, b) => aci(...a) - aci(...b)), up = p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; });
    return g.st.map(z => ({ ...z, uzak: Math.min(...up.map(([x, y]) => Math.hypot(x - z.b[0], y - z.b[1]))) }));
  });
};
const saglam = (rounds, ad) => { for (const z of cizim(rounds).flat()) { assert.ok(z.uzak < 6.5, `${ad}: dip havada (${z.uzak.toFixed(1)})`); assert.ok(fark(aci(...z.b), aci(...z.t)) < 45, ad + ': ilmek motifin öbür yanına uzanıyor'); } };
const kose3 = '3 trabzan boşluğa (köşe) + 2 zincir (köşe) + 3 trabzan aynı yere (köşe)', kose2 = kose3.replace(/3 t/g, '2 t');
const yelpaze = ['16 trabzan halkaya', '8 kez: 2 trabzan tek ilmeğe + 2 zincir + 2 trabzan aynı yere + 1 ilmek atla', '8 kez: 3 trabzan boşluğa + 1 zincir + 3 trabzan aynı yere + 1 zincir'];
const kare = (yan, a = '') => `4 kez: ${kose2} + 3 trabzan + 1 trabzan boşluğa + ${a}2 yarım trabzan + 1 kaydırma ilmek boşluğa + 2 yarım trabzan + ${a}1 trabzan boşluğa + ${yan} trabzan`;
const ornek = {
  'granny': [['4 kez: 3 trabzan halkaya + 2 zincir (köşe)', `4 kez: ${kose3} + 1 zincir`, `4 kez: ${kose3} + 1 zincir + 3 trabzan boşluğa + 1 zincir`], ['ara', 'tepe ara']],
  'zincirsiz granny': [['12 trabzan halkaya', '12 kez: 1 trabzan + 1 zincir', `4 kez: ${kose3} + 3 trabzan boşluğa + 3 trabzan boşluğa`, `4 kez: ${kose3} + 3 trabzan boşluğa + 3 trabzan boşluğa + 3 trabzan boşluğa`], ['1', 'ara ara ara', 'tepe ara ara ara']],
  'dolu kare': [['4 kez: 3 trabzan halkaya + 2 zincir (köşe)', `4 kez: ${kose2} + 3 trabzan`, `4 kez: ${kose2} + 7 trabzan`], ['ara 1 2 3', 'tepe 3 4 5 6 7 1 2']],
  'kenardan başlayan kare': [['4 kez: 3 trabzan halkaya + 2 zincir (köşe)', `4 kez: ${kose2} + 3 trabzan`, `4 kez: 7 trabzan + ${kose2}`], ['ara 1 2 3', '3 4 5 6 7 1 2 tepe']],
  'başta atlama': [['24 trabzan halkaya', '12 kez: 1 trabzan + 2 trabzan tek ilmeğe', '12 kez: 1 ilmek atla + 2 trabzan + 1 zincir'], ['1 2', '2 3']],
  'zincirle başlayıp biten tur': [['6 kez: 1 zincir + 1 trabzan halkaya + 1 zincir', '6 kez: 3 trabzan boşluğa + 1 zincir'], ['ara']],
  'daire': [['12 trabzan halkaya', '12 kez: 2 trabzan tek ilmeğe', '12 kez: 1 trabzan + 2 trabzan tek ilmeğe', '12 kez: 2 trabzan + 2 trabzan tek ilmeğe'], ['1', '1 2', '1 2 3']],
  'yelpaze üstüne yelpaze': [[...yelpaze, '8 kez: 3 trabzan boşluğa + 2 zincir + 3 trabzan aynı yere + 3 zincir'], ['1', 'tepe', 'tepe']],
  'yelpazeden kareye': [[...yelpaze, kare(3, '1 ilmek atla + ')], ['1', 'tepe', 'tepe 4 5 6 ara 2 3 tepe 4 5 ara 1 2 3']],
  'çiçekten kareye': [['8 trabzan halkaya', '4 kez: 1 trabzan + 2 zincir + 7 çift trabzan tek ilmeğe + 2 zincir', '4 kez: 1 trabzan tek ilmeğe (köşe) + 3 zincir (köşe) + 1 trabzan aynı yere (köşe) + 4 zincir + 3 ilmek atla + 1 trabzan + 4 zincir + 3 ilmek atla'], ['1 2', '5 1']],
  'sekiz yaprak': [['16 trabzan halkaya', '8 kez: 1 yarım trabzan + 5 trabzan tek ilmeğe', `4 kez: ${kose2.replace('boşluğa', 'tek ilmeğe')} + 4 zincir + 5 ilmek atla + 1 trabzan + 4 zincir + 5 ilmek atla`], ['1 2', '4 4']],
  'yelpazenin ortası': [['8 trabzan halkaya', '8 kez: 5 trabzan tek ilmeğe', '8 kez: 2 ilmek atla + 1 trabzan + 5 zincir + 2 ilmek atla', '8 kez: 6 trabzan boşluğa'], ['1', '3', 'ara']],
  'ayakları iki yerde': [['24 trabzan halkaya', '12 kez: 1 yaprak (2 trabzan birlikte) iki ayrı yere + 3 zincir', '12 kez: 1 trabzan + 3 trabzan boşluğa'], ['1 2', '1 ara']],
  'zincir halka': [['6 zincir', '16 trabzan boşluğa', '8 kez: 2 trabzan tek ilmeğe + 1 zincir'], ['ara', '1']], // atlama yazılmamış, sayı tam bölünüyor
  'kaydırma ilmeğe girilmez': [['6 kez: 1 trabzan halkaya + 1 zincir', '6 kez: 1 kaydırma ilmek + 3 trabzan boşluğa', '18 trabzan'], ['1 ara', Array.from({ length: 18 }, (_, n) => [2, 3, 4][n % 3]).join(' ')]],
};
for (const [ad, [t, bek]] of Object.entries(ornek)) {
  const r = tarif(t);
  assert.deepEqual(bek.map((_, n) => yer(r, n + 2)), bek, ad); assert.deepEqual(PM.chartWarn({ rounds: r }).filter(Boolean), [], ad);
  saglam(r, ad);
}
saglam(pap.rounds.map(r => ({ ...r, ch: 0, color: '#7d55a8' })), 'papatya');
// Tek ilmeğe yapılan ilmeklerin dipleri o ilmekte toplanır, zincir halkaya yapılanlar halkanın çevresine dağılır; Afrika çiçeğinde uzun ilmek yaprakların arasından dümdüz iner.
const yedi = cizim(tarif(['8 trabzan halkaya', '8 kez: 7 çift trabzan tek ilmeğe']))[0].slice(0, 7).map(z => z.b); assert.ok(Math.hypot(yedi[0][0] - yedi[6][0], yedi[0][1] - yedi[6][1]) < 5.5);
const halka = cizim(tarif(['6 zincir', '16 trabzan boşluğa']))[0].map(z => aci(...z.b)).sort((a, b) => a - b);
assert.equal(halka.length, 16); assert.ok(halka.every((a, n) => fark(a, halka[(n + 1) % 16]) > 15));
const afrika = PM.motifChart({ rounds: tarif(['6 kez: 2 trabzan halkaya + 1 zincir', '6 kez: 2 trabzan boşluğa + 1 zincir + 2 trabzan aynı yere', '6 kez: 7 trabzan boşluğa', '6 kez: 7 sık iğne + 1 sık iğne alt turdaki ilmeğe']) });
const uzun = [...afrika.split('data-r="4"')[1].matchAll(/M(\S+) ([^\sL]+)L(\S+) (-?[\d.]+)/g)].map(z => z.slice(1).map(Number)).filter(([a, b, c, d]) => Math.hypot(a - c, b - d) > 25);
assert.equal(uzun.length, 6); assert.ok(uzun.every(([a, b, c, d]) => fark(aci(a, b), aci(c, d)) < 4), 'uzun ilmek eğik');
const ilk = [...PM.motifChart({ rounds: tarif(['4 kez: 1 trabzan alt turdaki ilmeğe']) }).matchAll(/M(\S+) ([^\sQ]+)Q\S+ \S+ (\S+) (-?[\d.]+)/g)].map(z => z.slice(1).map(Number));
assert.equal(ilk.length, 4); assert.ok(ilk.every(([a, b, c, d]) => fark(aci(a, b), aci(c, d)) < 4), 'altında tur olmayan uzun ilmek kendi yerinde durur');
// Alttaki turla tutmayan tur sessizce çizilmez, söylenir.
const uyari = a => PM.chartWarn({ rounds: tarif(a) }).filter(Boolean), dolu = n => [...ornek['dolu kare'][0].slice(0, 2), `4 kez: ${kose2} + ${n} trabzan`];
assert.deepEqual(PM.chartWarn(mk), ['', '', '', '', '5. tur alttaki turla tutmuyor: 92 ilmeğe giriyor; altta 16 ilmek ve 64 zincir var. İlmekleri eşit aralıkla çizildi.']);
assert.match(uyari(dolu(9))[0], /^3\. tur alttaki turla tutmuyor: 36 ilmeğe ve 4 boşluğa giriyor; altta 28 ilmek ve 4 boşluk var\./);
assert.match(uyari(dolu(5))[0], /^3\. turda 8 ilmek boşta kalıyor/);
assert.match(uyari([...yelpaze, kare(3)])[0], /^4\. turda 8 ilmek boşta kalıyor/, 'atlama nota yazılmış, satır olarak yok');
assert.match(uyari(['12 trabzan halkaya', '4 kez: 1 trabzan + 1 ilmek atla'])[0], /4 ilmeğe giriyor, 4 ilmek atlıyor; altta 12 ilmek var/);
assert.deepEqual(uyari(['6 zincir', '16 trabzan halkaya']), [], 'halkaya giren tur alttakiyle karşılaştırılmaz');
assert.deepEqual(uyari(['12 trabzan halkaya', 'not: yaprakları arkadan yap', '30 sık iğne']), [], 'aradaki turun ilmekleri girilmemiş');
console.log('Tüm testler geçti');
