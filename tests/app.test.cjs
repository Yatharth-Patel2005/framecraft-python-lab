// Run from the repository root with node --test tests/app.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const scripts = ['exercises/lessons.js', 'scripts/app.js'].map(file =>
  new vm.Script(readFileSync(join(__dirname, '..', 'public', file), 'utf8'), { filename: file })
);

// Exercise the real scripts with just the DOM and storage methods the library uses.
function openLibrary(storage) {
  const notices = [];
  const focusCalls = [];
  const elements = {
    '#app h1': {
      focus(options) { focusCalls.push({ heading: this, options }); }
    },
    '#app': { before: notice => notices.push(notice) },
    '#nav': {}, '#list': {}, '#result-count': {}, '#clear-filters': {}, '.filters': {},
    '#q': { value: '' }, '#topic': { value: '' }, '#status': { value: 'All exercises' }
  };
  const page = vm.createContext({
    window: {}, location: { hash: '#library' }, localStorage: storage,
    document: {
      querySelector: selector => elements[selector],
      createElement: () => ({ setAttribute() {} })
    },
    clearTimeout, scrollTo() {}
  });
  for (const script of scripts) script.runInContext(page);
  return {
    notices,
    focusCalls,
    elements,
    run: code => vm.runInContext(code, page),
    search(query, topic = '', status = 'All exercises') {
      elements['#q'].value = query;
      elements['#topic'].value = topic;
      elements['#status'].value = status;
      elements['.filters'].oninput();
      return elements['#list'].innerHTML;
    }
  };
}

test('partial progress survives a save and reload', () => {
  let raw = JSON.stringify({ done: { 0: true } });
  const storage = {
    getItem: () => raw,
    setItem(key, value) {
      assert.equal(key, 'framecraft-v1');
      raw = value;
    }
  };
  const app = openLibrary(storage);
  app.run('s.draft[1] = "result = df.score"; save()');
  const reopened = openLibrary(storage);
  assert.equal(reopened.run('s.draft[1]'), 'result = df.score');
  assert.equal(reopened.run('s.done[0]'), true);
  assert.equal(reopened.notices.length, 0);
});
test('blocked or malformed storage stays untouched during practice', () => {
  for (const getItem of [() => { throw new Error('blocked'); }, () => '{', () => 'null', () => '{"draft":[]}']) {
    let writes = 0;
    const app = openLibrary({ getItem, setItem() { writes++; } });
    app.run('s.draft[0] = "work in progress"; save()');
    assert.equal(app.run('s.draft[0]'), 'work in progress');
    assert.equal(writes, 0);
    assert.equal(app.notices.length, 1);
  }
});

test('a quota error warns once and keeps the draft in memory', () => {
  const app = openLibrary({ getItem: () => null, setItem() { throw new Error('quota'); } });
  app.run('s.draft[0] = "first"; save(); s.draft[0] = "second"; save()');
  assert.equal(app.run('s.draft[0]'), 'second');
  assert.equal(app.notices.length, 1);
});

test('search combines terms across titles, topics, concepts and tasks', () => {
  const app = openLibrary({ getItem: () => null });
  const rain = /Score a rain forecast/;
  assert.match(app.search('  BRIER    rain evaluation '), rain);
  assert.match(app.search('brier_score'), rain);
  assert.doesNotMatch(app.search('brier missingword'), rain);
  assert.equal(app.search('   '), app.search(''));
});

test('topic and completion filters both apply to search results', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({ done: { 0: true } }) });
  const title = /Explore your first DataFrame/;
  assert.match(app.search('DataFrame', '0', 'Completed'), title);
  assert.doesNotMatch(app.search('DataFrame', '0', 'Unfinished'), title);
  assert.doesNotMatch(app.search('DataFrame', '1', 'Completed'), title);
});

test('in progress only includes unfinished exercises with nonblank drafts', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({
    draft: { 0: 'result = df', 1: '  ', 2: 'done', 3: 42 }, done: { 2: true }
  }) });
  const matches = app.search('', '', 'In progress');
  assert.deepEqual(matches.match(/#exercise\/\d+/g), ['#exercise/0']);
  assert.match(app.search('', '1', 'In progress'), /No matching exercises/);
});

test('review matches flagged exercises and respects keyword filters', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({ weak: { 0: true, 1: false } }) });
  assert.match(app.search('DataFrame', '', 'Needs review'), /#exercise\/0"/);
  assert.match(app.search('Select a column', '', 'Needs review'), /No matching exercises/);
});

test('exercise numbers are one-based, exact and compatible with text search', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#1').match(/#exercise\/\d+/g), ['#exercise/0']);
  assert.match(app.search('rain #019'), /Score a rain forecast/);
  assert.match(app.search('#19 DataFrame'), /No matching exercises/);
  assert.match(app.search('#0'), /No matching exercises/);
  assert.match(app.search('#9999'), /No matching exercises/);
});

