// Kitaplarım modülünün saf hesapları. Tarayıcıda window.KT olur, Node'da test için module.exports.
// Kitap: { id, title, author, pages, read, log: [{ d, n }], added, done: bittiği gün ya da null }
(function (g) {
  const KEY = 'kitaplar-v1';

  // Okunan sayfayı ekler (n eksi olabilir: geri alma). Okunan, 0 ile kitabın sayfası arasında kalır.
  // Gerçekte eklenen sayıyı döndürür ve günlüğe yazar; kitap bitince bittiği gün kaydedilir.
  function addPages(b, n, day) {
    const old = b.read, read = Math.max(0, Math.min(b.pages, old + n)), got = read - old;
    if (got) b.log.push({ d: day, n: got });
    b.read = read;
    b.done = read >= b.pages ? (b.done || day) : null;
    return got;
  }
  // Son girişi geri alır; geri alınan girişi döndürür (hangi günün jetonunun düzeltileceği için).
  function undoLast(b) {
    const e = b.log.pop(); if (!e) return null;
    b.read = Math.max(0, b.read - e.n);
    if (b.read < b.pages) b.done = null;
    return e;
  }
  const left = b => b.pages - b.read;
  const dayPages = (books, day) => books.reduce((s, b) => s + b.log.reduce((t, e) => t + (e.d === day ? e.n : 0), 0), 0);

  // Okuma jetonu: günde okunan her 10 sayfa 5 jeton, günde en çok 40 (projelerle aynı sınır).
  const CAP = 40;
  const coinsFor = pages => Math.min(CAP, Math.floor(Math.max(0, pages) / 10) * 5);

  // Okunan gün Hedefler geçmişinde (S.hist) tek satırdır: kasabadaki Kitap okuma odası, takvim ve rozetler
  // bundan beslenir. Satırın jetonu o günün sayfasından hesaplanır; fark S'nin jetonuna eklenir ve döndürülür.
  function syncHist(S, books, day) {
    S.hist = S.hist || [];
    const p = dayPages(books, day), i = S.hist.findIndex(h => h.p === 'kitap' && h.d === day);
    const old = i >= 0 ? S.hist[i].c : 0, c = p > 0 ? coinsFor(p) : 0;
    if (p > 0 && i >= 0) Object.assign(S.hist[i], { n: p, c });
    else if (p > 0) { const a = S.areas.find(x => x.key === 'kitap'); S.hist.push({ d: day, ts: Date.now(), t: 'kitap', a: a ? a.id : '', p: 'kitap', n: p, c }); }
    else if (i >= 0) S.hist.splice(i, 1);
    S.coins += c - old; S.xp += c - old;
    return c - old;
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.books)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, books: [] };
  }
  function save(K) { localStorage.setItem(KEY, JSON.stringify(K)); }

  const KT = { addPages, undoLast, left, dayPages, CAP, coinsFor, syncHist, load, save };
  g.KT = KT;
  if (typeof module !== 'undefined') module.exports = KT;
})(typeof window !== 'undefined' ? window : globalThis);
