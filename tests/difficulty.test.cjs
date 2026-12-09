const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, { exports, require: name => {
    let target = name.startsWith('@/') ? path.resolve('src', name.slice(2)) : path.resolve(path.dirname(file), name);
    if (!path.extname(target)) target += '.ts';
    return load(target);
  }});
  return exports;
}

const { PAPERS } = load('src/content/index.ts');
const { computeDifficulty } = load('src/lib/difficulty.ts');
const reviews = load('src/content/difficulty-reviews.json');
const rating = id => computeDifficulty(PAPERS.find(p => p.id === id));

test('every playable mission has a complete review of reading and question demands', () => {
  assert.equal(PAPERS.length, 11);
  assert.deepEqual(Object.keys(reviews.papers).sort(), Array.from(PAPERS, p => p.id).sort());
  for (const paper of PAPERS) {
    const review = reviews.papers[paper.id];
    for (const dimension of ['reading','extraction','evidence','comparison']) {
      assert.ok(Number.isInteger(review[dimension].score));
      assert.ok(review[dimension].score >= 1 && review[dimension].score <= 5);
      assert.ok(review[dimension].reason.length > 40);
    }
    const result = computeDifficulty(paper);
    assert.equal(result.basis, 'reviewed');
    assert.equal(result.reasons.length, 4);
    assert.equal(result.name, ['Cadet','Pilot','Navigator','Commander','Admiral'][result.level-1]);
  }
});

test('conceptually demanding comparisons rank above direct extraction despite readable prose', () => {
  assert.ok(rating('9239-s23-13').level > rating('9239-m25-12').level,
    'Aid should not be easier than trophy hunting merely because its sentences are short');
  assert.ok(rating('9239-m24-12').level > rating('9239-w23-12').level,
    'Coffee requires careful supply-chain and causal interpretation');
  assert.equal(rating('9239-m23-12').level, 5);
  assert.equal(rating('9239-m25-12').level, 1);
  assert.equal(new Set(PAPERS.map(p => computeDifficulty(p).level)).size, 5);
});

test('new papers without a review are visibly provisional instead of claiming a complete assessment', () => {
  const result = computeDifficulty({ ...PAPERS[0], id: 'new-unreviewed-paper', documents: [] });
  assert.equal(result.basis, 'provisional');
  assert.match(result.reasons[0], /question demands have not yet been reviewed/);
  assert.ok(result.level >= 1 && result.level <= 5);
});
