// Notlarım modülünün saf hesapları. Tarayıcıda window.NT olur, Node'da test için module.exports.
// Kayıt: { v: 1, groups: [{ id, name }], notes: [{ id, g: grup id'si ya da '' (grupsuz), title, text, ts, upd }] }
(function (g) {
  const KEY = 'notlar-v1';

  // Grup silinince notları kaybolmaz, grupsuz olur.
  function delGroup(N, id) {
    N.groups = N.groups.filter(x => x.id !== id);
    N.notes.forEach(n => { if (n.g === id) n.g = ''; });
  }
  // Sayfadaki sıra: gruplar eklendiği sırayla, en sonda grupsuz notlar; her grupta son değişen not üstte.
  // Var olmayan bir gruba bağlı not (ör. yarım kalmış geri yükleme) grupsuz sayılır.
  function grouped(N) {
    const ids = new Set(N.groups.map(x => x.id)), by = id => N.notes.filter(n => (ids.has(n.g) ? n.g : '') === id).sort((a, b) => b.upd - a.upd);
    const out = N.groups.map(gr => ({ g: gr, notes: by(gr.id) }));
    const rest = by('');
    if (rest.length) out.push({ g: null, notes: rest });
    return out;
  }

  function load() {
    try {
      const r = JSON.parse(localStorage.getItem(KEY));
      if (r && r.v === 1 && Array.isArray(r.groups) && Array.isArray(r.notes)) return r;
    } catch (e) { /* bozuk kayıt: aşağıda boş başlar */ }
    return { v: 1, groups: [], notes: [] };
  }
  function save(N) { localStorage.setItem(KEY, JSON.stringify(N)); }

  const NT = { delGroup, grouped, load, save };
  g.NT = NT;
  if (typeof module !== 'undefined') module.exports = NT;
})(typeof window !== 'undefined' ? window : globalThis);
