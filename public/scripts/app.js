const paths={practice:'M3 7h7l2 2h9v11H3z M3 7V4h7l2 3',library:'M4 4h4v16H4z M11 4h3v16h-3z M17 5l3-1 3 15-3 1z',progress:'M4 20V12 M10 20V7 M16 20V3 M2 21h19',calendar:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18',code:'m8 7-5 5 5 5 m8-10 5 5-5 5 M14 4l-4 16',clock:'M12 3a9 9 0 1 0 .1 0 M12 7v5l3 2',play:'m7 4 13 8-13 8z',table:'M3 4h18v16H3z M3 9h18 M3 14h18 M9 9v11',filter:'M3 6h18 M6 12h12 M9 18h6 M8 3v6 M16 9v6 M12 15v6',nodes:'M4 12l14-7v14z M2 10h4v4H2z M16 3h4v4h-4z M16 17h4v4h-4z',chart:'M3 3v17h18 M7 15l4-5 4 2 5-7',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',target:'M12 3a9 9 0 1 0 .1 0 M12 7a5 5 0 1 0 .1 0 M12 11a1 1 0 1 0 .1 0',flame:'M13 2c2 6-3 8 0 11 2-1 3-4 3-5 5 5 5 13-4 14C3 21 3 15 6 10c0 3 1 4 2 4-1-5 4-7 5-12z',check:'m4 12 5 5L20 6',layers:'m2 7 10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',bulb:'M8 16c0-3-3-3-3-7a7 7 0 1 1 14 0c0 4-3 4-3 7z M9 20h6'};
const ic=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const icons=['table','filter','nodes','chart','check'],desc=['Read, select, filter, and group data.','Clean and prepare real-world data.','Build and train your first models.','Measure how well your model performs.','Check data splits, quality, and validation results.'];
const key = 'framecraft-v1';
const app = document.querySelector('#app');
let sessionOnly = false;

function useSessionOnly() {
  if (sessionOnly) return;
  sessionOnly = true;
  const notice = document.createElement('p');
  notice.className = 'bar';
  notice.setAttribute('role', 'status');
  notice.textContent = 'Browser storage is unavailable. New progress will be lost on reload. Download your code before leaving.';
  app.before(notice);
}

function validProgressEntry(field, value) {
  if (field === 'draft') return typeof value === 'string';
  // Only two hints precede the solution in each lesson.
  if (field === 'hints') return Number.isInteger(value) && value >= 0 && value <= 2;
  return typeof value === 'boolean';
}

function loadProgress() {
  const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const fields = ['done', 'draft', 'weak', 'days', 'hints', 'tried'];
  const progress = Object.fromEntries(fields.map(field => [field, {}]));
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return progress;
    const saved = JSON.parse(raw);
    if (!isRecord(saved)) throw new TypeError('Invalid progress data');
    for (const field of fields) {
      if (!(field in saved)) continue;
      if (!isRecord(saved[field])) {
        useSessionOnly();
        continue;
      }
      progress[field] = saved[field];
      for (const [id, value] of Object.entries(progress[field])) {
        if (validProgressEntry(field, value)) continue;
        delete progress[field][id];
        useSessionOnly();
      }
    }
  } catch {
    // Preserve unreadable data rather than replacing it with an empty session.
    useSessionOnly();
  }
  return progress;
}

const s = loadProgress();
function save() {
  if (sessionOnly) return;
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    useSessionOnly();
  }
}

