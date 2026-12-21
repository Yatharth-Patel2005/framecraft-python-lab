const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

function load(file, context) {
  const source = readFileSync(join(__dirname, '..', 'public', file), 'utf8');
  vm.runInContext(source, context, { filename: file });
}

// Drive the actual editor handlers without a browser or a running Python loop.
function openExercise() {
  const workers = [];
  const timers = new Set();
  const buttons = { reveal: {}, hintBody: {}, hint: {}, download: {} };
  const elements = {
    app: {}, nav: {}, ...buttons, run: { innerHTML: 'Run' },
    editor: {}, output: { insertAdjacentHTML() {} }
  };
  const page = vm.createContext({
    ...buttons,
    location: { hash: '#exercise/0' }, window: {}, scrollTo() {},
    localStorage: { getItem: () => null, setItem() {} },
    document: { querySelector: selector => elements[selector.slice(1)] },
    setTimeout(callback) { timers.add(callback); return callback; },
    clearTimeout(callback) { timers.delete(callback); },
    Worker: class {
      constructor() { workers.push(this); }
      postMessage(data) { this.data = data; }
      terminate() { this.terminated = true; }
    }
  });
  load('exercises/lessons.js', page);
  load('scripts/app.js', page);
  elements.editor.value = 'result = df.head(3)';
  elements.editor.oninput();
  return { page, workers, timers, ...elements, state: vm.runInContext('s', page) };
}

test('stop preserves the draft and ignores a late result during retry', () => {
  const { run, workers, timers, state, editor } = openExercise();
  run.onclick();
  assert.equal(run.textContent, 'Stop');
  run.onclick();
  assert.equal(workers[0].terminated, true);
  assert.equal(timers.size, 0);
  assert.equal(state.draft[0], editor.value);
  run.onclick();
  workers[0].onmessage({ data: { ok: true, msg: 'stale' } });
  assert.equal(state.done[0], undefined);
  assert.equal(state.weak[0], undefined);
  workers[1].onmessage({ data: { ok: true, msg: 'correct' } });
  assert.equal(state.done[0], true);
  assert.equal(timers.size, 0);
});

test('timeouts and startup errors discard the worker without marking a wrong answer', () => {
  const { run, workers, timers, state, output } = openExercise();
  run.onclick();
  workers[0].onerror();
  assert.equal(workers[0].terminated, true);
  run.onclick();
  const [timeout] = timers;
  timeout();
  assert.match(output.textContent, /timed out/);
  assert.equal(workers[1].terminated, true);
  assert.equal(state.weak[0], undefined);
  assert.equal(timers.size, 0);
});

test('switching exercises cancels the old check', () => {
  const { run, workers, timers, page, state } = openExercise();
  run.onclick();
  page.location.hash = '#exercise/1';
  page.window.onhashchange();
  assert.equal(timers.size, 0);
  assert.equal(workers[0].terminated, true);
  workers[0].onmessage({ data: { ok: false, msg: 'late error' } });
  assert.equal(state.weak[0], undefined);
});

test('the worker scans learner imports and bounds output without losing the verdict or error', async () => {
  let source, print, response;
  const runtime = {
    async loadPackagesFromImports(code) { source = code; },
    setStdout({ batched }) { print = batched; },
    runPython(code) { return code === 'dict()' ? { destroy() {} } : true; },
    async runPythonAsync() { print('x'.repeat(30000)); }
  };
  const context = vm.createContext({
    importScripts() {}, loadPyodide: async () => runtime,
    postMessage(data) { response = data; }
  });
  load('workers/worker.js', context);
  const data = { setup: 'import numpy', code: 'import pandas', test: 'True' };
  await context.onmessage({ data });
  assert.equal(source, 'import numpy\nimport pandas');
  assert.ok(response.msg.length < 12100);
  assert.match(response.msg, /Output truncated/);
  assert.match(response.msg, /Correct!/);
  runtime.runPythonAsync = async () => { print('step 1'); throw new Error('bad input'); };
  await context.onmessage({ data });
  assert.equal(response.ok, false);
  assert.equal(response.msg, 'step 1\nError: bad input');
});

test('a package download failure allows a clean retry without penalizing the learner', () => {
  const { run, workers, state, output, timers, editor } = openExercise();
  run.onclick();
  workers[0].onmessage({ data: { error: true, msg: 'Python could not load.' } });

  assert.equal(output.textContent, 'Python could not load.');
  assert.equal(workers[0].terminated, true);
  assert.equal(timers.size, 0);
  assert.equal(state.done[0], undefined);
  assert.equal(state.weak[0], undefined);

  run.onclick();
  assert.equal(workers[1].data.code, editor.value);
  workers[1].onmessage({ data: { ok: true, msg: 'Correct!' } });
  assert.equal(state.done[0], true);
  assert.equal(timers.size, 0);
});

test('downloaded answers keep the check when Python optimizations are enabled', () => {
  const { page, editor } = openExercise();
  page.answer = editor.value;
  const script = vm.runInContext('exerciseScript(0, answer)', page);
  assert.ok(script.includes(editor.value));
  assert.ok(script.includes('import pandas as pd'));
  const check = vm.runInContext('lessons[0][7]', page);
  assert.ok(script.endsWith('if not (' + check + '):\n    raise SystemExit("Try again")\nprint("Correct!")\n'));
});

test('an empty download prompts for an answer before checking it', () => {
  const { page } = openExercise();
  const script = vm.runInContext('exerciseScript(0, "  ")', page);
  const prompt = script.indexOf('raise SystemExit("Add your answer');
  assert.ok(prompt >= 0 && prompt < script.indexOf('if not ('));
});
