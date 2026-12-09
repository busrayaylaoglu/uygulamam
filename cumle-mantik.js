// Günün Cümlesi modülünün saf hesapları. Tarayıcıda window.GC olur, Node'da test için module.exports.
// Kayıt: { v: 1, d: { 'YYYY-MM-DD': { t: cümle, ts: yazıldığı an } } }. Gün HM.dayKey ile (05:00'te değişir).
// Yazılan cümle silinmez ve değişmez: bu dosyada cümleyi silen ya da değiştiren bir işlev yok.
(function (g) {
  const KEY = 'cumle-v1', MAX = 280;
  const empty = () => ({ v: 1, d: {} });
  const leap = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  // Tek satır: satır sonları ve fazla boşluklar tek boşluk olur.
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

  // Bugünün cümlesini yazar. Gün doluysa (ikinci sekme, çift dokunma) dokunmaz ve false döner.
  function add(C, day, text, ts) {
    const t = clean(text).slice(0, MAX);
    if (!t || C.d[day]) return false;
    C.d[day] = { t, ts };
    return true;
  }

  // Bu günün bütün yıllardaki cümleleri, yeni yıl üstte. Artık olmayan yılın 28 Şubat'ında 29 Şubat'lar da gelir.
  function onDay(C, day) {
    const md = day.slice(5), y = +day.slice(0, 4);
    const mds = md === '02-28' && !leap(y) ? ['02-28', '02-29'] : [md];
    return Object.keys(C.d).filter(k => mds.includes(k.slice(5))).sort().reverse()
      .map(k => ({ day: k, y: +k.slice(0, 4), t: C.d[k].t, feb29: k.slice(5) === '02-29' && md !== '02-29' }));
  }

  const valid = r => r && r.v === 1 && r.d && typeof r.d === 'object' && !Array.isArray(r.d);
  function parse(s) {
    try { const r = JSON.parse(s); if (valid(r)) return r; } catch (e) { /* bozuk kayıt: boş sayılır */ }
    return empty();
  }
  // Geri yüklemede iki kayıt birleşir, hiçbir cümle kaybolmaz. Aynı gün ikisinde de varsa önce yazılan kalır.
  function mergeRaw(localStr, backupStr) {
    const A = parse(localStr), B = parse(backupStr);
    for (const [k, e] of Object.entries(B.d)) {
      if (!e || typeof e.t !== 'string') continue;
      if (!A.d[k] || (+e.ts || 0) < (+A.d[k].ts || 0)) A.d[k] = e;
    }
    return JSON.stringify(A);
  }

  const load = () => parse(localStorage.getItem(KEY));
  const save = C => localStorage.setItem(KEY, JSON.stringify(C));

  const GC = { KEY, MAX, leap, clean, add, onDay, parse, mergeRaw, load, save };
  g.GC = GC;
  if (typeof module !== 'undefined') module.exports = GC;
})(typeof window !== 'undefined' ? window : globalThis);
