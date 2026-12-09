// Kararsızlık Zarı modülünün saf hesapları. Tarayıcıda window.ZR olur, Node'da test için module.exports.
// Kayıt: { v: 1, cur: null | { q, opts: [..], rej: [sayılar], last: dizin | null }, hist: [{ q, opts, rej, pick, ts }] }.
// Zar her atışta bütün seçenekler arasından seçer; "tekrar at" demek gelen seçeneği reddetmek sayılır.
(function (g) {
  const KEY = 'zar-v1', MAX_OPT = 12, MAX_LEN = 60, MAX_HIST = 50;
  const empty = () => ({ v: 1, cur: null, hist: [] });
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

  // Her satır ya da virgül bir seçenek. Boşlar ve tekrarlar (büyük/küçük harf fark etmez) atılır.
  function parseOpts(text) {
    const seen = new Set(), out = [];
    for (const p of String(text || '').split(/[\n,]/)) {
      const o = clean(p).slice(0, MAX_LEN), k = o.toLocaleLowerCase('tr');
      if (o && !seen.has(k)) { seen.add(k); out.push(o); }
    }
    return out.slice(0, MAX_OPT);
  }

  function start(Z, q, opts) {
    if (opts.length < 2) return false;
    Z.cur = { q: clean(q).slice(0, 100), opts, rej: opts.map(() => 0), last: null };
    return true;
  }

  // Zar at. Önceki atışın sonucu kabul edilmeden yeniden atılıyorsa o sonuç reddedilmiş sayılır.
  function roll(Z, rnd) {
    const c = Z.cur;
    if (c.last !== null) c.rej[c.last]++;
    c.last = Math.min(c.opts.length - 1, Math.floor(rnd * c.opts.length));
    return c.last;
  }

  // Zarın sonucunu kabul et: karar geçmişe yazılır, açık karar kapanır.
  function accept(Z, ts) {
    const c = Z.cur;
    if (!c || c.last === null) return null;
    const h = { q: c.q, opts: c.opts, rej: c.rej, pick: c.last, ts };
    Z.hist.unshift(h); Z.hist.length = Math.min(Z.hist.length, MAX_HIST);
    Z.cur = null;
    return h;
  }

  // Reddedilenler, en çok reddedilen üstte: [{ o, n }]. Sonunda seçilen ayrıca gelir (önce reddedilip sonra seçilmiş olabilir).
  function rejected(e, skip) {
    return e.opts.map((o, i) => ({ o, n: e.rej[i], i })).filter(x => x.n > 0 && x.i !== skip).sort((a, b) => b.n - a.n || a.i - b.i);
  }

  const valid = r => r && r.v === 1 && Array.isArray(r.hist) && (r.cur === null ||
    (r.cur && Array.isArray(r.cur.opts) && Array.isArray(r.cur.rej) && r.cur.opts.length === r.cur.rej.length));
  function parse(s) {
    try { const r = JSON.parse(s); if (valid(r)) return r; } catch (e) { /* bozuk kayıt: boş sayılır */ }
    return empty();
  }
  const load = () => parse(localStorage.getItem(KEY));
  const save = Z => localStorage.setItem(KEY, JSON.stringify(Z));

  const ZR = { KEY, MAX_OPT, parseOpts, start, roll, accept, rejected, parse, load, save };
  g.ZR = ZR;
  if (typeof module !== 'undefined') module.exports = ZR;
})(typeof window !== 'undefined' ? window : globalThis);