test('returning to the library restores filters and rechecks completion', () => {
  const app = openLibrary({ getItem: () => null });
  assert.match(app.search('#1', '0', 'Unfinished'), /Explore your first DataFrame/);
  app.run('s.done[0] = true');
  const el = app.elements;
  el['#q'] = { value: '' };
  el['#topic'] = { value: '' };
  el['#status'] = { value: 'All exercises' };
  app.run('library()');
  assert.equal(el['#q'].value, '#1');
  assert.equal(el['#topic'].value, '0');
  assert.equal(el['#status'].value, 'Unfinished');
  assert.match(el['#list'].innerHTML, /No matching exercises/);
});

test('Escape resets all library filters unless text composition is active', () => {
  const app = openLibrary({ getItem: () => null });
  const all = app.search('');
  app.search('#1', '0', 'Completed');
  const el = app.elements;
  const query = el['#q'];
  query.onkeydown({ key: 'Escape', isComposing: true });
  assert.equal(query.value, '#1');
  let prevented = false;
  query.onkeydown({ key: 'Escape', preventDefault() { prevented = true; } });
  assert.ok(prevented);
  assert.equal(el['#list'].innerHTML, all);
  app.run('library()');
  assert.equal(el['#list'].innerHTML, all);
});

test('progress counts only completed exercises still in the library', () => {
  const done = { 0: true, 1: false, 99999: true, obsolete: true };
  const app = openLibrary({ getItem: () => JSON.stringify({ done }) });
  assert.equal(app.run('total()'), 1);
  assert.equal(app.run('next()'), 1);
  assert.deepEqual(app.search('', '', 'Completed').match(/#exercise\/\d+/g), ['#exercise/0']);
  app.run('for (const id of ids) s.done[id] = true');
  assert.equal(app.run('total()'), app.run('lessons.length'));
  assert.match(app.run('summary()'), /<b>100%<\/b>/);
});

test('data validation exercises have their own topic without moving existing exercise IDs', () => {
  const app = openLibrary({ getItem: () => null });
  assert.equal(app.run('tracks[4]'), 'Data validation');
  assert.equal(app.run('track(46)'), 3);
  assert.equal(app.run('track(47)'), 4);
  assert.equal(app.run('ids.slice(0, 47).every(i => track(i) < 4)'), true);
  assert.equal(app.run('ids.slice(47).every(i => track(i) === 4)'), true);
  assert.match(app.search('#48', '4'), /Detect overlapping train and test rows/);
  assert.match(app.search('#48', '3'), /No matching exercises/);
  assert.match(app.search('#47', '4'), /No matching exercises/);
  assert.doesNotMatch(app.run('tile(4)'), /undefined/);
  assert.ok(app.run('desc[4]'));
});

test('malformed exercise URLs return to the dashboard instead of opening an unrelated exercise', () => {
  const page = openLibrary({ getItem: () => null });
  // Keep the test focused on route selection, not the editor's DOM.
  page.run('exercise = i => { app.innerHTML = "Exercise " + i; }');
  for (const hash of ['#exercise/', '#exercise/0.0', '#exercise/1e0', '#exercise/0x1',
                      '#exercise/1/extra', '#exercise', '#exercise/-1', '#exercise/99999']) {
    page.run('location.hash = ' + JSON.stringify(hash) + '; render()');
    assert.match(page.elements['#app'].innerHTML, /Practice dashboard/, hash);
  }
  page.run('location.hash = "#exercise/47"; render()');
  assert.equal(page.elements['#app'].innerHTML, 'Exercise 47');
});

test('invalid saved entries cannot expose solutions as hints or inflate progress', () => {
  for (const count of [3, -1, 1.5, '1']) {
    let writes = 0;
    const app = openLibrary({
      getItem: () => JSON.stringify({
        hints: { 0: count, 1: 2 },
        draft: { 0: 42, 1: 'result = df' },
        done: { 0: 'false', 1: true },
        weak: { 0: false },
      }),
      setItem() { writes++; }
    });
    assert.equal(app.run('s.hints[0]'), undefined);
    assert.equal(app.run('s.hints[1]'), 2);
    assert.equal(app.run('s.draft[0]'), undefined);
    assert.equal(app.run('s.draft[1]'), 'result = df');
    assert.equal(app.run('s.weak[0]'), false);
    assert.equal(app.run('total()'), 1);
    assert.equal(app.run('next()'), 0);
    app.run('s.draft[0] = "new answer"; save()');
    assert.equal(writes, 0);
    assert.equal(app.notices.length, 1);
  }
});

test('route changes focus the new heading without stealing focus on initial load or filtering', () => {
  const page = openLibrary({ getItem: () => null });
  assert.equal(page.focusCalls.length, 0);
  page.search('rain');
  assert.equal(page.focusCalls.length, 0);

  page.run('location.hash = "#progress"; window.onhashchange()');
  assert.match(page.elements['#app'].innerHTML, /Your progress/);
  assert.equal(page.focusCalls.length, 1);
  assert.equal(page.focusCalls[0].heading, page.elements['#app h1']);
  assert.equal(page.elements['#app h1'].tabIndex, -1);
  assert.equal(page.focusCalls[0].options.preventScroll, true);

  // A new render creates a different heading element.
  const heading = { focus(options) { page.focusCalls.push({ heading: this, options }); } };
  page.elements['#app h1'] = heading;
  page.run('location.hash = "#library"; window.onhashchange()');
  assert.equal(page.focusCalls.length, 2);
  assert.equal(page.focusCalls[1].heading, heading);
  assert.equal(heading.tabIndex, -1);
  page.search('#19');
  assert.equal(page.focusCalls.length, 2);
});

test('navigation identifies the current page or practice section to assistive technology', () => {
  const page = openLibrary({ getItem: () => null });
  const current = () => page.elements['#nav'].innerHTML.match(/aria-current="[^"]+" href="#[^"]+"/g);
  assert.deepEqual(current(), ['aria-current="page" href="#library"']);

  page.run('location.hash = "#progress"; render()');
  assert.deepEqual(current(), ['aria-current="page" href="#progress"']);

  page.run('exercise = i => { app.innerHTML = "Exercise " + i; }');
  page.run('location.hash = "#exercise/47"; render()');
  assert.deepEqual(current(), ['aria-current="location" href="#practice"']);

  page.run('location.hash = "#exercise/invalid"; render()');
  assert.deepEqual(current(), ['aria-current="page" href="#practice"']);
  assert.match(page.elements['#app'].innerHTML, /Practice dashboard/);
});

test('the feature-column audit is available as exercise 58 in data validation', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#58', '4').match(/#exercise\/\d+/g), ['#exercise/57']);
  assert.match(app.search('feature column audit'), /Audit feature columns/);
  assert.match(app.search('#58', '3'), /No matching exercises/);
  assert.match(app.search('#57', '4'), /Compare models on matched folds/);
  assert.match(app.run('starter(57)'), /expected = /);
  assert.match(app.run('starter(57)'), /actual = /);
});

test('library result count reports the matches for search, topic and completion filters', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({ done: { 0: true, 1: true } }) });
  const el = app.elements;
  const total = app.run('lessons.length');
  assert.match(el['#app'].innerHTML, /id="result-count" role="status" aria-atomic="true"/);
  assert.equal(el['#result-count'].textContent, `Showing ${total} of ${total} exercises`);

  app.search('', '0', 'Completed');
  assert.equal(el['#result-count'].textContent, `Showing 2 of ${total} exercises`);
  app.search('#1', '0', 'Completed');
  assert.equal(el['#result-count'].textContent, `Showing 1 of ${total} exercises`);
  app.search('#1', '0', 'Unfinished');
  assert.equal(el['#result-count'].textContent, `Showing 0 of ${total} exercises`);
  assert.match(el['#list'].innerHTML, /No matching exercises/);
  assert.equal(app.focusCalls.length, 0);
});

