// Projeler modülünün saf hesapları. Tarayıcıda window.PM olur, Node'da test için module.exports.
(function (g) {
  const KEY = 'projeler-v1';

  const secAt = (c, r) => c.sections.find(s => r >= s.start && r <= s.end) || null;
  const overlaps = (c, start, end) => c.sections.some(s => start <= s.end && end >= s.start);

  // Bütün artırma/eksiltme sıraları, küçükten büyüğe: "incFrom'dan incTo'ya kadar every sırada bir by ilmek".
  // by eksiyse eksiltmedir (ör. −2).
  function incRows(c) {
    const out = [];
    for (const s of c.sections) if (s.every)
      for (let r = s.incFrom; r <= s.incTo; r += s.every) out.push({ r, by: s.by });
    return out.sort((a, b) => a.r - b.r);
  }
  const kindAt = (s, r) => !s || s.pattern === 'same' ? null : ((r - s.start) % 2 === 0) === (s.pattern === 'duz') ? 'DÜZ' : 'TERS';

  // Sayaçtaki sıra (r) için ne yapılacağı. kind: 'DÜZ' / 'TERS', "hep aynı" bölümde null.
  // after: bu sıra bitince ilmek sayısı. Bölüme kendi başlangıç ilmeği girildiyse (ör. koltuk altında kapatma sonrası)
  // sayım oradan yeniden başlar; hiç başlangıç ilmeği yoksa null.
  function rowInfo(c, r) {
    const s = secAt(c, r), incs = incRows(c);
    const mine = s ? incs.filter(x => x.r >= s.start && x.r <= s.end) : [];
    const nx = incs.find(x => x.r > r), here = incs.find(x => x.r === r);
    const bs = c.sections.filter(x => x.base && x.start <= r).sort((a, b) => a.start - b.start).pop();
    const from = bs ? bs.start : 1, b0 = bs ? bs.base : c.base;
    return {
      sec: s, n: s ? r - s.start + 1 : 0, kind: kindAt(s, r),
      inc: !!here, by: here ? here.by : 0,
      next: nx ? nx.r : null, nextBy: nx ? nx.by : 0,
      incDone: mine.filter(x => x.r <= r).length, incTotal: mine.length,
      // Döngü bölümün ilk sırasından sayılır; notes[i] döngünün i+1. sırasının notudur (ör. 2 sıralık döngü: tek / çift).
      rep: s && s.rep ? (r - s.start) % s.rep + 1 : null,
      note: s && s.rep && s.notes ? s.notes[(r - s.start) % s.rep] || '' : '',
      after: b0 ? b0 + incs.filter(x => x.r >= from && x.r <= r).reduce((t, x) => t + x.by, 0) : null,
      last: c.sections.reduce((m, x) => Math.max(m, x.end), 0)
    };
  }

  // Yeni eklenen bölüm için uyarılar: düz/ters değişimi önceki bölümle kopuyor mu, artırma ters sıraya düşüyor mu.
  function secWarnings(c, s) {
    const w = [], prev = c.sections.find(x => x.end === s.start - 1);
    const pk = kindAt(prev, s.start - 1), sk = kindAt(s, s.start);
    if (pk && sk && pk === sk) w.push(`önceki sıra da ${pk}, yüz kayıyor`);
    if (s.every && sk && incRows({ sections: [s] }).some(x => kindAt(s, x.r) === 'TERS')) w.push('bazı artırma/eksiltmeler TERS sıraya düşüyor');
    return w;
  }

  // Parça × aşama hücresi üç durumlu: boş → yapıldı → gerekmez → boş. İlerleme kaydı için +1 / −1 / 0 döner.
  function cellNext(r, cid) {
    r.na = r.na || [];
    if (r.na.includes(cid)) { r.na = r.na.filter(c => c !== cid); return 0; }
    if (r.done.includes(cid)) { r.done = r.done.filter(c => c !== cid); r.na.push(cid); return -1; }
    r.done.push(cid); return 1;
  }
  // Sayaçta her sıra üç adım: başladım → bitirdim → saydım. Sıra ancak üçüncü dokunuşta ilerler.
  const rowStep = k => (k.step = ((k.step || 0) + 1) % 3) === 0;
  const rowDone = (b, r) => b.cols.every(c => r.done.includes(c.id) || (r.na || []).includes(c.id));

  // Yapıştırılan amigurumi tarifini turlara böler: her satır bir tur. Satır başında "4-8" gibi aralık varsa
  // satır o kadar tur olur; sonunda "(18)" ya da "[18]" varsa tur sonu ilmek sayısıdır.
  function parseRounds(text) {
    const out = [];
    for (const raw of String(text).split(/\r?\n/)) {
      const t = raw.trim(); if (!t) continue;
      const rg = t.match(/^\D{0,6}?(\d+)\s*[-–]\s*(\d+)/), ct = t.match(/[([](\d+)[)\]]\s*\.?$/);
      const times = rg ? Math.min(200, Math.max(1, rg[2] - rg[1] + 1)) : 1;
      for (let i = 0; i < times; i++) out.push({ text: t.slice(0, 200), n: ct ? +ct[1] : null });
    }
    return out;
  }

  // Toplu ekleme: her satır bir kayıt. Baştaki "- ", "• ", "3. " gibi liste işaretleri atılır.
  // tablo: "Ad · not", adet: "Ad · adet" (adet yoksa 1), liste: satırın tamamı. En çok 200 satır.
  function parseLines(text, mode) {
    const out = [];
    for (const raw of String(text).split(/\r?\n/)) {
      const t = raw.trim().replace(/^(?:[-•*]|\d+[.)])\s+/, '').trim(); if (!t) continue;
      if (mode === 'liste') { out.push({ name: t.slice(0, 120) }); continue; }
      const i = t.indexOf('·'), name = (i < 0 ? t : t.slice(0, i)).trim().slice(0, 60), rest = i < 0 ? '' : t.slice(i + 1).trim();
      if (!name) continue;
      if (mode === 'tablo') out.push({ name, note: rest.slice(0, 80) });
      else { const n = parseInt(rest, 10); out.push({ name, n: n >= 1 ? Math.min(n, 10000) : 1 }); }
    }
    return out.slice(0, 200);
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
  // Sadece same(x) olanlar (ör. aynı sekmedeki kutular) arasında taşır; ötekiler yerinde kalır.
  function moveWithin(arr, item, dir, same) {
    const vis = arr.filter(same);
    if (!move(vis, vis.indexOf(item), dir)) return false;
    let j = 0;
    arr.forEach((x, i) => { if (same(x)) arr[i] = vis[j++]; });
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

  // Projeden jeton: bir günün bütün projelerdeki ilerlemesinden hesaplanır, ayrıca saklanmaz.
  // 10 sıra (ya da tur) 5, biten bir adet (parça, kare) 3, işaretlenen bir adım 2 jeton; günde en çok 40.
  // Sayfa bir işten önceki ve sonraki değerin farkını Hedefler'in jetonuna ekler; geri alınca fark eksi olur.
  // Bu oranlar Hedefler > Ödüller'deki "Jeton nasıl kazanılır?" metninde de yazılı; değişirse orayı da güncelle.
  const WORK_CAP = 40;
  function dayCoins(projects, day) {
    const w = { sira: 0, parca: 0, adim: 0 };
    for (const p of projects) for (const h of p.hist || []) if (h.d === day) w[h.k] += h.n;
    return Math.min(WORK_CAP, Math.floor(w.sira / 10) * 5 + w.parca * 3 + w.adim * 2);
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.projects)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, projects: [] };
  }
  function save(S) { localStorage.setItem(KEY, JSON.stringify(S)); }

  const PM = { secAt, overlaps, incRows, rowInfo, secWarnings, cellNext, rowStep, rowDone, parseRounds, parseLines, adetSum, move, moveWithin, logWork, weekWork, WORK_CAP, dayCoins, load, save };
  g.PM = PM;
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof window !== 'undefined' ? window : globalThis);
