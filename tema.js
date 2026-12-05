// Görünüm: '' piksel (varsayılan), 'rahat', 'defter', 'karisim'. <head>'de, sayfa çizilmeden önce çalışır; seçim tema.css'te.
(function () {
  const t = localStorage.getItem('tema-v1') || '';
  const fonts = {
    rahat: 'Fredoka:wght@500;600&family=Nunito:wght@600;700',
    defter: 'Caveat:wght@700&family=Patrick+Hand',
    karisim: 'Caveat:wght@700&family=Nunito:wght@600;700'
  }[t];
  if (!fonts) return;
  document.documentElement.dataset.tema = t;
  // İnternet yoksa yazı tipi gelmez, yedek yazı tipiyle açılır
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${fonts}&display=swap`;
  document.head.appendChild(l);
})();
