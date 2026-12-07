// Haftalık gözden geçirmenin saf hesapları. Tarayıcıda window.HG olur, Node'da test için module.exports.
// Önce hedef-mantik.js (HM) ve proje-mantik.js (PM) yüklenmeli.
(function (g) {
  const HM = g.HM, PM = g.PM;
  const KEY = 'haftalik-v1';

  // Gözden geçirilen hafta = dünün haftası: pazar → bu hafta, pazartesi → geçen hafta.
  const reviewWeek = today => HM.weekOf(HM.shiftDay(today, -1));
  const weekEnd = w => HM.shiftDay(w, 6);
  // Haftanın öncelikleri bir sonraki haftanın pazarına tarihli iş olur: hafta boyunca "gecikti" demez.
  const prioDue = w => HM.shiftDay(w, 13);
  const dow = k => new Date(k + 'T12:00:00').getDay();
  // Hatırlatma pazar ve pazartesi, o haftanın gözden geçirmesi yapılmadıysa.
  const isDue = (R, today) => (dow(today) === 0 || dow(today) === 1) && !R.reviews.some(r => r.w === reviewWeek(today));

  function summary(S, projects, mods, w, today) {
    const to = weekEnd(w), last = to < today ? to : today, inW = d => d >= w && d <= to;
    // Adım satırları ayrı iş sayılmaz, jetonları sayılır.
    const all = (S.hist || []).filter(h => inW(h.d)), hist = HM.jobs(all);
    const byArea = {};
    for (const h of hist) byArea[h.a] = (byArea[h.a] || 0) + 1;
    // Günlük hedeflerden en çok aksayan üçü. shortcut: hafta ortasında eklenen hedef de bütün günlerden sayılır.
    // Belli günlerdeki hedef sadece o günlerden, N günde birlik hedef gün sayısı / N kez sayılır.
    const days = Math.round((new Date(last + 'T12:00:00') - new Date(w + 'T12:00:00')) / 864e5) + 1;
    const ofT = t => t.days && t.days.length ? Array.from({ length: days }, (_, i) => HM.wd(HM.shiftDay(w, i))).filter(x => t.days.includes(x)).length
      : t.every > 1 ? Math.floor(days / t.every) : days;
    const weak = S.tasks.filter(t => t.period === 'day')
      .map(t => ({ id: t.id, title: t.title, n: hist.filter(h => h.t === t.id).length, of: ofT(t) }))
      .filter(x => x.n < x.of).sort((a, b) => a.n / a.of - b.n / b.of).slice(0, 3);
    const late = S.tasks.filter(t => t.period === 'once' && !t.done && t.due && t.due < today).map(t => ({ id: t.id, title: t.title, due: t.due }));
    const inWeek = m => Object.keys(m || {}).filter(inW).reduce((s, k) => s + m[k], 0);
    const proj = projects.map(p => Object.assign({ id: p.id, name: p.name }, PM.weekWork(p, w, to))).filter(x => x.days);
    return {
      w, to, done: hist.length, coins: all.reduce((s, h) => s + (h.c || 0), 0), byArea,
      full: (S.full || []).filter(inW).length, weak, late,
      odak: inWeek(mods.odakByDay), hafiza: inWeek(mods.hafizaByDay), proj
    };
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.reviews)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, reviews: [] };
  }
  function save(R) { localStorage.setItem(KEY, JSON.stringify(R)); }

  const HG = { reviewWeek, weekEnd, prioDue, isDue, summary, load, save };
  g.HG = HG;
  if (typeof module !== 'undefined') module.exports = HG;
})(typeof window !== 'undefined' ? window : globalThis);