const ids=lessons.map((_,i)=>i),total=()=>ids.filter(i=>s.done[i]).length,next=()=>ids.find(i=>!s.done[i])??0,group=t=>ids.filter(i=>track(i)===t),dateKey=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
function streak(){let d=new Date(),n=0;if(!s.days[dateKey(d)])d.setDate(d.getDate()-1);while(s.days[dateKey(d)]){n++;d.setDate(d.getDate()-1)}return n}
const tile=t=>'<span class="tile t'+t+'">'+ic(icons[t])+'</span>',badge=i=>'<span class="badge">'+level(i)+'</span>',link=(i,txt,cls='btn')=>'<a class="'+cls+'" href="#exercise/'+i+'">'+txt+'</a>';
const mono=(n)=>String(n).padStart(2,'0');
function art(){let table='';for(let r=0;r<5;r++)for(let c=0;c<4;c++){let x=4+c*27,y=4+r*18;table+='<rect x="'+x+'" y="'+y+'" width="25" height="16" rx="1" fill="'+(r===0?'#278d76':(c+r)%3===0?'#a7d8c3':'#d8eee1')+'"/>';if(r>0)table+='<path d="M'+(x+5)+' '+(y+8)+'h'+(6+(c+r)%4*3)+'" stroke="#7eae98" stroke-width="2.2"/>'}
return '<div class="art"><svg viewBox="0 0 265 240" role="img" aria-label="Illustration of stacked data tables"><g transform="translate(105 92) matrix(1 .46 -.83 .59 0 0)"><rect width="115" height="98" rx="4" fill="#81bca6" stroke="#578f78"/><rect y="-6" width="115" height="98" rx="4" fill="#b6ddc9" stroke="#70a58b"/></g><g transform="translate(105 72) matrix(1 .46 -.83 .59 0 0)"><rect width="115" height="98" rx="4" fill="#79b49c" stroke="#508d73"/><rect y="-5" width="115" height="98" rx="4" fill="#c9e7d6" stroke="#73ab91"/></g><g transform="translate(105 46) matrix(1 .46 -.83 .59 0 0)"><rect y="5" width="115" height="98" rx="4" fill="#6ca98c" stroke="#43886b"/><rect width="115" height="98" rx="4" fill="#ecf8ef" stroke="#448f70"/>'+table+'</g><g transform="translate(156 153)"><rect width="66" height="29" rx="6" fill="#f7fcf8" stroke="#a0c6b2"/><text x="33" y="19" text-anchor="middle" fill="#358060" font-family="monospace" font-size="13">df[ ]</text></g></svg></div>'}
const date=()=>'<span class="date">'+ic('calendar')+new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})+'</span>';
function summary(){const p=Math.round(total()/lessons.length*100);return '<section class="card pad"><h2>Your progress</h2><div class="ringwrap"><div class="ring" style="--pct:'+p+'%"><b>'+p+'%</b></div><div><span class="big">'+total()+' / '+lessons.length+'</span><small class="minor">Exercises completed</small></div></div><div class="statline"><span class="flex">'+ic('flame')+'Practice streak</span><b>'+streak()+' days</b></div><div class="statline"><span class="flex">'+ic('layers')+'Current level</span>'+badge(total()===lessons.length?lessons.length-1:next())+'</div></section>'}
function weak(){const a=ids.filter(i=>s.weak[i]);return '<section class="card pad"><h2>Weak topics</h2><p class="sub">Areas to revisit as you practice.</p>'+(a.length?a.map(i=>link(i,ic('target')+'<span>'+lessons[i][0]+'</span>','item')).join(''):'<div class="weak">'+ic('target')+'<strong>No weak topics yet</strong><p>Exercises you need help with will appear here.</p></div>')+'</section>'}
const hasDraft = i => typeof s.draft[i] === 'string' && Boolean(s.draft[i].trim());
function item(i) {
  const status = s.done[i] ? 'Completed' : hasDraft(i) ? 'In progress' : 'Unfinished';
  const review = s.weak[i] ? ' · Needs review' : '';
  return link(i, ic(s.done[i] ? 'check' : 'code') + '<span>' + lessons[i][0] +
    '</span><span class="minor">' + level(i) + ' · ' + status + review + '</span>', 'item');
}
function dashboard(){const i=next();app.innerHTML='<div class="head"><div><h1>Practice dashboard</h1><p>Your daily Python practice, one exercise at a time.</p></div>'+date()+'</div><div class="grid"><div class="column"><section class="hero">'+art()+'<div class="kicker">'+ic('code')+'Daily exercise</div><h2>'+lessons[i][0]+'</h2><p>'+(i===0?'Get hands-on with pandas and take a first look at a student dataset.':lessons[i][2])+'</p><div class="meta">'+badge(i)+'<span>'+tracks[track(i)]+'</span></div>'+link(i,ic('play')+(total()===lessons.length?'Revisit exercise':hasDraft(i)?'Resume exercise':'Start exercise'))+'</section><section class="card"><div class="pathHead"><h2>Your learning path</h2><p class="sub">Five topics, from data exploration to model validation.</p></div>'+tracks.map((t,j)=>'<button class="row" aria-expanded="false" onclick="expandTrack(this,'+j+')">'+tile(j)+'<span><strong>'+t+'</strong><small>'+desc[j]+'</small></span><span class="tail">'+group(j).filter(i=>s.done[i]).length+'/'+group(j).length+ic('down')+'</span></button><div hidden class="smallList">'+group(j).map(item).join('')+'</div>').join('')+'</section></div><div class="column">'+summary()+weak()+'</div></div>'}
function expandTrack(b){b.nextElementSibling.hidden=!b.nextElementSibling.hidden;b.setAttribute('aria-expanded',!b.nextElementSibling.hidden)}
// Keep the search in this tab while navigating, without storing it in saved progress.
let libraryFilters = { query: '', topic: '', status: 'All exercises' };

