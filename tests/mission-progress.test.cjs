const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function setup(blocked = false) {
  const items = new Map();
  const document = { cookie: '' };
  const context = {
    exports: {}, document, location: { protocol: 'https:' },
    localStorage: {
      getItem(k) { if (blocked) throw new Error('Storage blocked'); return items.get(k) ?? null; },
      setItem(k, v) { if (blocked) throw new Error('Storage full'); items.set(k, v); },
    },
  };
  const source = fs.readFileSync('src/lib/mission-progress.ts', 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(compiled, context);
  return { ...context.exports, items, document };
}
const draft = () => ({ version: 1, stage: 1, task: 2, phase: 'work', activeDoc: 'B', activeBox: 'evidence', picks: { evidence: [{ sid: 'B1', start: 0, end: 12, text: 'Some evidence' }] }, writes: { q2: 'An essay '.repeat(1000) }, results: [{ stage: 0, task: 0, score: .75, stardust: 75 }], current: null });

test('guest answers larger than a cookie restore with their stage and evidence', () => {
  const api = setup();
  const value = draft();
  assert.equal(api.saveMissionDraft('2026-12-08', 'paper-a', value), true);
  assert.deepEqual(JSON.parse(JSON.stringify(api.readMissionDraft('2026-12-08', 'paper-a'))), value);
  assert.ok(api.document.cookie.length < 4096);
  assert.match(api.document.cookie, /Path=\/; SameSite=Lax; Secure/);
  assert.doesNotMatch(api.document.cookie, /An%20essay/);
});
test('different dates and papers do not share mission progress', () => {
  const api = setup();
  api.saveMissionDraft('2026-12-08', 'paper-a', draft());
  assert.equal(api.readMissionDraft('2026-12-09', 'paper-a'), null);
  assert.equal(api.readMissionDraft('2026-12-08', 'paper-b'), null);
});
test('invalid or corrupted drafts are ignored', () => {
  const api = setup();
  for (const value of ['broken JSON', JSON.stringify({ ...draft(), stage: 99 }), JSON.stringify({ ...draft(), picks: { x: [null] } }), JSON.stringify({ ...draft(), phase: 'result', current: null })]) {
    api.items.set('tdst.progress.v1:2026-12-08:paper-a', value);
    assert.equal(api.readMissionDraft('2026-12-08', 'paper-a'), null);
  }
});
test('blocked storage keeps the application usable', () => {
  const api = setup(true);
  assert.equal(api.saveMissionDraft('2026-12-08', 'paper-a', draft()), false);
  assert.equal(api.readMissionDraft('2026-12-08', 'paper-a'), null);
});
