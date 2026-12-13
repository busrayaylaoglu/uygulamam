// Masa Oyunlarım modülünün saf hesapları. Tarayıcıda window.MO olur, Node'da test için module.exports.
// Kayıt: { v: 1,
//   games: [{ id, name, coop, min, max, owned, cats: [puan kategorisi] }]  owned: false = başkasında oynadığım
//   plays: [{ id, g: oyun id'si, d: gün, p: [{ n: ad, s: puan ya da null }], w: coop ise true/false, rekabetçiyse kazananların adları }]
//   sheet: açık puan tablosu ya da null: { g, names: [], v: [{ satır anahtarı: puan }] (oyuncu başına), r: tur sayısı (yoksa 1) } }
(function (g) {
  const KEY = 'masa-oyunlari-v1';
  const key = s => String(s).trim().toLocaleLowerCase('tr');

  // Adı "-" ya da "−" ile başlayan kategori ceza puanıdır: toplamdan düşülür (telefonun sayı klavyesinde eksi yok).
  const isMinus = c => /^\s*[-−]/.test(c);
  const catsOf = game => game && game.cats && game.cats.length ? game.cats : ['Puan'];
  const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
  // Tablonun satırları: her tur için her kategori. 1. turun anahtarı kategorinin adı (tursuz eski tablolar aynen okunur).
  function rows(sheet, cats) {
    const R = [], n = sheet.r || 1;
    for (let t = 1; t <= n; t++) for (const c of cats) R.push({ k: t === 1 ? c : `${t}. tur · ${c}`, c, t,
      label: n === 1 ? c : cats.length === 1 ? `${t}. tur` : `${t}. tur · ${c}` });
    return R;
  }
  // Oyuncu başına toplam puan (bütün turlar).
  const totals = (sheet, cats) => { const R = rows(sheet, cats); return sheet.v.map(row => R.reduce((s, x) => s + (isMinus(x.c) ? -Math.abs(num(row[x.k])) : num(row[x.k])), 0)); };
  // Son turu puanlarıyla birlikte siler (yanlışlıkla eklenen tur için).
  function dropRound(sheet, cats) {
    if ((sheet.r || 1) < 2) return;
    for (const x of rows(sheet, cats)) if (x.t === sheet.r) for (const row of sheet.v) delete row[x.k];
    sheet.r--;
  }
  // En yüksek toplamı yapanların sırası (beraberlikte birden fazla).
  const leaders = T => { const m = Math.max(...T); return T.length ? T.map((t, i) => t === m ? i : -1).filter(i => i >= 0) : []; };

  // Oyun başına kaç kez ve en son ne zaman oynandığı.
  function gameStats(M) {
    const m = {};
    for (const p of M.plays) { const s = m[p.g] || (m[p.g] = { n: 0, last: '' }); s.n++; if (p.d > s.last) s.last = p.d; }
    return m;
  }
  // Daha önce yazılmış adlar, en çok oynanandan aza (form önerisi için).
  function names(M) {
    const m = new Map();
    for (const p of M.plays) for (const x of p.p) { const k = key(x.n), o = m.get(k); if (o) o.c++; else m.set(k, { n: x.n.trim(), c: 1 }); }
    return [...m.values()].sort((a, b) => b.c - a.c || a.n.localeCompare(b.n, 'tr')).map(o => o.n);
  }

  // İstatistik: kişiler (oyun sayısı, rekabetçide kazanma), coop sonucu, en çok oynananlar, oyun başına en yüksek puan.
  function stats(M) {
    const G = new Map(M.games.map(x => [x.id, x])), people = new Map(), coop = { won: 0, n: 0 }, best = {};
    for (const p of M.plays) {
      const gm = G.get(p.g); if (!gm) continue;
      const isCoop = typeof p.w === 'boolean';
      if (isCoop) { coop.n++; if (p.w) coop.won++; }
      const W = isCoop ? [] : p.w.map(key);
      for (const x of p.p) {
        const k = key(x.n); if (!k) continue;
        const o = people.get(k) || people.set(k, { n: x.n.trim(), games: 0, comp: 0, wins: 0, coop: 0, coopWon: 0 }).get(k);
        o.games++;
        if (isCoop) { o.coop++; if (p.w) o.coopWon++; } else { o.comp++; if (W.includes(k)) o.wins++; }
        if (x.s !== null && x.s !== undefined && (!best[p.g] || x.s > best[p.g].s)) best[p.g] = { s: x.s, n: x.n.trim(), d: p.d };
      }
    }
    const gs = gameStats(M);
    const top = M.games.filter(x => gs[x.id]).map(x => ({ game: x, n: gs[x.id].n })).sort((a, b) => b.n - a.n || a.game.name.localeCompare(b.game.name, 'tr'));
    return { people: [...people.values()].sort((a, b) => b.games - a.games || a.n.localeCompare(b.n, 'tr')), coop, top, best };
  }

  // Oyun silinince kayıtları da gider; açık puan tablosu o oyunsa o da kapanır.
  function delGame(M, id) {
    M.games = M.games.filter(x => x.id !== id);
    M.plays = M.plays.filter(p => p.g !== id);
    if (M.sheet && M.sheet.g === id) M.sheet = null;
  }
  // Aynı adda oyun varsa onu döndürür (bende olmayan oyunu ikinci kez yazınca yeni oyun açılmasın).
  const findGame = (M, name) => M.games.find(x => key(x.name) === key(name));

  const fresh = () => ({ v: 1, games: [], plays: [], sheet: null });
  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.games) && Array.isArray(r.plays)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return fresh();
  }
  function save(M) { localStorage.setItem(KEY, JSON.stringify(M)); }

  const MO = { key, isMinus, catsOf, rows, totals, dropRound, leaders, gameStats, names, stats, delGame, findGame, fresh, load, save };
  g.MO = MO;
  if (typeof module !== 'undefined') module.exports = MO;
})(typeof window !== 'undefined' ? window : globalThis);
