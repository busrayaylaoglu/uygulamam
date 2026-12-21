// Film ve dizi takip modülünün saf hesapları. Tarayıcıda window.IZ olur, Node'da test için module.exports.
(function (g) {
  const KEY = 'izle-v1';

  // Yabancı adlarda I/i aynı sayılsın (Türkçe küçültmede 'Inception' → 'ınception' olur).
  const key = s => String(s).trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr').replace(/ı/g, 'i');

  function dup(Z, kind, name, year, exceptId) {
    const k = key(name);
    return Z.items.find(it => it.id !== exceptId && it.kind === kind && key(it.name) === k && it.year === year);
  }

  function setSeen(it, k, day) {
    const max = it.seasons == null ? 0 : it.seasons;
    const old = it.seen;
    k = Math.max(0, Math.min(max, k));
    if (k !== old) it.ep = 0; // sezon değişince bölüm sayacı sıfırlanır
    it.seen = k;
    if (k >= max && max > 0) { // dizi bitti
      it.st = 'bitti';
      it.done = it.done || day;
    } else {
      it.done = null;
      // liste öğesi 0'da liste kalır; izlenmeye başlanmış ya da bitmiş geri alınmışsa izliyor
      if (k > 0 || it.st === 'bitti') it.st = 'izliyor';
    }
    return it;
  }

  function tapSeason(it, k, day) {
    return setSeen(it, it.seen === k ? k - 1 : k, day);
  }

  function addSeason(it) {
    it.seasons = Math.min(99, (it.seasons == null ? 0 : it.seasons) + 1);
    if (it.st === 'bitti') { it.st = 'izliyor'; it.done = null; } // bitmiş dizide yeni sezon açılınca tekrar izleniyor
    return it;
  }

  function curSeason(it) {
    const s = it.seen + 1;
    return s <= it.seasons ? s : null;
  }

  function epCount(it, s) {
    return (it.eps && it.eps[s - 1]) || 0;
  }

  function setEps(it, s, n) {
    it.eps = it.eps || [];
    while (it.eps.length < s) it.eps.push(0); // eksik önceki slotları 0 ile doldur
    it.eps[s - 1] = n;
    if (s === curSeason(it) && (it.ep || 0) > n) it.ep = n;
    return it;
  }

  function tapEp(it, k, day) {
    const s = curSeason(it);
    if (s == null) return it;
    const e = it.ep || 0;
    it.ep = e === k ? k - 1 : k; // aynı bölüme basınca bir geri al
    if (it.st === 'liste' && it.ep > 0) it.st = 'izliyor';
    const maxEp = epCount(it, s);
    if (maxEp > 0 && it.ep >= maxEp) return setSeen(it, it.seen + 1, day); // sezon tamamlandı
    return it;
  }

  function start(it, day) {
    if (it.kind === 'film') { it.st = 'bitti'; it.done = day; }
    else { it.st = 'izliyor'; }
    return it;
  }

  function lists(Z) {
    const items = Z.items;
    const films = items.filter(it => it.kind === 'film' && it.st === 'bitti')
      .sort((a, b) => (b.done || '').localeCompare(a.done || '') || (b.added || 0) - (a.added || 0));
    const series = items.filter(it => it.kind === 'dizi' && it.st !== 'liste')
      .sort((a, b) => {
        if (a.st !== b.st) return a.st === 'izliyor' ? -1 : 1;
        if (a.st === 'izliyor') return (b.added || 0) - (a.added || 0);
        return (b.done || '').localeCompare(a.done || '') || (b.added || 0) - (a.added || 0);
      });
    const want = items.filter(it => it.st === 'liste')
      .sort((a, b) => (b.added || 0) - (a.added || 0));
    return { films, series, want };
  }

  // ---------- Sıralar: iç içe izlenen diziler ve film serileri ----------
  // Z.orders = [{ id, name, refs: [kayıt id'leri], lines: [[ref, sezon, bölüm, 1?] ya da film için [ref]] }]
  // İzlenen bölümün asıl kaydı dizinin kendi sayacıdır. Satırdaki 1, sayacın gösteremediği (sırası atlanmış) izlenmiş bölümdür.

  // Sırada "Chicago PD" ile "Chicago P.D." aynı kayda bağlansın.
  const loose = s => key(s).replace(/[^\p{L}\p{N}]+/gu, '') || key(s);
  function findItem(Z, kind, name, year) {
    const xs = Z.items.filter(it => it.kind === kind && loose(it.name) === loose(name));
    if (!year) return xs[0];
    return xs.find(it => it.year === year) || xs.find(it => !it.year);
  }

  // "Ad 1x01", "Ad S01E01", "Ad 1x01-05" bölümdür; "Ad (2001)" filmdir; gerisi okunamaz (null).
  function parseLine(t) {
    const named = s => {
      const m = s.match(/^(.+?)\s*\((\d{4})\)$/);
      return m ? { name: m[1], year: Number(m[2]) } : { name: s, year: null };
    };
    let m = t.match(/^(.+?)\s*[:–-]?\s+s?(\d{1,2})[xe](\d{1,3})(?:[-–]e?(\d{1,3}))?(?:[\s:(,.].*)?$/i);
    if (m) {
      const s = Number(m[2]), from = Number(m[3]), to = m[4] ? Number(m[4]) : from;
      return s && from && to >= from ? { ...named(m[1]), kind: 'dizi', s, from, to } : null;
    }
    m = t.match(/^(.+?\s*\((?:18|19|20)\d\d\))(?:[\s:,.–-].*)?$/);
    return m ? { ...named(m[1]), kind: 'film' } : null;
  }

  const HEAD = /^\s*[#*]*\s*s[ıiIİ]ra\s*:.*$/gim;
  function parseOrders(text) {
    const orders = [], bad = [];
    for (const raw of String(text).split(/\r?\n/)) {
      if (/^\s*```/.test(raw)) continue; // kod bloğu çiti
      const t = raw.replace(/\*\*|`/g, '').replace(/^\s*[-•*]\s+/, '').trim().replace(/\s+/g, ' ');
      if (!t) continue;
      const h = t.match(/^#*\s*s[ıiIİ]ra\s*:\s*(.+)$/i);
      if (h) orders.push({ name: h[1].slice(0, 120), raw: [] });
      else if (orders.length) orders[orders.length - 1].raw.push(t);
      else bad.push(t);
    }
    for (const o of orders) {
      // "1. " ancak her satırda varsa sıra numarasıdır; "9. Bölge (2009)" gibi film adları bozulmasın.
      const num = /^\d+[.)]\s+/, strip = o.raw.length > 1 && o.raw.every(t => num.test(t));
      o.entries = [];
      for (const t of o.raw) {
        const p = parseLine(strip ? t.replace(num, '') : t);
        if (p && p.name.length <= 120) o.entries.push(p); else bad.push(t);
      }
      delete o.raw;
    }
    return { orders, bad };
  }

  // Sezon büyüdüyse (yeni bölümler çıktı) ve o sezon yeni bitmişse sayaç, eskiden bilinen son bölüme döner.
  function growSeason(it, s, n, day) {
    const old = epCount(it, s);
    if (n <= old) return;
    if (old && it.seen === s && !it.ep) { setSeen(it, s - 1, day); it.ep = old; }
    setEps(it, s, n);
  }

  // Yapıştırılan parçayı var olan sıranın sonuna ekler; parçada SIRA satırı olması gerekmez.
  function appendOrder(Z, o, text, opt) {
    const part = parseOrders(`SIRA: ${o.name}\n${String(text).replace(HEAD, '')}`);
    if (!part.orders[0].entries.length) return { names: [], bad: part.bad, gaps: [] };
    const old = parseOrders(orderText(Z, o)).orders[0].entries;
    return applyOrders(Z, { orders: [{ name: o.name, entries: old.concat(part.orders[0].entries) }], bad: part.bad }, { ...opt, id: o.id });
  }

  // Aynı adlı sıra (ya da opt.id) yenilenir, izlenenler korunur. opt: { uid, now, day, id }
  const importOrders = (Z, text, opt) => applyOrders(Z, parseOrders(text), opt);
  function applyOrders(Z, { orders, bad }, opt) {
    const names = [], gaps = [];
    const full = orders.filter(o => o.entries.length);
    if (!full.length) return { names, bad, gaps };
    Z.orders = Z.orders || [];
    full.forEach((src, k) => {
      let o = (k === 0 && opt.id && Z.orders.find(x => x.id === opt.id)) || Z.orders.find(x => key(x.name) === key(src.name));
      if (!o) Z.orders.push(o = { id: opt.uid(), refs: [], lines: [] });
      const flagged = new Set(o.lines.filter(l => l[3]).map(l => [o.refs[l[0]], l[1], l[2]].join('|')));
      const refs = [], lines = [], had = new Set();
      for (const p of src.entries) {
        let it = findItem(Z, p.kind, p.name, p.year);
        if (!it) Z.items.push(it = { id: opt.uid(), kind: p.kind, name: p.name, year: p.year, seasons: p.kind === 'dizi' ? p.s : null, seen: 0, st: 'liste', added: opt.now, done: null, auto: 1 });
        let r = refs.indexOf(it.id); if (r < 0) r = refs.push(it.id) - 1;
        for (let e = p.from || 0; e <= (p.to || 0); e++) {
          const l = p.kind === 'film' ? [r] : [r, p.s, e], id = l.join('|');
          if (had.has(id)) continue;
          had.add(id);
          if (flagged.has([it.id, p.s, e].join('|'))) l.push(1);
          lines.push(l);
        }
      }
      Object.assign(o, { name: src.name, refs, lines });
      refs.forEach((id, r) => {
        const it = Z.items.find(x => x.id === id); if (it.kind !== 'dizi') return;
        const by = {}; // sezon → listedeki bölümler
        for (const l of lines) if (l[0] === r) (by[l[1]] = by[l[1]] || new Set()).add(l[2]);
        for (const s of Object.keys(by).map(Number)) {
          while (it.seasons < s) addSeason(it);
          const max = Math.max(...by[s]);
          // Liste sezonun yalnız devamını içeriyorsa da bilinen bölüm sayısı büyür; yoksa yeni bölümler izlenmiş görünür.
          if (by[s].size === max || epCount(it, s)) growSeason(it, s, max, opt.day);
          if (by[s].size !== max) for (let e = 1; e < max; e++) if (!by[s].has(e)) gaps.push(`${it.name} ${s}x${String(e).padStart(2, '0')}`);
        }
      });
      names.push(o.name);
    });
    prune(Z);
    return { names, bad, gaps };
  }

  const inOrder = (Z, id) => (Z.orders || []).find(o => o.refs.includes(id));
  // Sıranın kendi eklediği, hiç başlanmamış ve artık hiçbir sırada olmayan kayıtlar gider.
  function prune(Z) { Z.items = Z.items.filter(it => !(it.auto && it.st === 'liste' && !inOrder(Z, it.id))); }
  function removeOrder(Z, id) { Z.orders = Z.orders.filter(o => o.id !== id); prune(Z); }

  const covered = (it, s, e) => it.seen >= s || (it.seen === s - 1 && (it.ep || 0) >= e);

  // Satırlar kayıtlarıyla: [{ it, s, e, on, l }]
  function orderRows(Z, o) {
    const by = new Map(Z.items.map(it => [it.id, it]));
    return o.lines.map(l => {
      const it = by.get(o.refs[l[0]]);
      return { it, s: l[1], e: l[2], l, on: it.kind === 'film' ? it.st === 'bitti' : !!l[3] || covered(it, l[1], l[2]) };
    });
  }

  // Sıradaki satırı izlendi yapar. Dizinin sayacı yalnız kesintisiz ilerler; atlanan bölüm izlenmiş sayılmaz.
  function markNext(Z, o, day) {
    const rows = orderRows(Z, o), n = rows.find(r => !r.on);
    if (!n) return null;
    const it = n.it;
    if (it.kind === 'film') { start(it, day); return n; }
    n.l[3] = 1;
    if (it.st === 'liste') it.st = 'izliyor';
    const mine = rows.filter(r => r.it === it && r.l[3]);
    for (let s; (s = curSeason(it)) && mine.some(r => r.s === s && r.e === (it.ep || 0) + 1);) tapEp(it, (it.ep || 0) + 1, day);
    for (const r of mine) if (covered(it, r.s, r.e)) r.l.length = 3;
    return n;
  }

  const rowText = r => r.it.name + (r.it.year ? ` (${r.it.year})` : '') + (r.s ? ` ${r.s}x${String(r.e).padStart(2, '0')}` : '');
  const orderText = (Z, o) => [`SIRA: ${o.name}`, ...orderRows(Z, o).map(rowText)].join('\n');

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.items)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, items: [] };
  }
  function save(Z) { localStorage.setItem(KEY, JSON.stringify(Z)); }

  const IZ = { KEY, key, dup, setSeen, tapSeason, addSeason, curSeason, epCount, setEps, tapEp, start, lists, parseOrders, importOrders, appendOrder, inOrder, removeOrder, orderRows, markNext, orderText, load, save };
  g.IZ = IZ;
  if (typeof module !== 'undefined') module.exports = IZ;
})(typeof window !== 'undefined' ? window : globalThis);
