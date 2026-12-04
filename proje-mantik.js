// Projeler modülünün saf hesapları. Tarayıcıda window.PM olur, Node'da test için module.exports.
(function (g) {
  const KEY = 'projeler-v1';

  const secAt = (c, r) => c.sections.find(s => r >= s.start && r <= s.end) || null;
  const overlaps = (c, start, end) => c.sections.some(s => start <= s.end && end >= s.start);

  // Bütün artırma sıraları, küçükten büyüğe: "incFrom'dan incTo'ya kadar every sırada bir +by ilmek".
  function incRows(c) {
    const out = [];
    for (const s of c.sections) if (s.every)
      for (let r = s.incFrom; r <= s.incTo; r += s.every) out.push({ r, by: s.by });
    return out.sort((a, b) => a.r - b.r);
  }

  // Sayaçtaki sıra (r) için ne yapılacağı. kind: 'DÜZ' / 'TERS', "hep aynı" bölümde null.
  // after: bu sıra bitince ilmek sayısı (başlangıç ilmeği girilmediyse null).
  function rowInfo(c, r) {
    const s = secAt(c, r), incs = incRows(c);
    const kind = !s || s.pattern === 'same' ? null : ((r - s.start) % 2 === 0) === (s.pattern === 'duz') ? 'DÜZ' : 'TERS';
    const mine = s ? incs.filter(x => x.r >= s.start && x.r <= s.end) : [];
    const nx = incs.find(x => x.r > r);
    return {
      sec: s, n: s ? r - s.start + 1 : 0, kind,
      inc: incs.some(x => x.r === r),
      next: nx ? nx.r : null,
      incDone: mine.filter(x => x.r <= r).length, incTotal: mine.length,
      after: c.base ? c.base + incs.filter(x => x.r <= r).reduce((t, x) => t + x.by, 0) : null,
      last: c.sections.reduce((m, x) => Math.max(m, x.end), 0)
    };
  }

  // Adet listesinin toplamı. Hedefi aşan fazlalık sayılmaz.
  const adetSum = b => b.items.reduce((a, i) => ({ done: a.done + Math.min(i.done, i.target), total: a.total + i.target }), { done: 0, total: 0 });

  // Diziyi yerinde değiştirir: dir -1 yukarı, 1 aşağı, 'top' en üste. Kenardaysa dokunmaz, false döner.
  function move(arr, i, dir) {
    const j = dir === 'top' ? 0 : i + dir;
    if (i < 0 || i >= arr.length || !(j >= 0 && j < arr.length) || i === j) return false;
    arr.splice(j, 0, arr.splice(i, 1)[0]);
    return true;
  }

  // İlerleme kaydı: gün ve tür başına sayı (sira, parca, adim). Geri alma sadece o günün kaydından düşer;
  // dünkü bir işi bugün geri almak geçmişi değiştirmez.
  function logWork(p, kind, n, day) {
    p.hist = p.hist || [];
    let h = p.hist.find(x => x.d === day && x.k === kind);
    if (!h) { if (n <= 0) return; p.hist.push(h = { d: day, k: kind, n: 0 }); }
    h.n += n;
    if (h.n <= 0) p.hist.splice(p.hist.indexOf(h), 1);
  }
  // from–to (dahil) arasındaki ilerleme toplamı ve çalışılan gün sayısı.
  function weekWork(p, from, to) {
    const w = { sira: 0, parca: 0, adim: 0, days: 0 }, days = new Set();
    for (const h of p.hist || []) if (h.d >= from && h.d <= to) { w[h.k] += h.n; days.add(h.d); }
    w.days = days.size;
    return w;
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.projects)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, projects: [] };
  }
  function save(S) { localStorage.setItem(KEY, JSON.stringify(S)); }

  const PM = { secAt, overlaps, incRows, rowInfo, adetSum, move, logWork, weekWork, load, save };
  g.PM = PM;
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof window !== 'undefined' ? window : globalThis);
