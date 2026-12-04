// Notlarım modülünün saf hesapları. Tarayıcıda window.NT olur, Node'da test için module.exports.
// Kayıt: { v: 1, groups: [{ id, name }], notes: [{ id, g: grup id'si ya da '' (Genel), title, text, ts, upd }], cur: açık sekme }
(function (g) {
  const KEY = 'notlar-v1';

  // Notun grubu yoksa ya da silinmişse (ör. yarım kalmış geri yükleme) not Genel'de sayılır.
  const gOf = (N, n) => N.groups.some(x => x.id === n.g) ? n.g : '';
  // Bir sekmenin notları ('' = Genel), son değişen üstte.
  const notesOf = (N, id) => N.notes.filter(n => gOf(N, n) === id).sort((a, b) => b.upd - a.upd);
  // Üstteki sekmeler: gruplar eklendiği sırayla. Genel en sonda, sadece hiç grup yoksa ya da grupsuz not varsa.
  const tabs = N => [...N.groups.map(x => ({ id: x.id, name: x.name })),
    ...(!N.groups.length || notesOf(N, '').length ? [{ id: '', name: 'Genel' }] : [])];
  // Açık sekme: son seçilen hâlâ duruyorsa o, yoksa ilki.
  const curTab = N => { const T = tabs(N); return T.some(t => t.id === N.cur) ? N.cur : T[0].id; };

  // Grup silinince notları kaybolmaz, Genel'e geçer.
  function delGroup(N, id) {
    N.groups = N.groups.filter(x => x.id !== id);
    N.notes.forEach(n => { if (n.g === id) n.g = ''; });
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.groups) && Array.isArray(r.notes)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, groups: [], notes: [], cur: '' };
  }
  function save(N) { localStorage.setItem(KEY, JSON.stringify(N)); }

  const NT = { gOf, notesOf, tabs, curTab, delGroup, load, save };
  g.NT = NT;
  if (typeof module !== 'undefined') module.exports = NT;
})(typeof window !== 'undefined' ? window : globalThis);
