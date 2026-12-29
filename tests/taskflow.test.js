const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const root = path.join(__dirname, '..');
const serverJs = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const styleCss = fs.readFileSync(path.join(root, 'public', 'style.css'), 'utf8');
const routesJs = fs.readFileSync(path.join(root, 'src', 'routes', 'tasks.js'), 'utf8');

test('Bug 1: express.json() is mounted before /api/tasks', () => {
  assert.ok(serverJs.indexOf('express.json') < serverJs.indexOf("'/api/tasks'"));
});

test('Bug 2: form uses id="task-form"', () => {
  assert.match(indexHtml, /<form id="task-form">/);
});

test('Bug 3: app.js escapes HTML in card rendering', () => {
  assert.match(appJs, /function escapeHtml/);
  assert.match(appJs, /escapeHtml\(task\.title\)/);
});

test('Bug 4: render() filters with === instead of =', () => {
  assert.match(appJs, /t\.status === status/);
  assert.doesNotMatch(appJs, /t\.status = status/);
});

test('Bug 5: board click listener is outside render()', () => {
  const renderIdx = appJs.indexOf('function render()');
  const listenerIdx = appJs.indexOf("$('#board').addEventListener('click'");
  assert.ok(listenerIdx > renderIdx);
  const renderBody = appJs.slice(renderIdx, appJs.indexOf('\n}', renderIdx));
  assert.doesNotMatch(renderBody, /addEventListener/);
});

test('Bug 6: CSS uses universal selector * for box-sizing', () => {
  assert.match(styleCss, /\*\s*\{\s*box-sizing:\s*border-box;\s*\}/);
});

test('Bug 7: CSS board grid is responsive on mobile', () => {
  assert.match(styleCss, /minmax\(0,\s*1fr\)/);
  assert.match(styleCss, /grid-template-columns:\s*1fr/);
});

test('Bug 8: toast stack has pointer-events: none', () => {
  assert.match(styleCss, /\.toast-stack\s*\{[^}]*pointer-events:\s*none/);
});

test('Bug 9: POST computes next ID from max existing ID', () => {
  assert.match(routesJs, /Math\.max/);
  assert.doesNotMatch(routesJs, /id:\s*tasks\.length\s*\+\s*1/);
});

test('Bug 10: PATCH route uses /:id', () => {
  assert.match(routesJs, /router\.patch\('\/:id'/);
  assert.doesNotMatch(routesJs, /router\.patch\('\/task\/:id'/);
});

test('Bug 11: search has no artificial sleep and client guards stale queries', () => {
  assert.doesNotMatch(routesJs, /await sleep\(/);
  assert.match(appJs, /if \(query !== state\.query\) return;/);
});

test('Bug 12: due date validates real calendar dates', () => {
  assert.match(routesJs, /function isValidDate/);
});

test('Bug 13: db.mutate() serializes concurrent writes', async () => {
  const tmpFile = path.join(os.tmpdir(), `taskflow-test-${Date.now()}.json`);
  fs.writeFileSync(tmpFile, '[]');
  process.env.DATA_FILE = tmpFile;
  delete require.cache[require.resolve('../src/db')];
  const db = require('../src/db');
  await Promise.all([1, 2, 3, 4, 5].map((id) => db.mutate((tasks) => tasks.push({ id }))));
  const saved = JSON.parse(fs.readFileSync(tmpFile, 'utf8'));
  fs.unlinkSync(tmpFile);
  assert.equal(saved.length, 5);
});