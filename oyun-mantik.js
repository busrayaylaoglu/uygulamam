// Oyunlaştırmanın saf hesapları: rozetler, takvim, kasaba odalarının aşamaları.
// Hepsi Hedeflerim'in tamamlama geçmişinden (S.hist) türetilir, ayrıca saklanmaz.
// Tarayıcıda window.OY olur, Node'da test için module.exports.
(function (g) {
  const HM = g.HM || require('./hedef-mantik.js');

  const STAGES = [1, 5, 15, 30, 60, 100, 150, 200]; // oda aşaması için gereken iş sayıları; her aşama bir eşya
  const stageOf = n => STAGES.filter(s => n >= s).length; // 0..8
  const nextNeed = n => { const s = STAGES.find(x => x > n); return s ? s - n : 0; };
  const DIM_DAYS = 7; // bu kadar gün iş bitmeyen oda solar

  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);

  function bestStreak(full) {
    let b = 0;
    for (const d of new Set(full)) b = Math.max(b, HM.streak(full, d));
    return b;
  }

  // Alan başına iş sayısı, son iş günü, aşama ve solgunluk.
  function areaStats(hist, today) {
    const m = {};
    for (const h of hist) {
      const s = m[h.a] || (m[h.a] = { n: 0, last: '' });
      s.n++; if (h.d > s.last) s.last = h.d;
    }
    for (const k in m) {
      const s = m[k];
      s.stage = stageOf(s.n); s.next = nextNeed(s.n);
      s.dim = daysBetween(s.last, today) >= DIM_DAYS;
    }
    return m;
  }

  // Takvim: gün başına toplam (hedef + Odak/Hafıza seansları) ve 0-4 koyuluk.
  function dayCounts(hist, extras) {
    const m = {};
    for (const h of hist) m[h.d] = (m[h.d] || 0) + 1;
    for (const ex of extras || []) for (const k in ex) m[k] = (m[k] || 0) + ex[k];
    return m;
  }
  const heatLevel = n => (!n ? 0 : n <= 2 ? 1 : n <= 4 ? 2 : n <= 7 ? 3 : 4);
  // Son `weeks` hafta, pazartesiden pazara sütunlar; bugünden sonraki günler null.
  function weekColumns(today, weeks) {
    const start = HM.shiftDay(HM.weekOf(today), -7 * (weeks - 1)), cols = [];
    for (let w = 0; w < weeks; w++) {
      const col = [];
      for (let i = 0; i < 7; i++) { const d = HM.shiftDay(start, w * 7 + i); col.push(d > today ? null : d); }
      cols.push(col);
    }
    return cols;
  }

  // ctx: { hist, full, areas, rewardsBought, decoCount, odakSessions, odakMaxMin, hafizaSessions }
  function badges(ctx) {
    const h = ctx.hist, tops = ctx.areas.filter(a => !a.parent);
    const topOf = id => { const a = ctx.areas.find(x => x.id === id); return a ? (a.parent || a.id) : ''; };
    const weekTops = {};
    for (const x of h) { const w = HM.weekOf(x.d); (weekTops[w] = weekTops[w] || new Set()).add(topOf(x.a)); }
    const balance = Math.max(0, ...Object.values(weekTops).map(s => [...s].filter(Boolean).length));
    const subMax = Math.max(0, ...Object.values(areaStats(h.filter(x => ctx.areas.some(a => a.id === x.a && a.parent)), '9999-12-31')).map(s => s.n));
    const early = h.filter(x => new Date(x.ts).getHours() < 9).length;
    const best = bestStreak(ctx.full);
    const B = (id, ic, name, desc, have, need) => ({ id, ic, name, desc, have: Math.min(have, need), need, done: have >= need });
    return [
      B('ilk', 'sprout', 'İlk adım', 'İlk hedefini tamamla', h.length, 1),
      B('on', 'flame', 'Isınma turu', '10 iş tamamla', h.length, 10),
      B('yuz', 'cup', 'Yüz iş', '100 iş tamamla', h.length, 100),
      B('besyuz', 'medal', 'Usta eller', '500 iş tamamla', h.length, 500),
      B('tam1', 'sun', 'Tam gün', 'Bir günün bütün günlük hedeflerini bitir', ctx.full.length, 1),
      B('tam10', 'suncloud', 'On tam gün', '10 tam gün', ctx.full.length, 10),
      B('seri3', 'chain', 'Üç gün üst üste', '3 günlük seri', best, 3),
      B('seri7', 'rainbow', 'Bir hafta', '7 günlük seri', best, 7),
      B('seri30', 'crown', 'Bir ay', '30 günlük seri', best, 30),
      B('erken', 'bird', 'Erken kuş', "Sabah 9'dan önce 5 iş", early, 5),
      B('denge', 'scale', 'Dengeli hafta', 'Aynı hafta her ana alanda iş bitir', balance, Math.max(2, tops.length)),
      B('oda', 'house', 'Oda ustası', 'Bir bölümde 30 iş bitir', subMax, 30),
      B('haftalik', 'calendar', 'Haftalık düzen', '10 haftalık hedef', h.filter(x => x.p === 'week').length, 10),
      B('aylik', 'moon', 'Ayın hakkı', 'Bir aylık hedef bitir', h.filter(x => x.p === 'month').length, 1),
      B('odak', 'candle', 'Odak avcısı', '10 Odak oturumu', ctx.odakSessions, 10),
      B('derin', 'wave', 'Derin dalış', 'Bir günde 90 dk odak bloğu', ctx.odakMaxMin, 90),
      B('hafiza', 'book', 'Hafıza kurdu', '10 Hafıza seansı', ctx.hafizaSessions, 10),
      B('odul', 'gift', 'Kendini şımart', 'Bir gerçek ödül al', ctx.rewardsBought, 1),
      B('mimar', 'hammer', 'Kasaba mimarı', 'Kasabaya 5 süs al', ctx.decoCount, 5)
    ];
  }

  // Odak ve Hafıza kayıtlarını okur (tarayıcıda). Bozuk ya da yoksa sıfır döner.
  function readModules() {
    const out = { odakSessions: 0, odakMaxMin: 0, hafizaSessions: 0, odakByDay: {}, hafizaByDay: {} };
    try {
      const o = JSON.parse(localStorage.getItem('odak-atolyesi-v1')) || {}, perDay = {};
      for (const d of o.days || []) if (d.blkMin > 0) {
        out.odakSessions++; out.odakByDay[d.date] = (out.odakByDay[d.date] || 0) + 1;
        perDay[d.date] = (perDay[d.date] || 0) + d.blkMin;
      }
      out.odakMaxMin = Math.max(0, ...Object.values(perDay));
    } catch (e) { /* Odak hiç açılmadıysa boş kalır */ }
    try {
      const h = JSON.parse(localStorage.getItem('hafiza-antrenmani-v1')) || {};
      for (const s of h.sessions || []) { out.hafizaSessions++; if (s.date) out.hafizaByDay[s.date] = (out.hafizaByDay[s.date] || 0) + 1; }
    } catch (e) { /* Hafıza hiç açılmadıysa boş kalır */ }
    return out;
  }

  // Alan renkleri [duvar, çatı]: kasabadaki bina ve Hedeflerim'deki alan aynı rengi taşır. Ana alanın sırasına göre.
  const PAL = [['#c9a597', '#9c6b5e'], ['#97a9bd', '#61768f'], ['#a99bbd', '#76668f'], ['#9db5a0', '#647f69'], ['#c9b383', '#99804f'], ['#c39aa8', '#8f6476']];
  function areaColor(areas, id) {
    const a = areas.find(x => x.id === id); if (!a) return null;
    return PAL[areas.filter(x => !x.parent).findIndex(x => x.id === (a.parent || a.id)) % PAL.length] || null;
  }

  const OY = { PAL, areaColor, STAGES, stageOf, nextNeed, DIM_DAYS, daysBetween, bestStreak, areaStats, dayCounts, heatLevel, weekColumns, badges, readModules };
  g.OY = OY;
  if (typeof module !== 'undefined') module.exports = OY;
})(typeof window !== 'undefined' ? window : globalThis);