function library() {
  app.innerHTML = '<div class="head"><div><h1>Exercise library</h1><p>Find a challenge or revisit a previous problem.</p></div></div>' +
    '<div class="filters"><input id="q" type="search" aria-label="Search exercises" placeholder="Search by #number or keyword">' +
    '<select id="topic" aria-label="Filter topic"><option value="">All topics</option>' +
    tracks.map((t, j) => '<option value="' + j + '">' + t + '</option>').join('') + '</select>' +
    '<select id="status" aria-label="Filter practice status"><option>All exercises</option><option>Completed</option><option>Unfinished</option><option>In progress</option><option>Needs review</option></select>' +
    '<button type="button" class="btn light" id="clear-filters">Clear filters</button></div>' +
    '<p class="sub" id="result-count" role="status" aria-atomic="true"></p>' +
    '<div class="card" id="list"></div>';

  const query = document.querySelector('#q');
  const topic = document.querySelector('#topic');
  const status = document.querySelector('#status');
  const list = document.querySelector('#list');
  const count = document.querySelector('#result-count');
  const clear = document.querySelector('#clear-filters');
  query.value = libraryFilters.query;
  topic.value = libraryFilters.topic;
  status.value = libraryFilters.status;
  const entries = lessons.map(([title, concept, task], i) =>
    [title, concept, task, tracks[track(i)]].join(' ').toLowerCase()
  );

  function filter() {
    libraryFilters = { query: query.value, topic: topic.value, status: status.value };
    const terms = query.value.toLowerCase().split(/\s+/).filter(Boolean);
    const matches = ids.filter(i => {
      if (topic.value !== '' && track(i) !== Number(topic.value)) return false;
      if (status.value === 'Completed' && !s.done[i]) return false;
      if (status.value === 'Unfinished' && s.done[i]) return false;
      if (status.value === 'In progress' &&
          (s.done[i] || !hasDraft(i))) return false;
      if (status.value === 'Needs review' && !s.weak[i]) return false;
      return terms.every(term => {
        if (/^#\d+$/.test(term)) return Number(term.slice(1)) === i + 1;
        return entries[i].includes(term);
      });
    });
    list.innerHTML = matches.map(item).join('') || '<p class="pad">No matching exercises.</p>';
    // Keep the live region outside the replaced list and avoid repeat announcements.
    const message = 'Showing ' + matches.length + ' of ' + ids.length + ' exercises';
    if (count.textContent !== message) count.textContent = message;
  }

  function resetFilters() {
    query.value = '';
    topic.value = '';
    status.value = 'All exercises';
    filter();
  }

  clear.onclick = resetFilters;
  query.onkeydown = event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    resetFilters();
  };
  document.querySelector('.filters').oninput = filter;
  filter();
}
function progress(){app.innerHTML='<div class="head"><div><h1>Your progress</h1><p>Review your practice and follow your difficulty progression.</p></div></div><div class="grid"><div class="column"><section class="card pad"><h2>Difficulty progression</h2>'+['Beginner','Intermediate','Advanced'].map(l=>{const a=ids.filter(i=>level(i)===l),n=a.filter(i=>s.done[i]).length;return '<div class="progressrow"><div class="flex"><strong>'+l+'</strong><span>'+n+' / '+a.length+'</span></div><div class="pathbar"><span style="width:'+n/a.length*100+'%"></span></div></div>'}).join('')+'</section><section class="card"><h2 class="pathHead">Completed exercises</h2>'+(ids.filter(i=>s.done[i]).map(item).join('')||'<p class="pad">Your completed exercises will appear here.</p>')+'</section></div><div class="column">'+summary()+weak()+'</div></div>'}
const esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
let worker;
let activeRun;

