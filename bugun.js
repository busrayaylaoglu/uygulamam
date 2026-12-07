// Ana sayfadaki "Bugün" kartı: bugünün (ya da sekmeyle bu haftanın, bu ayın) hedefleri, en son çalışılan proje, odak kısayolu.
// Hedefi Hedefler sayfasıyla aynı yoldan tamamlar (toggle + syncFull + save), böylece jeton, seri ve Kasaba tutarlı kalır.
(function () {
  const esc = HM.esc, ic = (n, s) => (window.PX ? PX(n, s) : '');
  const PER = { day: 'Bugün', week: 'Bu hafta', month: 'Bu ay' }, DONE = { day: 'Bugünkü', week: 'Bu haftaki', month: 'Bu ayki' };
  let per = 'day';

  function taskRow(t, today, S, books) {
    const d = HM.isDone(t), late = !d && t.due && t.due < today;
    // Sayfa hedefi okunan sayfayla dolar; sayfası Hedeflerim'de girilir.
    const pg = HM.goalPages(S, t), pp = pg ? HM.readPages(books, t.period) : 0;
    const steps = t.steps || [], sn = d ? steps.length : steps.filter(x => HM.stepDone(t, x.id)).length;
    const when = (pg ? `${pp} / ${pg} sayfa` : t.period === 'day' ? HM.freqLabel(t) : ({ week: 'haftalık', month: 'aylık' })[t.period] || HM.dueLabel(t.due, today))
      + (steps.length ? ` · ${sn}/${steps.length} adım` : '');
    return `<div class="task ${d ? 'done' : ''}">
      <button type="button" class="chk" data-bt="${t.id}" aria-pressed="${d}" aria-label="${pg ? 'Sayfa gir' : d ? 'Geri al' : 'Tamamla'}: ${esc(t.title)}">${d ? '✓' : ''}</button>
      <div class="tt"><div>${esc(t.title)}</div><small class="${late ? 'late' : ''}">${esc(when)} · ${HM.coinsOf(t)} jeton</small>${pg ? `<div class="meter"><div style="width:${Math.min(100, pp / pg * 100)}%"></div></div>` : ''}</div></div>`;
  }

  // Haftalık görevin bugüne ayrılmış adımı: "Görev › Adım".
  function stepRow(x) {
    const d = HM.stepDone(x.task, x.st.id) || HM.isDone(x.task), name = x.task.title + ' › ' + x.st.name;
    return `<div class="task ${d ? 'done' : ''}">
      <button type="button" class="chk" data-bt="${x.task.id}" data-bs="${x.st.id}" aria-pressed="${d}" aria-label="${d ? 'Geri al' : 'Tamamla'}: ${esc(name)}">${d ? '✓' : ''}</button>
      <div class="tt"><div>${esc(name)}</div><small class="${x.late ? 'late' : ''}">${HM.WD[x.st.day]} · ${HM.share(x.task, x.task.steps.indexOf(x.st))} jeton</small></div></div>`;
  }

  function projectLine() {
    const p = PM.load().projects.filter(x => x.status === 'devam').sort((a, b) => b.updated - a.updated)[0];
    if (!p) return '';
    const c = p.blocks.find(b => b.type === 'sayac' && b.sections.length);
    const where = c ? ` · ${esc(c.title)}: sıra ${c.row} / ${PM.rowInfo(c, c.row).last}` : '';
    const note = (p.note || '').split('\n')[0].trim();
    return `<a class="bugun-p" href="projeler.html#p=${p.id}"><span>${ic('yarn', 24)}</span>
      <span><b>${esc(p.name)}</b>${where}${note ? `<br><small class="muted">${esc(note)}</small>` : ''}</span><span class="go" aria-hidden="true">›</span></a>`;
  }

  window.renderBugun = function () {
    const el = document.getElementById('bugun'); if (!el) return;
    const S = HM.load(), today = HM.dayKey(), books = KT.load().books;
    // Hedefler'in "Bugün" sekmesiyle aynı liste: bugün günü olan günlük hedefler + bugüne tarihli işler + bitmemiş gecikenler.
    const list = per !== 'day' ? S.tasks.filter(t => t.period === per)
      : S.tasks.filter(t => (t.period === 'day' && HM.dueToday(S, t)) || (t.period === 'once' && t.due && (t.due < today ? !t.done : t.due === today)));
    const dn = list.filter(t => HM.isDone(t)).length, steps = per === 'day' ? HM.stepsToday(S) : [];
    const weekly = window.HG && HG.isDue(HG.load(), today) ? `<a class="bugun-h" href="haftalik.html">${ic('star', 16)} Haftalık gözden geçirme zamanı ›</a>` : '';
    el.innerHTML = `<div class="ah"><h2>${PER[per]}</h2>${list.length ? `<span class="pill">${dn} / ${list.length}</span>` : ''}</div>
      <div class="seg">${Object.entries(PER).map(([k, l]) => `<button type="button" data-bper="${k}" class="${k === per ? 'on' : ''}" aria-pressed="${k === per}">${l}</button>`).join('')}</div>
      ${weekly}${steps.map(stepRow).join('')}${list.length ? list.map(t => taskRow(t, today, S, books)).join('') + (dn === list.length ? `<p class="muted">${DONE[per]} her şey tamam! ${ic('flame', 16)}</p>` : '')
        : steps.length ? '' : `<p class="muted">${PER[per]} için hedef yok. <a href="hedefler.html">Hedef ekle</a></p>`}
      ${projectLine()}
      <a class="btn bugun-o" href="odak.html">${ic('candle', 18)} Odak bloğu başlat</a>`;
  };

  document.addEventListener('click', e => {
    const p = e.target.closest('button[data-bper]'); if (p) { per = p.dataset.bper; window.renderBugun(); return; }
    const b = e.target.closest('button[data-bt]'); if (!b) return;
    const S = HM.load(), t = S.tasks.find(x => x.id === b.dataset.bt); if (!t) return;
    if (HM.goalPages(S, t)) { location.href = 'hedefler.html'; return; } // sayfa hedefi okunan sayfayla dolar, sayfa orada girilir
    if (b.dataset.bs) HM.toggleStep(S, t, b.dataset.bs); else HM.toggle(S, t);
    HM.syncFull(S);
    try { HM.save(S); } catch (_) { alert('Kaydedilemedi: cihazda yer kalmamış olabilir'); return; }
    // Ana sayfanın kendi render'ı jeton ve seri kutularını da yeniler, sonra bu kartı çizer.
    if (typeof window.render === 'function') window.render(); else window.renderBugun();
  });
})();
