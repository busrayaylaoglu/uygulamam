// Kasaba: alanlardan binalar, alt alanlardan odalar; rahat oyun tarzı SVG (yuvarlak hatlar, kahverengi çerçeve).
// Odanın eşyaları tamamlanan iş sayısıyla gelir (OY.STAGES), 7 gün iş yoksa oda solar ama eşya gitmez.
// Tarayıcıda window.KS, Node'da test için module.exports.
(function (g) {
  const OY = g.OY || require('./oyun-mantik.js');

  // Yumuşak renkler
  const C = {
    wood: '#b8977a', woodD: '#8f7259', cream: '#ece3d6', rose: '#d4a5a5', roseD: '#b97f84', mint: '#a9c7b2', mintD: '#7fa58d',
    sky: '#a9bfd4', skyD: '#7f9bb8', lav: '#b9abd1', lavD: '#9585b8', butter: '#e3cf96', butterD: '#c9ad66', peach: '#e0b9a0',
    peachD: '#c49378', gray: '#b5afa6', grayD: '#857f77', leaf: '#8fb08a', leafD: '#6b9169', ink: '#4a3220', wall: '#fff6e3', floor: '#e0c9a6'
  };
  // Rahat oyun görünümü: kareler hafif yuvarlak köşeli; binalar ve odalar kahverengi çerçeveli
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h, 5) * 0.3}" fill="${c}"/>`;
  const LINE = '#8a6a45';
  const box = (x, y, w, h, c, rx, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${LINE}" stroke-width="${sw}"/>`;
  const dot = (cx, cy, rr, c) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${c}"/>`;
  // Köşeleri yuvarlak çokgen: her köşede iki kenardan ds[i] kadar geri çekilip köşeden geçen eğriyle döner
  const roundPath = (pts, ds) => pts.map((p, i) => {
    const toward = q => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), k = Math.min(ds[i], l / 2) / l; return `${+(p[0] + dx * k).toFixed(2)} ${+(p[1] + dy * k).toFixed(2)}`; };
    return `${i ? 'L' : 'M'}${toward(pts[(i + pts.length - 1) % pts.length])} Q${p[0]} ${p[1]} ${toward(pts[(i + 1) % pts.length])}`;
  }).join(' ') + ' Z';
  const ring = (x, y, s, c) => r(x, y, s, 1, c) + r(x, y + s - 1, s, 1, c) + r(x, y, 1, s, c) + r(x + s - 1, y, 1, s, c);

  // Oda eşyaları: (x, fy) -> rect'ler. x yuvanın solu (10 birim), fy zemin çizgisi.
  const table = (x, fy) => r(x, fy - 6, 10, 2, C.wood) + r(x + 1, fy - 4, 1, 4, C.woodD) + r(x + 8, fy - 4, 1, 4, C.woodD);
  const I = {
    table,
    chair: (x, fy) => r(x + 2, fy - 9, 1, 9, C.woodD) + r(x + 2, fy - 4, 6, 1, C.wood) + r(x + 7, fy - 3, 1, 3, C.woodD),
    // Sola bakan sandalye: solundaki masaya döner
    chairL: (x, fy) => `<g transform="matrix(-1 0 0 1 ${2 * x + 10} 0)">${I.chair(x, fy)}</g>`,
    stove: (x, fy) => r(x, fy - 9, 10, 9, C.gray) + r(x + 1, fy - 10, 3, 1, C.grayD) + r(x + 6, fy - 10, 3, 1, C.grayD) + r(x + 2, fy - 6, 6, 4, C.grayD),
    jars: (x, fy) => r(x, fy - 20, 10, 1, C.woodD) + r(x + 1, fy - 23, 2, 3, C.peachD) + r(x + 4, fy - 24, 2, 4, C.mintD) + r(x + 7, fy - 22, 2, 2, C.butterD),
    plant: (x, fy) => r(x + 3, fy - 4, 4, 4, C.peachD) + r(x + 2, fy - 8, 6, 4, C.leaf) + r(x + 4, fy - 10, 2, 2, C.leafD),
    lamp: (x, fy) => r(x + 4, fy - 12, 1, 12, C.grayD) + r(x + 2, fy - 15, 5, 3, C.butter) + r(x + 3, fy - 1, 3, 1, C.grayD),
    rug: (x, fy) => r(x - 2, fy - 1, 14, 1, C.rose) + r(x, fy - 1, 2, 1, C.roseD) + r(x + 6, fy - 1, 2, 1, C.roseD),
    tub: (x, fy) => r(x - 1, fy - 6, 12, 5, C.cream) + r(x - 1, fy - 7, 12, 1, C.skyD) + r(x, fy - 1, 1, 1, C.grayD) + r(x + 9, fy - 1, 1, 1, C.grayD) + r(x + 2, fy - 9, 2, 2, C.sky) + r(x + 5, fy - 10, 1, 1, C.sky),
    mirror: (x, fy) => r(x + 1, fy - 23, 8, 1, C.woodD) + r(x + 2, fy - 22, 6, 8, C.sky) + r(x + 3, fy - 21, 1, 3, C.cream),
    towel: (x, fy) => r(x + 1, fy - 17, 8, 1, C.woodD) + r(x + 2, fy - 16, 3, 6, C.mint) + r(x + 5, fy - 16, 3, 5, C.rose),
    bed: (x, fy) => r(x - 2, fy - 9, 2, 9, C.woodD) + r(x - 2, fy - 5, 14, 4, C.lav) + r(x, fy - 7, 4, 2, C.cream) + r(x + 4, fy - 6, 8, 3, C.lavD) + r(x + 11, fy - 1, 1, 1, C.woodD),
    picture: (x, fy) => r(x + 1, fy - 23, 8, 6, C.woodD) + r(x + 2, fy - 22, 6, 4, C.mint) + r(x + 6, fy - 22, 1, 1, C.butterD) + r(x + 2, fy - 19, 6, 1, C.leafD),
    sofa: (x, fy) => r(x - 2, fy - 9, 14, 3, C.skyD) + r(x - 2, fy - 6, 14, 4, C.sky) + r(x - 3, fy - 7, 1, 5, C.skyD) + r(x + 12, fy - 7, 1, 5, C.skyD) + r(x - 1, fy - 2, 1, 2, C.woodD) + r(x + 10, fy - 2, 1, 2, C.woodD),
    books: (x, fy) => r(x, fy - 14, 10, 14, C.wood) + r(x + 1, fy - 13, 2, 4, C.rose) + r(x + 3, fy - 13, 2, 4, C.sky) + r(x + 5, fy - 12, 2, 3, C.butter) + r(x + 7, fy - 13, 2, 4, C.lav) + r(x + 1, fy - 7, 3, 5, C.mint) + r(x + 5, fy - 7, 4, 5, C.peach),
    board: (x, fy) => r(x, fy - 23, 10, 8, C.woodD) + r(x + 1, fy - 22, 2, 3, C.cream) + r(x + 4, fy - 21, 2, 3, C.butter) + r(x + 7, fy - 22, 2, 3, C.sky) + r(x + 2, fy - 18, 5, 2, C.rose),
    yarn: (x, fy) => r(x + 1, fy - 4, 8, 4, C.woodD) + r(x + 2, fy - 6, 3, 2, C.rose) + r(x + 5, fy - 6, 3, 2, C.lav) + r(x + 7, fy - 9, 1, 4, C.grayD),
    // Amigurumi bebek
    doll: (x, fy) => r(x + 3, fy - 11, 4, 1, C.butterD) + r(x + 2, fy - 10, 1, 3, C.butterD) + r(x + 7, fy - 10, 1, 3, C.butterD) + r(x + 3, fy - 10, 4, 4, C.peach) +
      r(x + 4, fy - 9, 1, 1, C.ink) + r(x + 6, fy - 9, 1, 1, C.ink) + r(x + 3, fy - 7, 1, 1, C.roseD) + r(x + 6, fy - 7, 1, 1, C.roseD) +
      r(x + 2, fy - 6, 6, 4, C.rose) + r(x + 1, fy - 6, 1, 2, C.peach) + r(x + 8, fy - 6, 1, 2, C.peach) + r(x + 3, fy - 2, 1, 2, C.peach) + r(x + 6, fy - 2, 1, 2, C.peach),
    sewing: (x, fy) => table(x, fy) + r(x + 1, fy - 7, 8, 1, C.cream) + r(x + 6, fy - 11, 2, 4, C.cream) + r(x + 2, fy - 12, 6, 1, C.cream) + r(x + 2, fy - 11, 1, 2, C.grayD) + r(x + 1, fy - 8, 4, 1, C.rose),
    mannequin: (x, fy) => r(x + 2, fy - 1, 5, 1, C.woodD) + r(x + 4, fy - 6, 1, 5, C.woodD) + r(x + 2, fy - 15, 5, 9, C.cream) + r(x + 2, fy - 11, 5, 5, C.lav) + r(x + 4, fy - 16, 1, 1, C.woodD),
    // Peluş tavşan
    plush: (x, fy) => r(x + 3, fy - 12, 1, 3, C.cream) + r(x + 6, fy - 12, 1, 3, C.cream) + r(x + 3, fy - 9, 4, 4, C.cream) + r(x + 4, fy - 8, 1, 1, C.ink) + r(x + 6, fy - 8, 1, 1, C.ink) +
      r(x + 2, fy - 5, 6, 5, C.cream) + r(x + 4, fy - 4, 2, 2, C.rose),
    fabric: (x, fy) => r(x, fy - 18, 10, 1, C.woodD) + r(x + 1, fy - 20, 4, 2, C.mint) + r(x + 1, fy - 22, 4, 2, C.rose) + r(x + 6, fy - 20, 3, 2, C.lav) + r(x + 6, fy - 22, 3, 2, C.butter),
    cards: (x, fy) => table(x, fy) + r(x + 1, fy - 7, 2, 1, C.cream) + r(x + 3, fy - 7, 2, 1, C.sky) + r(x + 6, fy - 9, 3, 3, C.cream) + r(x + 7, fy - 8, 1, 1, C.ink),
    die: (x, fy) => r(x + 2, fy - 7, 7, 7, C.cream) + r(x + 9, fy - 6, 1, 6, C.gray) + r(x + 3, fy - 6, 1, 1, C.ink) + r(x + 5, fy - 4, 1, 1, C.ink) + r(x + 7, fy - 2, 1, 1, C.ink),
    meeples: (x, fy) => r(x + 1, fy - 4, 3, 4, C.rose) + r(x + 2, fy - 5, 1, 1, C.rose) + r(x + 5, fy - 4, 3, 4, C.mintD) + r(x + 6, fy - 5, 1, 1, C.mintD),
    cushion: (x, fy) => r(x, fy - 2, 10, 2, C.lav) + r(x + 1, fy - 3, 8, 1, C.lavD),
    candle: (x, fy) => r(x + 4, fy - 5, 2, 5, C.cream) + r(x + 4, fy - 7, 2, 2, C.butterD) + r(x + 3, fy - 1, 4, 1, C.grayD),
    bowl: (x, fy) => r(x + 2, fy - 3, 6, 3, C.butterD) + r(x + 1, fy - 4, 8, 1, C.butterD) + r(x + 3, fy - 3, 4, 1, C.butter),
    armchair: (x, fy) => r(x, fy - 10, 10, 4, C.peachD) + r(x, fy - 6, 10, 4, C.peach) + r(x - 1, fy - 7, 1, 5, C.peachD) + r(x + 10, fy - 7, 1, 5, C.peachD) + r(x + 1, fy - 2, 1, 2, C.woodD) + r(x + 8, fy - 2, 1, 2, C.woodD),
    // Mutfak
    counter: (x, fy) => r(x - 1, fy - 8, 12, 8, C.mint) + r(x - 1.5, fy - 9, 13, 1.2, C.woodD) + r(x + 4.8, fy - 7, 0.4, 6, C.mintD) + r(x + 3.4, fy - 5, 0.8, 1.6, C.grayD) + r(x + 5.8, fy - 5, 0.8, 1.6, C.grayD) + r(x + 6, fy - 10, 4, 1, C.wood),
    cupboard: (x, fy) => r(x, fy - 23, 10, 7, C.mint) + r(x + 4.8, fy - 22.5, 0.4, 6, C.mintD) + r(x + 3.6, fy - 19, 0.7, 0.7, C.grayD) + r(x + 5.7, fy - 19, 0.7, 0.7, C.grayD) + r(x - 0.5, fy - 23.6, 11, 0.8, C.mintD),
    utensils: (x, fy) => r(x + 1, fy - 21, 8, 0.6, C.grayD) + r(x + 2, fy - 20.4, 0.6, 4, C.wood) + dot(x + 2.3, fy - 16, 1, C.wood) + r(x + 5, fy - 20.4, 0.6, 4.5, C.grayD) + dot(x + 5.3, fy - 15.5, 1.2, C.grayD) +
      r(x + 7.6, fy - 20.4, 0.6, 3.5, C.woodD) + r(x + 7, fy - 17.2, 1.8, 2, C.woodD),
    sink: (x, fy) => r(x - 1, fy - 8, 12, 8, C.mint) + r(x - 1.5, fy - 9, 13, 1.2, C.woodD) + r(x + 4.8, fy - 7, 0.4, 6, C.mintD) + r(x + 1.5, fy - 9, 6, 0.6, C.skyD) +
      r(x + 4, fy - 12, 0.8, 3, C.grayD) + r(x + 4, fy - 12, 2.6, 0.8, C.grayD),
    kettle: (x, fy) => r(x + 1, fy - 13.5, 4, 3.5, C.rose) + r(x + 1.8, fy - 14.3, 2.4, 0.8, C.roseD) + r(x + 4.8, fy - 13, 1.4, 0.8, C.roseD) + r(x + 1.6, fy - 15, 2.8, 0.6, C.grayD),
    // Banyo
    bsink: (x, fy) => r(x + 4, fy - 6.5, 2, 6.5, C.cream) + box(x + 1.5, fy - 9, 7, 3, '#fbf8f2', 1.2, 0.3) + r(x + 4.6, fy - 11.5, 0.8, 2.5, C.grayD) + r(x + 4.6, fy - 11.5, 2, 0.7, C.grayD),
    toilet: (x, fy) => box(x + 5, fy - 12, 4.5, 5, '#fbf8f2', 0.6, 0.3) + r(x + 6.8, fy - 12.8, 1, 0.8, C.grayD) + box(x + 3, fy - 4.8, 4, 4.8, '#fbf8f2', 0.6, 0.3) + box(x + 1, fy - 7, 8.5, 2.5, '#fbf8f2', 1, 0.3),
    washer: (x, fy) => box(x, fy - 11, 10, 11, '#fbf8f2', 1, 0.3) + r(x + 1, fy - 10, 3, 1, C.grayD) + dot(x + 8, fy - 9.5, 0.7, C.grayD) +
      `<circle cx="${x + 5}" cy="${fy - 4.8}" r="3" fill="${C.sky}" stroke="${C.grayD}" stroke-width="0.6"/>`,
    // Yatak odası
    tallmirror: (x, fy) => r(x + 2, fy - 19, 6, 18, C.woodD) + r(x + 3, fy - 18, 4, 16, C.sky) + r(x + 3.8, fy - 17, 0.8, 5, C.cream) + r(x + 1.5, fy - 1, 2, 1, C.woodD) + r(x + 6.5, fy - 1, 2, 1, C.woodD),
    nightstand: (x, fy) => r(x + 1, fy - 7, 8, 6, C.wood) + r(x + 1.5, fy - 4.3, 7, 0.5, C.woodD) + dot(x + 5, fy - 5.6, 0.5, C.woodD) + dot(x + 5, fy - 2.6, 0.5, C.woodD) +
      r(x + 1.5, fy - 1, 1, 1, C.woodD) + r(x + 7.5, fy - 1, 1, 1, C.woodD) + r(x + 2, fy - 8.5, 3, 1.5, C.rose) + r(x + 6, fy - 9, 2, 2, C.butter),
    vanity: (x, fy) => r(x - 1, fy - 8, 12, 1.5, C.peach) + r(x, fy - 6.5, 1, 6.5, C.peachD) + r(x + 9, fy - 6.5, 1, 6.5, C.peachD) + r(x + 2, fy - 6.5, 6, 2, C.peach) +
      `<ellipse cx="${x + 5}" cy="${fy - 14}" rx="3.5" ry="4.5" fill="${C.sky}" stroke="${C.peachD}" stroke-width="0.8"/>` + r(x + 0.5, fy - 10, 1, 2, C.roseD) + r(x + 8, fy - 9.5, 1.2, 1.5, C.lavD),
    wardrobe: (x, fy) => r(x - 0.5, fy - 22.8, 11, 1, C.woodD) + r(x, fy - 22, 10, 21, C.wood) + r(x + 4.8, fy - 21, 0.4, 19, C.woodD) + r(x + 3.6, fy - 12, 0.7, 2, C.woodD) + r(x + 5.7, fy - 12, 0.7, 2, C.woodD) +
      r(x + 0.5, fy - 1, 1.5, 1, C.woodD) + r(x + 8, fy - 1, 1.5, 1, C.woodD),
    curtain: (x, fy) => box(x + 1, fy - 22, 8, 9, C.sky, 1, 0.5) + r(x + 4.6, fy - 22, 0.8, 9, C.cream) + r(x - 0.5, fy - 23, 3, 12, C.rose) + r(x + 7.5, fy - 23, 3, 12, C.rose) + r(x - 1.5, fy - 23.6, 13, 0.6, C.woodD),
    // Salon
    tvunit: (x, fy) => r(x, fy - 6, 15, 5, C.wood) + r(x + 7.3, fy - 5.5, 0.4, 4, C.woodD) + r(x + 0.5, fy - 1, 1, 1, C.woodD) + r(x + 13.5, fy - 1, 1, 1, C.woodD),
    tv: (x, fy) => r(x + 0.5, fy - 14, 9, 7, C.ink) + r(x + 1, fy - 13.5, 8, 5.8, C.skyD) + r(x + 1.6, fy - 12.8, 2, 0.6, C.sky) + r(x + 4, fy - 7, 2, 1, C.grayD),
    console: (x, fy) => r(x + 11, fy - 8.5, 3, 2.5, C.grayD) + r(x + 10.6, fy - 10, 3.8, 2, C.ink) + r(x + 9.8, fy - 10, 0.9, 2, C.roseD) + r(x + 14.3, fy - 10, 0.9, 2, C.skyD),
    salontable: (x, fy) => table(x, fy) + r(x + 4, fy - 9, 2, 3, C.lavD) + dot(x + 5, fy - 10, 1.3, C.rose),
    decor: (x, fy) => r(x, fy - 17, 10, 0.8, C.woodD) + r(x + 1, fy - 20.5, 2, 3.5, C.lav) + r(x + 4, fy - 21, 3, 4, C.woodD) + r(x + 4.5, fy - 20.5, 2, 3, C.butter) + dot(x + 8.5, fy - 18.2, 1.1, C.rose),
    // Ofis ve çalışma odası
    officedesk: (x, fy) => r(x - 1, fy - 7, 12, 1.5, C.wood) + r(x, fy - 5.5, 1, 5.5, C.woodD) + r(x + 7, fy - 5.5, 3.5, 5.5, C.wood) + r(x + 7.3, fy - 3, 3, 0.4, C.woodD),
    pc: (x, fy) => r(x + 0.5, fy - 14, 7, 5, C.ink) + r(x + 1, fy - 13.5, 6, 4, C.sky) + r(x + 3.5, fy - 9, 1, 1.5, C.grayD) + r(x + 1.5, fy - 7.8, 5, 0.8, C.grayD),
    laptop: (x, fy) => r(x + 1.5, fy - 7.8, 6, 0.8, C.grayD) + r(x + 2.2, fy - 12, 4.6, 4.2, C.grayD) + r(x + 2.7, fy - 11.5, 3.6, 3.2, C.sky) + r(x + 8, fy - 8.5, 1.5, 1.5, C.rose),
    officechair: (x, fy) => r(x + 2.2, fy - 10, 1.2, 5.5, C.skyD) + r(x + 2, fy - 5, 5.5, 1.2, C.skyD) + r(x + 4.3, fy - 3.8, 0.8, 2.5, C.grayD) + r(x + 2.5, fy - 1.3, 4.5, 0.8, C.grayD),
    desklamp: (x, fy) => r(x + 9, fy - 8.2, 2, 0.7, C.grayD) + r(x + 9.6, fy - 12, 0.6, 4, C.grayD) + r(x + 8, fy - 13, 3, 1.4, C.butterD),
    clock: (x, fy) => `<circle cx="${x + 5}" cy="${fy - 19}" r="3.2" fill="${C.cream}" stroke="${C.woodD}" stroke-width="0.8"/>` + r(x + 4.8, fy - 21, 0.5, 2.2, C.ink) + r(x + 4.8, fy - 19.2, 2, 0.5, C.ink),
    // Örgü
    scarf: (x, fy) => r(x + 4, fy - 22, 2, 0.8, C.woodD) + r(x + 3, fy - 21.2, 2, 9, C.rose) + r(x + 5, fy - 21.2, 2, 7, C.rose) + r(x + 3, fy - 18, 2, 1, C.cream) + r(x + 3, fy - 15, 2, 1, C.cream) +
      r(x + 5, fy - 18, 2, 1, C.cream) + r(x + 3, fy - 12.2, 2, 0.8, C.roseD) + r(x + 5, fy - 14.2, 2, 0.8, C.roseD),
    sweater: (x, fy) => r(x + 4.6, fy - 23, 0.8, 1, C.grayD) + r(x + 2, fy - 22, 6, 0.6, C.grayD) + r(x + 2.5, fy - 21.4, 5, 6.5, C.sky) + r(x + 0.8, fy - 21.4, 1.8, 5.5, C.sky) +
      r(x + 7.4, fy - 21.4, 1.8, 5.5, C.sky) + r(x + 2.5, fy - 15.5, 5, 0.8, C.skyD) + r(x + 3, fy - 19, 4, 0.6, C.cream),
    yarnshelf: (x, fy) => r(x, fy - 16, 10, 0.8, C.woodD) + r(x, fy - 21.5, 10, 0.8, C.woodD) +
      [[2, C.rose], [5, C.butterD], [8, C.mintD]].map(([dx, c]) => dot(x + dx, fy - 17.3, 1.3, c)).join('') + [[2, C.lav], [5, C.peach], [8, C.sky]].map(([dx, c]) => dot(x + dx, fy - 22.8, 1.3, c)).join(''),
    needles: (x, fy) => r(x + 1, fy - 5, 8, 1.2, C.wood) + r(x + 2, fy - 3.8, 1, 3.8, C.woodD) + r(x + 7, fy - 3.8, 1, 3.8, C.woodD) + r(x + 3.5, fy - 13, 0.5, 5, C.grayD) + r(x + 5, fy - 12, 0.5, 4, C.woodD) +
      r(x + 6.2, fy - 12.5, 0.5, 4.5, C.grayD) + dot(x + 3.75, fy - 13, 0.6, C.roseD) + dot(x + 6.45, fy - 12.5, 0.6, C.skyD) + r(x + 3, fy - 8, 4, 3, C.peach),
    ladder: (x, fy) => r(x + 1, fy - 20, 1, 20, C.wood) + r(x + 8, fy - 20, 1, 20, C.wood) + r(x + 1, fy - 16, 8, 0.8, C.woodD) + r(x + 1, fy - 10, 8, 0.8, C.woodD) + r(x + 1, fy - 4, 8, 0.8, C.woodD) +
      r(x + 1.5, fy - 16.5, 7, 6, C.butter) + r(x + 1.5, fy - 14, 7, 0.8, C.peachD) + r(x + 1.5, fy - 12, 7, 0.8, C.peachD),
    // Dikiş
    cuttable: (x, fy) => table(x, fy) + r(x, fy - 7, 7, 1, C.mint) + r(x + 1, fy - 7.4, 4, 0.4, C.butterD) + dot(x + 8.5, fy - 7.3, 0.6, C.grayD) + dot(x + 9.8, fy - 7.3, 0.6, C.grayD) + r(x + 7.6, fy - 7.6, 2.5, 0.4, C.grayD),
    threads: (x, fy) => r(x + 1, fy - 23, 8, 8, C.wood) + [C.rose, C.sky, C.mint, C.lav, C.butter, C.peach].map((c, i) => r(x + 2 + (i % 3) * 2.4, fy - 22 + Math.floor(i / 3) * 3.5, 1.6, 2.6, c)).join(''),
    ironing: (x, fy) => `<path d="M${x + 2} ${fy} L${x + 8} ${fy - 6.5} M${x + 8} ${fy} L${x + 2} ${fy - 6.5}" stroke="${C.grayD}" stroke-width="0.6"/>` + r(x - 1, fy - 8, 12, 1.5, C.sky) +
      r(x + 6, fy - 10, 4, 2, C.grayD) + r(x + 6.5, fy - 11, 3, 0.8, C.roseD),
    // Oyun ve hobi
    gameboxes: (x, fy) => r(x + 1, fy - 3, 8, 3, C.rose) + r(x + 1, fy - 3, 8, 0.6, C.roseD) + r(x + 2, fy - 6, 7, 3, C.sky) + r(x + 2, fy - 6, 7, 0.6, C.skyD) + r(x + 1.5, fy - 8.5, 6, 2.5, C.butter) + r(x + 1.5, fy - 8.5, 6, 0.6, C.butterD),
    beanbag: (x, fy) => `<ellipse cx="${x + 5}" cy="${fy - 3}" rx="5.5" ry="3" fill="${C.lav}"/><ellipse cx="${x + 4}" cy="${fy - 6}" rx="3.5" ry="3.5" fill="${C.lav}"/>` + r(x + 3, fy - 3.5, 3, 0.5, C.lavD),
    dicetower: (x, fy) => r(x + 3, fy - 14, 4.5, 12, C.woodD) + r(x + 2.5, fy - 14.5, 5.5, 1, C.wood) + r(x + 3.5, fy - 4.5, 3.5, 2, C.ink) + r(x + 1, fy - 2, 9, 2, C.wood) + r(x + 7.5, fy - 3.3, 1.3, 1.3, C.cream),
    puzzle: (x, fy) => r(x, fy - 22, 10, 8, C.woodD) + [C.mint, C.sky, C.butter, C.rose, C.lav, C.cream].map((c, i) => r(x + 1 + (i % 3) * 2.7, fy - 21 + Math.floor(i / 3) * 3, 2.6, 2.9, c)).join(''),
    easel: (x, fy) => `<path d="M${x + 3} ${fy} L${x + 5} ${fy - 18} L${x + 7} ${fy} M${x + 5} ${fy - 18} V${fy}" stroke="${C.woodD}" stroke-width="0.8" fill="none"/>` + r(x + 2, fy - 17, 6, 7, C.cream) +
      r(x + 2.5, fy - 16.5, 5, 3, C.sky) + r(x + 2.5, fy - 13.5, 5, 3, C.leaf) + dot(x + 6, fy - 15.5, 0.8, C.butterD) + r(x + 1.5, fy - 9.8, 7, 0.8, C.woodD),
    // Balkon
    bistro: (x, fy) => r(x + 1.5, fy - 7, 7, 1, C.mintD) + r(x + 4.6, fy - 6, 0.8, 5.2, C.grayD) + r(x + 3, fy - 0.8, 4, 0.8, C.grayD) + r(x + 9.6, fy - 9, 0.8, 9, C.mintD) + r(x + 8, fy - 4, 2.4, 0.8, C.mintD) + r(x + 8, fy - 3.2, 0.6, 3.2, C.mintD),
    tea: (x, fy) => r(x + 2, fy - 10, 3, 3, C.rose) + r(x + 5, fy - 9.5, 1, 0.7, C.roseD) + dot(x + 3.5, fy - 10.3, 0.6, C.roseD) + r(x + 6.2, fy - 9.8, 1.4, 2.6, C.peachD) + r(x + 5.8, fy - 7.4, 2.2, 0.4, C.cream),
    flowerbox: (x, fy) => r(x - 1, fy - 4, 12, 4, C.woodD) + r(x, fy - 5.5, 11, 1.5, C.leaf) + [[1, 6, C.rose], [4, 7, C.butterD], [7, 6, C.lavD], [10, 7, C.rose]].map(([dx, dy, c]) => dot(x + dx, fy - dy, 1.2, c)).join(''),
    drying: (x, fy) => `<path d="M${x} ${fy} L${x + 3} ${fy - 9} M${x + 10} ${fy} L${x + 7} ${fy - 9}" stroke="${C.grayD}" stroke-width="0.6"/>` + r(x + 1, fy - 9.5, 8, 0.6, C.grayD) +
      r(x + 1.5, fy - 9, 2.5, 4, C.sky) + r(x + 4.5, fy - 9, 2, 3, C.rose) + r(x + 7, fy - 9, 2, 4.5, C.butter),
    hangingplant: (x, fy) => `<path d="M${x + 3} ${fy - 27} L${x + 5} ${fy - 20} L${x + 7} ${fy - 27}" stroke="${C.woodD}" stroke-width="0.4" fill="none"/>` + r(x + 3, fy - 20, 4, 3, C.peachD) +
      r(x + 2, fy - 17.5, 1, 4, C.leaf) + r(x + 7, fy - 17.5, 1, 5, C.leafD) + r(x + 4, fy - 22, 2, 2, C.leaf),
    lantern: (x, fy) => r(x + 3.5, fy - 9, 4, 7, C.butter) + dot(x + 5.5, fy - 5.5, 1.3, C.butterD) + r(x + 3, fy - 9.5, 5, 1, C.grayD) + r(x + 3, fy - 2, 5, 1, C.grayD) + r(x + 5, fy - 11, 1, 1.5, C.grayD),
    herbs: (x, fy) => r(x + 1, fy - 8, 2, 3, C.leaf) + r(x + 4, fy - 9, 2, 4, C.leafD) + r(x + 7, fy - 7.5, 2, 2.5, C.leaf) + dot(x + 5, fy - 9.3, 0.6, C.lav) + r(x, fy - 5, 10, 5, C.wood) + r(x, fy - 3, 10, 0.5, C.woodD),
    birdfeeder: (x, fy) => r(x + 5, fy - 25, 0.4, 3, C.woodD) + `<path d="M${x + 2} ${fy - 21} L${x + 5.2} ${fy - 23} L${x + 8.4} ${fy - 21} Z" fill="${C.roseD}"/>` + r(x + 3, fy - 21, 4.5, 4, C.peach) +
      r(x + 2, fy - 17, 6.5, 0.8, C.woodD) + dot(x + 8.8, fy - 18.5, 1.2, C.skyD) + r(x + 9.8, fy - 18.8, 0.7, 0.4, C.butterD),
    // Bebek odası
    crib: (x, fy) => r(x, fy - 4.2, 11, 1.2, C.cream) + r(x + 4, fy - 5, 6, 1, C.sky) + r(x - 1, fy - 10, 13, 1, C.wood) + r(x - 1, fy - 3, 13, 1, C.wood) + r(x - 1, fy - 10, 1, 10, C.wood) + r(x + 11, fy - 10, 1, 10, C.wood) +
      [0, 1, 2, 3, 4].map(i => r(x + 1.3 + i * 2.2, fy - 9, 0.6, 6, C.wood)).join(''),
    mobile: (x, fy) => r(x + 5, fy - 27, 0.4, 5, C.grayD) + r(x + 2, fy - 22, 7, 0.5, C.grayD) + [[2.2, 3, C.butterD], [5.3, 4, C.rose], [8.4, 3, C.sky]].map(([dx, l, c]) => r(x + dx, fy - 21.5, 0.3, l, C.grayD) + dot(x + dx + 0.15, fy - 21.5 + l, 0.9, c)).join(''),
    changer: (x, fy) => box(x, fy - 8, 10, 7, '#fbf8f2', 0.8, 0.3) + r(x + 0.5, fy - 5.3, 9, 0.4, C.gray) + dot(x + 5, fy - 6.6, 0.5, C.grayD) + dot(x + 5, fy - 3.2, 0.5, C.grayD) + r(x + 0.5, fy - 9.3, 9, 1.3, C.mint) +
      r(x + 0.5, fy - 1, 1.5, 1, C.grayD) + r(x + 8, fy - 1, 1.5, 1, C.grayD),
    rocker: (x, fy) => `<path d="M${x} ${fy - 1.2} Q${x + 5} ${fy + 0.6} ${x + 10} ${fy - 1.2}" stroke="${C.woodD}" stroke-width="0.9" fill="none"/>` + r(x + 2, fy - 4, 0.8, 3, C.woodD) + r(x + 7.5, fy - 4, 0.8, 3, C.woodD) +
      r(x + 1.5, fy - 5, 8, 1.2, C.wood) + r(x + 1.5, fy - 13, 1.2, 8.5, C.wood) + r(x + 2.7, fy - 12, 1.5, 6.5, C.rose) + r(x + 2.7, fy - 6, 6.5, 1, C.rose),
    toybox: (x, fy) => dot(x + 3, fy - 7.6, 1.2, C.rose) + r(x + 6, fy - 9, 2, 2, C.sky) + r(x, fy - 6, 10, 6, C.butter) + r(x - 0.3, fy - 7, 10.6, 1.2, C.butterD) + r(x + 2, fy - 4, 6, 2, C.butterD),
    playmat: (x, fy) => r(x - 2, fy - 1, 14, 1, C.mint) + r(x, fy - 1, 2, 1, C.butter) + r(x + 4, fy - 1, 2, 1, C.rose) + r(x + 8, fy - 1, 2, 1, C.sky) + r(x + 2, fy - 3, 2, 2, C.rose) + r(x + 2.2, fy - 5, 1.8, 2, C.sky) + dot(x + 8, fy - 2.2, 1.2, C.butterD),
    stars: (x, fy) => dot(x + 3, fy - 20, 2.2, C.butter) + dot(x + 3.9, fy - 20.6, 1.9, C.wall) + r(x + 7, fy - 22, 1, 1, C.butterD) + r(x + 6, fy - 17, 0.8, 0.8, C.butterD) + r(x + 9, fy - 19, 0.8, 0.8, C.butterD)
  };
  // Başka bir eşyanın üstünde duran eşyalar: kendi yeri yok, üstünde durduğu eşyanın yerine çizilir.
  const ON = { kettle: 'stove', tv: 'tvunit', console: 'tvunit', pc: 'officedesk', laptop: 'officedesk', officechair: 'officedesk', desklamp: 'officedesk', tea: 'bistro', mobile: 'crib' };

  // Oda türü: adına göre sekiz aşamanın eşyaları (geliş sırasıyla). ON'daki eşya, üstünde durduğu eşyadan sonra gelmeli.
  const KINDS = {
    mutfak: ['counter', 'stove', 'cupboard', 'jars', 'plant', 'utensils', 'sink', 'kettle'],
    banyo: ['tub', 'mirror', 'bsink', 'towel', 'rug', 'plant', 'toilet', 'washer'],
    yatak: ['bed', 'lamp', 'nightstand', 'tallmirror', 'vanity', 'wardrobe', 'rug', 'curtain'],
    salon: ['sofa', 'tvunit', 'tv', 'salontable', 'decor', 'console', 'rug', 'lamp'],
    is: ['officedesk', 'pc', 'books', 'officechair', 'desklamp', 'board', 'plant', 'rug'],
    calisma: ['officedesk', 'laptop', 'books', 'officechair', 'desklamp', 'board', 'clock', 'plant'],
    orgu: ['armchair', 'yarn', 'doll', 'scarf', 'sweater', 'yarnshelf', 'needles', 'ladder'],
    dikis: ['sewing', 'mannequin', 'plush', 'fabric', 'cuttable', 'chairL', 'threads', 'ironing'],
    oyun: ['cards', 'die', 'board', 'meeples', 'books', 'gameboxes', 'beanbag', 'dicetower'],
    hobi: ['doll', 'yarn', 'sewing', 'cards', 'fabric', 'puzzle', 'easel', 'plant'],
    balkon: ['bistro', 'flowerbox', 'hangingplant', 'drying', 'lantern', 'tea', 'herbs', 'birdfeeder'],
    bebek: ['crib', 'mobile', 'changer', 'rocker', 'plush', 'toybox', 'playmat', 'stars'],
    odak: ['cushion', 'candle', 'plant', 'bowl', 'lamp', 'rug', 'books', 'picture'],
    kutup: ['books', 'armchair', 'lamp', 'plant', 'picture', 'rug', 'candle', 'cushion'],
    genel: ['table', 'chairL', 'jars', 'plant', 'lamp', 'rug', 'picture', 'books']
  };
  // Her eşyanın odadaki yeri (soldan, oda genişliği RW). Duvar eşyaları altındaki eşyanın üstüne asılır;
  // ON'daki eşyalar üstünde durduğu eşyanın yerini alır. Yeni eşya gelince eskilerin yeri değişmez.
  const POS = {
    mutfak: { counter: 20, stove: 33, sink: 46, cupboard: 20, jars: 33, utensils: 46, plant: 80 },
    banyo: { tub: 6, towel: 21, rug: 20, bsink: 34, mirror: 34, toilet: 52, washer: 70, plant: 88 },
    yatak: { bed: 8, curtain: 9, nightstand: 24, lamp: 37, rug: 32, tallmirror: 50, vanity: 66, wardrobe: 86 },
    salon: { sofa: 8, decor: 10, salontable: 30, rug: 31, tvunit: 52, lamp: 84 },
    is: { officedesk: 14, rug: 14, books: 46, board: 74, plant: 76 },
    calisma: { officedesk: 14, clock: 30, books: 46, board: 66, plant: 86 },
    orgu: { armchair: 8, yarn: 22, scarf: 24, doll: 36, sweater: 52, needles: 52, yarnshelf: 68, ladder: 86 },
    dikis: { sewing: 10, fabric: 10, chairL: 22, mannequin: 38, plush: 52, cuttable: 66, threads: 66, ironing: 84 },
    oyun: { cards: 8, board: 8, die: 22, meeples: 36, books: 50, gameboxes: 64, beanbag: 78, dicetower: 90 },
    hobi: { doll: 8, yarn: 22, sewing: 38, fabric: 38, cards: 56, puzzle: 56, easel: 74, plant: 88 },
    balkon: { bistro: 8, flowerbox: 26, hangingplant: 40, drying: 50, lantern: 66, birdfeeder: 64, herbs: 82 },
    bebek: { crib: 8, changer: 26, stars: 28, rocker: 42, plush: 58, toybox: 70, playmat: 86 },
    odak: { cushion: 10, candle: 26, plant: 40, bowl: 54, picture: 54, rug: 53, lamp: 70, books: 86 },
    kutup: { books: 8, armchair: 24, picture: 26, rug: 24, lamp: 38, plant: 52, candle: 66, cushion: 80 },
    genel: { table: 10, jars: 10, rug: 12, chairL: 22, plant: 40, picture: 40, lamp: 54, books: 70 }
  };
  // Sıra önemli: "dikiş" içinde "iş" geçtiği için iş en sonda ve kelime başında aranır; "amigurumi bebek" örgüdür, bebek odası değil.
  const KIND_RX = [['mutfak', /mutfak/], ['banyo', /banyo|tuvalet/], ['yatak', /yatak|uyku/], ['salon', /salon|oturma/],
    ['orgu', /örgü|amigurumi|tığ|şiş|yün/], ['dikis', /dikiş|kumaş|peluş|terzi/], ['oyun', /oyun|kart|zar|tasarım/],
    ['hobi', /hobi/], ['bebek', /bebek|çocuk/], ['kutup', /kitap|okuma/], ['balkon', /balkon|teras/], ['calisma', /çalışma/], ['is', /(^|\s)iş|ofis/]];
  function roomKind(name) {
    const n = String(name).toLocaleLowerCase('tr');
    const k = KIND_RX.find(([, rx]) => rx.test(n));
    return k ? k[0] : 'genel';
  }

  // Süs dükkânı (fiyatlar denge ajanının önerisi, Aralık 2026'da 10 ile çarpıldı: bkz. HM.priceX10). sky: gökyüzünde, roof: çatılarda; geri kalanı kaldırımda.
  const SHOP = [
    ['saksi', 'Çiçek saksısı', 300], ['tarh', 'Kaldırım çiçekleri', 500], ['posta', 'Posta kutusu', 600], ['kusevi', 'Kuş evi', 700],
    ['kelebek', 'Kelebekler', 800], ['bisiklet', 'Bisiklet', 900], ['kedi', 'Kedi', 1000], ['kopek', 'Köpek', 1100], ['bank', 'Bank', 1200],
    ['fener', 'Sokak feneri', 1400], ['piknik', 'Piknik masası', 1600], ['agac', 'Ağaç', 1800], ['cesme', 'Çeşme', 2200],
    ['kiraz', 'Çiçekli kiraz ağacı', 2500], ['yumak', 'Dev yün yumağı heykeli', 2800], ['makara', 'Dev makara ve iğne', 3000],
    ['zar', 'Dev zar heykeli', 3200], ['isiklar', 'Fener zinciri', 4000, 'roof'], ['balon', 'Sıcak hava balonu', 5000, 'sky']
  ].map(([id, name, price, place]) => ({ id, name, price, place: place || 'ground' }));

  // Kaldırım süsleri: (x, gy) -> rect'ler, gy kaldırım çizgisi; genişlik ~12
  const tree = (x, gy, a, b) => r(x + 4, gy - 9, 3, 9, C.woodD) + dot(x + 2.5, gy - 12, 4, a) + dot(x + 8.5, gy - 12, 4, b) + dot(x + 5.5, gy - 17, 6, a);
  const D = {
    saksi: (x, gy) => r(x + 3, gy - 4, 5, 4, C.peachD) + r(x + 2, gy - 7, 7, 3, C.leaf) + r(x + 3, gy - 8, 2, 1, C.rose) + r(x + 6, gy - 9, 2, 2, C.butterD),
    tarh: (x, gy) => r(x, gy - 2, 12, 2, C.leafD) + r(x + 1, gy - 3, 1, 1, C.rose) + r(x + 4, gy - 3, 1, 1, C.butterD) + r(x + 7, gy - 3, 1, 1, C.lavD) + r(x + 10, gy - 3, 1, 1, C.rose),
    posta: (x, gy) => r(x + 4, gy - 8, 1, 8, C.woodD) + r(x + 2, gy - 12, 7, 4, C.sky) + r(x + 2, gy - 12, 1, 4, C.skyD) + r(x + 9, gy - 14, 1, 4, C.roseD),
    kusevi: (x, gy) => r(x + 5, gy - 14, 1, 14, C.woodD) + r(x + 2, gy - 19, 7, 5, C.peach) + r(x + 1, gy - 20, 9, 1, C.roseD) + r(x + 4, gy - 18, 2, 2, C.ink),
    kelebek: (x, gy) => r(x + 1, gy - 18, 2, 2, C.rose) + r(x + 4, gy - 18, 2, 2, C.rose) + r(x + 3, gy - 18, 1, 2, C.ink) +
      r(x + 7, gy - 13, 2, 2, C.lavD) + r(x + 10, gy - 13, 2, 2, C.lavD) + r(x + 9, gy - 13, 1, 2, C.ink),
    bisiklet: (x, gy) => ring(x, gy - 5, 5, C.grayD) + ring(x + 8, gy - 5, 5, C.grayD) + r(x + 2, gy - 6, 9, 1, C.skyD) + r(x + 3, gy - 8, 3, 1, C.ink) + r(x + 10, gy - 9, 1, 3, C.grayD),
    kedi: (x, gy) => r(x + 1, gy - 7, 1, 4, '#d1a985') + r(x + 2, gy - 4, 6, 3, '#d1a985') + r(x + 7, gy - 7, 4, 3, '#d1a985') + r(x + 7, gy - 8, 1, 1, '#d1a985') +
      r(x + 10, gy - 8, 1, 1, '#d1a985') + r(x + 9, gy - 6, 1, 1, C.ink) + r(x + 2, gy - 1, 1, 1, '#b48a66') + r(x + 7, gy - 1, 1, 1, '#b48a66'),
    kopek: (x, gy) => r(x, gy - 8, 1, 3, '#c2a687') + r(x + 1, gy - 6, 7, 3, '#c2a687') + r(x + 7, gy - 9, 4, 4, '#c2a687') + r(x + 7, gy - 9, 1, 3, C.woodD) +
      r(x + 9, gy - 8, 1, 1, C.ink) + r(x + 11, gy - 7, 1, 1, C.ink) + r(x + 2, gy - 3, 1, 3, '#a08668') + r(x + 6, gy - 3, 1, 3, '#a08668'),
    bank: (x, gy) => r(x - 1, gy - 8, 14, 2, C.wood) + r(x - 1, gy - 5, 14, 1, C.wood) + r(x, gy - 4, 1, 4, C.grayD) + r(x + 11, gy - 4, 1, 4, C.grayD),
    fener: (x, gy) => r(x + 5, gy - 22, 1, 22, C.grayD) + r(x + 3, gy - 26, 5, 1, C.grayD) + r(x + 3, gy - 25, 5, 3, C.butter) + r(x + 4, gy - 1, 3, 1, C.grayD),
    piknik: (x, gy) => r(x - 1, gy - 6, 14, 2, C.wood) + r(x, gy - 4, 1, 4, C.woodD) + r(x + 11, gy - 4, 1, 4, C.woodD) +
      r(x, gy - 7, 12, 1, C.rose) + r(x + 2, gy - 7, 2, 1, C.cream) + r(x + 6, gy - 7, 2, 1, C.cream) + r(x + 8, gy - 10, 3, 3, C.woodD),
    agac: (x, gy) => tree(x, gy, C.leaf, C.leafD),
    cesme: (x, gy) => r(x - 1, gy - 4, 14, 4, C.gray) + r(x, gy - 5, 12, 1, C.sky) + r(x + 5, gy - 10, 2, 5, C.gray) + r(x + 3, gy - 11, 6, 1, C.gray) +
      r(x + 2, gy - 9, 1, 1, C.skyD) + r(x + 9, gy - 8, 1, 1, C.skyD),
    kiraz: (x, gy) => tree(x, gy, C.rose, C.roseD) + r(x + 2, gy - 17, 1, 1, C.cream) + r(x + 5, gy - 21, 1, 1, C.cream) + r(x + 8, gy - 13, 1, 1, C.cream),
    yumak: (x, gy) => r(x - 1, gy - 2, 14, 2, C.gray) + r(x + 1, gy - 12, 10, 10, C.lav) + r(x, gy - 10, 12, 6, C.lav) + r(x + 1, gy - 9, 10, 1, C.lavD) +
      r(x + 1, gy - 6, 10, 1, C.lavD) + r(x + 9, gy - 17, 1, 9, C.woodD) + r(x + 11, gy - 16, 1, 9, C.woodD),
    makara: (x, gy) => r(x, gy - 16, 12, 2, C.wood) + r(x + 1, gy - 14, 10, 12, C.rose) + r(x + 1, gy - 11, 10, 1, C.roseD) + r(x + 1, gy - 7, 10, 1, C.roseD) +
      r(x, gy - 2, 12, 2, C.wood) + r(x + 13, gy - 20, 1, 20, C.grayD) + r(x + 13, gy - 19, 1, 1, C.cream),
    zar: (x, gy) => r(x, gy - 11, 11, 11, C.cream) + r(x + 11, gy - 10, 2, 10, C.gray) + r(x + 1, gy - 12, 11, 1, C.gray) +
      [[2, 9], [8, 9], [5, 6], [2, 3], [8, 3]].map(([a, b]) => r(x + a, gy - b - 1, 2, 2, C.ink)).join('')
  };
  const BULBS = [C.rose, C.butterD, C.mintD, C.skyD, C.lavD];

  // Oda çizimi. st: { n, stage, dim } (yoksa boş oda). h: oda yüksekliği, extra: duvara eklenecek çizim (büyük oda için).
  const RW = 8 + OY.STAGES.length * 12, RH = 34; // her aşamanın eşyasına 12 birimlik yer
  // Duvar ve zemin odanın rengine çalar (roomPal): açık duvar, daha koyu alt duvar şeridi, renge kayan parke
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const ODAK_PAL = ['#93b3ab', '#5f8178'], KUTUP_PAL = ['#bfa88c', '#8a7258'];
  // Odanın rengi: ilk oda evin rengi, sonrakiler ortak paletin sıradaki renkleri; aynı evde renk tekrar etmez.
  // Palet biterse (7. oda ve sonrası) aynı renkler daha açık tonla döner. Genel oda, alt odalardan sonra gelir.
  function roomPal(areas, id) {
    const a = areas.find(x => x.id === id); if (!a) return null;
    const tops = areas.filter(x => !x.parent), top = a.parent || a.id, kids = areas.filter(x => x.parent === top);
    const k = a.parent ? kids.findIndex(x => x.id === id) : kids.length;
    const L = OY.PAL.length, base = OY.PAL[(tops.findIndex(x => x.id === top) + k) % L], t = Math.floor(k / L) * 0.3;
    return t ? base.map(c => mix(c, '#ffffff', Math.min(t, 0.6))) : base;
  }
  function room(x, y, name, kind, st, id, sel, h = RH, extra = '', pal = null) {
    const stage = st ? st.stage : 0, fy = y + h - 3;
    let s = box(x, y, RW, h, pal ? mix('#ffffff', pal[0], 0.3) : C.wall, 3, 0.6);
    if (pal) s += r(x + 0.5, fy - 9, RW - 1, 9, mix('#ffffff', pal[0], 0.6)) + r(x + 0.5, fy - 9.6, RW - 1, 0.9, pal[1]);
    s += r(x + 0.5, fy, RW - 1, 2.5, pal ? mix(C.floor, pal[1], 0.3) : C.floor) + extra;
    if (!stage) s += box(x + RW / 2 - 6, fy - 21, 12, 10, C.sky, 2, 0.6) + r(x + RW / 2 - 0.4, fy - 21, 0.8, 10, C.cream) + r(x + RW / 2 - 6, fy - 16.4, 12, 0.8, C.cream); // boş odada sadece pencere
    KINDS[kind].slice(0, stage).forEach(it => { s += I[it](x + POS[kind][ON[it] || it], fy); });
    s += `<text x="${x + 3}" y="${y + 6}" font-size="4.5" font-weight="700" fill="${C.ink}">${esc(String(name).slice(0, 18))}</text>`;
    if (sel) s += `<rect x="${x + 0.6}" y="${y + 0.6}" width="${RW - 1.2}" height="${RH - 1.2}" rx="2.6" fill="none" stroke="${C.ink}" stroke-width="1.2"/>`; // seçili oda çerçevesi
    return `<g${id ? ` data-room="${esc(id)}" style="cursor:pointer"` : ''}${st && st.dim ? ' opacity=".5"' : ''}><title>${esc(name)}</title>${s}</g>`;
  }
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


  // Kasabadaki evlerin dış cephesi. Oda içi sadece oda kartındaki büyük çizimde (roomSvg) görünür.
  // Tuğla duvar, binanın renginde
  function facade(x, top, w, h, pal) {
    const lt = mix(pal[0], '#ffffff', 0.25), lt2 = mix(pal[0], '#ffffff', 0.1);
    let s = box(x, top, w, h + 1, pal[0], 1.5, 0.8);
    for (let yy = top + 3, k = 0; yy < top + h - 1; yy += 3.4, k++) for (let xx = x + 1 + (k % 2) * 3.5; xx < x + w - 6; xx += 7) s += r(xx, yy, 6, 2.6, k % 3 ? lt : lt2);
    return s;
  }
  // Pullu kiremit çatı
  function pulRoof(x, top, w, ph, c) {
    const mid = x + w / 2, dk = mix(c, '#000000', 0.2);
    let s = `<path d="${roundPath([[x - 6, top + 1], [mid, top - ph], [x + w + 6, top + 1]], [2.5, 5, 2.5])}" fill="${c}" stroke="${LINE}" stroke-width="0.8" stroke-linejoin="round"/>`;
    for (let i = 1; i < 5; i++) {
      const k = i / 5, yy = top + 1 - ph * k + 2.5, x1 = x - 6 + (mid - x + 6) * k + 2, x2 = x + w + 6 - (x + w + 6 - mid) * k - 2;
      let d = `M${x1} ${yy}`; for (let xx = x1; xx < x2 - 3; xx += 4) d += ' q2 2.4 4 0';
      s += `<path d="${d}" fill="none" stroke="${dk}" stroke-width="0.6"/>`;
    }
    return s;
  }
  // Sundurmalı kemerli kapı, basamak, fener, saksı
  function door(mid, gy, c, night) {
    return `<path d="M${mid - 6} ${gy} V${gy - 11} a6 6 0 0 1 12 0 V${gy} Z" fill="${mix(c, '#000000', 0.1)}" stroke="${LINE}" stroke-width="0.7"/>` + dot(mid + 3.5, gy - 7, 0.9, C.butter) +
      `<path d="M${mid - 3} ${gy - 13} a3 3 0 0 1 6 0 Z" fill="${night ? '#ffe9a8' : '#fbf3dc'}" stroke="${LINE}" stroke-width="0.4"/>` +
      `<path d="M${mid - 10} ${gy - 19} H${mid + 10} L${mid + 8} ${gy - 22.5} H${mid - 8} Z" fill="${c}" stroke="${LINE}" stroke-width="0.6" stroke-linejoin="round"/>` +
      r(mid - 9, gy - 2, 18, 2, '#c9c3ba') + r(mid + 9, gy - 15, 1, 3, LINE) + box(mid + 8, gy - 12.5, 3, 4, night ? '#ffd86b' : '#fbf3dc', 0.8, 0.4) +
      r(mid - 15, gy - 7, 3, 7, C.peachD) + dot(mid - 13.5, gy - 8.5, 2.6, C.leaf) + dot(mid - 12.5, gy - 10, 1.1, C.rose);
  }
  // Odanın penceresi: aşamayla süslenir (1 ışık, 2 perde, 3 saksı kutusu, 4 çiçek, 5 panjur, 6 tente, 7 sarmaşık, 8 fener zinciri).
  // c: binanın rengi; solan odada pencere soluk. Hücre 44x42, dokununca oda kartı açılır.
  const FLOWERS = [C.rose, C.butter, C.lav, C.sky, C.peach, C.mint];
  function windowCell(cx, cy, rm, c, sel, label) {
    const st = rm.st ? rm.st.stage : 0, wx = cx + 7, wy = cy, ww = 30, wh = 22, cd = mix(c, '#000000', 0.08);
    let s = `<rect x="${cx}" y="${cy - 7}" width="${CW_}" height="${CH_}" fill="transparent"/>`;
    if (st >= 5) for (const sx of [wx - 6, wx + ww + 1]) {
      s += box(sx, wy, 5, wh, cd, 0.8, 0.5);
      for (let yy = wy + 2; yy < wy + wh - 1; yy += 2.2) s += `<path d="M${sx + 0.8} ${yy} H${sx + 4.2}" stroke="${mix(c, '#000000', 0.3)}" stroke-width="0.4"/>`;
    }
    s += box(wx, wy, ww, wh, st ? '#fbeec4' : '#c5d3df', 1.5, 0.7) + r(wx + ww / 2 - 0.4, wy, 0.8, wh, LINE) + r(wx, wy + wh / 2 - 0.4, ww, 0.8, LINE);
    if (st >= 2) s += `<path d="M${wx + 1} ${wy + 1} H${wx + 7} Q${wx + 3} ${wy + wh / 2} ${wx + 5} ${wy + wh - 1} H${wx + 1} Z" fill="${c}"/><path d="M${wx + ww - 1} ${wy + 1} H${wx + ww - 7} Q${wx + ww - 3} ${wy + wh / 2} ${wx + ww - 5} ${wy + wh - 1} H${wx + ww - 1} Z" fill="${c}"/>`;
    if (st >= 3) s += r(wx - 2, wy + wh + 0.5, ww + 4, 4, C.woodD) + r(wx - 1, wy + wh - 0.8, ww + 2, 1.6, C.leafD);
    if (st >= 4) for (let f = 0; f < 8; f++) s += dot(wx + 1.5 + f * 3.8, wy + wh - 0.6, 1.5, FLOWERS[f % 6]);
    if (st >= 6) {
      s += `<path d="M${wx - 3} ${wy - 1} H${wx + ww + 3} L${wx + ww + 1} ${wy - 6} H${wx - 1} Z" fill="${c}" stroke="${LINE}" stroke-width="0.5" stroke-linejoin="round"/>`;
      for (let k = 0; k < 6; k++) s += r(wx - 1.5 + k * 6, wy - 5.6, 3, 4.4, 'rgba(255,255,255,.55)');
      let d = `M${wx - 3} ${wy - 1}`; for (let k = 0; k < 9; k++) d += ' q2 2.2 4 0';
      s += `<path d="${d}" fill="${c}" stroke="${LINE}" stroke-width="0.4"/>`;
    }
    if (st >= 7) for (let k = 0; k < 7; k++) s += dot(wx - 1 + (k % 2) * 1.5, wy + 2 + k * 3.2, 1.4, k % 2 ? C.leaf : C.leafD) + dot(wx + ww + 0.5 - (k % 2) * 1.5, wy + 3 + k * 3, 1.3, k % 2 ? C.leafD : C.leaf);
    if (st >= 8) {
      s += `<path d="M${wx - 4} ${wy - 7} Q${wx + ww / 2} ${wy - 2} ${wx + ww + 4} ${wy - 7}" fill="none" stroke="${C.grayD}" stroke-width="0.4"/>`;
      for (let k = 1; k < 7; k++) { const t = k / 7; s += dot(wx - 4 + (ww + 8) * t, wy - 6.2 + 10 * t * (1 - t), 0.9, BULBS[k % 4]); }
    }
    const nm = esc(String(rm.name).slice(0, 16)), tw = nm.length * 2.3 + 4;
    if (label) s += r(wx + 15 - tw / 2, wy + 28, tw, 6.2, 'rgba(255,250,240,.85)') + `<text x="${wx + 15}" y="${wy + 32.6}" font-size="4.2" font-weight="700" text-anchor="middle" fill="${C.ink}">${nm}</text>`;
    if (sel) s += `<rect x="${cx + 0.5}" y="${cy - 6.5}" width="${CW_ - 1}" height="${CH_ - 1}" rx="2.5" fill="none" stroke="${C.ink}" stroke-width="1.2"/>`;
    return `<g data-room="${esc(rm.id)}" style="cursor:pointer"${rm.st && rm.st.dim ? ' opacity=".5"' : ''}><title>${esc(rm.name)}</title>${s}</g>`;
  }
  const CW_ = 44, CH_ = 42;

  // Binaları ve süsleri dizer; tek SVG metni döner.
  // ctx: { areas, hist, today, hour, streak, deco, odak:{n,last}, hafiza:{n,last}, sel: seçili odanın id'si (isteğe bağlı) }
  function scene(ctx) {
    const stats = OY.areaStats(ctx.hist, ctx.today);
    const mod = m => m.n ? { n: m.n, stage: OY.stageOf(m.n), dim: !m.last || OY.daysBetween(m.last, ctx.today) >= OY.DIM_DAYS } : null;
    const blds = ctx.areas.filter(a => !a.parent).map(t => {
      const kids = ctx.areas.filter(a => a.parent === t.id);
      const rooms = kids.length ? kids.map(k => ({ id: k.id, name: k.name, kind: roomKind(k.name), st: stats[k.id] })) : [{ id: t.id, name: t.name, kind: roomKind(t.name), st: stats[t.id] }];
      if (kids.length && stats[t.id]) rooms.push({ id: t.id, name: t.name + ' (genel)', kind: 'genel', st: stats[t.id] });
      return { name: t.name, rooms, pal: OY.areaColor(ctx.areas, t.id) };
    });
    blds.push({ name: 'Odak Kulesi', rooms: [{ id: 'odak', name: 'Odak odası', kind: 'odak', st: mod(ctx.odak) }], pal: ODAK_PAL, tower: true });
    blds.push({ name: 'Kütüphane', rooms: [{ id: 'hafiza', name: 'Okuma salonu', kind: 'kutup', st: mod(ctx.hafiza) }], pal: KUTUP_PAL });

    const ground = ctx.deco.map(id => SHOP.find(s => s.id === id)).filter(s => s && s.place === 'ground');
    const gaps = Array.from({ length: blds.length + 1 }, () => []);
    ground.forEach((s, i) => gaps[(i + 1) % gaps.length].push(s)); // ilk süs ilk iki bina arasına
    const gapW = gs => Math.max(10, gs.length * 16 + 4);
    const night = ctx.hour < 6 || ctx.hour >= 21;

    // Dış cepheli evler: her oda bir pencere (2 sütun), kapı ortada, tabela üstte
    const CW = CW_, CH = CH_;
    blds.forEach(b => {
      b.cols = b.rooms.length > 1 ? 2 : 1; b.rows = Math.ceil(b.rooms.length / b.cols);
      b.w = b.cols * CW + 10; b.up = b.tower ? 24 : 0; b.h = b.rows * CH + 38 + b.up; // pencereler tabelanın altında, tente sığsın
      b.ph = Math.min(36, b.w * 0.33) + (b.tower ? 10 : 0);
      b.ext = b.tower ? b.ph + 10 : Math.max(b.ph, b.ph * 0.5 + 30); // çatı, bayrak ya da baca dumanı
    });
    const SKY = 30, maxH = Math.max(...blds.map(b => b.h + b.ext));
    const GY = SKY + maxH, H = GY + 18;
    let x = 0, out = '';
    gaps.forEach((gs, gi) => {
      const w = gapW(gs);
      for (let fx = x + 2; fx < x + w - 1; fx += 3) out += r(fx, GY - 6, 1.6, 6, '#fbf8f2') + r(fx - 1, GY - 4.5, 3.6, 0.8, '#fbf8f2'); // çit
      gs.forEach((s, k) => { out += D[s.id](x + 4 + k * 16, GY); });
      x += w;
      const b = blds[gi]; if (!b) return;
      b.x = x; const top = GY - b.h, mid = x + b.w / 2;
      if (!b.tower) { // baca ve gündüz dumanı
        const cx = x + b.w * 0.7, ct = top - b.ph * 0.5 - 10;
        out += r(cx, ct, 8, b.ph * 0.5 + 10, '#a5675a') + r(cx - 1.5, ct - 2, 11, 3, '#8a5348');
        if (!night) out += `<g opacity=".8">${dot(cx + 4, ct - 5, 2.5, "#fbf8f2")}${dot(cx + 8, ct - 11, 3.2, "#fbf8f2")}${dot(cx + 13, ct - 18, 3.8, "#fbf8f2")}</g>`;
      }
      out += facade(x, top, b.w, b.h, b.pal) + pulRoof(x, top, b.w, b.ph, b.pal[1]);
      if (b.tower) out += `<circle cx="${mid}" cy="${top + 16}" r="7" fill="${C.sky}" stroke="${LINE}" stroke-width="0.7"/><path d="M${mid} ${top + 9} V${top + 23} M${mid - 7} ${top + 16} H${mid + 7} M${mid} ${top - b.ph + 3} V${top - b.ph - 8}" stroke="${LINE}" stroke-width="0.7"/>` +
        `<path d="M${mid} ${top - b.ph - 8} L${mid + 6} ${top - b.ph - 6} L${mid} ${top - b.ph - 4} Z" fill="${C.rose}" stroke="${LINE}" stroke-width="0.5" stroke-linejoin="round"/>`;
      const nm = esc(b.name.slice(0, Math.floor((b.w - 10) / 2.5))), tw = nm.length * 2.6 + 8;
      out += box(mid - tw / 2, top + 1.5, tw, 6.5, '#e8d4ae', 1.5, 0.5) + `<text x="${mid}" y="${top + 6.3}" font-size="4.4" font-weight="700" text-anchor="middle" fill="${C.ink}">${nm}</text>`; // tabela
      b.rooms.forEach((rm, k) => {
        const cx = x + 5 + (k % b.cols) * CW, cy = top + b.up + 15 + Math.floor(k / b.cols) * CH;
        out += windowCell(cx, cy, rm, b.pal[1], rm.id === ctx.sel, rm.name !== b.name);
      });
      out += door(mid, GY, b.pal[1], night);
      if (ctx.deco.includes('isiklar')) {
        // Çatı kenarı boyunca
        out += `<path d="M${x - 3} ${top - 0.5} H${x + b.w + 3}" fill="none" stroke="${C.grayD}" stroke-width="0.4"/>`;
        for (let bx = x + 1; bx < x + b.w; bx += 6) out += dot(bx, top - 0.5 + ((bx - x) / 6 % 2 ? 0.6 : 0), 1.1, BULBS[((bx - x) / 6 | 0) % BULBS.length]);
      }
      x += b.w;
    });
    const W = x;

    // Gökyüzü: saate göre renk, seriye göre güneş ışınları ve gökkuşağı
    // Akşam iki bölüm: 18-20 gün batımı (pembe-turuncu, alçak güneş), 20-21 alacakaranlık (lacivertten ufukta turuncuya, ilk yıldızlar)
    const h = ctx.hour, sunset = !night && h >= 18 && h < 20, dusk = !night && h >= 20;
    const skyC = night ? '#3e4660' : h < 9 ? '#d8bfb3' : '#b8cad9';
    const grad = sunset ? ['#bd8aa6', '#ee9a7a', '#fbd296'] : dusk ? ['#414c74', '#8e6f98', '#efa274'] : null;
    const gid = sunset ? 'kgok-bat' : 'kgok-ala'; // aynı sayfada iki sahne olursa renkleri karışmasın
    let sky = grad ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">${grad.map((c, i) => `<stop offset="${i / 2}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="${W}" height="${GY}" fill="url(#${gid})"/>`
      : `<rect width="${W}" height="${GY}" fill="${skyC}"/>`;
    const cloud = (cx, cy, c) => `<g fill="${c}"><ellipse cx="${cx}" cy="${cy}" rx="11" ry="4"/><ellipse cx="${cx + 4}" cy="${cy - 3}" rx="6" ry="4"/></g>`;
    if (dusk) {
      for (let i = 0; i < W; i += 37) sky += dot(i + (i * 7) % 11, 4 + (i * 13) % 24, 0.6, C.cream);
      for (let i = 0; i < 2; i++) sky += cloud(30 + i * (W / 2), 14 + (i % 2) * 8, '#a98fae');
    } else if (night) {
      for (let i = 0; i < W; i += 23) sky += dot(i + (i * 7) % 11, 4 + (i * 13) % (SKY - 8), 0.6, C.cream);
      sky += dot(W - 26, 12, 5, C.cream) + dot(W - 23.5, 10.5, 4.2, skyC);
    } else {
      // Gökkuşağı bütün gökyüzünü kaplar: kasabanın iki ucundan yükselir, tepesi göğün üstüne yakın
      if (ctx.streak >= 7) [C.rose, C.butterD, C.mintD, C.skyD].forEach((c, i) =>
        { sky += `<path d="M${W * 0.02 + i * 4} ${GY} A${W * 0.48 - i * 4} ${GY - 8 - i * 4} 0 0 1 ${W * 0.98 - i * 4} ${GY}" stroke="${c}" stroke-width="4" fill="none" opacity=".8"/>`; });
      if (sunset) sky += dot(W * 0.78, GY * 0.3, 11, '#f37b5b');
      else if (ctx.streak >= 3) sky += `<path d="M${W - 26} 2 V6 M${W - 26} 19 V23 M${W - 36.5} 12.5 H${W - 32.5} M${W - 19.5} 12.5 H${W - 15.5}" stroke="${C.butterD}" stroke-width="1.2" stroke-linecap="round"/>`;
      if (!sunset) sky += `<circle cx="${W - 26}" cy="12.5" r="5.5" fill="${C.butter}" stroke="${C.butterD}" stroke-width="0.8"/>`;
      const clouds = ctx.streak ? 2 : 4; // seri yoksa daha bulutlu
      for (let i = 0; i < clouds; i++) sky += cloud(30 + i * (W / clouds), 14 + (i % 2) * 8, sunset ? '#f7d3cb' : '#fbf8f2');
    }
    // Arkada yumuşak tepeler
    sky += `<path d="M0 ${GY - 22} Q${W * 0.15} ${GY - 40} ${W * 0.32} ${GY - 24} T${W * 0.66} ${GY - 26} T${W} ${GY - 30} V${GY} H0Z" fill="${night ? '#4f5a6e' : dusk ? '#6f8073' : sunset ? '#a9c48c' : '#b9d9a0'}"/>`;
    if (ctx.deco.includes('balon')) {
      const bx = W * 0.55 | 0;
      sky += `<path d="M${bx + 2} 20 L${bx + 3} 23 M${bx + 8} 20 L${bx + 7} 23" stroke="${C.ink}" stroke-width="0.5"/><ellipse cx="${bx + 5}" cy="12" rx="7" ry="8" fill="${C.butter}" stroke="${LINE}" stroke-width="0.6"/>` +
        `<path d="M${bx + 5} 4 Q${bx + 1} 12 ${bx + 5} 20 Q${bx + 9} 12 ${bx + 5} 4" fill="${C.rose}"/>` + box(bx + 2.5, 23, 5, 3.5, C.wood, 0.8, 0.5);
    }
    const street = `<rect y="${GY}" width="${W}" height="18" fill="#e3d2b0"/><path d="M0 ${GY + 0.4} H${W}" stroke="${LINE}" stroke-width="0.8"/>` +
      `<path d="M4 ${GY + 10} H${W}" stroke="#fbf8f2" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="8 12"/>`;
    return { W, H, svg: `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kasaban">${sky}${street}${out}</svg>` };
  }

  // Tek eşyanın küçük önizlemesi (dükkân için)
  function preview(id) {
    const s = SHOP.find(x => x.id === id);
    if (s.place === 'sky') return `<svg viewBox="-4 2 20 26"><path d="M2 20 L3 23 M8 20 L7 23" stroke="${C.ink}" stroke-width="0.5"/><ellipse cx="5" cy="12" rx="7" ry="8" fill="${C.butter}" stroke="${LINE}" stroke-width="0.6"/><path d="M5 4 Q1 12 5 20 Q9 12 5 4" fill="${C.rose}"/>${box(2.5, 23, 5, 3.5, C.wood, 0.8, 0.5)}</svg>`;
    if (s.place === 'roof') return `<svg viewBox="-2 -4 26 10"><path d="M0 0 Q11 4 22 0" fill="none" stroke="${C.grayD}" stroke-width="0.4"/>${[1, 7, 13, 19].map((x, i) => dot(x, 0.6 + 2.6 * (x / 22) * (1 - x / 22) * 2, 1.2, BULBS[i])).join('')}</svg>`;
    return `<svg viewBox="-3 -27 20 29">${D[id](0, 0)}</svg>`;
  }

  // Satın al: yeterli jeton ve daha önce alınmamış olmalı.
  function buy(S, id, day) {
    const s = SHOP.find(x => x.id === id);
    S.deco = S.deco || [];
    if (!s || S.deco.includes(id) || S.coins < s.price) return false;
    S.coins -= s.price; S.deco.push(id);
    S.log = (S.log || []).concat({ type: 'deco', name: s.name, c: s.price, day }).slice(-200);
    return true;
  }

  // scene() için bağlam: Hedeflerim kaydı (S) ve OY.readModules() çıktısından.
  function ctxFor(S, mods, now) {
    const HM = g.HM, today = HM.dayKey(now), last = m => Object.keys(m).sort().pop() || '';
    // Adım satırları ayrı iş sayılmaz.
    return { areas: S.areas, hist: HM.jobs(S.hist), today, hour: new Date(now).getHours(), streak: HM.streak(S.full, today), deco: S.deco || [],
      odak: { n: mods.odakSessions, last: last(mods.odakByDay), byDay: mods.odakByDay }, hafiza: { n: mods.hafizaSessions, last: last(mods.hafizaByDay), byDay: mods.hafizaByDay } };
  }

  // Gün → sayı tablosundan bugün, bu hafta (pazartesiden), bu ay, bu yıl ve bu yılın 12 ayı.
  function periodCounts(byDay, today) {
    const wk = g.HM.weekOf(today), mo = today.slice(0, 7), yr = today.slice(0, 4);
    const o = { day: 0, week: 0, month: 0, year: 0, months: Array(12).fill(0) };
    for (const d in byDay) {
      const n = byDay[d];
      if (d > today) continue;
      if (d === today) o.day += n;
      if (d >= wk) o.week += n;
      if (d.startsWith(mo)) o.month += n;
      if (d.startsWith(yr)) { o.year += n; o.months[+d.slice(5, 7) - 1] += n; }
    }
    return o;
  }

  // Dönem ödülleri: haftada FLOWER_DAYS farklı günde iş → çiçek; ayda PAINT_WEEKS çiçekli hafta → tablo
  // (iki aya bölünen hafta perşembesinin ayına sayılır); biten yıllarda 4/8/12 tablo → bronz/gümüş/altın plaket.
  const FLOWER_DAYS = 3, PAINT_WEEKS = 2, TIERS = [[12, 'altın'], [8, 'gümüş'], [4, 'bronz']];
  const tierOf = n => (TIERS.find(([k]) => n >= k) || [0, ''])[1];
  function periodRewards(byDay, today) {
    const HM = g.HM, days = {}, paint = {};
    for (const d in byDay) if (byDay[d] > 0 && d <= today) { const w = HM.weekOf(d); days[w] = (days[w] || 0) + 1; }
    for (const w in days) if (days[w] >= FLOWER_DAYS) { const m = HM.shiftDay(w, 3).slice(0, 7); paint[m] = (paint[m] || 0) + 1; }
    const yr = today.slice(0, 4), byYear = {};
    for (const m in paint) if (paint[m] >= PAINT_WEEKS) byYear[m.slice(0, 4)] = (byYear[m.slice(0, 4)] || 0) + 1;
    const weekDays = days[HM.weekOf(today)] || 0;
    return {
      weekDays, weekFlower: weekDays >= FLOWER_DAYS, monthFlowers: paint[today.slice(0, 7)] || 0,
      paintings: Array.from({ length: 12 }, (_, i) => (paint[yr + '-' + String(i + 1).padStart(2, '0')] || 0) >= PAINT_WEEKS),
      plaques: Object.keys(byYear).filter(y => y < yr && tierOf(byYear[y])).sort().map(y => ({ y, n: byYear[y], tier: tierOf(byYear[y]) }))
    };
  }

  // Dokunulan odanın bilgisi: ad, aşama, sonraki eşyaya kalan, son iş günü, son 5 iş (en yenisi önce),
  // dönem sayıları (per), dönem ödülleri (rew) ve büyük çizim için oda türü (kind).
  // id bir alanın id'si ya da 'odak' / 'hafiza'. tasks: işin adını bulmak için; silinmiş iş "silinmiş iş" görünür.
  function roomInfo(ctx, tasks, id) {
    const pack = (name, unit, n, last, recent, byDay, kind, pal) => ({ name, unit, n, last, recent, kind, pal, per: periodCounts(byDay || {}, ctx.today), rew: periodRewards(byDay || {}, ctx.today),
      stage: OY.stageOf(n), need: OY.nextNeed(n), dim: !!n && (!last || OY.daysBetween(last, ctx.today) >= OY.DIM_DAYS) });
    if (id === 'odak') return pack('Odak Kulesi', 'oturum', ctx.odak.n, ctx.odak.last, [], ctx.odak.byDay, 'odak', ODAK_PAL);
    if (id === 'hafiza') return pack('Kütüphane', 'seans', ctx.hafiza.n, ctx.hafiza.last, [], ctx.hafiza.byDay, 'kutup', KUTUP_PAL);
    const a = ctx.areas.find(x => x.id === id); if (!a) return null;
    const p = a.parent && ctx.areas.find(x => x.id === a.parent);
    const general = !p && ctx.areas.some(x => x.parent === a.id);
    const name = p ? p.name + ' · ' + a.name : general ? a.name + ' (genel)' : a.name;
    const hs = ctx.hist.filter(h => h.a === id), byDay = {};
    for (const h of hs) byDay[h.d] = (byDay[h.d] || 0) + 1;
    const last = hs.reduce((m, h) => (h.d > m ? h.d : m), '');
    const recent = hs.slice().reverse().sort((x, y) => y.d.localeCompare(x.d)).slice(0, 5).map(h => ({ d: h.d, title: g.HM.histTitle(tasks, h) }));
    return pack(name, 'iş', hs.length, last, recent, byDay, general ? 'genel' : roomKind(a.name), roomPal(ctx.areas, id));
  }

  // Tek odanın büyük çizimi (oda kartı için); dokunulamaz, adı kartın başlığında yazdığı için çizimde yok.
  // Üstte bu yılın 12 tablo çerçevesi, altında raf: solda plaketler, sağda bu ayın çiçekleri.
  const PAINT_C = [C.mint, C.rose, C.sky, C.butter, C.lav, C.peach];
  const TIER_C = { bronz: '#c9926a', gümüş: '#cfd0d6', altın: '#e6c45a' };
  function roomSvg(info) {
    const w = info.rew, BH = RH + 14;
    let ex = w.paintings.map((on, i) => {
      const x = (RW - 60) / 2 + i * 5;
      return on ? r(x, 3, 4, 5, C.woodD) + r(x + 0.7, 3.7, 2.6, 3.6, PAINT_C[i % PAINT_C.length]) + r(x + 0.7, 6, 2.6, 1.3, C.leafD)
        : `<rect x="${x + 0.2}" y="3.2" width="3.6" height="4.6" rx="0.4" fill="none" stroke="${C.gray}" stroke-width="0.3" stroke-dasharray="0.6 0.5"/>`;
    }).join('') + r(3, 16, RW - 6, 1, C.woodD);
    // shortcut: rafta son 6 plaket görünür (çiçeklere yer kalsın); 7. yıldan sonra eskileri raftan iner.
    w.plaques.slice(-6).forEach((p, i) => {
      const x = 4 + i * 9;
      ex += r(x, 10, 8, 6, C.woodD) + r(x + 0.8, 10.8, 6.4, 4.4, TIER_C[p.tier]) + `<text x="${x + 4}" y="14.2" font-size="2.2" font-weight="700" text-anchor="middle" fill="${C.ink}">${p.y}</text>`;
    });
    for (let i = 0; i < w.monthFlowers; i++) {
      const x = RW - 7 - i * 5;
      ex += r(x, 14, 3, 2, C.peachD) + r(x + 0.3, 12.8, 2.4, 1.2, C.leaf) + dot(x + 1.5, 12, 1, PAINT_C[(i + 1) % PAINT_C.length]);
    }
    return `<svg viewBox="0 0 ${RW} ${BH}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(info.name)}">${room(0, 0, '', info.kind, info.n ? info : null, '', false, BH, ex, info.pal)}</svg>`;
  }

  const KS = { ON, POS, RW, roomPal, ctxFor, roomInfo, roomSvg, periodCounts, periodRewards, FLOWER_DAYS, PAINT_WEEKS, KINDS, roomKind, SHOP, scene, preview, buy, items: I, deco: D };
  g.KS = KS;
  if (typeof module !== 'undefined') module.exports = KS;
})(typeof window !== 'undefined' ? window : globalThis);
