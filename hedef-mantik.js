// Hedefler modülünün saf mantığı. Tarayıcıda window.HM olur, Node'da test için module.exports.
(function (g) {
  const DAY_START_H = 5; // gün 05:00'te değişir (Odak ve Hafıza ile aynı kural)
  const KEY = 'hedefler-v1';
  const COINS = { day: 10, week: 40, month: 150, once: 20 };
  const TITLES = ['Çırak', 'Kalfa', 'Usta', 'Üstat', 'Bilge', 'Efsane'];

  const pad = n => String(n).padStart(2, '0');
  const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function dayKey(t) { return fmt(new Date((t === undefined ? Date.now() : +t) - DAY_START_H * 3600e3)); }
  function shiftDay(k, n) { const d = new Date(k + 'T12:00:00'); d.setDate(d.getDate() + n); return fmt(d); }
  function weekOf(k) { const d = new Date(k + 'T12:00:00'); return shiftDay(k, -((d.getDay() + 6) % 7)); } // haftanın pazartesisi
  // Dönem anahtarı: gün "2026-12-04", hafta "H" + pazartesi, ay "2026-12", tek seferlik "tek".
  const keyOfDay = (p, k) => p === 'day' ? k : p === 'week' ? 'H' + weekOf(k) : p === 'month' ? k.slice(0, 7) : 'tek';
  function periodKey(p, t) { return keyOfDay(p, dayKey(t)); }
  const isDone = (task, t) => task.done === periodKey(task.period, t);

  // Seri: bütün günlük hedeflerin bittiği ardışık günler. Her hafta bir eksik gün (joker) seriyi bozmaz.
  // Bugün henüz bitmediyse seri dünden sayılır, bozulmaz.
  function streak(full, today) {
    const set = new Set(full);
    if (!set.size) return 0;
    const first = [...set].sort()[0];
    let d = set.has(today) ? today : shiftDay(today, -1), n = 0;
    const joker = new Set();
    while (d >= first) {
      if (set.has(d)) n++;
      else { const w = weekOf(d); if (joker.has(w)) break; joker.add(w); }
      d = shiftDay(d, -1);
    }
    return n;
  }

  // Seviye n'in başlangıcı 50·n·(n-1) puan: 0, 100, 300, 600, 1000…
  function level(xp) {
    let n = 1;
    while (50 * n * (n + 1) <= xp) n++;
    return { n, title: TITLES[Math.min(n - 1, TITLES.length - 1)], from: 50 * n * (n - 1), to: 50 * n * (n + 1) };
  }

  // Seri ödülü: seri 7 güne ulaşınca 25, 30 güne ulaşınca 100 jeton. Aradaki günler bonus vermez.
  const STREAK_BONUS = [[7, 25], [30, 100]];
  const streakBonus = n => STREAK_BONUS.reduce((s, [d, c]) => s + (n >= d ? c : 0), 0);

  // Bugünün bütün günlük hedefleri bittiyse bugünü "tam gün" say; değilse çıkar. Geçmiş günler değişmez.
  // Seri eşiği geçilirse ödül eklenir; bugün tam gün olmaktan çıkarsa geri alınır. Verilen ödülü döndürür.
  function syncFull(S, t) {
    const k = dayKey(t), daily = S.tasks.filter(x => x.period === 'day');
    const b0 = streakBonus(streak(S.full, k));
    S.full = S.full.filter(d => d !== k);
    if (daily.length && daily.every(x => isDone(x, t))) S.full.push(k);
    const b = streakBonus(streak(S.full, k)) - b0;
    S.coins += b; S.xp += b;
    return b;
  }

  // Tamamla / geri al. Geri alınca jeton da geri gider, böylece aç-kapa ile jeton kasılamaz.
  // Her tamamlama geçmişe bir satır yazar (takvim, rozetler ve kasaba bundan beslenir); geri alınca satır silinir.
  function toggle(S, task, t) {
    const c = COINS[task.period];
    S.hist = S.hist || [];
    if (isDone(task, t)) {
      task.done = null; S.coins -= c; S.xp -= c;
      const i = S.hist.map(h => h.t).lastIndexOf(task.id);
      if (i >= 0) S.hist.splice(i, 1);
    } else {
      task.done = periodKey(task.period, t); S.coins += c; S.xp += c;
      const ts = t === undefined ? Date.now() : +t;
      S.hist.push({ d: dayKey(ts), ts, t: task.id, a: task.area || '', p: task.period, c });
    }
    syncFull(S, t);
    return isDone(task, t);
  }

  // Sayfa hedefi: Kitap okuma alanındaki tekrarlı hedefin adındaki sayfa sayısı ("Günde 10 sayfa oku" → 10), yoksa 0.
  function goalPages(S, task) {
    if (task.period === 'once' || !S.areas.some(a => a.id === task.area && a.key === 'kitap')) return 0;
    const m = /(\d+)\s*sayfa/i.exec(task.title);
    return m ? +m[1] : 0;
  }
  // Dönemde (gün, hafta, ay) bütün kitaplara girilen sayfa. Kitap günlüğü: [{ d: gün, n }].
  function readPages(books, period, t) {
    const k = periodKey(period, t);
    return books.reduce((s, b) => s + b.log.reduce((x, e) => x + (keyOfDay(period, e.d) === k ? e.n : 0), 0), 0);
  }
  // Sayfa hedefi elle değil okunan sayfayla işaretlenir: dönemin sayfası hedefe yetince tamamlanır,
  // sayfa geri alınıp hedefin altına düşünce geri alınır (jetonuyla). Durumu değişen hedefleri döndürür.
  function syncPages(S, books, t) {
    const ch = S.tasks.filter(x => { const p = goalPages(S, x); return p && (readPages(books, x.period, t) >= p) !== isDone(x, t); });
    ch.forEach(x => toggle(S, x, t));
    return ch;
  }

  // Tarihli işler için kısa etiket: "Bugün", "Yarın", "Gecikti · 03.12" ya da "07.12".
  const dm = k => k.slice(8) + '.' + k.slice(5, 7);
  function dueLabel(due, today) {
    today = today || dayKey();
    return due < today ? 'Gecikti · ' + dm(due) : due === today ? 'Bugün' : due === shiftDay(today, 1) ? 'Yarın' : dm(due);
  }

  function areaPath(S, id) {
    const a = S.areas.find(x => x.id === id);
    if (!a) return 'Alansız';
    const p = a.parent && S.areas.find(x => x.id === a.parent);
    return p ? p.name + ' › ' + a.name : a.name;
  }

  // Alanın (ve alt bölümlerinin) tekrarlı hedeflerinden kaçı bu dönem bitti. Tek seferlik işler sayılmaz.
  function areaProgress(S, id, t) {
    const ids = new Set([id, ...S.areas.filter(a => a.parent === id).map(a => a.id)]);
    const ts = S.tasks.filter(x => ids.has(x.area) && x.period !== 'once');
    return { done: ts.filter(x => isDone(x, t)).length, total: ts.length };
  }

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function seed() {
    const a = (name, parent) => ({ id: uid(), name, parent: parent || null });
    const ev = a('Ev'), is = a('İş'), hobi = a('Hobi'), kisisel = a('Kişisel');
    return {
      v: 1, coins: 0, xp: 0, full: [], log: [], hist: [], deco: [], kitapAdded: true,
      areas: [ev, a('Mutfak', ev.id), a('Banyo', ev.id), a('Yatak odası', ev.id), a('Salon', ev.id), is, hobi, kisisel,
        Object.assign(a('Kitap okuma', kisisel.id), { key: 'kitap' })],
      tasks: [],
      rewards: [
        { id: uid(), name: 'Bir bölüm dizi', cost: 50 },
        { id: uid(), name: 'Kahve keyfi', cost: 80 },
        { id: uid(), name: 'Yeni ip ya da kumaş', cost: 500 }
      ]
    };
  }
  // Kişisel ev ve içinde Kitap okuma odası (key: 'kitap', okunan sayfalar bu odaya yazılır). Bir kez eklenir;
  // kullanıcı silerse geri gelmez. "Kişisel" adlı bir ana alan zaten varsa oda onun içine açılır.
  function addKitap(S) {
    if (S.kitapAdded) return false;
    S.kitapAdded = true;
    if (S.areas.some(a => a.key === 'kitap')) return true;
    let k = S.areas.find(a => !a.parent && a.name.toLocaleLowerCase('tr') === 'kişisel');
    if (!k) S.areas.push(k = { id: uid(), name: 'Kişisel', parent: null });
    S.areas.push({ id: uid(), name: 'Kitap okuma', parent: k.id, key: 'kitap' });
    return true;
  }
  // Geçmiş satırının adı: hedefin adı, okuma günüyse sayfa sayısı.
  const histTitle = (tasks, h) => h.p === 'kitap' ? `Kitap: ${h.n} sayfa okundu` : (tasks.find(t => t.id === h.t) || { title: 'silinmiş iş' }).title;

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.tasks) && Array.isArray(r.areas)) {
        const S = Object.assign({ coins: 0, xp: 0, full: [], rewards: [], log: [], hist: [], deco: [] }, r);
        // Yeni odanın id'si sayfalar arasında aynı kalsın diye hemen kaydedilir.
        if (addKitap(S)) try { save(S); } catch (e) { /* yer yoksa bir sonraki kayıtta yazılır */ }
        return S;
      }
    } catch (e) { /* bozuk kayıt: aşağıda yeni başlar */ }
    return seed();
  }
  function save(S) { localStorage.setItem(KEY, JSON.stringify(S)); }

  const HM = { COINS, dayKey, shiftDay, weekOf, periodKey, isDone, streak, level, STREAK_BONUS, streakBonus, syncFull, toggle, goalPages, readPages, syncPages, dm, dueLabel, areaPath, areaProgress, uid, esc, addKitap, histTitle, seed, load, save };
  g.HM = HM;
  if (typeof module !== 'undefined') module.exports = HM;
})(typeof window !== 'undefined' ? window : globalThis);
