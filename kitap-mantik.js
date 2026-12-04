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

  // Kitaplık rafı: bitirilen son 20 kitap, eskiden yeniye. 21. kitap bitince en eskisi raftan iner (listede kalır).
  const SHELF_MAX = 20, PER_ROW = 10;
  const shelfBooks = books => books.filter(b => b.done)
    .sort((a, b) => a.done.localeCompare(b.done) || (a.added || 0) - (b.added || 0)).slice(-SHELF_MAX);
  // Sırt renkleri [renk, koyu şerit]: kasabadaki yumuşak renkler
  const SPINE = [['#d4a5a5', '#b97f84'], ['#a9c7b2', '#7fa58d'], ['#a9bfd4', '#7f9bb8'], ['#b9abd1', '#9585b8'],
    ['#e3cf96', '#c9ad66'], ['#e0b9a0', '#c49378'], ['#8fb08a', '#6b9169']];
  const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // İki katlı piksel raf (SVG metni). Kitabın rengi, boyu ve dik/yatık durması id'sinden gelir, hep aynı kalır;
  // kalınlığı sayfa sayısından. Her kitap <g data-k="id"> içinde, dokununca hangisi olduğu bulunur.
  // mark: yeni biten kitabın id'si; üstünde altın bir işaret çizilir.
  function shelfSvg(books, mark) {
    const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const W = 130, RH = 28, H = 3 + 2 * (RH + 3);
    let s = r(0, 0, W, H, '#8f7259') + r(3, 3, W - 6, H - 6, '#5e4a3a');
    for (let row = 0; row < 2; row++) s += r(0, 3 + RH + row * (RH + 3), W, 3, '#b8977a');
    let x = 0;
    shelfBooks(books).forEach((b, i) => {
      if (i % PER_ROW === 0) x = 5;
      const fy = 3 + RH + Math.floor(i / PER_ROW) * (RH + 3), h = hash(b.id), [c, d] = SPINE[h % SPINE.length];
      let k;
      if (h % 6 === 0) { // yatık kitap: sırtı önde, ucunda sayfalar
        const t = 4 + Math.min(2, Math.floor(b.pages / 300));
        k = r(x, fy - t, 11, t, c) + r(x, fy - t, 11, 1, d) + r(x + 10, fy - t + 1, 1, t - 1, '#ece3d6');
        if (b.id === mark) k += r(x + 4, fy - t - 4, 3, 3, '#f0b84a');
        x += 12;
      } else {
        const w = 5 + Math.min(3, Math.floor(b.pages / 200)), t = 18 + (h >> 3) % 6;
        k = r(x, fy - t, w, t, c) + r(x, fy - t + 2, w, 1, d) + r(x, fy - 5, w, 1, d) + r(x + w - 1, fy - t, 1, t, d);
        if (b.id === mark) k += r(x + (w >> 1) - 1, fy - t - 4, 3, 3, '#f0b84a');
        x += w + 1;
      }
      s += `<g data-k="${esc(b.id)}" style="cursor:pointer"><title>${esc(b.title)}</title>${k}</g>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="Kitaplık rafı">${s}</svg>`;
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.books)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, books: [] };
  }
  function save(K) { localStorage.setItem(KEY, JSON.stringify(K)); }

  const KT = { addPages, undoLast, left, dayPages, CAP, coinsFor, syncHist, SHELF_MAX, shelfBooks, shelfSvg, load, save };
  g.KT = KT;
  if (typeof module !== 'undefined') module.exports = KT;
})(typeof window !== 'undefined' ? window : globalThis);