test('result count refreshes when returning with saved filters and clearing them', () => {
  const app = openLibrary({ getItem: () => null });
  const total = app.run('lessons.length');
  const el = app.elements;
  app.search('#1', '0', 'Unfinished');
  assert.equal(el['#result-count'].textContent, `Showing 1 of ${total} exercises`);

  app.run('s.done[0] = true');
  el['#result-count'] = {};
  app.run('library()');
  assert.equal(el['#result-count'].textContent, `Showing 0 of ${total} exercises`);

  el['#q'].onkeydown({ key: 'Escape', preventDefault() {} });
  assert.equal(el['#result-count'].textContent, `Showing ${total} of ${total} exercises`);
});

test('the clear filters button restores all results without changing saved progress', () => {
  let writes = 0;
  const app = openLibrary({
    getItem: () => JSON.stringify({ done: { 0: true }, draft: { 1: 'result = df.score' } }),
    setItem() { writes++; }
  });
  const el = app.elements;
  const all = el['#list'].innerHTML;
  const total = app.run('lessons.length');
  assert.match(el['#app'].innerHTML, /<button type="button" class="btn light" id="clear-filters">Clear filters<\/button>/);

  app.search('#19', '0', 'Completed');
  assert.equal(el['#result-count'].textContent, `Showing 0 of ${total} exercises`);
  el['#clear-filters'].onclick();
  assert.equal(el['#q'].value, '');
  assert.equal(el['#topic'].value, '');
  assert.equal(el['#status'].value, 'All exercises');
  assert.equal(el['#list'].innerHTML, all);
  assert.equal(el['#result-count'].textContent, `Showing ${total} of ${total} exercises`);
  assert.equal(app.focusCalls.length, 0);

  // Reset stays in effect on the next visit, and neither drafts nor completions change.
  app.run('library()');
  assert.equal(el['#list'].innerHTML, all);
  assert.equal(app.run('s.done[0]'), true);
  assert.equal(app.run('s.draft[1]'), 'result = df.score');
  assert.equal(writes, 0);
});

