/* CDMP practice exams. Plain JavaScript, no build step.
   How it fits together:
     questions.js  holds the questions (TOPICS and QUESTIONS)
     store         saves progress in this browser (localStorage)
     home / sitting / results / progress  each draw one screen into <main id="app"> */
{
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), dlg = $('#dlg');
const BY = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
const LETTERS = 'ABCDE', TAIL = /^(None|All) of these/;
const PASS = 60;

/* ---------- small helpers ---------- */
// h('p.muted', 'text') makes an element. Text is always added as text, never as HTML.
function h(tag, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name);
  if (cls.length) e.className = cls.join(' ');
  for (const k of kids.flat(9)) {
    if (k == null || k === false) continue;
    if (typeof k === 'object' && !k.nodeType) for (const [a, v] of Object.entries(k)) {
      if (a.startsWith('on')) e.addEventListener(a.slice(2), v);
      else if (a === 'checked' || a === 'disabled' || a === 'hidden' || a === 'value') e[a] = v;
      else if (v != null && v !== false) e.setAttribute(a, v);
    } else e.append(k);
  }
  return e;
}
const btn = (label, fn, cls = '', attrs = {}) => h('button.btn' + cls, { type: 'button', onclick: fn, ...attrs }, label);
const pct = (r, n) => n ? Math.round(r / n * 100) : 0;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const clock = s => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60); return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const width = p => ({ style: `width:${p}%` });
let toastT; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2600); }
function draw(...kids) { app.replaceChildren(...kids.flat().filter(Boolean)); window.scrollTo(0, 0); }

/* ---------- saved progress ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('cdmp:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('cdmp:' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('cdmp:' + k); } catch {} }
};
// stats: for each question, how often it was seen, how often right, and whether the last answer was right
let stats = store.get('stats', {}), saved = store.get('saved', []), history = store.get('history', []), S = store.get('session', null);
if (S && (!Array.isArray(S.ids) || !S.ids.every(id => BY[id]))) { S = null; store.del('session'); }
const isMissed = id => stats[id] && !stats[id].last;
function toggleSaved(id) { saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id]; store.set('saved', saved); }

function topicLevels() {
  return TOPICS.map(t => {
    const seen = QUESTIONS.filter(q => q.topic === t.name && stats[q.id]);
    return { ...t, seen: seen.length, total: QUESTIONS.filter(q => q.topic === t.name).length, p: seen.length ? pct(seen.filter(q => stats[q.id].last).length, seen.length) : null };
  });
}
// Your level: accuracy per topic, weighted the way the exam weights topics
function level() {
  const L = topicLevels().filter(t => t.p != null), n = L.reduce((s, t) => s + t.seen, 0), w = L.reduce((s, t) => s + t.weight, 0);
  return n >= 50 && w >= 80 ? Math.round(L.reduce((s, t) => s + t.p * t.weight, 0) / w) : null;
}

/* ---------- choosing questions ---------- */
function mixedPaper() {   // 100 questions in the official topic weighting, least-seen first
  return TOPICS.flatMap(t => shuffle(QUESTIONS.filter(q => q.topic === t.name)).sort((a, b) => (stats[a.id]?.n || 0) - (stats[b.id]?.n || 0)).slice(0, t.weight).map(q => q.id));
}
function begin(title, ids, mode, full = false) {
  if (!ids.length) return toast('No questions match that choice yet.');
  const secs = mode === 'study' ? 0 : Math.round(ids.length * (mode === 'esl' ? 66 : 54));
  const go = () => {
    S = { title, mode, full, ids: shuffle(ids), perm: {}, ans: {}, flag: {}, spent: {}, cur: 0, total: secs, left: secs };
    for (const id of S.ids) {   // mix the options, but keep "All of these" / "None of these" at the end
      const o = BY[id].opts.map((_, i) => i);
      S.perm[id] = [...shuffle(o.filter(i => !TAIL.test(BY[id].opts[i]))), ...o.filter(i => TAIL.test(BY[id].opts[i]))];
    }
    open();
  };
  if (S && Object.keys(S.ans).length) ask('Start something new?', `“${S.title}” is still in progress. Starting again discards it.`, 'Discard and start', go);
  else go();
}
function ask(title, text, yes, fn, no = 'Cancel') {
  dlg.replaceChildren(h('div.stack', h('h2', { id: 'dlg-h' }, title), h('p.muted', text), h('div.row', btn(yes, () => { dlg.close(); fn(); }, '.go'), btn(no, () => dlg.close()))));
  dlg.showModal();
}

