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
  const buttons = { reveal: { setAttribute(name, value) { this[name] = value; } }, hintBody: {}, hint: {}, download: {} };
  const hintFocus = [];
  const elements = {
    'revealed-hint-1': { focus() { hintFocus.push(1); } },
    'revealed-hint-2': { focus() { hintFocus.push(2); } },
    app: {}, nav: {}, ...buttons, run: { innerHTML: 'Run' },
    editor: {}, solution: { hidden: true }, output: { insertAdjacentHTML() {} }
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
  return { page, workers, timers, hintFocus, ...elements, state: vm.runInContext('s', page) };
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
    setStderr() {},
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

test('a normal wrong answer can be corrected in the same worker and clears the review flag', () => {
  const { run, workers, timers, state, editor, page } = openExercise();
  run.onclick();
  workers[0].onmessage({ data: { ok: false, msg: 'Try again.' } });
  assert.equal(state.done[0], undefined);
  assert.equal(state.weak[0], true);
  assert.deepEqual(Object.keys(state.days), []);
  assert.equal(timers.size, 0);

  editor.value = 'result = df';
  editor.oninput();
  run.onclick();
  assert.equal(workers.length, 1);
  assert.equal(workers[0].data.code, editor.value);
  const dayBefore = vm.runInContext('dateKey(new Date())', page);
  workers[0].onmessage({ data: { ok: true, msg: 'Correct!' } });
  const dayAfter = vm.runInContext('dateKey(new Date())', page);
  assert.equal(state.done[0], true);
  assert.equal(state.weak[0], undefined);
  assert.equal(state.draft[0], editor.value);
  assert.ok(state.days[dayBefore] || state.days[dayAfter]);
  assert.deepEqual(Object.values(state.days), [true]);
  assert.equal(timers.size, 0);
});

test('worker package failures skip execution and later checks use fresh namespaces and output', async () => {
  const responses = [];
  const namespaces = [];
  const executions = [];
  const checks = [];
  let loads = 0;
  let imports = 0;
  let print;
  const runtime = {
    async loadPackagesFromImports() {
      if (++imports === 1) throw new Error('network unavailable');
    },
    setStdout({ batched }) { print = batched; },
    setStderr() {},
    runPython(code, options) {
      if (code === 'dict()') {
        const ns = { destroys: 0, destroy() { this.destroys++; } };
        namespaces.push(ns);
        return ns;
      }
      checks.push(options.globals);
      return code === 'bool(True)';
    },
    async runPythonAsync(program, { globals }) {
      executions.push(globals);
      print(program.endsWith('raise') ? 'before error' : 'fresh output');
      if (program.endsWith('raise')) throw new Error('bad input');
    }
  };
  const context = vm.createContext({
    importScripts() {},
    loadPyodide: async () => { loads++; return runtime; },
    postMessage(data) { responses.push(data); }
  });
  load('workers/worker.js', context);
  const submit = (code, test = 'True') =>
    context.onmessage({ data: { setup: 'import pandas', code, test } });

  await submit('result = 1');
  assert.equal(responses[0].error, true);
  assert.match(responses[0].msg, /Python could not load/);
  assert.equal(namespaces.length, 0);
  assert.equal(executions.length, 0);

  await submit('raise');
  assert.equal(responses[1].ok, false);
  assert.equal(responses[1].msg, 'before error\nError: bad input');
  assert.equal(namespaces[0].destroys, 1);

  await submit('result = 1', 'False');
  assert.equal(responses[2].ok, false);
  assert.match(responses[2].msg, /^fresh output\nThe result does not match/);
  assert.equal(namespaces[1].destroys, 1);

  await submit('result = 2');
  assert.equal(responses[3].ok, true);
  assert.match(responses[3].msg, /^fresh output\nCorrect!/);
  assert.equal(namespaces[2].destroys, 1);
  assert.equal(loads, 1);
  assert.equal(new Set(namespaces).size, 3);
  assert.deepEqual(executions, namespaces);
  assert.deepEqual(checks, namespaces.slice(1));
});

test('stdout and stderr share one bounded result and reset on each run', async () => {
  let stdout, stderr, response;
  const runtime = {
    async loadPackagesFromImports() {},
    setStdout({ batched }) { stdout = batched; },
    setStderr({ batched }) { stderr = batched; },
    runPython(code) { return code === 'dict()' ? { destroy() {} } : true; },
    async runPythonAsync() {
      stdout('starting');
      stderr('diagnostic');
      stdout('finished');
    }
  };
  const context = vm.createContext({
    importScripts() {}, loadPyodide: async () => runtime,
    postMessage(data) { response = data; }
  });
  load('workers/worker.js', context);
  const submit = () => context.onmessage({
    data: { setup: '', code: 'import sys', test: 'True' }
  });

  await submit();
  assert.equal(response.ok, true);
  assert.equal(response.msg, 'starting\ndiagnostic\nfinished\nCorrect! Exercise completed.');

  runtime.runPythonAsync = async () => {
    stdout('x'.repeat(8000));
    stderr('y'.repeat(8000));
    stdout('discarded');
    throw new Error('bad input');
  };
  await submit();
  assert.equal(response.ok, false);
  assert.equal(response.msg, 'x'.repeat(8000) + '\n' + 'y'.repeat(3999) +
    '\n[Output truncated]\nError: bad input');

  runtime.runPythonAsync = async () => { stderr('new diagnostic'); };
  await submit();
  assert.equal(response.ok, true);
  assert.equal(response.msg, 'new diagnostic\nCorrect! Exercise completed.');
});

test('blank code returns focus to the editor without unlocking the solution or starting Python', () => {
  const { run, editor, reveal, workers, timers, state, output } = openExercise();
  let focusCalls = 0;
  editor.focus = () => { focusCalls++; };
  editor.value = ' \n\t ';
  editor.oninput();

  run.onclick();

  assert.equal(output.textContent, 'Write some Python code first.');
  assert.equal(focusCalls, 1);
  assert.equal(reveal.disabled, true);
  assert.equal(workers.length, 0);
  assert.equal(timers.size, 0);
  assert.equal(state.tried[0], undefined);
  assert.equal(state.done[0], undefined);
  assert.equal(state.weak[0], undefined);
  assert.equal(state.draft[0], editor.value);
});

test('a synchronous worker message failure cancels its timer and permits a clean retry', () => {
  const { run, workers, timers, state, editor, output, page } = openExercise();
  const postMessage = page.Worker.prototype.postMessage;
  page.Worker.prototype.postMessage = () => { throw new Error('Unable to send'); };

  run.onclick();

  assert.match(output.textContent, /Python could not start/);
  assert.equal(workers[0].terminated, true);
  assert.equal(timers.size, 0);
  assert.equal(state.done[0], undefined);
  assert.equal(state.weak[0], undefined);
  assert.equal(state.draft[0], editor.value);

  page.Worker.prototype.postMessage = postMessage;
  run.onclick();
  assert.equal(workers.length, 2);
  assert.equal(workers[1].data.code, editor.value);
  assert.equal(timers.size, 1);
  workers[1].onmessage({ data: { ok: true, msg: 'Correct!' } });

  assert.equal(state.done[0], true);
  assert.equal(state.weak[0], undefined);
  assert.equal(timers.size, 0);
});

test('the editor stays readable but cannot be edited while a code check is active', () => {
  const { run, editor, workers, timers, output } = openExercise();
  const original = editor.value;

  run.onclick();
  assert.equal(editor.readOnly, true);
  assert.equal(workers[0].data.code, original);
  run.onclick();
  assert.equal(editor.readOnly, false);
  assert.equal(editor.value, original);

  run.onclick();
  assert.equal(editor.readOnly, true);
  workers[1].onmessage({ data: { ok: false, msg: 'Try again.' } });
  assert.equal(editor.readOnly, false);
  assert.equal(output.textContent, 'Try again.');

  run.onclick();
  assert.equal(editor.readOnly, true);
  workers[1].onmessage({ data: { ok: true, msg: 'Correct!' } });
  assert.equal(editor.readOnly, false);

  run.onclick();
  assert.equal(editor.readOnly, true);
  const [timeout] = timers;
  timeout();
  assert.equal(editor.readOnly, false);

  run.onclick();
  assert.equal(editor.readOnly, true);
  workers[2].onerror();
  assert.equal(editor.readOnly, false);
  assert.equal(editor.value, original);
});

test('an unreadable worker response immediately permits a retry without marking the lesson wrong', () => {
  const { run, workers, timers, editor, state, output } = openExercise();
  run.onclick();
  const broken = workers[0];
  broken.onmessageerror();
  assert.equal(output.textContent, 'Python returned an unreadable result. Run the check again.');
  assert.equal(broken.terminated, true);
  assert.equal(timers.size, 0);
  assert.equal(editor.readOnly, false);
  assert.equal(state.weak[0], undefined);
  assert.equal(state.done[0], undefined);
  assert.equal(state.draft[0], editor.value);

  run.onclick();
  assert.equal(workers.length, 2);
  broken.onmessageerror();
  assert.equal(timers.size, 1);
  assert.equal(editor.readOnly, true);
  workers[1].onmessage({ data: { ok: true, msg: 'Correct!' } });
  assert.equal(state.done[0], true);
  assert.equal(timers.size, 0);
  assert.equal(editor.readOnly, false);
});

test('the solution disclosure exposes its initial and toggled state to assistive technology', () => {
  const { app, reveal, solution, state, editor } = openExercise();
  assert.match(app.innerHTML, /id="reveal" class="btn light" aria-controls="solution" aria-expanded="false"/);
  assert.match(app.innerHTML, /id="solution" hidden/);
  assert.equal(reveal.disabled, false);
  editor.value = '  ';
  editor.oninput();
  assert.equal(reveal.disabled, true);
  editor.value = 'result = df';
  editor.oninput();
  assert.equal(reveal.disabled, false);

  reveal.onclick();
  assert.equal(solution.hidden, false);
  assert.equal(reveal['aria-expanded'], 'true');
  assert.equal(reveal.textContent, 'Hide solution');
  assert.equal(state.weak[0], true);

  reveal.onclick();
  assert.equal(solution.hidden, true);
  assert.equal(reveal['aria-expanded'], 'false');
  assert.equal(reveal.textContent, 'Reveal solution');
});

test('revealing either hint focuses the new hint without stealing focus on initial load', () => {
  const { state, hint, hintBody, hintFocus } = openExercise();
  assert.deepEqual(hintFocus, []);
  assert.match(hintBody.innerHTML, /Show hint 1/);

  hint.onclick();
  assert.deepEqual(hintFocus, [1]);
  assert.match(hintBody.innerHTML, /id="revealed-hint-1" tabindex="-1"/);
  assert.match(hintBody.innerHTML, /Show hint 2/);
  assert.equal(state.hints[0], 1);
  assert.equal(state.weak[0], true);

  hint.onclick();
  assert.deepEqual(hintFocus, [1, 2]);
  assert.match(hintBody.innerHTML, /id="revealed-hint-2" tabindex="-1"/);
  assert.doesNotMatch(hintBody.innerHTML, /Show hint/);
  assert.equal(state.hints[0], 2);
});
