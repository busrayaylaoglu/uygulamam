// Çalıştır: node hedef-mantik.test.js
const assert = require('node:assert/strict');
const HM = require('./hedef-mantik.js');

// Gün 05:00'te değişir
assert.equal(HM.dayKey(new Date(2026, 11, 4, 3, 0)), '2026-12-03');
assert.equal(HM.dayKey(new Date(2026, 11, 4, 5, 0)), '2026-12-04');
// Hafta pazartesi başlar (4 Aralık 2026 cuma)
assert.equal(HM.weekOf('2026-12-04'), '2026-11-30');
assert.equal(HM.weekOf('2026-12-06'), '2026-11-30');
assert.equal(HM.weekOf('2026-12-07'), '2026-12-07');
assert.equal(HM.periodKey('month', new Date(2026, 11, 1, 3, 0)), '2026-11'); // 1 Aralık 03:00 hâlâ kasım
// Ay sonu geçişi
assert.equal(HM.shiftDay('2026-12-31', 1), '2027-01-01');

// Seri
assert.equal(HM.streak([], '2026-12-04'), 0);
assert.equal(HM.streak(['2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-04'), 3, 'bugün bitmediyse dünden sayılır');
assert.equal(HM.streak(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04'), 4);
assert.equal(HM.streak(['2026-11-30', '2026-12-02', '2026-12-03'], '2026-12-03'), 3, 'haftada bir joker');
assert.equal(HM.streak(['2026-11-30', '2026-12-03'], '2026-12-03'), 1, 'aynı haftada ikinci eksik seriyi bozar');
assert.equal(HM.streak(['2026-11-28', '2026-11-29', '2026-12-01'], '2026-12-01'), 3, 'farklı haftalarda birer joker');

// Seviye
assert.equal(HM.level(0).n, 1);
assert.equal(HM.level(99).n, 1);
assert.equal(HM.level(100).n, 2);
assert.equal(HM.level(300).n, 3);
assert.equal(HM.level(100).title, 'Kalfa');

// Tamamla / geri al: jeton ve tam gün
const S = { tasks: [], areas: [], full: [], coins: 0, xp: 0 };
const t = new Date(2026, 11, 4, 12, 0).getTime();
const a = { id: 'a', period: 'day', done: null }, b = { id: 'b', period: 'week', done: null };
S.tasks.push(a, b);
assert.equal(HM.toggle(S, a, t), true);
assert.equal(S.coins, 10);
assert.deepEqual(S.full, ['2026-12-04']);
assert.equal(HM.toggle(S, b, t), true);
assert.equal(S.coins, 50);
assert.equal(HM.isDone(a, t + 86400e3), false, 'günlük iş ertesi gün sıfırlanır');
assert.equal(HM.isDone(b, t + 86400e3), true, 'haftalık iş hafta içinde kalır');
assert.equal(HM.toggle(S, a, t), false);
assert.equal(S.coins, 40);
assert.deepEqual(S.full, [], 'geri alınınca tam gün düşer');
assert.deepEqual(S.hist.map(h => h.t), ['b'], 'geri alınan işin geçmiş satırı silinir, diğeri kalır');
assert.equal(S.hist[0].d, '2026-12-04');
assert.equal(S.hist[0].c, 40);

// Seri ödülü: 7. günde +25, geri alınca geri gider, 8. gün yeniden vermez
const Z = { tasks: [{ id: 'g', period: 'day', done: null }], areas: [], coins: 0, xp: 0, hist: [],
  full: ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'] };
const g = Z.tasks[0];
HM.toggle(Z, g, t);
assert.equal(Z.coins, 10 + 25, '7. gün: hedef + seri ödülü');
assert.equal(HM.syncFull(Z, t), 0, 'ikinci kez senkronlamak ödülü tekrar vermez');
HM.toggle(Z, g, t);
assert.equal(Z.coins, 0, 'geri alınca ödül de geri gider');
HM.toggle(Z, g, t);
HM.toggle(Z, g, t + 86400e3);
assert.equal(Z.coins, 10 + 25 + 10, '8. gün sadece hedef jetonu');
assert.equal(HM.streakBonus(29), 25);
assert.equal(HM.streakBonus(30), 125);

// Tarihli işler
assert.equal(HM.dueLabel('2026-12-04', '2026-12-04'), 'Bugün');
assert.equal(HM.dueLabel('2026-12-05', '2026-12-04'), 'Yarın');
assert.equal(HM.dueLabel('2026-12-03', '2026-12-04'), 'Gecikti · 03.12');
assert.equal(HM.dueLabel('2027-01-01', '2026-12-31'), 'Yarın');
assert.equal(HM.dueLabel('2026-12-20', '2026-12-04'), '20.12');

// Sayfa hedefi: Kitaplarım'a girilen sayfalar dönemine göre sayılır (4 Aralık 2026 cuma, öğlen)
const T = new Date(2026, 11, 4, 12).getTime();
const books = [{ log: [{ d: '2026-12-04', n: 6 }, { d: '2026-11-30', n: 20 }, { d: '2026-11-29', n: 50 }] }, { log: [{ d: '2026-12-04', n: 3 }] }];
assert.equal(HM.readPages(books, 'day', T), 9);
assert.equal(HM.readPages(books, 'week', T), 29, 'pazar günü geçen haftaya sayılır');
assert.equal(HM.readPages(books, 'month', T), 9, 'kasım sayılmaz');
assert.equal(HM.readPages(books, 'day', new Date(2026, 11, 5, 3).getTime()), 9, 'gece 03:00 hâlâ 4 Aralık');
const P = { areas: [{ id: 'ka', key: 'kitap' }, { id: 'ev' }], coins: 0, xp: 0, full: [], hist: [],
  tasks: [{ id: 'k', title: '10 SAYFA KİTAP OKU', area: 'ka', period: 'day', done: null }, { id: 'e', title: 'Ders: 10 sayfa', area: 'ev', period: 'day', done: null }] };
assert.equal(HM.goalPages(P, P.tasks[0]), 10, 'adındaki sayfa sayısı hedef olur');
assert.equal(HM.goalPages(P, P.tasks[1]), 0, 'Kitap okuma alanında değilse sayfa hedefi değil');
assert.equal(HM.goalPages(P, { title: 'Kitap oku', area: 'ka', period: 'day' }), 0, 'sayısız hedef elle işaretlenir');
assert.equal(HM.goalPages(P, { title: '50 sayfa oku', area: 'ka', period: 'once' }), 0, 'tek seferlik işte sayfa sayılmaz');
assert.equal(HM.goalPages(P, { title: 'Haftada 100sayfa', area: 'ka', period: 'week' }), 100);
assert.deepEqual(HM.syncPages(P, books, T), [], '9 sayfa hedefe yetmez');
books[1].log.push({ d: '2026-12-04', n: 1 });
assert.deepEqual(HM.syncPages(P, books, T).map(x => x.id), ['k'], '10 sayfada kendiliğinden tamam');
assert.ok(HM.isDone(P.tasks[0], T));
assert.equal(P.coins, HM.COINS.day);
assert.equal(P.hist.length, 1);
assert.equal(HM.isDone(P.tasks[1], T), false, 'başka alandaki hedefe dokunulmaz');
assert.deepEqual(HM.syncPages(P, books, T), [], 'tamamken bir şey değişmez');
books[1].log.pop();
HM.syncPages(P, books, T);
assert.equal(HM.isDone(P.tasks[0], T), false, 'sayfa geri alınınca hedef de geri alınır');
assert.equal(P.coins, 0);
assert.equal(P.hist.length, 0);

console.log('Tüm testler geçti');