test('the probability audit is available as exercise 59 without moving older exercises', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#59', '4').match(/#exercise\/\d+/g), ['#exercise/58']);
  assert.match(app.search('invalid prediction probabilities'), /Audit invalid prediction probabilities/);
  assert.match(app.search('#59', '3'), /No matching exercises/);
  assert.match(app.search('#58', '4'), /Audit feature columns/);
  assert.match(app.run('starter(58)'), /float\('nan'\)/);
  assert.match(app.run('starter(58)'), /float\('inf'\)/);
});

test('the dashboard and library agree on whether a saved draft can be resumed', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({ done: { 0: true }, draft: { 1: ' \n\t ' } }) });
  app.run('dashboard()');
  assert.match(app.elements['#app'].innerHTML, /Start exercise/);
  assert.doesNotMatch(app.elements['#app'].innerHTML, /Resume exercise/);
  app.run('library()');
  assert.match(app.search('#2', '', 'In progress'), /No matching exercises/);

  app.run('s.draft[1] = "result = df"; dashboard()');
  assert.match(app.elements['#app'].innerHTML, /Resume exercise/);
  app.run('library()');
  assert.match(app.search('#2', '', 'In progress'), /#exercise\/1"/);

  app.run('for (const id of ids) s.done[id] = true; dashboard()');
  assert.match(app.elements['#app'].innerHTML, /Revisit exercise/);
});

test('exercise links describe completion, saved drafts and review status in text', () => {
  const app = openLibrary({ getItem: () => JSON.stringify({
    done: { 0: true }, draft: { 1: 'result = df', 2: '  ' }, weak: { 0: true, 2: true }
  }) });
  assert.match(app.search('#1'), /Completed · Needs review<\/span>/);
  assert.match(app.search('#2'), /In progress<\/span>/);
  assert.match(app.search('#3'), /Unfinished · Needs review<\/span>/);
  assert.match(app.search('#4'), /Unfinished<\/span>/);
  app.run('s.done[1] = true; progress()');
  assert.match(app.elements['#app'].innerHTML, /Completed<\/span>/);
});

test('constant feature detection is searchable as exercise 60 without moving earlier exercises', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#60', '4').match(/#exercise\/\d+/g), ['#exercise/59']);
  assert.match(app.search('zero variance training'), /Find constant training features/);
  assert.match(app.search('#60', '3'), /No matching exercises/);
  assert.match(app.search('#59', '4'), /Audit invalid prediction probabilities/);
  assert.match(app.run('starter(59)'), /columns = /);
});

test('the dashboard displays the current local date after an overnight session', () => {
  const app = openLibrary({ getItem: () => null });
  app.run(`let clock = new Date(2027, 0, 1, 23, 59);
    Date = class extends Date {
      constructor(...args) { super(...(args.length ? args : [clock.getTime()])); }
    };
    dashboard()`);
  assert.match(app.elements['#app'].innerHTML, /Jan 1, 2027/);
  app.run('clock = new Date(2027, 0, 2, 0, 1); dashboard()');
  assert.match(app.elements['#app'].innerHTML, /Jan 2, 2027/);
  assert.doesNotMatch(app.elements['#app'].innerHTML, /Jan 1, 2027/);
});

test('the multiclass probability validation challenge is available as exercise 61', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#61', '4').match(/#exercise\/\d+/g), ['#exercise/60']);
  assert.match(app.search('multiclass probability'), /Validate multiclass probability rows/);
  assert.match(app.search('#61', '3'), /No matching exercises/);
  assert.match(app.search('#60', '4'), /Find constant training features/);
  assert.match(app.run('starter(60)'), /mutually exclusive classes/);
});

test('the duplicate record ID challenge is searchable as exercise 62', () => {
  const app = openLibrary({ getItem: () => null });
  assert.deepEqual(app.search('#62', '4').match(/#exercise\/\d+/g), ['#exercise/61']);
  assert.match(app.search('duplicate record IDs'), /Find duplicate record IDs/);
  assert.match(app.search('#62', '3'), /No matching exercises/);
  assert.match(app.search('#61', '4'), /Validate multiclass probability rows/);
  assert.match(app.run('starter(61)'), /record_ids = /);
});

