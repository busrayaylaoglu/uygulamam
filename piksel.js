// 8x8 piksel ikonlar. Her satır bir piksel sırası; harf renk, nokta boşluk.
// PX('coin', 24) bir <svg> metni döner. Tarayıcıda window.PX, Node'da test için module.exports.
(function (g) {
  const COL = {
    d: '#99804f', o: '#c9ad66', y: '#f0e2b0', r: '#c97f5e', a: '#e0a36a', p: '#9585b8', q: '#c9bde3', w: '#fbf8f2', l: '#ece3d6',
    k: '#9c6b5e', b: '#61768f', i: '#97a9bd', s: '#a9bfd4', n: '#8f7259', g: '#5f8178', m: '#b97f84', e: '#d4a5a5',
    u: '#7f9bb8', G: '#8fb08a', H: '#6b9169', x: '#4f4842', z: '#857f77'
  };
  const ICONS = {
    coin: ['..dddd..', '.dooood.', 'doyooood', 'doyooood', 'doyooood', 'dooooood', '.dooood.', '..dddd..'],
    flame: ['...r....', '..rr....', '..rra.r.', '.rraarr.', '.raayarr', 'rraayyar', '.rayyyar', '..rrrrr.'],
    star: ['...pp...', '...pp...', 'pppqqppp', '.pqqqqp.', '..pqqp..', '.pqqqqp.', '.pp..pp.', 'pp....pp'],
    target: ['..mmmm..', '.mwwwwm.', 'mwwmmwwm', 'mwmwwmwm', 'mwmwwmwm', 'mwwmmwwm', '.mwwwwm.', '..mmmm..'],
    candle: ['...yy...', '..yooy..', '...oo...', '...ww...', '...ww...', '...lw...', '...ww...', '..gggg..'],
    book: ['........', 'lww..wwl', 'liwwwwil', 'lwiwwiwl', 'liwwwwil', 'lwwwwwwl', 'bbbbbbbb', '...bb...'],
    yarn: ['......n.', '..eeen..', '.emmmne.', 'eeeemmme', 'emmmeeee', 'eeeemmme', '.emmmee.', '..eeee..'],
    house: ['...kk...', '..kkkk..', '.kkkkkk.', 'kkkkkkkk', '.wwwwww.', '.wswwnw.', '.wwwwnw.', '.wwwwnw.'],
    // Rozetler
    sprout: ['........', 'GGG..HHH', '.GGHHHH.', '...HH...', '...HH...', '...HH...', 'nnnnnnnn', '.nnnnnn.'],
    cup: ['.oooooo.', 'doyooood', 'doyooood', '.dooood.', '..dood..', '...oo...', '..oooo..', '.dddddd.'],
    medal: ['uu....ee', '.uu..ee.', '..uuee..', '..dddd..', '.doyood.', '.doyood.', '.dooood.', '..dddd..'],
    sun: ['o..oo..o', '.o....o.', '..oooo..', 'o.oyyo.o', 'o.oyyo.o', '..oooo..', '.o....o.', 'o..oo..o'],
    suncloud: ['o.o.o...', '.ooo....', 'ooyoo...', '.oowww..', '..wwwww.', '.wwwwwww', '.lllllll', '........'],
    chain: ['zzz.....', 'z.z.....', 'z.zzz...', 'zzz.z...', '..z.zzz.', '..zzz.z.', '....z.z.', '....zzz.'],
    rainbow: ['..mmmm..', '.maaaam.', 'maooooam', 'mao..oam', 'mao..oam', 'mao..oam', 'ww....ww', '........'],
    crown: ['........', 'o..oo..o', 'oo.oo.oo', 'oooooooo', 'oeoyyoeo', 'oooooooo', 'dddddddd', '........'],
    bird: ['........', '....uu..', '...uuxa.', '.uuuuuu.', 'uusssuu.', '.uuuuu..', '...a.a..', '........'],
    scale: ['...zz...', 'zzzzzzzz', 'z..zz..z', 'z..zz..z', 'ooozzooo', '...zz...', '...zz...', '.zzzzzz.'],
    calendar: ['.x....x.', 'eeeeeeee', 'eeeeeeee', 'wwwwwwww', 'wxwxwxww', 'wwwwwwww', 'wxwxwwww', 'wwwwwwww'],
    moon: ['..ooo...', '.ooy....', 'ooy.....', 'ooy...w.', 'ooy.....', '.ooy....', '..ooo...', '........'],
    wave: ['........', '..ww....', '.wssw..w', 'wsuuswws', 'suuuusss', 'uuuuuuuu', 'uuuuuuuu', 'uuuuuuuu'],
    gift: ['.oo..oo.', '..oooo..', 'mmmoommm', 'eeeooeee', 'eeeooeee', 'eeeooeee', 'eeeooeee', 'mmmoommm'],
    // Üst üste üç kitap (Kitaplarım)
    shelf: ['........', 'mmmmmmm.', 'mwwwwwm.', '.uuuuuuu', '.uwwwwwu', 'GGGGGGG.', 'GwwwwwG.', 'nnnnnnnn'],
    // Çizgili not kâğıdı ve kalem (Notlarım)
    note: ['.d.d.d..', 'wwwwww.o', 'wzzzzw.o', 'wwwwww.o', 'wzzzww.o', 'wwwwww.o', 'wzzwww.y', 'wwwwww.x'],
    // İçi yeşillik ve domatesle dolu alışveriş arabası (Alışveriş)
    cart: ['xx......', '.xxxxxxx', '..xGGrox', '..xGrrox', '..xoooox', '...xxxxx', '...x..x.', '........'],
    // Dört noktalı zar (Masa Oyunlarım)
    tv: ['.x....x.', '..x..x..', 'xxxxxxxx', 'xwssssxx', 'xsssszax', 'xssssszx', 'xxxxxxxx', '.x....x.'],
    dice: ['.uuuuuu.', 'uwwwwwwu', 'uwxwwxwu', 'uwwwwwwu', 'uwwwwwwu', 'uwxwwxwu', 'uwwwwwwu', '.uuuuuu.'],
    // Tırnak işareti (Günün Cümlesi)
    quote: ['........', '.uu..uu.', 'uuu.uuu.', 'uuu.uuu.', '.uu..uu.', '..u...u.', '.u...u..', '........'],
    // Altı noktalı zar (Kararsızlık Zarı)
    zar: ['.mmmmmm.', 'mwwwwwwm', 'mwxwwxwm', 'mwwwwwwm', 'mwxwwxwm', 'mwwwwwwm', 'mwxwwxwm', '.mmmmmm.'],
    // Kum saati (Zaman Kapsülü)
    kapsul: ['dddddddd', '.dyyyyd.', '..dyyd..', '...dd...', '...dd...', '..d..d..', '.dyyyyd.', 'dddddddd'],
    hammer: ['.zzzz...', 'zzzzzz..', '.zzzz...', '...nn...', '....nn..', '.....nn.', '......nn', '.......n']
  };
  // Karışım görünümünde (tema.js) bu ikonlar çizgi ikon olur; listede olmayanlar (rozetler) piksel kalır
  const LINE = {
    coin: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',
    flame: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 3 1.5 3-3z"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    candle: '<path d="M9 21h6M10 21V10h4v11"/><path d="M12 7c-1.5-1.5-1-3 0-4 1 1 1.5 2.5 0 4z"/>',
    book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>',
    yarn: '<circle cx="12" cy="12" r="8"/><path d="M6 8c4 0 8 3 10 9M5 13c4 0 7 2 8 6M9 4.5c3 2 6 6 7 9"/>',
    house: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    shelf: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    cart: '<path d="M3 4h2l2.5 11h10L20 7H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    quote: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
    tv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/>',
    zar: '<rect x="4" y="4" width="16" height="16" rx="3"/><g fill="currentColor" stroke="none"><circle cx="9" cy="8.5" r="1.3"/><circle cx="15" cy="8.5" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="15.5" r="1.3"/><circle cx="15" cy="15.5" r="1.3"/></g>',
    kapsul: '<path d="M6 3h12M6 21h12M8 3v3c0 2.5 4 4 4 6s-4 3.5-4 6v3M16 3v3c0 2.5-4 4-4 6s4 3.5 4 6v3"/><path d="M10 19h4"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><g fill="currentColor" stroke="none"><circle cx="9" cy="9" r="1.4"/><circle cx="15" cy="9" r="1.4"/><circle cx="9" cy="15" r="1.4"/><circle cx="15" cy="15" r="1.4"/></g>'
  };
  function PX(name, size) {
    if (LINE[name] && g.document && g.document.documentElement.dataset.tema)
      return `<svg class="lni" viewBox="0 0 24 24" width="${size || 24}" height="${size || 24}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE[name]}</svg>`;
    const rows = ICONS[name]; if (!rows) return '';
    let s = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') s += `<rect x="${x}" y="${y}" width="1" height="1" fill="${COL[c]}"/>`; }));
    return `<svg class="pxi" viewBox="0 0 8 8" width="${size || 24}" height="${size || 24}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  }
  PX.ICONS = ICONS; PX.COL = COL;
  g.PX = PX;
  // Sayfadaki <span data-px="ad"> yerlerini doldurur (script sayfanın sonunda yüklendiği için öğeler hazır)
  if (g.document) g.document.querySelectorAll('[data-px]').forEach(el => { el.innerHTML = PX(el.dataset.px, +el.dataset.size || 28); });
  if (typeof module !== 'undefined') module.exports = PX;
})(typeof window !== 'undefined' ? window : globalThis);
