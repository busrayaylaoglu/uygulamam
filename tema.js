// Karışım görünümü (rahat oyun + defter). <head>'de, sayfa çizilmeden önce çalışır; kurallar tema.css'te.
(function () {
  document.documentElement.dataset.tema = 'karisim';
  // İnternet yoksa yazı tipi gelmez, yedek yazı tipiyle açılır
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Nunito:wght@600;700&display=swap';
  document.head.appendChild(l);

  // Bilgisayarda kasaba ve ana sayfadaki yuvarlaklar fareyle sürüklenerek yana kayar (kaydırma çubuğu gizli; telefonda parmakla zaten kayar).
  // Sürüklemenin sonundaki tıklama yutulur ki oda seçilmesin, ana sayfadaki kasaba bağlantısı açılmasın.
  let drag = null, moved = false;
  document.addEventListener('pointerdown', e => {
    moved = false;
    const el = e.pointerType === 'mouse' && e.button === 0 && e.target.closest('.town,.town-mini,.rounds');
    drag = el ? { el, x: e.clientX, left: el.scrollLeft } : null;
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) moved = true;
    if (moved) drag.el.scrollLeft = drag.left - dx;
  });
  document.addEventListener('pointerup', () => { drag = null; });
  document.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener('dragstart', e => { if (e.target.closest && e.target.closest('.town,.town-mini,.rounds')) e.preventDefault(); });
})();