/* ---------- home ---------- */
let mode = store.get('mode', 'std');
function home() {
  document.title = 'CDMP practice exams';
  const lv = level(), levels = topicLevels();
  const best = p => { const s = history.filter(x => x.full && x.title === p); return s.length ? Math.max(...s.map(x => pct(x.right, x.n))) : null; };
  const paper = (title, text, ids) => h('div.paper', h('div.stack', h('h3', title), h('p.muted', text), best(title) != null && h('p', h('b', `Best score ${best(title)}%`))), btn(title === 'Mixed paper' ? 'Start mixed paper' : `Start ${title}`, () => begin(title, ids(), mode, true), '.go'));
  const radio = (name, v, label, sub, cur, fn) => h('label.pick', h('input', { type: 'radio', name, value: v, checked: cur === v, onchange: fn }), h('span', label, sub && h('small', sub)));

  let from = 'all', count = 10;
  const topic = h('select', { id: 'topic' }, h('option', { value: '' }, 'All topics'), TOPICS.map(t => h('option', { value: t.name }, t.name)));
  const pool = () => QUESTIONS.filter(q => (!topic.value || q.topic === topic.value) && ({ all: true, missed: isMissed(q.id), saved: saved.includes(q.id), unseen: !stats[q.id], neg: /\bNOT\b|FALSE/.test(q.q) })[from]).map(q => q.id);
  const avail = h('p.muted', { 'aria-live': 'polite' }), start = btn('Start drill', () => begin(topic.value ? `${topic.value} drill` : 'Drill', shuffle(pool()).slice(0, count), 'study'), '.go');
  const upd = () => { const n = pool().length; avail.textContent = n ? `${plural(n, 'question')} available. This drill uses ${Math.min(n, count)}.` : 'No questions match yet.'; start.disabled = !n; };
  topic.addEventListener('change', upd);
  const n = k => QUESTIONS.filter(q => k === 'missed' ? isMissed(q.id) : k === 'saved' ? saved.includes(q.id) : !stats[q.id]).length;

  draw(
    S && h('div.resume', h('div.in', h('p', h('b', S.title), ` · ${Object.keys(S.ans).length} of ${S.ids.length} answered${S.total ? `, ${clock(S.left)} left` : ''}`), h('div.row', btn('Resume', open, '.go'), btn('Discard', () => ask('Discard this attempt?', 'Your answers in it will be lost.', 'Discard', () => { S = null; store.del('session'); home(); }))))),
    h('section.hero', h('div.in',
      h('div.stack', h('h1', lv == null ? 'Practise the CDMP Fundamentals exam' : `You are at ${lv}%. The pass mark is ${PASS}%.`),
        h('p', lv == null ? `${QUESTIONS.length} original questions in the real format: five options, one answer, weighted by topic. Every answer gives the DMBOK2 page.` : 'This weights your latest answer to each question the way the exam weights topics. It is a guide, not a prediction.'),
        h('div.row', btn('10 quick questions', () => begin('Quick 10', shuffle(QUESTIONS).sort((a, b) => (stats[a.id]?.n || 0) - (stats[b.id]?.n || 0)).slice(0, 10).map(q => q.id), 'study'), '.sun'))),
      h('div.map', { 'aria-label': lv == null ? 'Exam weighting by topic' : 'Your accuracy by topic' }, levels.map(t => h('div', h('span', { title: t.name }, t.name), h('i', h('b', width(lv == null ? t.weight / 11 * 100 : t.p || 0))), h('span.num', lv == null ? `${t.weight}%` : t.p == null ? '–' : `${t.p}%`)))))),
    h('section.sec.in.stack', h('h2', 'Sit a full paper'),
      h('fieldset.seg', h('legend', 'Timing'), [['std', '90 minutes', 'Exam conditions'], ['esl', '110 minutes', 'ESL extension'], ['study', 'Untimed', 'Answer shown after each question']].map(([v, a, b]) => radio('mode', v, a, b, mode, () => { mode = v; store.set('mode', v); }))),
      h('div.papers',
        paper('Paper 4', '100 questions in the style of DAMA’s practice exam.', () => QUESTIONS.filter(q => q.paper === '4').map(q => q.id)),
        paper('Paper 5', '100 questions, with close options and wider topic coverage.', () => QUESTIONS.filter(q => q.paper === '5').map(q => q.id)),
        paper('Paper 6', '100 questions on parts of the DMBOK2 the other papers skip.', () => QUESTIONS.filter(q => q.paper === '6').map(q => q.id)),
        paper('Mixed paper', '100 questions drawn from the whole bank. It favours ones you have seen least.', mixedPaper))),
    h('section.sec.in.stack', h('h2', 'Drill a weak spot'),
      h('fieldset.seg', h('legend', 'Questions'), [['all', 'All questions'], ['missed', `Missed (${n('missed')})`], ['unseen', `Not seen yet (${n('unseen')})`], ['saved', `Saved (${n('saved')})`], ['neg', 'NOT and FALSE questions']].map(([v, a]) => radio('from', v, a, '', from, () => { from = v; upd(); }))),
      h('div.row', h('div', h('label.lab', { for: 'topic' }, 'Topic'), topic), h('div', h('label.lab', { for: 'count' }, 'How many'), h('select', { id: 'count', onchange: e => { count = +e.target.value; upd(); } }, [10, 20, 50].map(c => h('option', { value: c }, c))))),
      avail, h('div', start)));
  upd();
}

