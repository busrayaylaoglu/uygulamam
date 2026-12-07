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

  // Zorluk: Kolay ×0.5, Orta ×1, Zor ×2, Çok zor ×3. Eski görevlerde lvl yok, Orta sayılır.
  const LVL = ['Kolay', 'Orta', 'Zor', 'Çok zor'], MULT = [0.5, 1, 2, 3];
  const coinsOf = task => Math.round(COINS[task.period] * (MULT[task.lvl] || 1));
  // Adımlı görevde her adım jetonun payını alır; artan jeton ilk adımlara dağılır, toplam görevin jetonu kadar.
  const share = (task, i) => { const c = coinsOf(task), n = task.steps.length; return i < 0 ? 0 : Math.floor(c / n) + (i < c % n ? 1 : 0); };
  const hasSteps = task => !!(task.steps && task.steps.length);
  // Bu dönemde bitirilen adımlar. Dönem değişince (yeni gün, hafta, ay) liste boş sayılır.
  const stepIds = (task, t) => (task.sd && task.sd.k === periodKey(task.period, t) ? task.sd.ids : []);
  const stepDone = (task, id, t) => stepIds(task, t).includes(id);

  const wd = k => (new Date(k + 'T12:00:00').getDay() + 6) % 7 + 1; // 1 pazartesi … 7 pazar
  const WD = ['', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  // Görevin `before` gününden önce en son tamamlandığı gün (adım satırları sayılmaz), yoksa ''.
  function lastDone(S, task, before) {
    let m = '';
    for (const h of S.hist || []) if (h.t === task.id && !h.s && h.d < before && h.d > m) m = h.d;
    return m;
  }
  const addMonths = (m, n) => { const x = +m.slice(0, 4) * 12 + +m.slice(5, 7) - 1 + n; return Math.floor(x / 12) + '-' + pad(x % 12 + 1); };
  // Sıradaki gün: günlükte haftanın seçili günleri ya da son yapıldığı günden N gün sonra; N haftada / N ayda birde
  // son yapıldığı haftadan N hafta sonraki pazartesi / ayından N ay sonraki ayın 1'i. Bu dönem yapıldıysa ya da zamanı
  // geldiyse (geçtiyse) bugün. Tek seferlikte hep bugün. dueToday haftalık ve aylıkta "bu dönem sırası geldi" demektir.
  function nextDue(S, task, t) {
    const k = dayKey(t);
    if (task.period === 'once' || isDone(task, t)) return k;
    if (task.period !== 'day') {
      if (!(task.every > 1)) return k;
      const wk = task.period === 'week', L = lastDone(S, task, wk ? weekOf(k) : k.slice(0, 7) + '-01');
      const n = !L ? k : wk ? shiftDay(weekOf(L), 7 * task.every) : addMonths(L, task.every) + '-01';
      return n > k ? n : k;
    }
    if (task.days && task.days.length) { for (let i = 0; i < 7; i++) { const d = shiftDay(k, i); if (task.days.includes(wd(d))) return d; } }
    if (task.every > 1) { const L = lastDone(S, task, k), n = L ? shiftDay(L, task.every) : k; return n > k ? n : k; }
    return k;
  }
  const dueToday = (S, task, t) => nextDue(S, task, t) === dayKey(t);
  const EVERY = { day: 'günde', week: 'haftada', month: 'ayda' }, ONE = { day: 'günlük', week: 'haftalık', month: 'aylık', once: 'tek seferlik' };
  const freqLabel = task => task.period === 'day' && task.days && task.days.length ? task.days.slice().sort().map(d => WD[d]).join(', ')
    : task.every > 1 && EVERY[task.period] ? task.every + ' ' + EVERY[task.period] + ' bir' : ONE[task.period];

  // Bugünün zamanı gelmiş bütün günlük hedefleri bittiyse bugünü "tam gün" say; değilse çıkar. Geçmiş günler değişmez.
  // Günlük hedef var ama bugün hiçbirinin günü değilse dinlenme günüdür, tam gün sayılır.
  // Seri eşiği geçilirse ödül eklenir; bugün tam gün olmaktan çıkarsa geri alınır. Verilen ödülü döndürür.
  function syncFull(S, t) {
    const k = dayKey(t), all = S.tasks.filter(x => x.period === 'day'), daily = all.filter(x => dueToday(S, x, t));
    const b0 = streakBonus(streak(S.full, k));
    S.full = S.full.filter(d => d !== k);
    if (daily.length ? daily.every(x => isDone(x, t)) : all.length) S.full.push(k);
    const b = streakBonus(streak(S.full, k)) - b0;
    S.coins += b; S.xp += b;
    return b;
  }

  // Jeton ekle ve geçmişe satır yaz (s: adım id'si). Geri alınca o satır silinir, jetonu satırdaki kadar geri gider;
  // satır yoksa (geçmişten önceki iş) `fb` kadar.
  function earn(S, task, t, c, s) {
    const ts = t === undefined ? Date.now() : +t, h = { d: dayKey(ts), ts, t: task.id, a: task.area || '', p: task.period, c };
    if (s) h.s = s;
    S.coins += c; S.xp += c; S.hist.push(h);
  }
  function unearn(S, task, s, fb) {
    let i = S.hist.length - 1;
    while (i >= 0 && !(S.hist[i].t === task.id && (S.hist[i].s || '') === (s || ''))) i--;
    const c = i >= 0 ? S.hist.splice(i, 1)[0].c : fb;
    S.coins -= c; S.xp -= c;
  }
  const curSd = (task, t) => { const k = periodKey(task.period, t); if (!task.sd || task.sd.k !== k) task.sd = { k, ids: [] }; return task.sd; };

  // Tamamla / geri al. Geri alınca jeton da geri gider, böylece aç-kapa ile jeton kasılamaz.
  // Her tamamlama geçmişe bir satır yazar (takvim, rozetler ve kasaba bundan beslenir); geri alınca satır silinir.
  // Adımlı görevde kalan bütün adımları bitirir ya da bu dönemin bütün adımlarını geri alır.
  function toggle(S, task, t) {
    S.hist = S.hist || [];
    if (hasSteps(task)) {
      const sd = curSd(task, t);
      if (isDone(task, t)) {
        task.done = null; unearn(S, task, '', 0);
        sd.ids.forEach(id => unearn(S, task, id, share(task, task.steps.findIndex(x => x.id === id))));
        sd.ids = [];
      } else {
        task.steps.forEach((x, i) => { if (!sd.ids.includes(x.id)) { sd.ids.push(x.id); earn(S, task, t, share(task, i), x.id); } });
        task.done = sd.k; earn(S, task, t, 0);
      }
    } else if (isDone(task, t)) { task.done = null; unearn(S, task, '', coinsOf(task)); }
    else { task.done = periodKey(task.period, t); earn(S, task, t, coinsOf(task)); }
    syncFull(S, t);
    return isDone(task, t);
  }
  // Tek adımı tamamla / geri al. Son adım bitince görev de tamamlanır (geçmişe jetonsuz bir satır); bir adım geri alınınca görev de geri alınır.
  function toggleStep(S, task, sid, t) {
    const i = (task.steps || []).findIndex(x => x.id === sid);
    if (i < 0) return false;
    S.hist = S.hist || [];
    const sd = curSd(task, t);
    if (sd.ids.includes(sid)) {
      if (isDone(task, t)) { task.done = null; unearn(S, task, '', 0); }
      sd.ids = sd.ids.filter(x => x !== sid); unearn(S, task, sid, share(task, i));
    } else {
      sd.ids.push(sid); earn(S, task, t, share(task, i), sid);
      if (!isDone(task, t) && task.steps.every(x => sd.ids.includes(x.id))) { task.done = sd.k; earn(S, task, t, 0); }
    }
    syncFull(S, t);
    return sd.ids.includes(sid);
  }
  // Haftalık görevin bugün yapılacak adımları: günü bugün olanlar ve günü geçip bitmemiş olanlar (N haftada birde sadece sırası gelen hafta).
  function stepsToday(S, t) {
    const k = dayKey(t), w = wd(k), out = [];
    for (const task of S.tasks) if (task.period === 'week' && hasSteps(task) && dueToday(S, task, t))
      for (const st of task.steps) if (st.day && (st.day === w || (st.day < w && !stepDone(task, st.id, t)))) out.push({ task, st, late: st.day < w });
    return out;
  }
  // Takvim, rozet, kasaba ve özet sayımları için: adım satırları ayrı iş sayılmaz.
  const jobs = hist => (hist || []).filter(h => !h.s);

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

  // Alanın (ve alt bölümlerinin) tekrarlı hedeflerinden kaçı bu dönem bitti. Tek seferlik işler ve bugün günü olmayanlar sayılmaz.
  function areaProgress(S, id, t) {
    const ids = new Set([id, ...S.areas.filter(a => a.parent === id).map(a => a.id)]);
    const ts = S.tasks.filter(x => ids.has(x.area) && x.period !== 'once' && dueToday(S, x, t));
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
      p10: 1,
      rewards: [
        { id: uid(), name: 'Bir bölüm dizi', cost: 500 },
        { id: uid(), name: 'Kahve keyfi', cost: 800 },
        { id: uid(), name: 'Yeni ip ya da kumaş', cost: 5000 }
      ]
    };
  }
  // Aralık 2026: ödüller ve kasaba süsleri 10 kat pahalandı (görev jetonu aynı). Eski kayıtta bakiye ve ödül fiyatları
  // bir kez 10 ile çarpılır, böylece kazanılmış jetonun değeri değişmez. Eski bir yedek geri yüklenince de bir kez çalışır.
  function priceX10(S) {
    if (S.p10) return false;
    S.p10 = 1; S.coins *= 10;
    S.rewards.forEach(r => { r.cost *= 10; });
    return true;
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
  // Geçmiş satırının adı: hedefin adı (adımsa "Görev › Adım"), okuma günüyse sayfa sayısı.
  function histTitle(tasks, h) {
    if (h.p === 'kitap') return `Kitap: ${h.n} sayfa okundu`;
    const t = tasks.find(x => x.id === h.t);
    if (!t) return 'silinmiş iş';
    return h.s ? t.title + ' › ' + ((t.steps || []).find(x => x.id === h.s) || { name: 'silinmiş adım' }).name : t.title;
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.tasks) && Array.isArray(r.areas)) {
        const S = Object.assign({ coins: 0, xp: 0, full: [], rewards: [], log: [], hist: [], deco: [] }, r);
        // Yeni odanın id'si sayfalar arasında aynı kalsın diye hemen kaydedilir.
        if (priceX10(S) | addKitap(S)) try { save(S); } catch (e) { /* yer yoksa bir sonraki kayıtta yazılır */ }
        return S;
      }
    } catch (e) { /* bozuk kayıt: aşağıda yeni başlar */ }
    return seed();
  }
  function save(S) { localStorage.setItem(KEY, JSON.stringify(S)); }

  const HM = { COINS, LVL, MULT, coinsOf, share, hasSteps, stepDone, wd, WD, lastDone, nextDue, dueToday, freqLabel, toggleStep, stepsToday, jobs, dayKey, shiftDay, weekOf, periodKey, isDone, streak, level, STREAK_BONUS, streakBonus, syncFull, toggle, goalPages, readPages, syncPages, dm, dueLabel, areaPath, areaProgress, uid, esc, addKitap, priceX10, histTitle, seed, load, save };
  g.HM = HM;
  if (typeof module !== 'undefined') module.exports = HM;
})(typeof window !== 'undefined' ? window : globalThis);
