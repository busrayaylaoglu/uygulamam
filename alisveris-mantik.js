// Alışveriş listesinin saf hesapları. Tarayıcıda window.AL olur, Node'da test için module.exports.
// Kayıt: { v: 1, groups: [{ id, name }], items: [{ id, g: bölüm id'si ya da '' (Diğer), name, done }], cur: açık sekme }
(function (g) {
  const KEY = 'alisveris-v1';
  const key = s => s.toLocaleLowerCase('tr');
  const ALL = '*'; // Tümü sekmesi: bütün bölümlerin ürünleri bir arada

  // Ürünün bölümü yoksa ya da silinmişse ürün Diğer'de sayılır.
  const gOf = (A, it) => A.groups.some(x => x.id === it.g) ? it.g : '';
  // Bir bölümün ürünleri: alınacaklar eklendiği sırayla üstte, alınanlar altta.
  const itemsOf = (A, id) => { const L = A.items.filter(it => gOf(A, it) === id); return [...L.filter(it => !it.done), ...L.filter(it => it.done)]; };
  const inTab = (A, it, id) => id === ALL || gOf(A, it) === id;
  const left = (A, id) => A.items.filter(it => !it.done && inTab(A, it, id)).length;
  // Üstteki sekmeler: en başta Tümü, sonra bölümler eklendiği sırayla. Diğer en sonda, sadece hiç bölüm yoksa ya da bölümsüz ürün varsa.
  const tabs = A => [{ id: ALL, name: 'Tümü' }, ...A.groups.map(x => ({ id: x.id, name: x.name })),
    ...(!A.groups.length || A.items.some(it => gOf(A, it) === '') ? [{ id: '', name: 'Diğer' }] : [])];
  const curTab = A => { const T = tabs(A); return T.some(t => t.id === A.cur) ? A.cur : T[0].id; };

  // Ürün ekler. Aynı bölümde aynı ad alınacaklarda varsa eklemez ('var'); alınmışsa tekrar alınacak yapar ('geri').
  function add(A, gid, name, id) {
    const old = A.items.find(it => gOf(A, it) === gid && key(it.name) === key(name));
    if (old && !old.done) return 'var';
    if (old) { old.done = false; A.items.splice(A.items.indexOf(old), 1); A.items.push(old); return 'geri'; }
    A.items.push({ id, g: gid, name, done: false });
    return 'yeni';
  }
  // Bir bölümde (Tümü'ndeyse bütün bölümlerde) alınanları listeden kaldırır; kaç ürün kalktığını döndürür.
  function clearDone(A, id) { const n = A.items.length; A.items = A.items.filter(it => !(it.done && inTab(A, it, id))); return n - A.items.length; }
  // Bölüm silinince ürünleri kaybolmaz, Diğer'e geçer.
  function delGroup(A, id) {
    A.groups = A.groups.filter(x => x.id !== id);
    A.items.forEach(it => { if (it.g === id) it.g = ''; });
  }

  // İlk açılışta hazır bölümler; adları değiştirilip silinebilir.
  const fresh = () => ({ v: 1, groups: [{ id: 'manav', name: 'Manav' }, { id: 'market', name: 'Market' }, { id: 'temizlik', name: 'Temizlik' }], items: [], cur: 'manav' });
  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.groups) && Array.isArray(r.items)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda hazır bölümlerle başlar */ }
    return fresh();
  }
  function save(A) { localStorage.setItem(KEY, JSON.stringify(A)); }

  const AL = { ALL, gOf, itemsOf, left, tabs, curTab, add, clearDone, delGroup, fresh, load, save };
  g.AL = AL;
  if (typeof module !== 'undefined') module.exports = AL;
})(typeof window !== 'undefined' ? window : globalThis);
