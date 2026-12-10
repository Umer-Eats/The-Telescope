const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const { createClient } = require('@libsql/client');
function load(file, dependencies) {
  const exports = {};
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(source, { exports, require: name => { if (!(name in dependencies)) throw new Error(name); return dependencies[name]; }, process: { env: {} }, Response, URL, console: { error() {} } });
  return exports;
}
const request = (path = '', body, uid = 'alice') => new Request(`http://localhost/api/attempts${path}`, { method: body ? 'POST' : 'GET', headers: uid ? { Authorization: `Bearer ${uid}` } : {}, ...(body ? { body: JSON.stringify(body) } : {}) });
function routes(db) {
  const dependencies = {
    '@/lib/db': { db },
    '@/lib/auth': { verifyRequest: async req => { const uid = req.headers.get('authorization')?.slice(7); return uid ? { uid, name: uid.toUpperCase() } : null; } },
    '@/content': { getPaper: id => ['paper-a', 'paper-b'].includes(id), todayUTC: () => '2026-12-09' },
    '@/game/score': { STAGE_BASE: [100, 150, 250] },
  };
  return { attempts: load('src/app/api/attempts/route.ts', dependencies), leaderboard: load('src/app/api/leaderboard/route.ts', dependencies) };
}
test('saved tasks feed private history, paper-specific review and public rankings without double counting', async () => {
  const client = createClient({ url: 'file::memory:' });
  try {
    const { db } = load('src/lib/db.ts', { '@libsql/client': { createClient: () => client } });
    const { attempts, leaderboard } = routes(db);
    const body = { launchDate: '2026-12-09', paperId: 'paper-a', stage: 0, task: 0, score: 1, stardust: 99999, answers: { answer: 'evidence' }, feedback: { written: { q1: 'answer' } } };
    assert.equal((await attempts.POST(request('', body))).status, 200);
    await attempts.POST(request('', { ...body, score: .5 }));
    await attempts.POST(request('', { ...body, paperId: 'paper-b' }));
    await attempts.POST(request('', { ...body, stage: 2 }, 'bob'));
    const history = await (await attempts.GET(request())).json();
    assert.equal(history.launches.length, 2);
    assert.deepEqual(history.launches.map(x => x.stardust).sort((a,b) => a-b), [50, 100]);
    assert.ok(history.launches.every(x => x.tasks === 1));
    const review = await (await attempts.GET(request('?date=2026-12-09&paper=paper-a'))).json();
    assert.equal(review.attempts.length, 1);
    assert.deepEqual(review.attempts[0].answers, body.answers);
    assert.deepEqual(review.attempts[0].feedback, body.feedback);
    const board = await (await leaderboard.GET(request())).json();
    assert.deepEqual(board.rows, [{ name: 'BOB', stardust: 250, you: false }, { name: 'ALICE', stardust: 150, you: true }]);
    const publicBoard = await (await leaderboard.GET(request('', undefined, null))).json();
    assert.equal(publicBoard.rows.length, 2);
    assert.ok(publicBoard.rows.every(x => x.you === false && !('uid' in x)));
    assert.equal((await attempts.GET(request('', undefined, null))).status, 401);
    assert.equal((await attempts.POST(request('', body, null))).status, 401);
    assert.equal((await attempts.POST(request('', { ...body, paperId: 'missing' }))).status, 400);
    const stranger = await (await attempts.GET(request('', undefined, 'stranger'))).json();
    assert.equal(stranger.launches.length, 0);
  } finally { client.close(); }
});
test('database outages return retryable errors rather than successful empty history or rankings', async () => {
  const { attempts, leaderboard } = routes(async () => { throw new Error('offline'); });
  for (const response of [await attempts.GET(request()), await leaderboard.GET(request()), await attempts.POST(request('', { launchDate: '2026-12-09', paperId: 'paper-a', stage: 0, task: 0, score: 1 }))]) {
    assert.equal(response.status, 503);
    assert.ok((await response.json()).error);
  }
});
test('Firebase initialization failures and invalid tokens cannot crash API authentication', async () => {
  for (const adminAuth of [() => { throw new Error('malformed private key'); }, () => null, () => ({ verifyIdToken: async () => { throw new Error('expired token'); } })]) {
    const { verifyRequest } = load('src/lib/auth.ts', { './firebase-admin': { adminAuth } });
    assert.equal(await verifyRequest(request()), null);
  }
  const { verifyRequest } = load('src/lib/auth.ts', { './firebase-admin': { adminAuth: () => ({ verifyIdToken: async () => ({ uid: 'alice', name: 'Alice' }) }) } });
  assert.equal((await verifyRequest(request())).uid, 'alice');
});
