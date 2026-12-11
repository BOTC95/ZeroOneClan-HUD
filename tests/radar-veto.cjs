const assert = require('node:assert/strict');
const { mapKey, radarFormat, radarFreeze, radarBannerVisible, radarVetoRows } = require(process.argv[2]);

const teams = [
  { id: 'a', name: 'ZeroOneClan', shortName: 'Z1C', side: 'CT', logoUrl: '/logo/a' },
  { id: 'b', name: 'Harkers', shortName: 'HRK', side: 'T', logoUrl: '/logo/b' },
];

const match = {
  matchType: 'bo3',
  vetos: [
    { type: 'ban', mapName: 'de_nuke', teamId: 'a' },
    { type: 'pick', mapName: 'de_anubis', teamId: 'a', mapEnd: true, winner: 'b', score: { a: 7, b: 13 } },
    { type: 'pick', mapName: 'de_cache', teamId: 'b', score: { a: 4, b: 9 } },
    { type: 'decider', mapName: 'de_ancient' },
  ],
};

assert.equal(mapKey('maps/workshop/123/DE_ANUBIS.bsp'), 'anubis');
assert.equal(radarFormat(match, 'auto'), 'BO3');
assert.equal(radarFormat(match, 'bo5'), 'BO5');
assert.equal(radarFormat(null), 'BO1');
assert.equal(radarFreeze('freezetime', 'live'), true);
assert.equal(radarFreeze(undefined, 'freezetime'), true);

const rows = radarVetoRows(match, 'de_cache', teams, 'BO3');
assert.equal(rows.length, 3);
assert.equal(rows[0].map, 'ANUBIS');
assert.equal(rows[0].status, '');
assert.equal(rows[0].score, '13–7');
assert.equal(rows[0].winnerId, 'b');
assert.equal(rows[0].winnerLogoUrl, '/logo/b');
assert.equal(rows[0].pickerLogoUrl, '/logo/a');
assert.equal(rows[1].active, true);
assert.equal(rows[1].status, '');
assert.equal(rows[1].score, '');
assert.equal(rows[1].winnerId, '');
assert.equal(rows[1].winnerLogoUrl, '');
assert.equal(rows[1].pickerLogoUrl, '/logo/b');
assert.equal(rows[2].type, 'decider');
assert.equal(rows[2].status, 'DECIDER');

const bo1 = radarVetoRows({ matchType: 'bo1', vetos: [{ type: 'decider', mapName: 'de_cache' }] }, 'de_cache', teams, 'BO1');
assert.equal(bo1.length, 1);
assert.equal(bo1[0].status, 'DECIDER');

const fallback = radarVetoRows(null, 'de_mirage', teams, 'BO3');
assert.equal(fallback[0].map, 'MIRAGE');
assert.equal(fallback[0].status, '');

const endWithoutWinner = radarVetoRows({ ...match, vetos: [{ type: 'decider', mapName: 'de_ancient', mapEnd: true, score: { a: 16, b: 14 } }] }, 'de_ancient', teams, 'BO3')[0];
assert.equal(endWithoutWinner.active, false);
assert.equal(endWithoutWinner.winnerLogoUrl, '/logo/a');
assert.equal(endWithoutWinner.status, '');
const tied = radarVetoRows({ ...match, vetos: [{ type: 'pick', mapName: 'de_cache', mapEnd: true, score: { a: 12, b: 12 } }] }, 'de_cache', teams, 'BO2')[0];
assert.equal(tied.winnerId, '');
assert.equal(tied.score, '12–12');
const noLogo = radarVetoRows(match, 'de_cache', teams.map(t => ({ ...t, logoUrl: '' })), 'BO3')[0];
assert.equal(noLogo.winner, 'Harkers');
assert.equal(noLogo.winnerLogoUrl, '');
assert.equal(noLogo.winnerId, 'b');
const switched = radarVetoRows(match, 'de_cache', teams.map(t => ({ ...t, side: t.side === 'CT' ? 'T' : 'CT' })), 'BO3')[0];
assert.equal(switched.winnerLogoUrl, '/logo/b');
console.log('PASS: completed winner identity, different picker and winner, live score suppression, decider, fallback, ties and side switch');

// The existing saved value still works; Always and Disabled are unchanged.
for (const [phase, round, paused, visible] of [
  ['freezetime', 'freezetime', false, true],
  ['timeout_t', 'live', true, true],
  ['timeout_ct', 'live', true, true],
  ['technical_pause', 'live', true, true],
  ['paused', 'live', true, true],
  ['live', 'live', true, true], // raw-only pause overrides normalized live
  ['freezetime', 'live', false, true], // resume into freeze
  ['live', 'live', false, false], // resume into play
  ['bomb', 'live', false, false],
  ['over', 'over', false, false],
  ['gameover', 'over', false, false],
  [undefined, 'freezetime', false, true],
  [undefined, 'live', false, false],
]) {
  assert.equal(radarBannerVisible('freezetime', phase, round, paused), visible);
  assert.equal(radarBannerVisible('always', phase, round, paused), true);
  assert.equal(radarBannerVisible('disabled', phase, round, paused), false);
}
console.log('PASS: radar logo stays through freezetime and all pause types, including raw-only pauses; hides on resume to live.');
