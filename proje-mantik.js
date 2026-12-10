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
  // Biten işler: tabloda son bölüm "Örüldü ✓, Bloklandı —" ise hücre durumu olur (cells: [[sütun, '✓' | '—']]),
  // listede satırın başında ya da sonunda ✓ varsa adım yapılmış (done) sayılır.
  const DONE = /^[✓✔]\s*|\s*[✓✔]$/;
  function parseLines(text, mode) {
    const out = [];
    for (const raw of String(text).split(/\r?\n/)) {
      const t = raw.trim().replace(/^(?:[-•*]|\d+[.)])\s+/, '').trim(); if (!t) continue;
      if (mode === 'liste') { const d = DONE.test(t), n = t.replace(DONE, '').trim(); if (n) out.push(d ? { name: n.slice(0, 120), done: true } : { name: n.slice(0, 120) }); continue; }
      const i = t.indexOf('·'), name = (i < 0 ? t : t.slice(0, i)).trim().slice(0, 60);
      let rest = i < 0 ? '' : t.slice(i + 1).trim();
      if (!name) continue;
      if (mode === 'tablo') {
        const segs = rest.split('·'), last = segs[segs.length - 1].split(',').map(x => x.trim().match(/^(.+?)\s*([✓✔—])$/));
        if (rest && last.every(Boolean)) { rest = segs.slice(0, -1).join('·').trim(); out.push({ name, note: rest.slice(0, 80), cells: last.map(m => [m[1], m[2] === '—' ? '—' : '✓']) }); }
        else out.push({ name, note: rest.slice(0, 80) });
      }
      else { const n = parseInt(rest, 10); out.push({ name, n: n >= 1 ? Math.min(n, 10000) : 1 }); }
    }
    return out.slice(0, 200);
  }

  // ---------- Projeyi metinden kur ----------
  // Claude'un uygulama belgesindeki "Cevap biçimi"yle verdiği kayıt: PROJE, PROJE KARTI, PARÇA × AŞAMA TABLOSU "Ad",
  // SIRA SAYACI "Ad", TUR SAYACI "Ad", ADET LİSTESİ "Ad", YAPILACAKLAR "Ad", BİR DAHAKİNE NOTLARI başlıkları.
  const HEADS = [['kart', /^PROJE KARTI\b/], ['proje', /^PROJE$/], ['tablo', /^PARÇA\s*[×xX]\s*AŞAMA TABLOSU/], ['sayac', /^SIRA SAYACI/],
    ['tur', /^TUR SAYACI/], ['adet', /^ADET LİSTESİ/], ['liste', /^YAPILACAKLAR/], ['notlar', /^BİR DAHAKİNE NOTLARI/], ['atla', /^YAPILIS\.MD/]];
  const low = s => String(s || '').trim().toLocaleLowerCase('tr');
  const isDots = t => /^[-•*\s]*(?:…|\.\.\.)?\s*$/.test(t);
  // "Ad: değer" satırını parantez dışındaki ilk ":" ten böler; alan adında "(10 cm: ilmek × sıra)" olabilir.
  function splitKV(t) {
    let d = 0;
    for (let i = 0; i < t.length; i++) {
      if (t[i] === '(') d++; else if (t[i] === ')') d = Math.max(0, d - 1);
      else if (t[i] === ':' && !d) return [t.slice(0, i).trim(), t.slice(i + 1).trim()];
    }
    return null;
  }
  const bullet = t => t.replace(/^(?:[-•*]|\d+[.)])\s+/, '').trim();

  // Sıra sayacının bir bölüm satırı: "Gövde · 21–90 · düz/ters ilk düz · Eksilt 2 ilmek, 10 sırada bir, 4 kez, ilk 31. sıra".
  // Uygulamadaki bölüm formunun kontrollerini yapar; uymazsa { err } döner.
  function parseSec(t) {
    t = t.replace(/^Bölüm\s*\d*\s*:\s*/i, '');
    let notes = [];
    const nm = t.match(/·\s*(?:sıra\s+)?not(?:u|lar|ları)?\s*:\s*(.*)$/i);
    if (nm) {
      t = t.slice(0, nm.index);
      const q = nm[1].match(/["“][^"”]*["”]/g);
      notes = (q ? q.map(x => x.slice(1, -1)) : nm[1].split(/\s+\/\s+/)).map(x => x.trim().slice(0, 200));
    }
    const parts = t.split('·').map(x => x.trim()), name = parts[0].slice(0, 40), rest = parts.slice(1).join(' · ');
    const rg = rest.match(/(\d+)\s*[–-]\s*(\d+)/), num = re => { const m = rest.match(re); return m ? +(m[1] || m[2]) : 0; };
    if (!name || !rg) return { err: `bölüm okunamadı: "${t.trim().slice(0, 40)}"` };
    const start = +rg[1], end = +rg[2];
    if (start < 1 || end > 5000 || end < start) return { err: `${name}: sıralar 1–5000 arasında olmalı` };
    const pattern = /hep\s*aynı/i.test(rest) ? 'same' : /ters\s*\/\s*düz|ilk(?:\s+sıra)?\s+ters/i.test(rest) ? 'ters' : /düz\s*\/\s*ters|ilk(?:\s+sıra)?\s+düz/i.test(rest) ? 'duz' : 'same';
    const s = { name, start, end, pattern, every: 0 };
    const dir = rest.match(/(artır|eksilt)/i), every = num(/(?:her\s*)?(\d+)\s*\.?\s*sırada/i);
    if (dir && every) {
      const by = num(/(\d+)\s*ilmek(?!le)/i) || 2, times = num(/(\d+)\s*kez/i), from = num(/ilk(?:\s*kez)?\s*(\d+)\s*\.?\s*sıra/i) || start;
      if (by > 100 || every > 500 || times > 500) return { err: `${name}: artırma/eksiltme sayıları çok büyük` };
      if (from < start || from > end) return { err: `${name}: ilk ${/eksilt/i.test(dir[1]) ? 'eksiltme' : 'artırma'} bölümün içinde değil` };
      const to = times ? from + (times - 1) * every : end;
      if (to > end) return { err: `${name}: ${times} kez bölüme sığmıyor` };
      Object.assign(s, { every, by: /eksilt/i.test(dir[1]) ? -by : by, incFrom: from, incTo: to });
    }
    while (notes.length && !notes[notes.length - 1]) notes.pop();
    const rep = Math.max(num(/döngü\s*:?\s*(\d+)/i), notes.length);
    if (rep > 500) return { err: `${name}: döngü en çok 500 sıra` };
    if (rep > 1 || notes.length) s.rep = rep;
    if (notes.length) s.notes = notes;
    const base = num(/başlangıç\s*ilmeği\s*:?\s*(\d+)|(\d+)\s*ilmekle\s*başla/i);
    if (base >= 1 && base <= 5000) s.base = base;
    return s;
  }

  // Kaydı düz veriye çevirir; id ve şablon bilgisi yok. warn: atlanan ya da okunamayan satırlar.
  function parseRecord(text) {
    const R = { tur: '', sablon: '', name: '', mat: '', note: '', fields: [], blocks: [], notes: [], warn: [] };
    let sec = null, key = '';
    for (const raw of String(text).split(/\r?\n/)) {
      if (/^\s*```/.test(raw)) continue; // kod bloğu çitleri
      const t = raw.replace(/\*\*/g, '').trim(), h = t.replace(/^#+\s*/, '').replace(/:$/, '').trim();
      const hd = HEADS.find(([, re]) => re.test(h));
      if (hd) {
        const ti = h.match(/["“]([^"”]+)["”]/), pt = h.match(/parçaya bağla\s*:\s*([^)]+)\)/i), sp = h.match(/spiral\s*:\s*(evet|hayır)/i);
        sec = { type: hd[0], title: ti ? ti[1].trim().slice(0, 60) : '', part: pt ? pt[1].trim() : '', spiral: sp ? low(sp[1]) === 'evet' : true, lines: [] };
        if (!['proje', 'kart', 'notlar', 'atla'].includes(sec.type)) R.blocks.push(sec);
        key = ''; continue;
      }
      if (!sec || isDots(t)) continue;
      if (sec.type === 'proje') {
        const kv = splitKV(t), k = kv && low(kv[0]);
        const F = { 'tür': 'tur', 'şablon': 'sablon', 'proje adı': 'name', 'malzemeler': 'mat', 'nerede kaldım': 'note' };
        if (kv && F[k]) { key = F[k]; R[key] = kv[1] === '…' ? '' : kv[1]; }
        else if (t && (key === 'mat' || key === 'note')) R[key] += (R[key] ? '\n' : '') + t; // çok satırlı malzeme listesi
      } else if (sec.type === 'kart') {
        const kv = splitKV(bullet(t));
        if (kv && kv[0]) R.fields.push({ name: kv[0].replace(/^\([^)]*\)\s*/, '').slice(0, 60), v: isDots(kv[1]) ? '' : kv[1].slice(0, 300) });
      } else if (sec.type === 'notlar') { const n = bullet(t); if (n) R.notes.push(n.slice(0, 300)); }
      else if (sec.type !== 'atla') sec.lines.push(raw.replace(/\*\*/g, ''));
    }
    R.name = R.name.slice(0, 60); R.mat = R.mat.slice(0, 5000); R.note = R.note.slice(0, 5000);
    R.blocks = R.blocks.map(b => {
      const o = { type: b.type, title: b.title, part: b.part };
      // Yarıda kalan sayaç: "Şu anki sıra: 66" / "Şu anki tur: 12".
      const L = b.lines.filter(x => {
        const m = x.match(/^\s*şu\s*anki\s*(?:sıra|tur)\s*:\s*(\d+)/i);
        if (m) o.row = Math.max(1, Math.min(5000, +m[1]));
        return !m && !isDots(x);
      });
      if (b.type === 'tablo') {
        const c = L.find(x => /^\s*sütunlar/i.test(x)) || '';
        // "Sütunlar: (şablondakiler) + eklenecek: Renk, Astar" ya da "Sütunlar: Kesildi, Dikildi"
        o.cols = (/eklenecek\s*:/i.test(c) ? c.split(/eklenecek\s*:/i).pop() : c.slice(c.indexOf(':') + 1)).split(/[,·+]/)
          .map(x => x.trim().slice(0, 20)).filter(x => x && !isDots(x) && !/^\(.*\)$/.test(x));
        o.rows = parseLines(L.filter(x => !/^\s*(sütunlar|satırlar)/i.test(x)).join('\n'), 'tablo');
      } else if (b.type === 'adet' || b.type === 'liste') o.items = parseLines(L.join('\n'), b.type);
      else if (b.type === 'tur') { o.spiral = b.spiral; o.rounds = parseRounds(L.join('\n')).slice(0, 1000); }
      else if (b.type === 'sayac') {
        o.sections = [];
        for (const x of L) {
          const m = x.match(/^\s*başlangıç\s*ilmeği\s*:\s*(\d+)/i);
          if (m) { o.base = Math.min(5000, +m[1]); continue; }
          if (!/^\s*bölüm\b/i.test(x)) continue;
          const s = parseSec(x.trim());
          if (s.err) R.warn.push(`${b.title || 'Sıra sayacı'}: ${s.err}`);
          else if (overlaps(o, s.start, s.end)) R.warn.push(`${b.title || 'Sıra sayacı'}: ${s.name} başka bir bölümle çakışıyor`);
          else o.sections.push(s);
        }
        o.sections.sort((a, c) => a.start - c.start);
      }
      return o;
    });
    return R;
  }

  // Kaydı şablonun kutularına uygular (blocks yerinde değişir). Aynı türde ve aynı adlı kutu doldurulur, yoksa yeni kutu açılır;
  // tablo için adı tutmasa da şablonun boştaki tablosu kullanılır. B: kutu yapıcıları, uid: kimlik üreticisi. Uyarıları döner.
  // others: var olan projeye eklerken projenin kutuları; blocks boş verilir ki hiçbir kutunun üstüne yazılmasın,
  // "parçaya bağla" ise others'taki tablolarda da aranır.
  function applyRecord(blocks, R, B, uid, others = []) {
    const warn = [], used = new Set(), links = [];
    const pick = (r, type = r.type, title = r.title) => {
      const free = blocks.filter(x => x.type === type && !used.has(x));
      let b = free.find(x => low(x.title) === low(title)) || (type === 'tablo' ? free[0] : null);
      if (!b || type === 'sayac' || type === 'tur') {
        blocks.push(b = B[type](title));
        if (type === 'tablo' && r.cols.length) b.cols = []; // yeni tabloda varsayılan "Bitti" sütunu yerine kayıttakiler
      } else if (title) b.title = title;
      used.add(b); return b;
    };
    for (const r of R.blocks) {
      const b = pick(r);
      if (r.type === 'tablo') {
        for (const c of r.cols) if (!b.cols.some(x => low(x.name) === low(c))) b.cols.push({ id: uid(), name: c });
        if (r.rows.length) b.rows = r.rows.map(x => {
          const row = { id: uid(), name: x.name, note: x.note, done: [], na: [] };
          for (const [cn, st] of x.cells || []) {
            const c = b.cols.find(y => low(y.name) === low(cn));
            if (c) row[st === '—' ? 'na' : 'done'].push(c.id); else warn.push(`${b.title}: ${x.name} · "${cn}" sütunu yok`);
          }
          return row;
        });
      } else if (r.type === 'adet' && r.items.length) b.items = r.items.map(x => ({ id: uid(), name: x.name, target: x.n, done: 0 }));
      else if (r.type === 'liste' && r.items.length) b.items = r.items.map(x => ({ id: uid(), name: x.name, done: !!x.done }));
      else if (r.type === 'tur') { b.spiral = r.spiral; b.rounds = r.rounds.map(x => ({ id: uid(), ...x })); if (r.row) b.row = Math.min(r.row, b.rounds.length + 1); }
      else if (r.type === 'sayac') { b.base = r.base || 0; b.sections = r.sections.map(s => ({ id: uid(), ...s })); if (r.row) b.row = r.row; }
      if (r.part) links.push([b, r.part]);
    }
    if (R.fields.length) {
      const k = blocks.find(x => x.type === 'kart') || (blocks.push(B.kart()), blocks[blocks.length - 1]);
      for (const f of R.fields) {
        const ex = k.fields.find(x => low(x.name) === low(f.name));
        if (ex) ex.v = f.v; else k.fields.push({ id: uid(), name: f.name, v: f.v });
      }
    }
    if (R.notes.length) {
      const n = blocks.find(x => x.type === 'notlar') || (blocks.push(B.notlar()), blocks[blocks.length - 1]);
      for (const text of R.notes) n.notes.push({ id: uid(), t: Date.now(), text });
    }
    // Sayaçlar tablolardan önce yazılmış olabilir; parçaya bağlama en sonda.
    for (const [b, name] of links) {
      const t = [...blocks, ...others].find(x => x.type === 'tablo' && x.rows.some(r => low(r.name) === low(name)));
      if (t) b.part = t.id + '/' + t.rows.find(r => low(r.name) === low(name)).id;
      else warn.push(`${b.title}: "${name}" parçası bulunamadı, sayaç Çalış sekmesinde`);
    }
    return warn;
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

  const PM = { secAt, overlaps, incRows, rowInfo, secWarnings, cellNext, rowStep, rowDone, parseRounds, parseLines, parseSec, parseRecord, applyRecord, adetSum, move, moveWithin, logWork, weekWork, WORK_CAP, dayCoins, load, save };
  g.PM = PM;
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof window !== 'undefined' ? window : globalThis);
