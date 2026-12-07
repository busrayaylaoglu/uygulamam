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

// Zorluk: Kolay ×0.5, Orta (varsayılan) ×1, Zor ×2, Çok zor ×3
assert.equal(HM.coinsOf({ period: 'day' }), 10);
assert.equal(HM.coinsOf({ period: 'day', lvl: 0 }), 5);
assert.equal(HM.coinsOf({ period: 'week', lvl: 3 }), 120);
const L = { tasks: [{ id: 'z', period: 'day', lvl: 2, done: null }], areas: [], full: [], coins: 0, xp: 0, hist: [] };
HM.toggle(L, L.tasks[0], T);
assert.equal(L.coins, 20);
L.tasks[0].lvl = 0; // sonradan kolaylaştırılsa da geri alınca kazanılan kadar geri gider
HM.toggle(L, L.tasks[0], T);
assert.equal(L.coins, 0);

// Takvim: haftanın belli günleri ve N günde bir (4 Aralık 2026 cuma = 5)
assert.equal(HM.wd('2026-12-04'), 5);
assert.equal(HM.wd('2026-12-06'), 7);
const D = { tasks: [], areas: [], full: [], coins: 0, xp: 0, hist: [] };
const pzt = { id: 'p', period: 'day', days: [1, 3], done: null }, cum = { id: 'c', period: 'day', days: [5], done: null };
assert.equal(HM.nextDue(D, pzt, T), '2026-12-07', 'cuma: sıradaki pazartesi');
assert.equal(HM.dueToday(D, cum, T), true);
const uc = { id: 'u', period: 'day', every: 3, done: null };
assert.equal(HM.dueToday(D, uc, T), true, 'hiç yapılmadıysa bugün');
D.tasks.push(pzt, uc);
HM.toggle(D, uc, T);
assert.deepEqual(D.full, ['2026-12-04'], 'pazartesi görevi bugün sayılmaz');
const T1 = T + 86400e3, T3 = T + 3 * 86400e3;
assert.equal(HM.dueToday(D, uc, T1), false);
assert.equal(HM.nextDue(D, uc, T1), '2026-12-07', 'son yapıldığı günden 3 gün sonra');
assert.equal(HM.dueToday(D, uc, T3), true);
HM.syncFull(D, T1);
assert.ok(D.full.includes('2026-12-05'), 'hiçbir görevin günü değilse dinlenme günü tam sayılır');
HM.syncFull(D, T3);
assert.ok(!D.full.includes('2026-12-07'), 'pazartesi iki görev de bekliyor');
assert.equal(HM.freqLabel(pzt), 'Pzt, Çar');
assert.equal(HM.freqLabel(uc), '3 günde bir');
const ar = { areas: [{ id: 'x' }], tasks: [{ id: 'q', area: 'x', period: 'day', days: [1], done: null }, { id: 'r', area: 'x', period: 'day', done: null }], hist: [] };
assert.equal(HM.areaProgress(ar, 'x', T).total, 1, 'günü olmayan görev alan ilerlemesine sayılmaz');

