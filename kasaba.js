// Kasaba: alanlardan binalar, alt alanlardan odalar; piksel tarzı SVG.
// Odanın eşyaları tamamlanan iş sayısıyla gelir (OY.STAGES), 7 gün iş yoksa oda solar ama eşya gitmez.
// Tarayıcıda window.KS, Node'da test için module.exports.
(function (g) {
  const OY = g.OY || require('./oyun-mantik.js');

  // Yumuşak renkler
  const C = {
    wood: '#b8977a', woodD: '#8f7259', cream: '#ece3d6', rose: '#d4a5a5', roseD: '#b97f84', mint: '#a9c7b2', mintD: '#7fa58d',
    sky: '#a9bfd4', skyD: '#7f9bb8', lav: '#b9abd1', lavD: '#9585b8', butter: '#e3cf96', butterD: '#c9ad66', peach: '#e0b9a0',
    peachD: '#c49378', gray: '#b5afa6', grayD: '#857f77', leaf: '#8fb08a', leafD: '#6b9169', ink: '#4f4842', wall: '#ece2d4', floor: '#bca58c'
  };
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const ring = (x, y, s, c) => r(x, y, s, 1, c) + r(x, y + s - 1, s, 1, c) + r(x, y, 1, s, c) + r(x + s - 1, y, 1, s, c);

  // Oda eşyaları: (x, fy) -> rect'ler. x yuvanın solu (10 birim), fy zemin çizgisi.
  const table = (x, fy) => r(x, fy - 6, 10, 2, C.wood) + r(x + 1, fy - 4, 1, 4, C.woodD) + r(x + 8, fy - 4, 1, 4, C.woodD);
  const I = {
    table,
    chair: (x, fy) => r(x + 2, fy - 9, 1, 9, C.woodD) + r(x + 2, fy - 4, 6, 1, C.wood) + r(x + 7, fy - 3, 1, 3, C.woodD),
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
    desk: (x, fy) => table(x, fy) + r(x + 2, fy - 11, 6, 5, C.grayD) + r(x + 3, fy - 10, 4, 3, C.sky),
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
    armchair: (x, fy) => r(x, fy - 10, 10, 4, C.peachD) + r(x, fy - 6, 10, 4, C.peach) + r(x - 1, fy - 7, 1, 5, C.peachD) + r(x + 10, fy - 7, 1, 5, C.peachD) + r(x + 1, fy - 2, 1, 2, C.woodD) + r(x + 8, fy - 2, 1, 2, C.woodD)
  };

  // Oda türü: adına göre beş aşamanın eşyaları
  const KINDS = {
    mutfak: ['table', 'stove', 'jars', 'plant', 'lamp'],
    banyo: ['tub', 'mirror', 'towel', 'plant', 'rug'],
    yatak: ['bed', 'lamp', 'picture', 'plant', 'rug'],
    salon: ['sofa', 'books', 'lamp', 'plant', 'picture'],
    is: ['desk', 'chair', 'books', 'plant', 'board'],
    orgu: ['armchair', 'yarn', 'doll', 'fabric', 'plant'],
    dikis: ['sewing', 'mannequin', 'plush', 'fabric', 'plant'],
    oyun: ['cards', 'die', 'board', 'meeples', 'books'],
    hobi: ['doll', 'yarn', 'sewing', 'cards', 'fabric'],
    odak: ['cushion', 'candle', 'plant', 'bowl', 'lamp'],
    kutup: ['books', 'armchair', 'lamp', 'books', 'plant'],
    genel: ['table', 'chair', 'jars', 'plant', 'lamp']
  };
  // Sıra önemli: "dikiş" içinde "iş" geçtiği için iş en sonda ve kelime başında aranır.
  const KIND_RX = [['mutfak', /mutfak/], ['banyo', /banyo|tuvalet/], ['yatak', /yatak|uyku/], ['salon', /salon|oturma/],
    ['orgu', /örgü|amigurumi|tığ|şiş|yün/], ['dikis', /dikiş|kumaş|peluş|terzi/], ['oyun', /oyun|kart|zar|tasarım/],
    ['hobi', /hobi/], ['is', /(^|\s)iş|ofis|çalışma/]];
  function roomKind(name) {
    const n = String(name).toLocaleLowerCase('tr');
    const k = KIND_RX.find(([, rx]) => rx.test(n));
    return k ? k[0] : 'genel';
  }

  // Süs dükkânı (fiyatlar denge ajanının önerisi). sky: gökyüzünde, roof: çatılarda; geri kalanı kaldırımda.
  const SHOP = [
    ['saksi', 'Çiçek saksısı', 30], ['tarh', 'Kaldırım çiçekleri', 50], ['posta', 'Posta kutusu', 60], ['kusevi', 'Kuş evi', 70],
    ['kelebek', 'Kelebekler', 80], ['bisiklet', 'Bisiklet', 90], ['kedi', 'Kedi', 100], ['kopek', 'Köpek', 110], ['bank', 'Bank', 120],
    ['fener', 'Sokak feneri', 140], ['piknik', 'Piknik masası', 160], ['agac', 'Ağaç', 180], ['cesme', 'Çeşme', 220],
    ['kiraz', 'Çiçekli kiraz ağacı', 250], ['yumak', 'Dev yün yumağı heykeli', 280], ['makara', 'Dev makara ve iğne', 300],
    ['zar', 'Dev zar heykeli', 320], ['isiklar', 'Fener zinciri', 400, 'roof'], ['balon', 'Sıcak hava balonu', 500, 'sky']
  ].map(([id, name, price, place]) => ({ id, name, price, place: place || 'ground' }));

  // Kaldırım süsleri: (x, gy) -> rect'ler, gy kaldırım çizgisi; genişlik ~12
  const tree = (x, gy, a, b) => r(x + 4, gy - 8, 3, 8, C.woodD) + r(x, gy - 20, 11, 12, a) + r(x + 2, gy - 23, 7, 3, a) + r(x + 6, gy - 18, 4, 8, b);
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

  // Oda çizimi. st: { n, stage, dim } (yoksa boş oda)
  const RW = 64, RH = 34;
  function room(x, y, name, kind, st, id, sel) {
    const stage = st ? st.stage : 0, fy = y + RH - 3;
    let s = r(x, y, RW, RH, C.wall) + r(x, fy, RW, 3, C.floor);
    if (!stage) s += r(x + 26, y + 10, 12, 10, C.sky) + r(x + 31, y + 10, 1, 10, C.cream) + r(x + 26, y + 15, 12, 1, C.cream); // boş odada sadece pencere
    KINDS[kind].slice(0, stage).forEach((it, i) => { s += I[it](x + 4 + i * 12, fy); });
    s += `<text x="${x + 3}" y="${y + 6}" font-size="4.5" fill="${C.ink}">${esc(String(name).slice(0, 18))}</text>`;
    if (sel) s += r(x, y, RW, 1, C.ink) + r(x, y + RH - 1, RW, 1, C.ink) + r(x, y, 1, RH, C.ink) + r(x + RW - 1, y, 1, RH, C.ink); // seçili oda çerçevesi
    return `<g data-room="${esc(id)}" style="cursor:pointer"${st && st.dim ? ' opacity=".5"' : ''}><title>${esc(name)}</title>${s}</g>`;
  }
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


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
    blds.push({ name: 'Odak Kulesi', rooms: [{ id: 'odak', name: 'Odak odası', kind: 'odak', st: mod(ctx.odak) }], pal: ['#93b3ab', '#5f8178'], tower: true });
    blds.push({ name: 'Kütüphane', rooms: [{ id: 'hafiza', name: 'Okuma salonu', kind: 'kutup', st: mod(ctx.hafiza) }], pal: ['#bfa88c', '#8a7258'] });

    const ground = ctx.deco.map(id => SHOP.find(s => s.id === id)).filter(s => s && s.place === 'ground');
    const gaps = Array.from({ length: blds.length + 1 }, () => []);
    ground.forEach((s, i) => gaps[(i + 1) % gaps.length].push(s)); // ilk süs ilk iki bina arasına
    const gapW = gs => Math.max(10, gs.length * 16 + 4);

    for (const b of blds) {
      b.cols = b.rooms.length > 3 ? 2 : 1; b.rows = Math.ceil(b.rooms.length / b.cols);
      b.w = b.cols * RW + (b.cols + 1) * 2; b.up = b.tower ? 30 : 0; b.h = b.rows * RH + (b.rows + 1) * 2 + b.up;
    }
    const SKY = 44, roof = 14, maxH = Math.max(...blds.map(b => b.h)) + roof + (blds.some(b => b.tower) ? 10 : 0); // kule bayrağı için pay
    const GY = SKY + maxH, H = GY + 18;
    let x = 0, out = '';
    gaps.forEach((gs, gi) => {
      const w = gapW(gs);
      gs.forEach((s, k) => { out += D[s.id](x + 4 + k * 16, GY); });
      x += w;
      const b = blds[gi]; if (!b) return;
      b.x = x; const top = GY - b.h;
      out += r(x, top, b.w, b.h, b.pal[0]);
      b.rooms.forEach((rm, k) => {
        const c = k % b.cols, row = Math.floor(k / b.cols);
        out += room(x + 2 + c * (RW + 2), top + b.up + 2 + row * (RH + 2), rm.name, rm.kind, rm.st, rm.id, rm.id === ctx.sel);
      });
      // Basamaklı piksel çatı
      out += r(x - 3, top - 4, b.w + 6, 4, b.pal[1]) + r(x + 6, top - 8, b.w - 12, 4, b.pal[1]) + r(x + 14, top - 12, b.w - 28, 4, b.pal[1]);
      if (b.tower) out += r(x + 26, top + 6, 12, 16, C.sky) + r(x + 31, top + 6, 2, 16, b.pal[0]) + r(x + 22, top - 18, b.w - 44, 6, b.pal[1]) + r(x + b.w / 2, top - 24, 1, 6, C.grayD) + r(x + b.w / 2 + 1, top - 24, 4, 3, C.rose);
      if (ctx.deco.includes('isiklar')) for (let bx = x; bx < x + b.w; bx += 6) out += r(bx, top - 1 + ((bx - x) / 6 % 2), 2, 2, BULBS[(bx / 6) % BULBS.length | 0]);
      out += `<text x="${x + b.w / 2}" y="${GY + 5}" font-size="4.5" text-anchor="middle" fill="${C.ink}">${esc(b.name)}</text>`;
      x += b.w;
    });
    const W = x;

    // Gökyüzü: saate göre renk, seriye göre güneş ışınları ve gökkuşağı
    const h = ctx.hour, night = h < 6 || h >= 21;
    const skyC = night ? '#3e4660' : h < 9 ? '#d8bfb3' : h < 18 ? '#b8cad9' : '#c4a6b4';
    let sky = r(0, 0, W, GY, skyC);
    if (night) {
      for (let i = 0; i < W; i += 23) sky += r(i + (i * 7) % 11, 4 + (i * 13) % (SKY - 8), 1, 1, C.cream);
      sky += r(W - 30, 8, 7, 7, C.cream) + r(W - 28, 8, 5, 5, skyC);
    } else {
      if (ctx.streak >= 7) [C.rose, C.butterD, C.mintD, C.skyD].forEach((c, i) =>
        { sky += `<path d="M${W * 0.3} ${SKY + 6} A${60 - i * 3} 46 0 0 1 ${W * 0.3 + 120 - i * 6} ${SKY + 6}" stroke="${c}" stroke-width="3" fill="none"/>`; });
      sky += r(W - 30, 8, 9, 9, C.butterD);
      if (ctx.streak >= 3) sky += r(W - 26, 3, 1, 3, C.butterD) + r(W - 26, 19, 1, 3, C.butterD) + r(W - 35, 12, 3, 1, C.butterD) + r(W - 19, 12, 3, 1, C.butterD);
      const clouds = ctx.streak ? 2 : 4; // seri yoksa daha bulutlu
      for (let i = 0; i < clouds; i++) { const cx = 20 + i * (W / clouds); sky += r(cx, 10 + (i % 2) * 8, 18, 4, C.cream) + r(cx + 4, 7 + (i % 2) * 8, 9, 3, C.cream); }
    }
    if (ctx.deco.includes('balon')) {
      const bx = W * 0.55 | 0;
      sky += r(bx, 6, 10, 4, C.rose) + r(bx - 1, 10, 12, 5, C.butter) + r(bx, 15, 10, 3, C.rose) + r(bx + 2, 18, 6, 2, C.butter) +
        r(bx + 2, 20, 1, 3, C.ink) + r(bx + 7, 20, 1, 3, C.ink) + r(bx + 2, 23, 6, 3, C.woodD);
    }
    const street = r(0, GY, W, 7, '#c9c1b5') + r(0, GY + 7, W, 11, '#a9a197') +
      Array.from({ length: Math.ceil(W / 20) }, (_, i) => r(i * 20 + 4, GY + 12, 8, 1, C.cream)).join('');
    return { W, H, svg: `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="Kasaban">${sky}${street}${out}</svg>` };
  }

  // Tek eşyanın küçük önizlemesi (dükkân için)
  function preview(id) {
    const s = SHOP.find(x => x.id === id);
    if (s.place === 'sky') return `<svg viewBox="-4 2 20 26" shape-rendering="crispEdges">${r(0, 6, 10, 4, C.rose) + r(-1, 10, 12, 5, C.butter) + r(0, 15, 10, 3, C.rose) + r(2, 18, 6, 2, C.butter) + r(2, 20, 1, 3, C.ink) + r(7, 20, 1, 3, C.ink) + r(2, 23, 6, 3, C.woodD)}</svg>`;
    if (s.place === 'roof') return `<svg viewBox="-2 -4 26 10" shape-rendering="crispEdges">${r(0, 0, 22, 1, C.grayD)}${[0, 6, 12, 18].map((x, i) => r(x, 1 + i % 2, 2, 2, BULBS[i])).join('')}</svg>`;
    return `<svg viewBox="-3 -27 20 29" shape-rendering="crispEdges">${D[id](0, 0)}</svg>`;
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
    return { areas: S.areas, hist: S.hist || [], today, hour: new Date(now).getHours(), streak: HM.streak(S.full, today), deco: S.deco || [],
      odak: { n: mods.odakSessions, last: last(mods.odakByDay) }, hafiza: { n: mods.hafizaSessions, last: last(mods.hafizaByDay) } };
  }

  // Dokunulan odanın bilgisi: ad, aşama, sonraki eşyaya kalan, son iş günü ve son 5 iş (en yenisi önce).
  // id bir alanın id'si ya da 'odak' / 'hafiza'. tasks: işin adını bulmak için; silinmiş iş "silinmiş iş" görünür.
  function roomInfo(ctx, tasks, id) {
    const pack = (name, unit, n, last, recent) => ({ name, unit, n, last, recent, stage: OY.stageOf(n), need: OY.nextNeed(n),
      dim: !!n && (!last || OY.daysBetween(last, ctx.today) >= OY.DIM_DAYS) });
    if (id === 'odak') return pack('Odak Kulesi', 'oturum', ctx.odak.n, ctx.odak.last, []);
    if (id === 'hafiza') return pack('Kütüphane', 'seans', ctx.hafiza.n, ctx.hafiza.last, []);
    const a = ctx.areas.find(x => x.id === id); if (!a) return null;
    const p = a.parent && ctx.areas.find(x => x.id === a.parent);
    const name = p ? p.name + ' · ' + a.name : ctx.areas.some(x => x.parent === a.id) ? a.name + ' (genel)' : a.name;
    const hs = ctx.hist.filter(h => h.a === id);
    const last = hs.reduce((m, h) => (h.d > m ? h.d : m), '');
    const recent = hs.slice().reverse().sort((x, y) => y.d.localeCompare(x.d)).slice(0, 5).map(h => { const t = tasks.find(x => x.id === h.t); return { d: h.d, title: t ? t.title : 'silinmiş iş' }; });
    return pack(name, 'iş', hs.length, last, recent);
  }

  const KS = { ctxFor, roomInfo, KINDS, roomKind, SHOP, scene, preview, buy, items: I, deco: D };
  g.KS = KS;
  if (typeof module !== 'undefined') module.exports = KS;
})(typeof window !== 'undefined' ? window : globalThis);
