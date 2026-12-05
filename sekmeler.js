// Notlarım ve Alışveriş'in üstteki grup sekmeleri: tek satır, yana kayar; + satırın dışında, hep sağda.
// Sayfa her çizişte önce GT.pos() ile satırın kaydırma yerini alır, yeni HTML'i koyar, sonra GT.fix(yer) çağırır.
// hedef-mantik.js'ten (HM.esc) sonra yüklenir.
(function (g) {
  const esc = s => HM.esc(s);
  // T: [{ id, name, n }]; n (ör. kalan ürün) sıfırdan büyükse sekmede küçük yazılır. + düğmesi data-act="gnew".
  const bar = (T, cur, plusOn, label, plusLabel) => `<div class="gbar"><div class="gwrap"><nav class="tabs gtabs" aria-label="${label}">${T.map(t =>
      `<button type="button" data-act="tab" data-g="${esc(t.id)}" class="${t.id === cur ? 'on' : ''}" aria-pressed="${t.id === cur}">${esc(t.name)}${t.n ? ` <small>${t.n}</small>` : ''}</button>`).join('')}</nav></div>
    <button type="button" class="plus${plusOn ? ' on' : ''}" data-act="gnew" aria-pressed="${plusOn}" aria-label="${plusLabel}">+</button></div>`;
  const nav = () => document.querySelector('.gtabs');
  const pos = () => { const n = nav(); return n ? n.scrollLeft : 0; };
  // Görünmeyen sekme olan kenar silikleşir; yana kaydırılabildiği anlaşılsın.
  // Silikleşme kayan satırın değil dıştaki .gwrap'ın üst katmanında: iPhone Safari maskeli kayan satırı kaydırmıyor ve çizmiyordu.
  const edges = n => { const w = n.parentElement; w.classList.toggle('ml', n.scrollLeft > 1); w.classList.toggle('mr', n.scrollLeft + n.clientWidth < n.scrollWidth - 1); };
  // Yeniden çizince satır başa dönmesin; açık sekme dışarıda kaldıysa (ör. yeni eklenen) yana kaydırıp göster.
  function fix(sl) {
    const n = nav(); if (!n) return;
    const on = n.querySelector('.on');
    n.scrollLeft = sl;
    if (on) {
      const r = on.getBoundingClientRect(), b = n.getBoundingClientRect();
      if (r.left < b.left + 32) n.scrollLeft -= b.left + 32 - r.left;
      else if (r.right > b.right - 32) n.scrollLeft += r.right - b.right + 32;
    }
    edges(n);
  }
  document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('gtabs')) edges(e.target); }, true);
  addEventListener('resize', () => { const n = nav(); if (n) edges(n); });
  g.GT = { bar, pos, fix };
})(window);