/* ---------- sitting a paper ---------- */
let endAt = 0, tick = 0, shownAt = 0;
const sitting = () => document.body.classList.contains('sitting');
function bank() {   // record time on this question and time left
  if (!S || !shownAt) return;
  const id = S.ids[S.cur], now = Date.now();
  S.spent[id] = Math.round(((S.spent[id] || 0) + (now - shownAt) / 1000) * 10) / 10; shownAt = now;
  if (S.total) S.left = Math.max(0, (endAt - now) / 1000);
  store.set('session', S);
}
function open() {
  if (location.hash !== '#sit') { location.hash = 'sit'; return; }
  document.body.classList.add('sitting');
  endAt = Date.now() + S.left * 1000; shownAt = Date.now(); store.set('session', S);
  clearInterval(tick); tick = setInterval(() => {   // uses the real clock, so it stays right if the phone sleeps
    if (!S.total) return;
    const left = (endAt - Date.now()) / 1000, c = $('.clock'); if (c) { c.textContent = clock(left); c.classList.toggle('low', left < 300); }
    if (left <= 0) { finish(); toast('Time is up. Your paper was submitted.'); }
  }, 500);
  question();
}
function leave() { bank(); shownAt = 0; clearInterval(tick); document.body.classList.remove('sitting'); }
function go(i) { if (i < 0 || i >= S.ids.length) return; bank(); S.cur = i; store.set('session', S); question(true); }
function choose(i) {
  const id = S.ids[S.cur]; if (S.mode === 'study' && S.ans[id] != null) return;
  S.ans[id] = i; bank(); question(false, true);
}
function flag() { const id = S.ids[S.cur]; if (S.flag[id]) delete S.flag[id]; else S.flag[id] = 1; bank(); question(false, true); }
const cells = close => h('div.grid', S.ids.map((id, i) => h('button.cell' + (S.ans[id] != null ? '.done' : '') + (S.flag[id] ? '.flag' : '') + (i === S.cur ? '.cur' : ''), { type: 'button', 'aria-label': `Question ${i + 1}${S.ans[id] != null ? ', answered' : ''}${S.flag[id] ? ', flagged' : ''}`, 'aria-current': i === S.cur ? 'true' : null, onclick: () => { close && dlg.close(); go(i); } }, i + 1)));
function sheet() { dlg.replaceChildren(h('div.stack', h('div.row.between', h('h2', { id: 'dlg-h' }, 'Answer sheet'), btn('Close', () => dlg.close())), cells(true), h('p.muted.small', 'Tinted: answered. Yellow: flagged.'))); dlg.showModal(); }
const source = q => h('p.small.muted', `DMBOK2 Revised, page ${q.page} (PDF page ${q.page + 3}). ${q.sec}`);
const saveBtn = q => { const b = btn('', () => { toggleSaved(q.id); paint(); }); const paint = () => { const on = saved.includes(q.id); b.textContent = on ? '★ Saved' : '☆ Save'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; paint(); return b; };

function question(focus = false, keep = false) {
  const id = S.ids[S.cur], q = BY[id], pick = S.ans[id], done = Object.keys(S.ans).length, N = S.ids.length, last = S.cur === N - 1;
  const show = S.mode === 'study' && pick != null, y = window.scrollY, was = document.activeElement?.dataset?.k;
  document.title = `Question ${S.cur + 1} of ${N}`;
  // pace: compare time used with questions answered
  let pace = '';
  if (S.total && done >= 5) { const ahead = done * S.total / N - (S.total - (endAt - Date.now()) / 1000); pace = Math.abs(ahead) < 60 ? ' · on pace' : ` · ${Math.round(Math.abs(ahead) / 60)} min ${ahead > 0 ? 'ahead' : 'behind'}`; }
  draw(
    h('div.bar', h('div.in', h('div', h('div.clock', S.total ? clock((endAt - Date.now()) / 1000) : S.title), h('div.small.num', `${done} of ${N} answered${pace}`)), h('div.row', btn('Exit', () => { leave(); location.hash = 'home'; }), btn('Submit', submit, '.sun'))), h('div.prog', h('b', width(done / N * 100)))),
    h('div.in.sit',
      h('section.stack',
        h('p.muted.num', `Question ${S.cur + 1} of ${N}`, S.mode === 'study' ? ` · ${q.topic}` : ''),
        h('h1.stem', { tabindex: -1, id: 'stem' }, q.q),
        h('div.opts', { role: 'radiogroup', 'aria-labelledby': 'stem' }, S.perm[id].map((o, i) => h('button.opt' + (show && o === q.a ? '.yes' : show && o === pick ? '.no' : ''), { type: 'button', role: 'radio', 'data-k': 'o' + i, 'aria-checked': pick === o ? 'true' : 'false', disabled: show, onclick: () => choose(o) }, h('b', LETTERS[i]), h('span', q.opts[o])))),
        show && h('div.why', { role: 'status' }, h('b', pick === q.a ? 'Correct' : `Not quite. The answer is ${LETTERS[S.perm[id].indexOf(q.a)]}.`), h('p', q.why), source(q), h('div', saveBtn(q)))),
      h('aside.side.stack', h('h2', 'Answer sheet'), cells(), h('p.muted.small', 'Tinted: answered. Yellow: flagged. Keys: A–E answer, ← → move, F flag.'))),
    h('div.dock', h('div.in', btn('←', () => go(S.cur - 1), '', { 'aria-label': 'Previous question', disabled: !S.cur }), btn('Flag', flag, S.flag[id] ? '.on' : '', { 'aria-pressed': !!S.flag[id], 'data-k': 'flag' }), btn('Sheet', sheet), last ? btn('Finish', submit, '.go') : btn('Next', () => go(S.cur + 1), '.go', { 'data-k': 'next' }))));
  if (keep) { window.scrollTo(0, y); (show ? $('[data-k=next]') : $(`[data-k="${was}"]`))?.focus({ preventScroll: true }); if (show) $('.why').scrollIntoView({ block: 'nearest' }); }
  else if (focus) $('#stem').focus({ preventScroll: true });
}
function submit() {
  bank(); const blank = S.ids.length - Object.keys(S.ans).length, fl = Object.keys(S.flag).length;
  ask('Submit your answers?', `${blank ? `${plural(blank, 'question')} still blank, which will be marked wrong.` : 'Every question is answered.'}${fl ? ` ${fl} flagged for review.` : ''}`, 'Submit', finish, 'Keep working');
}
function finish() {
  if (dlg.open) dlg.close(); leave();
  const topics = {}; let right = 0;
  for (const id of S.ids) {
    const q = BY[id], ok = S.ans[id] === q.a; if (ok) right++;
    (topics[q.topic] ??= [0, 0])[1]++; if (ok) topics[q.topic][0]++;
    if (S.ans[id] != null) { const s = stats[id] ??= { n: 0, r: 0 }; s.n++; if (ok) s.r++; s.last = ok; }
  }
  const rec = { t: Date.now(), title: S.title, mode: S.mode, full: S.full, n: S.ids.length, right, secs: Math.round(S.total ? S.total - S.left : Object.values(S.spent).reduce((a, b) => a + b, 0)), topics };
  history = [rec, ...history].slice(0, 100);
  const ok = store.set('stats', stats) && store.set('history', history);
  store.set('result', { ...rec, S }); store.del('session'); S = null; filter = 'missed'; rtopic = '';
  location.hash = 'result'; if (!ok) toast('This browser is not letting the app save progress.');
}

/* ---------- results ---------- */
let filter = 'missed', rtopic = '';
function results() {
  const R = store.get('result', null); if (!R || !R.S.ids.every(id => BY[id])) { location.hash = 'home'; return; }
  document.title = 'Your result';
  const p = pct(R.right, R.n), s = R.S, big = R.n >= 50;
  const verdict = !big ? `${R.right} of ${R.n} correct` : p >= 80 ? 'Master-level score' : p >= 70 ? 'Practitioner-level score' : p >= 60 ? 'You passed at Associate level' : `${Math.ceil(R.n * .6) - R.right} more correct answers would pass`;
  const missed = s.ids.filter(id => s.ans[id] !== BY[id].a), T = TOPICS.filter(t => R.topics[t.name]);
  const weak = T.filter(t => pct(...R.topics[t.name]) < PASS).sort((a, b) => b.weight - a.weight);
  const list = h('div'), controls = h('div.row');
  const paint = () => {
    controls.replaceChildren(...[['missed', `Missed (${missed.length})`], ['flag', `Flagged (${Object.keys(s.flag).length})`], ['all', `All (${R.n})`]].map(([k, t]) => btn(t, () => { filter = k; paint(); }, filter === k ? '.go' : '', { 'aria-pressed': filter === k })),
      h('select', { 'aria-label': 'Filter by topic', onchange: e => { rtopic = e.target.value; paint(); } }, h('option', { value: '' }, 'All topics'), T.map(t => h('option', { value: t.name, ...(rtopic === t.name ? { selected: '' } : {}) }, t.name))));
    const ids = s.ids.filter(id => (filter === 'all' || (filter === 'flag' ? s.flag[id] : s.ans[id] !== BY[id].a)) && (!rtopic || BY[id].topic === rtopic));
    list.replaceChildren(...(ids.length ? ids.map(id => {
      const q = BY[id], a = s.ans[id], ok = a === q.a;
      return h('article.rev', h('div.row.between', h('p.small.muted.num', `Question ${s.ids.indexOf(id) + 1} · ${q.topic} · ${Math.round(s.spent[id] || 0)} sec`), h('span.tag' + (ok ? '.ok' : '.x'), ok ? 'Correct' : a == null ? 'Not answered' : 'Incorrect')),
        h('h3', q.q), h('div.opts', s.perm[id].map((o, i) => h('div.opt' + (o === q.a ? '.yes' : o === a ? '.no' : ''), h('b', LETTERS[i]), h('span', q.opts[o], o === q.a ? ' (right answer)' : o === a ? ' (your answer)' : '')))),
        h('div.why', h('p', q.why), source(q), h('div', saveBtn(q))));
    }) : [h('p.muted', { style: 'padding-block:20px' }, 'Nothing to show here.')]));
  };
  paint();
  draw(
    h('section.hero', h('div.in.score', { style: 'grid-template-columns:' }, h('div.big.num', `${p}%`), h('div.stack', h('h1', verdict), h('p', `${R.title}. ${R.right} of ${R.n} correct in ${clock(R.secs)}, about ${Math.round(R.secs / R.n)} seconds a question. The exam allows 54, or 66 with ESL.`), big && h('div.scale', { 'aria-hidden': 'true' }, h('b', width(p)), [60, 70, 80].map(m => h('span', { style: `left:${m}%` }, h('em', m)))), h('div.row', missed.length > 0 && btn(`Retry the ${missed.length} missed`, () => begin('Missed questions', missed, 'study'), '.sun'), btn('Home', () => { location.hash = 'home'; }))))),
    h('section.sec.in.stack', h('h2', 'Score by topic'), h('p.muted', weak.length ? `Reread first: ${weak.slice(0, 3).map(t => `chapter ${t.ch} (${t.name})`).join(', ')}.` : 'No topic fell below 60%.'), h('div.bars.cols', T.map(t => { const [r, n] = R.topics[t.name], x = pct(r, n); return h('div' + (x < PASS ? '.weak' : ''), h('span', t.name), h('span.num', `${r} of ${n}`), h('i', h('b', width(x)))); }))),
    h('section.sec.in.stack', h('h2', 'Review answers'), controls, list));
}

/* ---------- progress ---------- */
function progress() {
  document.title = 'Your progress';
  const seen = Object.keys(stats).filter(id => BY[id]), lv = level(), full = history.filter(x => x.n >= 50).slice(0, 12).reverse();
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: restore });
  draw(
    h('section.hero', h('div.in', h('div.stack', h('h1', lv == null ? 'Answer 50 questions to see your level' : `Your level is ${lv}%`), h('p', lv == null ? `You have answered ${seen.length} so far. Spread them across topics, or sit a full paper.` : 'Based on your latest answer to each question, weighted like the exam.')),
      h('div.facts', h('div', h('b.num', `${seen.length}/${QUESTIONS.length}`), 'questions seen'), h('div', h('b.num', seen.filter(isMissed).length), 'to revisit'), h('div', h('b.num', history.length), 'attempts')))),
    h('section.sec.in.stack', h('h2', 'Accuracy by topic'), h('div.bars.cols', topicLevels().map(t => h('div' + (t.p != null && t.p < PASS ? '.weak' : ''), h('span', t.name), h('span.num.muted', t.p == null ? 'not started' : `${t.p}% · ${t.seen} of ${t.total} seen`), h('i', h('b', width(t.p || 0))))))),
    full.length > 0 && h('section.sec.in.stack', h('h2', 'Longer attempts, oldest to newest'), h('div.trend', full.map(x => { const p = pct(x.right, x.n); return h('div' + (p < PASS ? '.low' : ''), { title: `${x.title}, ${new Date(x.t).toLocaleDateString()}` }, `${p}%`, h('i', { style: `height:${Math.max(3, p * .8)}%` })); })), h('p.muted.small', 'Red bars are below the 60% pass mark.')),
    h('section.sec.in.stack', h('h2', 'Recent attempts'), history.length ? h('ul.hist', history.slice(0, 15).map(x => h('li', h('span', x.title, h('span.muted.small', ` · ${new Date(x.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`)), h('b.num', `${x.right}/${x.n}`)))) : h('p.muted', 'Nothing yet.')),
    h('section.sec.in.stack', h('h2', 'Back up your progress'), h('p.muted', 'Progress is saved only in this browser. Download a backup to move it to another phone or computer.'),
      h('div.row', btn('Download backup', backup), btn('Restore backup', () => file.click()), btn('Clear everything', () => ask('Clear all progress?', 'This removes your scores, saved questions and any attempt in progress from this browser. It cannot be undone.', 'Clear everything', () => { ['stats', 'saved', 'history', 'session', 'result'].forEach(store.del); stats = {}; saved = []; history = []; S = null; progress(); toast('Progress cleared.'); })), file)));
}
function backup() {
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'cdmp-practice', v: 1, stats, saved, history })], { type: 'application/json' })), download: 'cdmp-progress.json' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(e) {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (d.app !== 'cdmp-practice' || !Array.isArray(d.history) || !Array.isArray(d.saved) || typeof d.stats !== 'object') throw 0;
    ask('Restore this backup?', `It holds ${plural(d.history.length, 'attempt')}. It replaces the progress in this browser.`, 'Restore', () => {
      stats = d.stats || {}; saved = d.saved.filter(id => BY[id]); history = d.history; store.set('stats', stats); store.set('saved', saved); store.set('history', history); progress(); toast('Backup restored.');
    });
  } catch { toast('That file is not a backup from this app.'); }
  e.target.value = '';
}

/* ---------- moving between screens ---------- */
function route() {
  const v = location.hash.slice(1) || 'home';
  if (dlg.open) dlg.close();
  if (v !== 'sit' && sitting()) leave();
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'sit' && S) open(); else if (v === 'result') results(); else if (v === 'progress') progress(); else home();
}
addEventListener('hashchange', route);
addEventListener('pagehide', () => sitting() && bank());
document.addEventListener('visibilitychange', () => { if (sitting() && S) { if (document.hidden) bank(); else shownAt = Date.now(); } });
document.addEventListener('keydown', e => {
  if (!sitting() || dlg.open || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), i = LETTERS.toLowerCase().indexOf(k);
  if (k.length === 1 && i > -1) { const o = S.perm[S.ids[S.cur]][i]; if (o != null) choose(o); }
  else if (k === 'arrowright') go(S.cur + 1); else if (k === 'arrowleft') go(S.cur - 1); else if (k === 'f') flag(); else return;
  e.preventDefault();
});
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