// Adımlar: her adım jetonun payını alır, son adım görevi bitirir
const A = { tasks: [], areas: [], full: [], coins: 0, xp: 0, hist: [] };
const ev = { id: 'ev', title: 'Ev temizliği', period: 'week', lvl: 1, done: null, steps: [{ id: 's1', name: 'Topla', day: 1 }, { id: 's2', name: 'Sil' }, { id: 's3', name: 'Süpür', day: 5 }] };
A.tasks.push(ev);
assert.deepEqual([0, 1, 2].map(i => HM.share(ev, i)), [14, 13, 13], 'toplam 40');
assert.equal(HM.toggleStep(A, ev, 's2', T), true);
assert.equal(A.coins, 13);
assert.equal(HM.isDone(ev, T), false);
assert.deepEqual(HM.stepsToday(A, T).map(x => x.st.id), ['s1', 's3'], 'cuma: pazartesi adımı gecikmiş, cuma adımı bugün');
assert.equal(HM.stepsToday(A, T)[0].late, true);
HM.toggleStep(A, ev, 's1', T);
HM.toggleStep(A, ev, 's3', T);
assert.equal(HM.isDone(ev, T), true, 'son adımla görev biter');
assert.equal(A.coins, 40);
assert.deepEqual(HM.stepsToday(A, T).map(x => x.st.id), ['s3'], 'bugünün adımı bitince de görünür, gecikmiş olan gider');
assert.equal(HM.jobs(A.hist).length, 1, 'adımlar ayrı iş sayılmaz');
assert.equal(HM.histTitle(A.tasks, A.hist[0]), 'Ev temizliği › Sil');
HM.toggleStep(A, ev, 's1', T);
assert.equal(HM.isDone(ev, T), false, 'bir adım geri alınınca görev de geri alınır');
assert.equal(A.coins, 26);
assert.equal(HM.jobs(A.hist).length, 0);
HM.toggle(A, ev, T);
assert.equal(A.coins, 40, 'ana kutu kalan adımları bitirir');
HM.toggle(A, ev, T);
assert.equal(A.coins, 0, 'ana kutu geri alınca bütün adımlar geri gider');
assert.deepEqual(A.hist, []);
HM.toggleStep(A, ev, 's1', T);
assert.equal(HM.stepDone(ev, 's1', T + 7 * 86400e3), false, 'yeni haftada adımlar sıfırlanır');

// N haftada bir / N ayda bir: son yapıldığı haftadan (aydan) sayılır; jetonu haftalık (aylık) kadar
const row = (t, d) => ({ d, ts: 0, t, a: '', p: '', c: 0 });
const W = { tasks: [], areas: [], full: [], coins: 0, xp: 0, hist: [] };
const h6 = { id: 'h6', period: 'week', every: 6, done: null, steps: [{ id: 'a', name: 'Adım', day: 1 }] };
const a6 = { id: 'a6', period: 'month', every: 6, done: null };
W.tasks.push(h6, a6);
assert.equal(HM.dueToday(W, h6, T) && HM.dueToday(W, a6, T), true, 'hiç yapılmadıysa bu dönem');
W.hist.push(row('h6', '2026-11-10'), row('a6', '2026-09-10'));
assert.equal(HM.nextDue(W, h6, T), '2026-12-21', '9 Kasım haftasından 6 hafta sonra');
assert.equal(HM.nextDue(W, a6, T), '2027-03-01', 'eylülden 6 ay sonra, yıl döner');
assert.deepEqual(HM.stepsToday(W, T), [], 'sırası gelmeyen haftanın adımı bugün görünmez');
W.hist = [row('h6', '2026-10-20'), row('a6', '2026-06-03')];
assert.equal(HM.dueToday(W, h6, T), true, '19 Ekim haftasından 6 hafta sonra bu hafta');
assert.equal(HM.dueToday(W, a6, T), true, 'haziran + 6 = aralık');
assert.equal(HM.freqLabel(h6), '6 haftada bir');
assert.equal(HM.freqLabel(a6), '6 ayda bir');
assert.equal(HM.freqLabel({ period: 'month' }), 'aylık');
assert.equal(HM.coinsOf(a6), HM.COINS.month, '6 ayda bir de aylık kadar');

// Ödül fiyatları bir kez 10 ile çarpılır, bakiye de (kazanılanın değeri değişmesin)
const E = { coins: 35, rewards: [{ cost: 80 }] };
assert.equal(HM.priceX10(E), true);
assert.deepEqual([E.coins, E.rewards[0].cost], [350, 800]);
assert.equal(HM.priceX10(E), false, 'ikinci kez çarpılmaz');
assert.equal(HM.seed().p10, 1, 'yeni kayıt zaten yeni fiyatlarla başlar');

console.log('Tüm testler geçti');
