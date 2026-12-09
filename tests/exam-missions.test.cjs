const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file) {
 const exports = {};
 const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true } }).outputText;
 vm.runInNewContext(source, {exports, require: p => p.endsWith('.json') ? require('../src/content/papers/robots-mark-scheme.json') : require(p)});
 return exports;
}
const { robotsInHealthcare: paper } = load('src/content/papers/robots-in-healthcare.ts');
const { buildTasks } = load('src/game/tasks.ts');
const { boxReady, scoreBox, keywordScore, sentenceText } = load('src/game/score.ts');
const tasks = buildTasks(paper);
test('Q1 follows official accepted answers and exclusions', () => {
 assert.equal(keywordScore(paper.key.q1a.items, 'communication robot and baby seal robot', 2).score, 1);
 assert.equal(keywordScore(paper.key.q1b.items, 'legal responsibility and safety standards', 3).score, 0);
 assert.equal(keywordScore(paper.key.q1b.items, 'lack of trust, desire for human interaction, distress', 3).score, 1);
 assert.equal(scoreBox(paper, tasks[0].boxes[1], [{sid:'B8'}], 'drag').score, 0);
 assert.equal(scoreBox(paper, tasks[0].boxes[1], [{sid:'B26'}], 'drag').score, 2/3);
});
test('each evidence box requires two different selections from A', () => {
 for (const box of tasks[1].boxes) {
  assert.equal(boxReady(box, [{sid:'A3'}]), false);
  assert.equal(boxReady(box, [{sid:'A3'}, {sid:'A3'}]), false);
  assert.equal(boxReady(box, [{sid:'B3'}, {sid:'B4'}]), false);
  assert.equal(boxReady(box, [{sid:'A3'}, {sid:'A4'}]), true);
 }
});
test('Q3 arguments cannot be submitted under the wrong document', () => {
 assert.equal(boxReady(tasks[2].boxes[0], [{sid:'B26'}]), false);
 assert.equal(boxReady(tasks[2].boxes[1], [{sid:'A25'}]), false);
 assert.equal(scoreBox(paper, tasks[2].boxes[0], [{sid:'B26'}], 'drag').score, 0);
});
test('distinct ethical issues across selections satisfy readiness, fragments do not reveal unselected issues', () => {
 const box=tasks[0].boxes[1];
 assert.equal(boxReady(box, [{sid:'B20'}, {sid:'B23'}]), true);
 assert.equal(boxReady(box, [{sid:'B26'}]), false);
 assert.equal(scoreBox(paper, box, [{sid:'B26',text:'legal responsibility, safety standards',start:0,end:45}], 'highlight').score, 0);
});
test('repeating evidence cannot earn duplicate credit and first-hand evidence permits balanced evaluation', () => {
 assert.equal(scoreBox(paper, tasks[1].boxes[0], [{sid:'A3'}, {sid:'A3'}], 'drag').score, .5);
 for (const box of tasks[1].boxes) assert.ok(box.key.find(k=>k.id==='A3'));
 for (const task of tasks) for (const box of task.boxes) for (const key of box.key) assert.ok(sentenceText(paper,key.id));
 assert.match(paper.marking.q2grid, /AO1c/);
 assert.match(paper.marking.q3grid, /AO3/);
});

test('paper-specific storage migrates legacy results and separates papers on the same day', async () => {
 const client = require('@libsql/client').createClient({url:'file::memory:'});
 try {
  const schema = fs.readFileSync('db/schema.sql','utf8').split('-- Multi-mission')[0];
  await client.executeMultiple(schema);
  await client.execute("INSERT INTO attempts (uid,launch_date,paper_id,stage,task,score,stardust,answers) VALUES ('student','2026-12-08','robots',0,0,1,100,'{}')");
  function initializer() {
   const exports = {};
   const source = ts.transpileModule(fs.readFileSync('src/lib/db.ts','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
   vm.runInNewContext(source,{exports,process:{env:{}},require:()=>({createClient:()=>client})});
   return exports.db;
  }
  await initializer()();
  await initializer()();
  assert.equal((await client.execute('SELECT COUNT(*) AS n FROM mission_attempts')).rows[0].n,1);
  await client.execute("INSERT INTO mission_attempts (uid,launch_date,paper_id,stage,task,score,stardust,answers) VALUES ('student','2026-12-08','future',0,0,1,100,'{}')");
  assert.equal((await client.execute('SELECT COUNT(*) AS n FROM mission_attempts')).rows[0].n,2);
  assert.equal((await client.execute('SELECT COUNT(*) AS n FROM attempts')).rows[0].n,1);
 } finally {client.close();}
});
