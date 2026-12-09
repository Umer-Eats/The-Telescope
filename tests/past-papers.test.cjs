const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load(file) {
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(source, { exports, require: name => load(path.resolve(path.dirname(file), name.endsWith('.json') ? name : name + '.ts')) });
  return exports;
}
const { pastPapers } = load('src/content/papers/past-papers.ts');
const { buildTasks } = load('src/game/tasks.ts');
const { scoreBox, boxReady, keywordScore } = load('src/game/score.ts');
const { GALAXIES, MISSION_GALAXIES, missionGalaxy } = load('src/game/galaxies.ts');

test('every mission has a distinct stable galaxy and all waypoints belong to that host', () => {
  const ids = ['robots-healthcare-2013', ...pastPapers.map(p => p.id)];
  assert.equal(ids.length, 11);
  assert.equal(GALAXIES.length, 11);
  const hosts = ids.map(id => missionGalaxy(id));
  assert.equal(new Set(hosts.map(g => g.id)).size, ids.length);
  for (const id of ids.reverse()) {
    const host = missionGalaxy(id);
    assert.equal(host.id, MISSION_GALAXIES[id]);
    assert.equal(host.tasks.length, 3);
    for (const f of [...host.tasks,...host.ambient]) assert.equal(f.galaxyId, host.id);
  }
  assert.throws(() => missionGalaxy('unassigned-paper'), /explicit galaxy assignment/);
});

test('planet additions retain correct hosts and distinguish a confirmed planet from a candidate', () => {
  const { FORMATIONS } = load('src/game/galaxies.ts');
  const proxima = FORMATIONS.find(f => f.id === 'proxima-b');
  const candidate = FORMATIONS.find(f => f.id === 'm51-uls-1b');
  assert.equal(proxima.galaxyId, 'milky-way');
  assert.equal(candidate.galaxyId, 'whirlpool');
  assert.equal(candidate.kind, 'planet-candidate');
  assert.match(candidate.name, /unconfirmed candidate/);
  for (const f of [proxima,candidate]) {
    assert.equal(f.colorBasis, 'artist-concept');
    assert.match(f.colorNote, /not been directly imaged/);
  }
  assert.ok(missionGalaxy('9239-s25-13').ambient.some(f => f.id === candidate.id));
});

test('ten distinct complete current-syllabus packs cover 2023 through 2025', () => {
  assert.equal(pastPapers.length, 10);
  assert.equal(new Set(pastPapers.map(p => p.id)).size, 10);
  assert.equal(new Set(pastPapers.map(p => p.theme)).size, 10);
  for (const paper of pastPapers) {
    assert.equal(paper.q1Marks.q1a + paper.q1Marks.q1b, 5);
    for (const field of ['documentsUrl', 'questionPaperUrl', 'markSchemeUrl']) {
      const pdf = fs.readFileSync('public' + paper[field]);
      assert.equal(pdf.subarray(0,5).toString(), '%PDF-');
      assert.ok(pdf.length > 10000);
    }
    assert.match(paper.marking.q2grid, /AO1c/);
    assert.match(paper.marking.q3grid, /AO3/);
    for (const field of ['q1a','q1b','q2','q3']) assert.ok(paper.questions[field].length > 50);
    for (const doc of paper.documents) {
      assert.ok(doc.paragraphs.length >= 5);
      assert.ok(doc.paragraphs.flat().length >= 20);
      assert.doesNotMatch(JSON.stringify(doc), /removed due to copyright|© UCLES|INSERT\/|BLANK PAGE/);
    }
  }
});

for (const paper of pastPapers) {
  test(`${paper.id}: keys reference the correct source and all tasks can be completed`, () => {
    const sentences = new Map(paper.documents.flatMap(d => d.paragraphs.flat()).map(s => [s.id,s.text]));
    for (const task of buildTasks(paper)) for (const box of task.boxes) {
      const picks = box.key.map(k => {
        assert.ok(sentences.has(k.id), `Missing ${k.id}`);
        assert.ok(k.id.startsWith(box.doc));
        const text = sentences.get(k.id);
        return { sid:k.id, text, start:0, end:text.length };
      });
      assert.ok(boxReady(box, picks), box.id + ' readiness');
      assert.equal(scoreBox(paper, box, picks, 'drag').score, 1, box.id + ' drag');
      assert.equal(scoreBox(paper, box, picks, 'highlight').score, 1, box.id + ' highlight');
      if (box.items) {
        for (const key of box.key) {
          const covered = keywordScore(box.items, sentences.get(key.id), box.min).matched;
          for (const label of key.items) assert.ok(covered.includes(label), `${key.id}: keyword missing for ${label}`);
        }
      }
    }
  });
}

test('3/2 mark papers use their actual Q1 requirements, and 2/3 papers retain theirs', () => {
  for (const paper of pastPapers) {
    const [a,b] = buildTasks(paper)[0].boxes;
    assert.equal(a.min, paper.q1Marks.q1a);
    assert.equal(b.min, paper.q1Marks.q1b);
    assert.equal(keywordScore(a.items, a.items[0].keywords[0], a.min).score, 1/a.min);
  }
});

test('lithium answers handle printed Unicode hyphens and a sentence containing two accepted items', () => {
  const paper = pastPapers.find(p => p.id === '9239-s25-13');
  const box = buildTasks(paper)[0].boxes[0];
  assert.ok(boxReady(box, [{sid:'A19'}]));
  assert.equal(scoreBox(paper, box, [{sid:'A19'}], 'drag').score, 1);
  assert.equal(keywordScore(paper.key.q1a.items, 'seasonal work and low‑waged jobs', 2).score, 1);
});