function disposeWorker() {
  if (activeRun) clearTimeout(activeRun.timer);
  activeRun = null;
  if (worker) worker.terminate();
  worker = null;
}

function bindRunner(i, editor) {
  const button = document.querySelector('#run');
  const output = document.querySelector('#output');
  const label = button.innerHTML;

  function finish(message, discard = false) {
    if (discard) disposeWorker();
    else {
      clearTimeout(activeRun.timer);
      activeRun = null;
    }
    button.innerHTML = label;
    editor.readOnly = false;
    output.textContent = message;
  }

  button.onclick = () => {
    if (activeRun) {
      finish('Execution stopped. Edit your code or run it again.', true);
      return;
    }
    if (!editor.value.trim()) {
      output.textContent = 'Write some Python code first.';
      editor.focus();
      return;
    }

    s.tried[i] = true;
    save();
    document.querySelector('#reveal').disabled = false;
    button.textContent = 'Stop';
    // The result must refer to the code currently shown in the editor.
    editor.readOnly = true;
    output.textContent = 'Starting Python and loading packages… Stop to edit your code.';

    // Ignore callbacks queued before a stop, a retry, or a change of exercise.
    const attempt = {};
    activeRun = attempt;
    function fail(message) {
      if (activeRun === attempt) finish(message, true);
    }
    const startupError = 'Python could not start. Try again or download the exercise to run it locally.';
    try {
      worker ??= new Worker('workers/worker.js');
      worker.onerror = () => fail(startupError);
      worker.onmessageerror = () => fail('Python returned an unreadable result. Run the check again.');
      worker.onmessage = ({ data }) => {
        if (activeRun !== attempt) return;
        if (data.error) return fail(data.msg);
        finish(data.msg);
        if (data.ok) {
          s.done[i] = true;
          s.days[dateKey(new Date())] = true;
          delete s.weak[i];
          if (i < lessons.length - 1) {
            output.insertAdjacentHTML('beforeend', link(i + 1, 'Next exercise', 'back'));
          }
        } else {
          s.weak[i] = true;
        }
        save();
      };
      attempt.timer = setTimeout(() => fail('Execution timed out. Check your code and try again.'), 120000);
      worker.postMessage({ setup: starter(i), code: editor.value, test: lessons[i][7] });
    } catch {
      fail(startupError);
    }
  };
}

function exerciseScript(i, code) {
  const lesson = lessons[i];
  const question = lesson[2].split(/\r?\n/).map(line => '# ' + line).join('\n');
  const answer = code.trim() ? code : '# Write your answer here\nraise SystemExit("Add your answer before running this exercise.")';
  // Python -O removes assert statements, so use an explicit check.
  const check = 'if not (' + lesson[7] + '):\n    raise SystemExit("Try again")\nprint("Correct!")\n';
  return [question, starter(i), answer, check].join('\n\n');
}

