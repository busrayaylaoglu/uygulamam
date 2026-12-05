// Film ve dizi takip modülünün saf hesapları. Tarayıcıda window.IZ olur, Node'da test için module.exports.
(function (g) {
  const KEY = 'izle-v1';

  // Yabancı adlarda I/i aynı sayılsın (Türkçe küçültmede 'Inception' → 'ınception' olur).
  const key = s => String(s).trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr').replace(/ı/g, 'i');

  function dup(Z, kind, name, year, exceptId) {
    const k = key(name);
    return Z.items.find(it => it.id !== exceptId && it.kind === kind && key(it.name) === k && it.year === year);
  }

  function setSeen(it, k, day) {
    const max = it.seasons == null ? 0 : it.seasons;
    k = Math.max(0, Math.min(max, k));
    it.seen = k;
    if (k >= max && max > 0) { // dizi bitti
      it.st = 'bitti';
      it.done = it.done || day;
    } else {
      it.done = null;
      // liste öğesi 0'da liste kalır; izlenmeye başlanmış ya da bitmiş geri alınmışsa izliyor
      if (k > 0 || it.st === 'bitti') it.st = 'izliyor';
    }
    return it;
  }

  function tapSeason(it, k, day) {
    return setSeen(it, it.seen === k ? k - 1 : k, day);
  }

  function addSeason(it) {
    it.seasons = Math.min(99, (it.seasons == null ? 0 : it.seasons) + 1);
    if (it.st === 'bitti') { it.st = 'izliyor'; it.done = null; } // bitmiş dizide yeni sezon açılınca tekrar izleniyor
    return it;
  }

  function start(it, day) {
    if (it.kind === 'film') { it.st = 'bitti'; it.done = day; }
    else { it.st = 'izliyor'; }
    return it;
  }

  function lists(Z) {
    const items = Z.items;
    const films = items.filter(it => it.kind === 'film' && it.st === 'bitti')
      .sort((a, b) => (b.done || '').localeCompare(a.done || '') || (b.added || 0) - (a.added || 0));
    const series = items.filter(it => it.kind === 'dizi' && it.st !== 'liste')
      .sort((a, b) => {
        if (a.st !== b.st) return a.st === 'izliyor' ? -1 : 1;
        if (a.st === 'izliyor') return (b.added || 0) - (a.added || 0);
        return (b.done || '').localeCompare(a.done || '') || (b.added || 0) - (a.added || 0);
      });
    const want = items.filter(it => it.st === 'liste')
      .sort((a, b) => (b.added || 0) - (a.added || 0));
    return { films, series, want };
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.items)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, items: [] };
  }
  function save(Z) { localStorage.setItem(KEY, JSON.stringify(Z)); }

  const IZ = { KEY, key, dup, setSeen, tapSeason, addSeason, start, lists, load, save };
  g.IZ = IZ;
  if (typeof module !== 'undefined') module.exports = IZ;
})(typeof window !== 'undefined' ? window : globalThis);
