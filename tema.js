// Karışım görünümü (rahat oyun + defter). <head>'de, sayfa çizilmeden önce çalışır; kurallar tema.css'te.
(function () {
  document.documentElement.dataset.tema = 'karisim';
  // İnternet yoksa yazı tipi gelmez, yedek yazı tipiyle açılır
  const l = document.createElement('link');
  l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Nunito:wght@600;700&display=swap';
  document.head.appendChild(l);
})();
