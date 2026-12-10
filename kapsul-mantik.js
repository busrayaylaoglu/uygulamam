// Zaman Kapsülü modülünün saf hesapları. Tarayıcıda window.KP olur, Node'da test için module.exports.
// Kayıt: { v: 1, caps: [{ id, t: mektup, mood: '' | 'kotu' | 'iyi', ts: yazıldığı an, at: açılacağı an, op: bulunduğu an ya da 0 }] }.
// Açılış anı her mektup için ayrı ve rastgele seçilir; bu yüzden mektuplar yazılış sırasıyla gelmeyebilir.
// Ekranda açılış anı hiç gösterilmez. Mektup silinmez ve değişmez: bu dosyada onu yapan bir işlev yok.
(function (g) {
  const KEY = 'kapsul-v1', MAX = 5000, DAY = 864e5;
  // Açılış: yazıldıktan en erken 14 gün, en geç 365 gün sonra.
  const MIN_D = 14, MAX_D = 365;
  const MOODS = { kotu: 'Kötü hissediyordun', iyi: 'İyi hissediyordun' };
  const empty = () => ({ v: 1, caps: [] });

  // Mektubu kapsüle koyar. rnd 0–1 arası: açılış anını seçer.
  function add(K, text, mood, ts, rnd) {
    const t = String(text || '').replace(/\r\n?/g, '\n').trim().slice(0, MAX);
    if (!t) return null;
    const c = { id: ts.toString(36) + '-' + Math.random().toString(36).slice(2, 8), t, mood: MOODS[mood] ? mood : '',
      ts, at: ts + Math.round((MIN_D + rnd * (MAX_D - MIN_D)) * DAY), op: 0 };
    K.caps.push(c);
    return c;
  }

  // Zamanı gelmiş ama henüz bulunmamış kapsüller, önce yazılan önde.
  const due = (K, now) => K.caps.filter(c => !c.op && c.at <= now).sort((a, b) => a.ts - b.ts);
  // Zamanı gelenleri bulunmuş sayar ve döndürür.
  function open(K, now) { const D = due(K, now); D.forEach(c => { c.op = now; }); return D; }
  const waiting = (K, now) => K.caps.filter(c => !c.op && c.at > now).length;
  // Bulunanlar: son bulunan üstte; aynı anda bulunanlar yazılış sırasıyla.
  const opened = K => K.caps.filter(c => c.op).sort((a, b) => b.op - a.op || a.ts - b.ts);

  const ok = c => c && typeof c.id === 'string' && typeof c.t === 'string' && +c.ts > 0 && +c.at > 0;
  const valid = r => r && r.v === 1 && Array.isArray(r.caps);
  function parse(s) {
    try { const r = JSON.parse(s); if (valid(r)) { r.caps = r.caps.filter(ok); return r; } } catch (e) { /* bozuk kayıt: boş sayılır */ }
    return empty();
  }
  // Geri yüklemede iki kayıt birleşir, hiçbir mektup kaybolmaz. İkisinde de olan mektup bir tarafta bulunduysa bulunmuş sayılır.
  function mergeRaw(localStr, backupStr) {
    const A = parse(localStr), B = parse(backupStr), byId = new Map(A.caps.map(c => [c.id, c]));
    for (const c of B.caps) {
      const a = byId.get(c.id);
      if (!a) { A.caps.push(c); byId.set(c.id, c); }
      else if (c.op && (!a.op || c.op < a.op)) a.op = c.op;
    }
    return JSON.stringify(A);
  }

  const load = () => parse(localStorage.getItem(KEY));
  const save = K => localStorage.setItem(KEY, JSON.stringify(K));

  const KP = { KEY, MAX, DAY, MIN_D, MAX_D, MOODS, add, due, open, waiting, opened, parse, mergeRaw, load, save };
  g.KP = KP;
  if (typeof module !== 'undefined') module.exports = KP;
})(typeof window !== 'undefined' ? window : globalThis);