function exercise(i){const l=lessons[i];app.innerHTML='<div class="exercise"><a class="back" href="#library">Exercise library</a><div class="meta">'+badge(i)+tracks[track(i)]+' · Exercise '+mono(i+1)+' of '+lessons.length+'</div><h1 style="margin:10px 0">'+l[0]+'</h1><section class="card"><h3>The concept</h3><p>'+l[1]+'</p><h3>Your challenge</h3><p>'+l[2]+'</p><details><summary>View starter data and setup</summary><pre>'+esc(starter(i))+'</pre></details><label for="editor" class="miniLabel">Your Python code</label><textarea id="editor" spellcheck="false" placeholder="# Write your answer here"></textarea><div class="actions"><button class="btn" id="run">'+ic('play')+'Run &amp; check</button><button class="btn light" id="download">Download .py</button></div><div class="result" role="status" id="output"></div></section><section class="card"><h3>Hints</h3><div id="hintBody"></div></section><section class="card"><h3>Step-by-step solution</h3><p>Try the challenge first, then compare your approach.</p><button id="reveal" class="btn light" aria-controls="solution" aria-expanded="false">Reveal solution</button><div id="solution" hidden><ol>'+l[6].split('|').map(t=>'<li>'+t+'</li>').join('')+'</ol><pre>'+esc(l[5])+'</pre></div></section></div>';let ed=document.querySelector('#editor');const reveal=document.querySelector('#reveal');ed.value=s.draft[i]||'';reveal.disabled=!s.tried[i]&&!ed.value.trim();ed.oninput=()=>{s.draft[i]=ed.value;save();reveal.disabled=!s.tried[i]&&!ed.value.trim()};reveal.onclick=()=>{let sol=document.querySelector('#solution');sol.hidden=!sol.hidden;reveal.setAttribute('aria-expanded', String(!sol.hidden));reveal.textContent=sol.hidden?'Reveal solution':'Hide solution';if(!sol.hidden){s.weak[i]=true;s.tried[i]=true;save()}};function hints(focusLatest = false) {
  const n = s.hints[i] || 0;
  document.querySelector('#hintBody').innerHTML = l.slice(3, 3+n).map((v,k) =>
    '<p id="revealed-hint-'+(k+1)+'" tabindex="-1"><strong>Hint '+(k+1)+'.</strong> '+v+'</p>'
  ).join('') + (n < 2 ? '<button class="btn light" id="hint">Show hint '+(n+1)+'</button>' : '');
  if (n < 2) document.querySelector('#hint').onclick = () => {
    s.hints[i] = n+1;
    s.weak[i] = true;
    save();
    hints(true);
  };
  // The clicked button is replaced on each reveal. Focus the new text instead
  // of leaving keyboard users at the top of the page.
  if (focusLatest) document.querySelector('#revealed-hint-'+n).focus();
}
hints();download.onclick=()=>{let u=URL.createObjectURL(new Blob([exerciseScript(i, ed.value)], { type: "text/plain" }));let a=document.createElement('a');a.href=u;a.download='exercise-'+(i+1)+'.py';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
  bindRunner(i, ed);
}
function render(focusHeading = false) {
  disposeWorker();
  const [route, id, ...extra] = location.hash.slice(1).split('/');
  const validExercise = route === 'exercise' && extra.length === 0 &&
    /^\d+$/.test(id) && ids.includes(Number(id));
  const page = validExercise ? 'exercise' :
    ['library', 'progress'].includes(route) ? route : 'practice';
  const section = page === 'exercise' ? 'practice' : page;

  document.querySelector('#nav').innerHTML = [
    ['practice', 'Practice'], ['library', 'Exercise library'], ['progress', 'Progress']
  ].map(([v, t]) => {
    const current = section === v;
    const aria = current ? ' aria-current="' + (page === 'exercise' ? 'location' : 'page') + '"' : '';
    return '<a class="' + (current ? 'active' : '') + '"' + aria +
      ' href="#' + v + '">' + ic(v) + t + '</a>';
  }).join('');

  if (page === 'exercise') exercise(Number(id));
  else if (page === 'library') library();
  else if (page === 'progress') progress();
  else dashboard();

  // Hash navigation replaces the old focused link. Move focus to the new
  // heading so keyboard and screen reader users can resume in the new view.
  if (focusHeading) {
    const heading = document.querySelector('#app h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  scrollTo(0, 0);
}
window.onhashchange = () => render(true);
render();
