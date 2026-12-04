// 8x8 piksel ikonlar. Her satır bir piksel sırası; harf renk, nokta boşluk.
// PX('coin', 24) bir <svg> metni döner. Tarayıcıda window.PX, Node'da test için module.exports.
(function (g) {
  const COL = {
    d: '#99804f', o: '#c9ad66', y: '#f0e2b0', r: '#c97f5e', a: '#e0a36a', p: '#9585b8', q: '#c9bde3', w: '#fbf8f2', l: '#ece3d6',
    k: '#9c6b5e', b: '#61768f', i: '#97a9bd', s: '#a9bfd4', n: '#8f7259', g: '#5f8178', m: '#b97f84', e: '#d4a5a5'
  };
  const ICONS = {
    coin: ['..dddd..', '.dooood.', 'doyooood', 'doyooood', 'doyooood', 'dooooood', '.dooood.', '..dddd..'],
    flame: ['...r....', '..rr....', '..rra.r.', '.rraarr.', '.raayarr', 'rraayyar', '.rayyyar', '..rrrrr.'],
    star: ['...pp...', '...pp...', 'pppqqppp', '.pqqqqp.', '..pqqp..', '.pqqqqp.', '.pp..pp.', 'pp....pp'],
    target: ['..mmmm..', '.mwwwwm.', 'mwwmmwwm', 'mwmwwmwm', 'mwmwwmwm', 'mwwmmwwm', '.mwwwwm.', '..mmmm..'],
    candle: ['...yy...', '..yooy..', '...oo...', '...ww...', '...ww...', '...lw...', '...ww...', '..gggg..'],
    book: ['........', 'lww..wwl', 'liwwwwil', 'lwiwwiwl', 'liwwwwil', 'lwwwwwwl', 'bbbbbbbb', '...bb...'],
    yarn: ['......n.', '..eeen..', '.emmmne.', 'eeeemmme', 'emmmeeee', 'eeeemmme', '.emmmee.', '..eeee..'],
    house: ['...kk...', '..kkkk..', '.kkkkkk.', 'kkkkkkkk', '.wwwwww.', '.wswwnw.', '.wwwwnw.', '.wwwwnw.']
  };
  function PX(name, size) {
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
