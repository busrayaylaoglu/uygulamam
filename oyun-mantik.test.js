// Çalıştır: node oyun-mantik.test.js
const assert = require('node:assert/strict');
const OY = require('./oyun-mantik.js');

// Oda aşamaları: 1, 5, 15, 30, 60 iş
assert.equal(OY.stageOf(0), 0);
assert.equal(OY.stageOf(1), 1);
assert.equal(OY.stageOf(14), 2);
assert.equal(OY.stageOf(15), 3);
assert.equal(OY.stageOf(99), 5);
assert.equal(OY.nextNeed(3), 2);
assert.equal(OY.nextNeed(60), 40);
assert.equal(OY.stageOf(200), 8);
assert.equal(OY.nextNeed(250), 0);

// En uzun seri: geçmişteki seri de sayılır
assert.equal(OY.bestStreak(['2026-11-02', '2026-11-03', '2026-11-04', '2026-12-01']), 3);
assert.equal(OY.bestStreak([]), 0);

// Alan istatistikleri ve solgunluk
const hist = [
  { d: '2026-11-20', ts: 0, t: 'x', a: 'mutfak', p: 'day' },
  { d: '2026-12-03', ts: 0, t: 'y', a: 'salon', p: 'day' },
  { d: '2026-12-03', ts: 0, t: 'z', a: 'salon', p: 'week' }
];
const st = OY.areaStats(hist, '2026-12-04');
assert.equal(st.mutfak.dim, true, '14 gündür iş yok: solgun');
assert.equal(st.salon.dim, false);
assert.equal(st.salon.n, 2);

// Takvim
const dc = OY.dayCounts(hist, [{ '2026-12-03': 2 }]);
assert.equal(dc['2026-12-03'], 4);
assert.equal(OY.heatLevel(0), 0);
assert.equal(OY.heatLevel(4), 2);
assert.equal(OY.heatLevel(20), 4);
const cols = OY.weekColumns('2026-12-04', 2);
assert.equal(cols.length, 2);
assert.equal(cols[0][0], '2026-11-23', 'ilk sütun pazartesiden başlar');
assert.equal(cols[1][4], '2026-12-04');
assert.equal(cols[1][5], null, 'yarın boş');

// Rozetler
const areas = [{ id: 'ev', parent: null }, { id: 'mutfak', parent: 'ev' }, { id: 'salon', parent: 'ev' }, { id: 'is', parent: null }];
const b = OY.badges({ hist, full: ['2026-12-03'], areas, rewardsBought: 0, decoCount: 0, odakSessions: 0, odakMaxMin: 0, hafizaSessions: 0 });
const get = id => b.find(x => x.id === id);
assert.equal(get('ilk').done, true);
assert.equal(get('on').have, 3);
assert.equal(get('tam1').done, true);
assert.equal(get('haftalik').have, 1);
assert.equal(get('denge').need, 2);
assert.equal(get('denge').have, 1, 'bu hafta sadece Ev');
assert.equal(get('oda').have, 2);
const PX = require('./piksel.js');
for (const x of b) assert.ok(PX.ICONS[x.ic], `${x.id} rozetinin piksel ikonu yok: ${x.ic}`);

// Alan rengi: alt alan ana alanın rengini alır
assert.deepEqual(OY.areaColor(areas, 'mutfak'), OY.PAL[0]);
assert.deepEqual(OY.areaColor(areas, 'is'), OY.PAL[1]);
assert.equal(OY.areaColor(areas, 'yok'), null);

console.log('Tüm oyun testleri geçti');
