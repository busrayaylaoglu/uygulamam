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
    ['tur', /^TUR SAYACI/], ['adet', /^ADET LİSTESİ/], ['liste', /^YAPILACAKLAR/], ['motif', /^MOTİF(?=\s|$)/], ['notlar', /^BİR DAHAKİNE NOTLARI/], ['atla', /^YAPILIS\.MD/]];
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

  // ---------- Motifler ----------
  // Motif: { name, hook, size, src, done (örülen adet), row (0: şu an örülmüyor), step, rounds }.
  // Tur: { color, cn (rengin adı), rep (kaç kez), items, ch (başlangıç zinciri, ilk ilmeğin yerine geçer), ss (kaydırma ilmekle kapat), n (elle yazılan tur sonu), text (not) }.
  // İlmek satırı: { s: tür, n: adet, c: MULTI türlerinde içinde kaç ilmek, at: nereye, k: köşe }. Zincir, piko ve atlamanın yeri (at) olmaz.
  // s 'atl': alttaki turda n ilmek atlanır; örülmez, sayılmaz. at 'alt': bir önceki turun üstünden, onun altındaki tura (uzun ilmek).
  // at 'iki': birlikte kapatılan ilmeklerin ilk yarısı bir yere, kalanı sıradakine girer.
  const ST = { zn: 'zincir', ky: 'kaydırma ilmek', sk: 'sık iğne', ht: 'yarım trabzan', tr: 'trabzan', ct: 'çift trabzan', atl: 'ilmek atla' };
  // Birkaç ilmekten oluşanlar: [ad, içindeki ilmek, sonek, alışılmış sayı]
  const MULTI = { yt: ['yaprak', 'trabzan', ' birlikte', 3], yc: ['yaprak', 'çift trabzan', ' birlikte', 3], yf: ['fıstık', 'yarım trabzan', ' birlikte', 3], yp: ['patlamış mısır', 'trabzan', '', 5], pk: ['piko', 'zincir', '', 3] };
  const AT = { halka: 'halkaya', ilmek: 'ayrı ilmeklere', tek: 'tek ilmeğe', bosluk: 'boşluğa', ayni: 'aynı yere', alt: 'alt turdaki ilmeğe', iki: 'iki ayrı yere' };
  const isFree = s => s === 'zn' || s === 'pk' || s === 'atl';
  const canSplit = s => !!MULTI[s] && !!MULTI[s][2]; // sadece birlikte kapatılanların ayakları ayrılır
  const inner = i => i.c + ' ' + MULTI[i.s][1] + MULTI[i.s][2];
  const COLORS = { beyaz: '#ffffff', krem: '#f3e6c8', 'sarı': '#f2c230', hardal: '#c9962b', turuncu: '#ee8434', somon: '#f29c85', 'kırmızı': '#cf3434', bordo: '#7d2238', pembe: '#ee92b4',
    mor: '#7d55a8', lila: '#b79bd6', mavi: '#4a86c8', lacivert: '#27406e', turkuaz: '#3fb0ac', mint: '#a5d8c0', 'yeşil': '#5b9a5b', haki: '#858a4b', kahverengi: '#805636', bej: '#d8c3a0', gri: '#9a9a9a', siyah: '#2a2a2a' };
  const HEX = /^#[0-9a-f]{6}$/i, MAX_ST = 1000; // bir turda en çok ilmek + zincir; şema çizimi telefonu yormasın
  const colorOf = name => COLORS[low(name)] || null;

  const roundSize = r => r.items.reduce((t, i) => t + i.n, 0) * r.rep;
  // Tur sonu ilmek: elle yazıldıysa o, yoksa ilmeklerden hesap (zincir, piko ve kaydırma ilmek sayılmaz).
  const roundSum = r => r.items.reduce((t, i) => t + (isFree(i.s) || i.s === 'ky' ? 0 : i.n), 0) * r.rep;
  const roundN = r => r.n || roundSum(r) || null;
  const itemText = i => `${i.n} ${MULTI[i.s] ? `${MULTI[i.s][0]} (${inner(i)})` : ST[i.s]}${isFree(i.s) ? '' : ' ' + AT[i.at]}${i.k ? ' (köşe)' : ''}`;
  // parseRound'un geri okuyabildiği yazı.
  const roundText = r => [r.ch && `başlangıç ${r.ch} zincir (ilk ilmek sayılır)`, r.items.length && (r.rep > 1 ? r.rep + ' kez: ' : '') + r.items.map(itemText).join(' + '),
    r.ss && 'kaydırma ilmekle kapat'].filter(Boolean).join(' · ');

  function parseItem(t) {
    const m = low(t).replace(/\s+/g, ' ').match(/^(\d+) ?(yaprak|fıstık|patlamış mısır|piko|zincir|ilmek atla|kaydırma ilmek|sık iğne|yarım trabzan|çift trabzan|trabzan)(?: ?\( ?(\d+) (yarım trabzan|çift trabzan|trabzan|zincir)(?: birlikte)? ?\))? ?(.*)$/);
    if (!m) return null;
    // Parantez yazılmadıysa alışılmış sayı kullanılır; yaprakta hangi ilmek olduğu belli olmadığından parantez şart.
    const s = Object.keys(ST).find(k => ST[k] === m[2] && !m[3]) || Object.keys(MULTI).find(k => MULTI[k][0] === m[2] && (m[3] ? MULTI[k][1] === m[4] : m[2] !== 'yaprak'));
    const i = { s, n: +m[1] }, where = m[5].replace(/\(?köşe\)?/, '').trim(), at = Object.keys(AT).find(k => AT[k] === where);
    if (!s || i.n < 1 || i.n > 200 || (where && !at)) return null;
    if (MULTI[s]) { i.c = m[3] ? +m[3] : MULTI[s][3]; if (i.c < 2 || i.c > 9) return null; }
    if (at === 'iki' && !canSplit(s)) return null;
    if (!isFree(s)) i.at = at || 'ilmek';
    if (/köşe/.test(m[5]) && s !== 'atl') i.k = true;
    return i;
  }
  // "Zemin #b79bd6 · başlangıç 3 zincir · 4 kez: 3 trabzan boşluğa (köşe) + 2 zincir (köşe) + … · kaydırma ilmekle kapat · tur sonu 48 · not: …"
  // Okunamayan bölüm kaybolmaz: turun notuna yazılır, bad: true olur. Renk yazılmadıysa önceki turun rengi sürer.
  function parseRound(t, prev) {
    const r = { color: prev ? prev.color : COLORS.lila, cn: prev ? prev.cn : '', rep: 1, items: [], ch: 0, ss: false, n: 0, text: '' }, notes = [];
    let bad = false;
    t.split('·').map(x => x.trim()).filter(Boolean).forEach((seg, i) => {
      const l = low(seg); let m;
      if ((m = l.match(/^tur sonu\s*:?\s*(\d+)/))) r.n = Math.min(5000, +m[1]);
      else if ((m = l.match(/^başlangıç\s*(?:zinciri)?\s*:?\s*(\d+)/))) r.ch = Math.min(10, +m[1]);
      else if (/^kaydırma ilmekle/.test(l)) r.ss = true;
      else if ((m = seg.match(/^not\s*:\s*(.*)$/i))) notes.push(m[1]);
      else {
        m = l.match(/^(\d+)\s*kez\s*:\s*(.*)$/);
        const rep = m ? +m[1] : 1, items = (m ? m[2] : l).split('+').map(x => parseItem(x.trim()));
        if (!r.items.length && items.every(Boolean) && items.length <= 30 && rep >= 1 && roundSize({ items, rep }) <= MAX_ST) { r.items = items; r.rep = rep; }
        else if (i === 0 && !/\d/.test(l.replace(/#[0-9a-f]{6}/, ''))) {
          const h = l.match(/#[0-9a-f]{6}/); r.cn = seg.replace(/#[0-9a-f]{6}/i, '').trim().slice(0, 30);
          r.color = h ? h[0] : colorOf(r.cn) || r.color;
        } else { notes.push(seg); bad = true; }
      }
    });
    r.text = notes.join(' · ').slice(0, 300);
    return { r, bad };
  }

  // ---------- Motif şeması ----------
  // Turun bütün ilmekleri sırayla: x (tur boyunca genişlikle yer), pl (alttaki turda kaçıncı yere yapıldığı), g (kaçıncı tekrar), alt (uzun ilmek).
  const H = { zn: 6, ky: 6, sk: 13, ht: 18, tr: 24, ct: 32, yt: 27, yc: 35, yf: 23, yp: 28, pk: 6 };
  const bow = s => s === 'yf' || s === 'yp' ? 4 : 6; // kolların yana açılması
  const ringR = c => 2 + c / 2; // pikonun zincir halkası
  const wide = i => i.s === 'pk' ? 2 * ringR(i.c) + 3 : MULTI[i.s] ? 7 + bow(i.s) * (i.c - 1) : i.s === 'ky' ? 8 : 10;
  // gap: iki ayrı yere giren ilmeklerin ayakları arasında kalan ilmek. skip: atlanan yerler.
  function layRound(r, gap = 0) {
    const E = [], skip = []; let pl = -1, x = 0, was = -1, wait = 0, alt = false;
    const next = () => { for (; wait; wait--) skip.push(++pl); pl++; };
    for (let g = 0; g < r.rep; g++) r.items.forEach((i, ii) => {
      if (i.s === 'atl') { wait += i.n; return; }
      const own = i.at === 'ilmek' || i.at === 'halka' || i.at === 'iki', join = i.at === 'ayni' && ii > 0 && (pl >= 0 || alt);
      if (!isFree(i.s)) alt = i.at === 'alt' || (join && alt);
      if (!isFree(i.s) && !own && !join && !alt) next();
      for (let q = 0; q < i.n; q++) {
        if (!isFree(i.s) && own) next();
        const e = { i, g, pl: pl + (alt && !isFree(i.s) ? .5 : 0), alt: alt && !isFree(i.s) };
        if (e.pl !== was) { x += 4; was = e.pl; } // yeni yere geçerken küçük boşluk
        const w = wide(i); e.x = x + w / 2; E.push(e); x += w;
        if (i.at === 'iki') e.pl2 = was = pl += 1 + gap;
      }
    });
    for (; wait; wait--) skip.push(++pl);
    // Köşe: aynı tekrarda yan yana "köşe" işaretli ilmekler. Tam dört köşe varsa tur karedir.
    const runs = [];
    E.forEach((e, n) => { if (e.i.k) { const p = E[n - 1]; p && p.i.k && p.g === e.g ? runs[runs.length - 1].push(e) : runs.push([e]); } });
    const corners = runs.map(q => {
      const s = q.filter(e => !isFree(e.i.s));
      return { x: (q[0].x + q[q.length - 1].x) / 2, pl: s.length ? (s[0].pl + s[s.length - 1].pl) / 2 : q[0].pl + .5 };
    });
    return { E, skip, W: x, P: Math.max(1, pl + 1), corners: corners.length === 4 ? corners : null, nCorner: corners.length };
  }

  // Turun çevresinde u (0–1) noktası; 0 üst orta, sağ elle örüldüğü gibi saat yönünün tersine. Karede r kenarın yarısıdır.
  function ptAt(u, r, sq, mir) {
    const M = mir ? -1 : 1;
    if (!sq) return [-Math.sin(u * 2 * Math.PI) * r * M, -Math.cos(u * 2 * Math.PI) * r];
    const q = (((u % 1) + 1) * 8 + 1) % 8, f = (q % 2 - 1) * r;
    return [[-f, -r], [-r, f], [f, r], [r, -f]][Math.floor(q / 2)].map((v, i) => i ? v : v * M);
  }
  const f1 = v => Math.round(v * 10) / 10;
  const oval = ([x, y], [dx, dy], a, b) => {
    const l = Math.hypot(dx, dy) || 1, ex = dx / l * a, ey = dy / l * a, A = `A${f1(a)} ${f1(b)} ${f1(Math.atan2(dy, dx) * 180 / Math.PI)} 1 1 `;
    return `M${f1(x - ex)} ${f1(y - ey)}${A}${f1(x + ex)} ${f1(y + ey)}${A}${f1(x - ex)} ${f1(y - ey)}Z`;
  };
  // Bir ilmeğin sembolü, dipten (b) tepeye (t). ch: bu ilmeğin (yaprakta ilk kolun) yerine geçen zincir sayısı. { d: çizgi, fill: dolu }
  // legs: ayakları ayrı yerlere giren ilmekte her ayağın dibi.
  function symbol(i, b, t, ch, legs) {
    const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const at = (k, o) => [b[0] + ux * k * L - uy * o, b[1] + uy * k * L + ux * o], s = p => f1(p[0]) + ' ' + f1(p[1]);
    const line = (k1, o1, k2, o2) => `M${s(at(k1, o1))}L${s(at(k2, o2))}`;
    const leg = (o, n) => `M${s(b)}Q${s(at(.5, 2 * o))} ${s(t)}` + [[], [.5], [.42, .58]][n].map(k => line(k - 2 / L, o - 3, k + 2 / L, o + 3)).join('');
    const chain = o => Array.from({ length: ch }, (_, q) => { const k = (q + .5) / ch; return oval(at(k, o * 4 * k * (1 - k)), [dx, dy], L / ch / 2, 2.2); }).join('');
    if (i.s === 'zn') return { d: oval([(b[0] + t[0]) / 2, (b[1] + t[1]) / 2], [dx, dy], 4.5, 2.2), fill: '' };
    if (i.s === 'ky') return { d: '', fill: oval(at(.5, 0), [uy, -ux], 3.5, 2) };
    if (i.s === 'pk') { // zincirler küçük bir halka olur
      const R = ringR(i.c), c = at(.5, 0);
      return { d: Array.from({ length: i.c }, (_, q) => { const a = 2 * Math.PI * q / i.c + Math.atan2(dy, dx), x = Math.cos(a), y = Math.sin(a); return oval([c[0] + R * x, c[1] + R * y], [-y, x], Math.min(3, R * Math.sin(Math.PI / i.c)), 1.5); }).join(''), fill: '' };
    }
    if (legs) return { d: legs.map((p, q) => symbol({ s: { yt: 'tr', yc: 'ct', yf: 'ht' }[i.s], leg: true }, p, t, q ? 0 : ch).d).join('') + line(1, -4, 1, 4), fill: '' };
    // Patlamış mısırın tepesi zincirle toplanır: düz çizgi yerine oval.
    if (MULTI[i.s]) return { d: Array.from({ length: i.c }, (_, q) => { const o = (q - (i.c - 1) / 2) * bow(i.s); return ch && !q ? chain(o) : leg(o, { yc: 2, yf: 0 }[i.s] ?? 1); }).join('')
      + (i.s === 'yp' ? oval(t, [uy, -ux], 5, 2) : line(1, -3, 1, 3)), fill: '' };
    if (ch) return { d: chain(0), fill: '' };
    if (i.s === 'sk') return { d: line(0, 0, 1, 0) + (k => line(k, -4, k, 4))(i.at === 'alt' ? Math.max(.5, 1 - 7 / L) : .5), fill: '' };
    return { d: leg(0, { ct: 2, ht: 0 }[i.s] ?? 1) + (i.leg ? '' : line(1, -4, 1, 4)), fill: '' };
  }
  // Açık ip açık zeminde, koyu ip koyu zeminde kaybolmasın: alttaki kenar çizgisi (.u) sadece o temada görünür (stil.css).
  const ink = (d, fill, color) => {
    const [r, g, b] = [1, 3, 5].map(k => parseInt(color.slice(k, k + 2), 16)), l = (r * 3 + g * 6 + b) / 2550, u = l > .68 ? 'lt' : l < .35 ? 'dk' : '';
    return (u ? `<path class="u ${u}" d="${d}${fill}" fill="none" stroke-width="3.2"/>` : '')
      + (d ? `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.7"/>` : '') + (fill ? `<path d="${fill}" fill="${color}"/>` : '');
  };

  // Alttaki turda girilebilecek yerler, örülme sırasıyla. k: 's' ilmeğin tepesi, 'b' boşluk, '-' girilmeyen ilmek; x: turdaki yeri, h: yarım genişliği,
  // e: ilmeğin kendisi, tip: boşluk bir yelpazenin tepesinde mi (iki yanındaki ilmekler aynı yerden çıkıyor).
  // mode 0: boşluk = zincir kemeri. 1: zincirsiz yan yana duran kümelerin arası da boşluk (granny). 2: her zincir ayrı bir ilmek.
  // ky: kaydırma ilmeğin tepesine girilir mi (tur sonuna sayılmadığı için tarifler ikisini de yapar).
  function sites(p, mode, ky) {
    const S = [];
    for (const e of p.E) {
      const { i, x, pl } = e; if (i.s === 'pk') continue;
      const l = S[S.length - 1], z = i.s === 'zn' && mode < 2;
      if (z && l && l.z) { l.b = x; continue; }
      if (mode === 1 && !z && l && l.k === 's' && l.pl !== pl) S.push({ k: 'b', a: l.a, b: x });
      S.push({ k: z ? 'b' : i.s === 'ky' && !ky ? '-' : 's', z, a: x, b: x, pl, e: z ? null : e });
    }
    // Turun sonu başına bağlanır: iki uçtaki zincirler tek kemer, sadece zincirden oluşan tur tam bir halkadır.
    const f = S[0], l = S[S.length - 1];
    if (f && f.z && l.z) f.a = (f === l ? f.b : S.pop().a) - p.W;
    else if (mode === 1 && f !== l && f.k === 's' && l.k === 's' && f.pl !== l.pl) S.push({ k: 'b', a: l.a, b: f.a + p.W });
    return S.map((z, n) => ({ k: z.k, x: (z.a + z.b) / 2, h: (z.b - z.a) / 2, e: z.e, tip: !z.e && !!S[n - 1] && !!S[n + 1] && S[n - 1].pl === S[n + 1].pl }));
  }
  // Turu ören gibi ilerler: L'deki ilk yer S[j]'ye girer, sonrakiler sıradaki ilmeğe ya da boşluğa; atlananlar ilmek sayılır. Tur tam kapanmazsa null.
  // to[yer]: alttaki karşılığı. free: ilmekten boşluğa geçerken boşta kalan, atlandığı yazılmamış ilmek.
  function walk(S, L, j, P) {
    const n = S.length, to = [];
    let i = j, free = 0;
    for (let k = 1; k <= L.length; k++) {
      const o = L[k - 1], z = L[k % L.length];
      let at = o.pl, skip = z.pl - o.pl - 1 + (k < L.length ? 0 : P);
      for (i++; i <= j + n; i++) {
        const y = S[i % n];
        if (skip) { if (y.k === 's') { skip--; to[++at % P] = y; } }
        else if (y.k === z.k) break;
        else if (y.k === 's' && o.k === 's') free++;
      }
      if (i > j + n || (i === j + n) !== (k === L.length)) return null;
      to[z.pl] = S[i % n];
    }
    return { to, free };
  }

  // q turunun girdiği yerleri (q.L) alttaki p turuna bağlar. turn: q, alttakine göre serbestçe dönebilir. Tur oturmuyorsa null.
  // Sonuç: walk'ın verdiği + d (turun alttakine göre ortak kayması; turn değilse 0).
  // Nereden başlandığı (j) sırayla şöyle seçilir: 1) en az ilmek boşta kalsın. 2) Kareye dönen turda köşe en çıkık yere gelsin (uzun ilmek, yelpazenin tepesi).
  // 3) Tarifin sözü (j0): alttaki turun başından sonraki ilk uygun yer; tur "ilmek atla" ile başlıyorsa o kadar ilmek sonrası. 4) İlmekler en az kaysın.
  // Atlama olan turda başlangıç tarifte çoğu zaman eksiktir (ör. "yaprağın ortasından başla"); orada 3 sadece eşitliği bozar.
  function seat(p, q, turn) {
    const { L, P } = q, C = turn && q.corners, wrap = v => v - Math.round(v), sum = a => a.reduce((t, v) => t + v, 0);
    if (!L.length) return null;
    const U = L.filter(z => z.u !== undefined), say = turn && L[0].pl ? 1e5 : turn && L.length === P ? 1e3 : 1e-3;
    // Yer ne kadar çıkık: ilmeğin boyu (aynı yerden çıkanların ortadakisi biraz fazla, alt tura inen uzun ilmek 0); yelpazenin tepesindeki boşluk 1, diğerleri 0.
    const up = z => !z.e ? +z.tip : z.e.alt ? 0 : H[z.e.i.s] - Math.abs(z.x - p.mid(z.e.pl)) / 100;
    let fit = null, best = Infinity;
    const pick = (S, run) => {
      const peak = C && Object.fromEntries(['s', 'b'].map(k => [k, Math.max(0, ...S.filter(z => z.k === k).map(up))]));
      let j0 = 0, skip = L[0].pl; while (j0 < S.length && (skip || S[j0].k !== L[0].k)) if (S[j0++].k === 's' && skip) skip--;
      for (const z of S) z.u = p.top(z.x);
      const per = S.length / p.r.rep; // alttaki turun her tekrarı aynıdır
      // own: tarifin sözüne uyan başlangıçlar. Söz ağır basıyorsa ve onlar tutuyorsa ötekilere bakılmaz; büyük turda çizim yavaşlamasın.
      for (const own of [true, false]) if (own || !fit || fit.free || C || say < 1) S.forEach((z, j) => {
        const f = z.k === L[0].k && !((j - j0) % per) === own && run(j); if (!f) return;
        // Ayrı yere giren ayakların ortası tepenin altına gelir.
        const at = pl => f.to[pl].u, off = z => wrap(at(z.pl) + (z.two === undefined ? 0 : wrap(at(z.two) - at(z.pl)) / 2) - z.u), o = off(U[0]);
        const D = U.map(z => turn ? o + wrap(off(z) - o) : off(z)), d = turn ? wrap(sum(D) / D.length) : 0;
        const low = C ? sum(C.map(c => { const z = f.to[c.pl]; return z && peak[z.k] ? 1 - up(z) / peak[z.k] : 0; })) : 0;
        const cost = f.free * 1e6 + low * 1e4 + (own ? 0 : say) + sum(D.map(v => Math.abs(wrap(v - d)))) + Math.abs(d) * 1e-4;
        if (cost < best - 1e-9) { best = cost; fit = { ...f, d }; }
      });
    };
    const ky = p.E.some(e => e.i.s === 'ky') ? [true, false] : [true], all = [0, 1, 2].map(mode => ky.map(k => sites(p, mode, k)));
    for (const S of all.flat()) if (!fit || fit.free) pick(S, j => walk(S, L, j, P));
    // Atlama yazılmamış ama sayı tam bölünüyorsa her seferinde aynı sayıda ilmek ya da boşluk atlanıyordur.
    if (U.length === P && P > 1 && U.every(z => z.k === L[0].k)) for (const A of all.slice(0, 2).flat()) {
      const S = A.filter(z => z.k === L[0].k), r = S.length / P;
      if (!fit && r > 1 && Number.isInteger(r)) pick(S, j => ({ free: 0, to: L.map((z, k) => S[(j + k * r) % S.length]) }));
    }
    return fit;
  }

  // Uzun ilmeğin inebileceği yerler (p: önceki tur): p'de atlandığı yazılan ilmekler; yazılmadıysa p'nin altında boş kalan ilmek ve boşluklar.
  function under(p) {
    if (p.skip.length || !p.fit) return (p.skip.length ? p.skip : Array.from({ length: p.P }, (_, k) => k)).map(p.base);
    const used = new Set(p.fit.to.map(z => z.x)), S = sites(p.p, 1, true), open = S.filter(z => !used.has(z.x));
    return (open.length ? open : S).map(z => p.p.top(z.x));
  }

  // Turların çevredeki yeri (yarıçap hariç). Her tura şunlar eklenir: sq (kare mi), top(x): ilmeğin tepesi, base(pl): alttaki yeri,
  // L: alttaki turda girdiği yerler, fit: o yerlerin karşılıkları (seat). Alttakine oturmayan turda fit null'dır, dipler eşit aralıkla dağıtılır.
  function layMotif(m) {
    const R = m.rounds.map((r, i) => ({ r, no: i + 1, ...layRound(r) })).filter(q => q.E.length);
    const wrap = v => v - Math.round(v), fs = R.findIndex(q => q.corners);
    R.forEach((q, n) => {
      const p = R[n - 1], N = p ? p.E.filter(e => !isFree(e.i.s) && e.i.s !== 'ky').length : 0;
      // Atlamalar yazıldığı hâlde altta ilmek artıyorsa artanlar iki ayrı yere giren ayakların arasında kalmıştır.
      const two = q.E.filter(e => e.pl2 !== undefined).length, gap = two ? (N - q.P) / two : 0;
      if (gap > 0 && Number.isInteger(gap)) Object.assign(q, layRound(q.r, gap));
      const { E, W, P, corners: C } = q; q.sq = !!C || !!(p && p.sq); q.ph = 0;
      // Bir yerin ortası: oraya giren ilmeklerin (yoksa zincirlerin) ortası; arkasından gelen zincir sayılmaz.
      const mid = pl => { const a = E.filter(e => e.pl === pl), w = a.filter(e => !isFree(e.i.s)), s = w.length ? w : a; return (s[0].x + s[s.length - 1].x) / 2; };
      const start = q.start = E.find(e => !isFree(e.i.s)), x0 = !start ? E[0].x : start.alt ? start.x : mid(start.pl), pl0 = start ? Math.floor(start.pl) : 0;
      // Köşeler arasını orantılı dağıtır: v değeri köşe değerleri arasındaki yerine göre u olur.
      const map = (v, key, tot, v0) => {
        if (!C) return q.ph + (v - v0) / tot;
        const c = C.map(z => z[key]); let i = -1; while (i < 3 && v >= c[i + 1]) i++;
        const lo = i < 0 ? c[3] - tot : c[i], hi = i === 3 ? c[0] + tot : c[i + 1];
        return (2 * i + 1) / 8 + (v - lo) / (hi - lo) / 4;
      };
      q.top = x => map(x, 'x', W, x0); q.mid = mid;
      q.base = pl => map(pl, 'pl', P, Math.max(0, pl0));
      q.seam = () => q.top(E[0].x - wide(E[0].i) / 2 - 2);
      if (!p) return;
      // Uzun ilmek ve halkaya giren ilmek alttaki turda yer tutmaz. two: ayakları ayrı yerlere giren ilmeğin ikinci yeri.
      const L = q.L = [];
      for (const e of E) {
        if (isFree(e.i.s) || e.alt || e.i.at === 'halka' || (L.length && L[L.length - 1].pl === e.pl)) continue;
        if (e.pl2 === undefined) L.push({ pl: e.pl, k: e.i.at === 'bosluk' ? 'b' : 's', u: q.top(mid(e.pl)) });
        else L.push({ pl: e.pl, k: 's', u: q.top(e.x), two: e.pl2 }, { pl: e.pl2, k: 's' });
      }
      const turn = !C || fs === n, fit = q.fit = seat(p, q, turn); let d = 0;
      if (fit) { d = fit.d; q.base = pl => p.top(fit.to[pl].x); }
      else if (!q.sq) d = start && start.alt ? wrap(under(p)[0] - q.top(x0)) : p.ph;
      else if (!C) d = p.seam(); // kareden sonra köşesiz tur
      else if (turn) d = -(1 / 8 - p.ph) % (1 / p.P);
      // Yuvarlak tur kendisi döner; ilk kare turda ise içteki yuvarlak, köşe ilmeği tam köşegene gelecek kadar döner.
      if (!C) q.ph += d; else if (turn) R.slice(0, n).forEach(z => { z.ph -= d; });
      q.p = p;
    });
    return R;
  }

  // Motifin şeması (SVG yazısı). mir: solak için ayna. cur: vurgulanacak tur (1'den başlar), 0 ise hepsi aynı.
  // İlmeği girilmemiş turlar (sadece not) çizilmez. Çizilecek tur yoksa ''.
  // shortcut: bir kez kareye dönen motif hep kare çizilir; kareden yuvarlağa dönen motif gerekirse burası değişir.
  function motifChart(m, { mir = false, cur = 0 } = {}) {
    const R = layMotif(m);
    if (!R.length) return '';
    let r0 = 8, out = '';
    for (const q of R) {
      const { E, W, p, sq, top } = q, sq0 = !!p && p.sq, h = Math.max(...E.map(e => H[e.i.s]));
      const r1 = Math.max(r0 + h + (sq0 || r0 > 8 ? 5 : 0), W / (sq ? 8 : 2 * Math.PI)), spots = new Map(); let d = '', fill = '', deep;
      q.foot = u => ptAt(u, q.rb, sq0, mir); q.rb = r0 + (r0 > 8 ? 3 : 0);
      for (const e of E) {
        const u = top(e.x), t = ptAt(u, r1, sq, mir), ch = e === q.start ? q.r.ch : 0; let y;
        if (e.i.s === 'zn') { d += symbol(e.i, ptAt(u - .002, r1, sq, mir), ptAt(u + .002, r1, sq, mir)).d; continue; }
        if (e.i.s === 'pk') { d += symbol(e.i, ptAt(u, r1 + 2, sq, mir), ptAt(u, r1 + 2 + 2 * ringR(e.i.c), sq, mir)).d; continue; }
        if (e.alt) { // en yakın boş yere, önceki turun dibine kadar iner
          const far = v => Math.abs(v - u - Math.round(v - u)); if (p) deep = deep || under(p);
          y = symbol({ ...e.i, at: 'alt' }, (p || q).foot((deep || [u]).reduce((a, b) => far(b) < far(a) ? b : a)), t, ch);
        } else if (e.pl2 !== undefined) {
          const half = Math.ceil(e.i.c / 2), legs = Array.from({ length: e.i.c }, (_, k) => {
            const n = k < half ? half : e.i.c - half, o = (k < half ? k : k - half) - (n - 1) / 2; return q.foot(q.base(k < half ? e.pl : e.pl2) + o * 4 / (2 * Math.PI * q.rb)); });
          y = symbol(e.i, ptAt(u, q.rb, sq0, mir), t, ch, legs);
        } else {
          if (!spots.has(e.pl)) { // max: dipler girdiği ilmeğin ya da boşluğun dışına taşmaz. k: bir yere giren dipler birbirine yaklaşır, geniş kemere yayılır.
            const z = q.fit && q.fit.to[e.pl], px = 1 / ((sq0 ? 8 : 2 * Math.PI) * q.rb), w = E.filter(v => v.pl === e.pl && !isFree(v.i.s));
            const max = !z ? 1 : z.k === 'b' ? Math.max(3 * px, (p.top(z.x + z.h) - p.top(z.x - z.h)) / 2) : 2.5 * px, half = (top(w[w.length - 1].x) - top(w[0].x)) / 2;
            spots.set(e.pl, { mid: top(q.mid(e.pl)), max, k: z && z.k === 'b' && half ? Math.max(.35, Math.min(1, max / half)) : .35 });
          }
          const { mid, max, k } = spots.get(e.pl);
          y = symbol(e.i, q.foot(q.base(e.pl) + Math.max(-max, Math.min(max, (u - mid) * k))), t, ch);
        }
        d += y.d; fill += y.fill;
      }
      const us = q.seam();
      if (q.r.ss) fill += oval(ptAt(us, r1, sq, mir), [1, 0], 3, 1.8);
      const [nx, ny] = ptAt(us, (r0 + r1) / 2, sq, mir);
      out += `<g data-r="${q.no}"${cur && cur !== q.no ? ' opacity=".28"' : ''}>${ink(d, fill, HEX.test(q.r.color) ? q.r.color : COLORS.lila)}<text x="${f1(nx)}" y="${f1(ny + 3)}">${q.no}</text></g>`;
      r0 = r1 + Math.max(0, ...E.map(e => e.i.s === 'pk' ? 2 * ringR(e.i.c) + 2 : 0)); // piko turun dışına taşar
    }
    const z = f1(r0 + 8);
    return `<svg class="mchart" viewBox="${-z} ${-z} ${2 * z} ${2 * z}" role="img" aria-label="Tığ şeması, ${R.length} tur${mir ? ', solak için ayna' : ''}"><circle r="7" fill="none" stroke="var(--ink)" stroke-width="1.5"/>${out}</svg>`;
  }
  // İlmeklerinin yeri alttaki turla tutmayan turların açıklaması; m.rounds ile aynı sırada, sorun yoksa ''.
  function chartWarn(m) {
    const out = m.rounds.map(() => ''), say = a => a.filter(([n]) => n).map(([n, t]) => n + ' ' + t).join(' ve ');
    for (const { no, p, L, fit, skip } of layMotif(m)) {
      if (!p || !L.length || no - p.no > 1) continue; // arada ilmeği girilmemiş tur varsa karşılaştırılamaz
      const n = (a, k) => a.filter(z => z.k === k).length, b = n(L, 'b'), S = sites(p, b > n(sites(p, 0, true), 'b') ? 1 : 0, true);
      if (!fit) out[no - 1] = `${no}. tur alttaki turla tutmuyor: ${say([[n(L, 's'), 'ilmeğe'], [b, 'boşluğa']])} giriyor${skip.length ? `, ${skip.length} ilmek atlıyor` : ''}; altta `
        + say([[n(S, 's'), 'ilmek'], b ? [n(S, 'b'), 'boşluk'] : [p.E.filter(e => e.i.s === 'zn').length, 'zincir']]) + ' var. İlmekleri eşit aralıkla çizildi.';
      else if (fit.free) out[no - 1] = `${no}. turda ${fit.free} ilmek boşta kalıyor: boşluğa geçmeden önce atlandığı yazılmamış. Şemada ilmekler biraz kaymış olabilir.`;
    }
    return out;
  }
  // Motifte geçen sembollerin açıklaması: [[svg, ad]].
  function chartKey(m) {
    const K = new Map(), box = y => `<svg viewBox="-12 -20 24 40" aria-hidden="true">${y}</svg>`, gray = '#9a9a9a';
    K.set('halka', [box('<circle r="7" fill="none" stroke="var(--ink)" stroke-width="1.5"/>'), 'sihirli halka']);
    const add = i => { if (i.s === 'atl') return; const far = i.at === 'alt', id = i.s + (i.c || '') + (far ? 'alt' : ''), y = symbol(i, i.s === 'zn' ? [-1, 0] : [0, H[i.s] / 2], i.s === 'zn' ? [1, 0] : [0, -H[i.s] / 2]);
      if (!K.has(id)) K.set(id, [box(ink(y.d, y.fill, gray)), MULTI[i.s] ? `${MULTI[i.s][0]}: ${inner(i)}` : far ? `uzun ${ST[i.s]} (alt tura)` : ST[i.s]]); };
    for (const r of m.rounds) if (r.items.length) { if (r.ch) add({ s: 'zn' }); r.items.forEach(add); if (r.ss) add({ s: 'ky' }); }
    return [...K.values()];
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
      else if (b.type === 'motif') {
        Object.assign(o, { hook: '', size: '', src: '', done: 0, rounds: [] });
        const F = { 'tığ no': 'hook', 'bitmiş boy': 'size', 'kaynak': 'src' };
        for (const x of L) {
          const kv = splitKV(x.trim().replace(/^[-•*]\s+/, '')), k = kv && low(kv[0]);
          if (kv && isDots(kv[1])) continue;
          if (F[k]) o[F[k]] = kv[1].slice(0, 300);
          else if (k === 'örülen adet') o.done = Math.min(10000, parseInt(kv[1], 10) || 0);
          else if (/^tur\s*\d+$/.test(k) && o.rounds.length < 100) {
            const { r, bad } = parseRound(kv[1], o.rounds[o.rounds.length - 1]); o.rounds.push(r);
            if (bad) R.warn.push(`${b.title || 'Motif'}: ${o.rounds.length}. turun bir kısmı okunamadı, turun notuna yazıldı`);
          } else R.warn.push(`${b.title || 'Motif'}: "${x.trim().slice(0, 40)}" okunamadı`);
        }
      } else if (b.type === 'sayac') {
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
      if (r.type === 'motif') { // Motifler tek kutuda toplanır: varsa projenin kutusuna eklenir, var olan motife dokunulmaz.
        const k = [...blocks, ...others].find(x => x.type === 'motif') || (blocks.push(B.motif()), blocks[blocks.length - 1]);
        k.motifs.push({ id: uid(), name: r.title || 'Motif', hook: r.hook, size: r.size, src: r.src, done: r.done,
          row: r.rounds.length && r.row ? Math.min(r.row, r.rounds.length) : 0, step: 0, rounds: r.rounds.map(x => ({ id: uid(), ...x })) });
        continue;
      }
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

  const PM = { secAt, overlaps, incRows, rowInfo, secWarnings, cellNext, rowStep, rowDone, parseRounds, parseLines, parseSec, parseRecord, applyRecord, ST, MULTI, AT, isFree, canSplit, HEX, MAX_ST, colorOf, roundSize, roundSum, roundN, roundText, parseRound, layRound, layMotif, motifChart, chartWarn, chartKey, adetSum, move, moveWithin, logWork, weekWork, WORK_CAP, dayCoins, load, save };
  g.PM = PM;
  if (typeof module !== 'undefined') module.exports = PM;
})(typeof window !== 'undefined' ? window : globalThis);
