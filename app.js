/* CDMP practice exams. Plain JavaScript, no build step.
   How it fits together:
     questions, mock-questions, lessons and mock-d  hold the question bank
     pattern-cases / patterns  compare clues and track unscored case practice
     concept-links / concept-map  connect the pattern lessons and trace workplace cases
     book-guide / coverage  track section checks independently of exam results
     study-engine / tutor  provide offline lookup, local AI and attempt review
     store         saves progress in this browser (localStorage)
     home / sitting / results / progress  each draw one screen into <main id="app"> */
{
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app'), dlg = $('#dlg');
const BY = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
const LETTERS = 'ABCDE', TAIL = /^(None|All) of these/;
const PASS = 60;
const MOCKS = QUESTIONS.filter(q => q.mock);
const timed = s => s && s.mode !== 'study';
const remaining = s => timed(s) ? Math.max(0, (s.deadline - Date.now()) / 1000) : 0;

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
// Migrate a saved attempt from the earlier pauseable version once.
if (timed(S) && !Number.isFinite(S.deadline)) {
  S.deadline = Date.now() + Math.max(0, S.left || 0) * 1000;
  store.set('session', S);
}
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
// Largest-remainder allocation preserves the exact official 100-question blueprint
// and approximates it for a shorter practice session.
function weightedPaper(n = 100, pool = QUESTIONS.filter(q => !q.guide)) {
  const quotas = TOPICS.map(t => ({ ...t, count: Math.floor(t.weight * n / 100), fraction: t.weight * n % 100 }));
  let spare = n - quotas.reduce((sum, t) => sum + t.count, 0);
  for (const t of shuffle(quotas).sort((a, b) => b.fraction - a.fraction)) if (spare > 0) { t.count++; spare--; }
  return quotas.flatMap(t => shuffle(pool.filter(q => q.topic === t.name))
    .sort((a, b) => (stats[a.id]?.n || 0) - (stats[b.id]?.n || 0))
    .slice(0, t.count).map(q => q.id));
}
function begin(title, ids, mode, full = false) {
  if (!ids.length) return toast('No questions match that choice yet.');
  const secs = mode === 'study' ? 0 : Math.round(ids.length * (mode === 'esl' ? 66 : 54));
  const go = () => {
    S = { title, mode, full, ids: shuffle(ids), perm: {}, ans: {}, flag: {}, spent: {}, cur: 0, total: secs, left: secs, deadline: secs ? Date.now() + secs * 1000 : null };
    for (const id of S.ids) {   // mix the options, but keep "All of these" / "None of these" at the end
      const o = BY[id].opts.map((_, i) => i);
      S.perm[id] = [...shuffle(o.filter(i => !TAIL.test(BY[id].opts[i]))), ...o.filter(i => TAIL.test(BY[id].opts[i]))];
    }
    store.set('session', S);
    open();
  };
  const ready = () => {
    if (mode === 'study') return go();
    dlg.replaceChildren(h('div.stack', h('h2', { id: 'dlg-h' }, 'Before you begin'),
      h('p', `${title} · ${ids.length} questions · ${Math.round(secs / 60)} minutes`),
      h('ul.rules',
        h('li', 'Choose the single best answer. You may change answers, skip questions and flag them before submitting.'),
        h('li', 'The countdown begins when you start. Leaving the page, closing the browser or resuming later does not pause it.'),
        h('li', 'Unanswered questions receive no credit. Explanations are hidden until submission.'),
        h('li', 'Practise open-book with one permitted DMBOK2 or notes reference. No web searches or AI during the sitting.')),
      h('p.small.muted', 'Independent simulation; not an official or proctored exam. ', h('a', { href: 'https://cdmp.info/academic-integrity-policy/exam-conditions/', target: '_blank', rel: 'noopener noreferrer' }, 'Official exam conditions')),
      h('div.row', btn('Start timer', () => { dlg.close(); go(); }, '.go'), btn('Cancel', () => dlg.close()))));
    dlg.showModal();
  };
  if (S) ask('Start something new?', `“${S.title}” is still in progress. Starting again discards it.`, 'Continue', ready);
  else ready();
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
  const best = p => { const s = history.filter(x => x.full && x.mode !== 'study' && x.title === p); return s.length ? Math.max(...s.map(x => pct(x.right, x.n))) : null; };
  const paper = (title, text, ids, full = true, cls = '') => h('div.paper' + cls, h('div.stack', h('h3', title), h('p.muted', text), best(title) != null && h('p', h('b', `Best timed score ${best(title)}%`))), btn(`Start ${title}`, () => begin(title, ids(), mode, full), '.go'));
  const radio = (name, v, label, sub, cur, fn) => h('label.pick', h('input', { type: 'radio', name, value: v, checked: cur === v, onchange: fn }), h('span', label, sub && h('small', sub)));

  let from = 'all', count = 10;
  const topic = h('select', { id: 'topic' }, h('option', { value: '' }, 'All topics'), TOPICS.map(t => h('option', { value: t.name }, t.name)));
  const pool = () => QUESTIONS.filter(q => (!topic.value || q.topic === topic.value) && ({ all: true, missed: isMissed(q.id), saved: saved.includes(q.id), unseen: !stats[q.id], neg: /\bNOT\b|FALSE/.test(q.q) })[from]).map(q => q.id);
  const avail = h('p.muted', { 'aria-live': 'polite' }), start = btn('Start drill', () => begin(topic.value ? `${topic.value} drill` : 'Drill', shuffle(pool()).slice(0, count), 'study'), '.go');
  const upd = () => { const n = pool().length; avail.textContent = n ? `${plural(n, 'question')} available. This drill uses ${Math.min(n, count)}.` : 'No questions match yet.'; start.disabled = !n; };
  topic.addEventListener('change', upd);
  const n = k => QUESTIONS.filter(q => k === 'missed' ? isMissed(q.id) : k === 'saved' ? saved.includes(q.id) : !stats[q.id]).length;

  draw(
    S && h('div.resume', h('div.in', h('p', h('b', S.title), ` · ${Object.keys(S.ans).length} of ${S.ids.length} answered`, S.total ? h('span.resume-time', `, ${clock(remaining(S))} left (timer running)`) : null), h('div.row', btn('Resume', open, '.go'), btn('Discard', () => ask('Discard this attempt?', 'Your answers in it will be lost.', 'Discard', () => { S = null; store.del('session'); home(); }))))),
    h('section.hero', h('div.in',
      h('div.stack', h('h1', 'CDMP Fundamentals exam preparation'),
        h('p', `${QUESTIONS.length} independent questions across 14 topics. Sit a timed paper or learn one question at a time with the study tutor.`),
        lv != null && h('p', `Your weighted study accuracy: ${lv}% (not a prediction of your exam score).`),
        h('div.row', tutor.guidedButton(), h('a.btn', {href:'#patterns'}, 'Learn by patterns'), btn('10 quick questions', () => begin('Quick 10', shuffle(QUESTIONS).sort((a, b) => (stats[a.id]?.n || 0) - (stats[b.id]?.n || 0)).slice(0, 10).map(q => q.id), 'study')))),
      h('div.map', { 'aria-label': lv == null ? 'Exam weighting by topic' : 'Your accuracy by topic' }, levels.map(t => h('div', h('span', { title: t.name }, t.name), h('i', h('b', width(lv == null ? t.weight / 11 * 100 : t.p || 0))), h('span.num', lv == null ? `${t.weight}%` : t.p == null ? '–' : `${t.p}%`)))))),
    h('section.in.lesson-invite',
      h('div', h('h2', 'Guided mock C · 100 untimed questions'),
        h('p.muted', 'Compare your choice with the best answer, explore an example and find the relevant DMBOK pages. You can also review a completed paper.')),
      h('div.row', h('a.btn', {href:'#book'}, 'Book coverage'), h('a.btn', {href:'#patterns/map'}, 'Concept map'), h('a.btn.go', {href:'#tutor'}, 'Open study tutor →'))),
    h('section.sec.in.stack', { id: 'mock-d' }, h('div.row.between', h('h2', 'Exam simulation'), h('a.small', { href: 'https://cdmp.info/about/', target: '_blank', rel: 'noopener noreferrer' }, 'Official exam blueprint ↗')),
      h('p.muted', 'Full mocks: 100 questions across all 14 topics. Choose one answer per question. Timed mode never pauses and reveals results only after submission.'),
      h('fieldset.seg', h('legend', 'Mode'), [['std', 'Standard · 90 min', 'Strict countdown for full paper'], ['esl', 'ESL · 110 min', 'For eligible non-native English speakers'], ['study', 'Untimed study', 'Feedback after each answer']].map(([v, a, b]) => radio('mode', v, a, b, mode, () => { mode = v; store.set('mode', v); }))),
      h('div.papers.simulations',
        h('article.paper.featured.scenario-paper',
          h('div.stack', h('div.row', h('h3', 'Mock D'), h('span.case-label', 'Workplace scenarios')),
            h('p.muted', '90 short cases and 10 concept checks. Resolve conflicting definitions, spot double counting and decide what to do next.'),
            best('Mock D') != null && h('p', h('b', `Best timed score ${best('Mock D')}%`))),
          btn('Start Mock D', () => begin('Mock D', MOCKS.filter(q => q.paper === 'D').map(q => q.id), mode, true), '.go')),
        paper('Fresh mixed mock', '100 questions drawn from Mocks A, B and D, weighted by topic and favouring those seen least.', () => weightedPaper(100, MOCKS)),
        paper('Mock A', '100 original questions emphasising application and core concepts.', () => MOCKS.filter(q => q.paper === 'A').map(q => q.id)),
        paper('Mock B', '100 different questions with nuanced scenarios and close alternatives.', () => MOCKS.filter(q => q.paper === 'B').map(q => q.id)),
        paper('40-question mini mock', 'A shorter independent practice session: approximately weighted by topic, with 36 min standard or 44 min ESL.', () => weightedPaper(40, MOCKS), false))),
    h('section.sec.in.stack', h('h2', 'Additional practice papers'),
      h('p.muted', 'The original papers remain available for wider coverage and textbook recall. The mixed paper draws from all six exam papers and extra practice questions.'),
      h('div.papers',
        paper('Paper 4', '100 questions with textbook references.', () => QUESTIONS.filter(q => q.paper === '4').map(q => q.id)),
        paper('Paper 5', '100 questions with close options and wider topic coverage.', () => QUESTIONS.filter(q => q.paper === '5').map(q => q.id)),
        paper('Paper 6', '100 questions for further DMBOK2 revision.', () => QUESTIONS.filter(q => q.paper === '6').map(q => q.id)),
        paper('Mixed paper', '100 of the 630 questions outside guided mock C, favouring those seen least.', () => weightedPaper()))),
    h('section.sec.in.stack', h('h2', 'Drill a weak spot'),
      h('fieldset.seg', h('legend', 'Questions'), [['all', 'All questions'], ['missed', `Missed (${n('missed')})`], ['unseen', `Not seen yet (${n('unseen')})`], ['saved', `Saved (${n('saved')})`], ['neg', 'NOT and FALSE questions']].map(([v, a]) => radio('from', v, a, '', from, () => { from = v; upd(); }))),
      h('div.row', h('div', h('label.lab', { for: 'topic' }, 'Topic'), topic), h('div', h('label.lab', { for: 'count' }, 'How many'), h('select', { id: 'count', onchange: e => { count = +e.target.value; upd(); } }, [10, 20, 50].map(c => h('option', { value: c }, c))))),
      avail, h('div', start)));
  upd();
}

/* ---------- sitting a paper ---------- */
let endAt = 0, shownAt = 0;
const sitting = () => document.body.classList.contains('sitting');
function bank() {   // record time on this question and time left
  if (!S || !shownAt) return;
  const id = S.ids[S.cur], now = timed(S) ? Math.min(Date.now(), S.deadline) : Date.now();
  S.spent[id] = Math.round(((S.spent[id] || 0) + Math.max(0, now - shownAt) / 1000) * 10) / 10; shownAt = now;
  if (timed(S)) S.left = remaining(S);
  store.set('session', S);
}
function open() {
  if (checkDeadline() || !S) return;
  if (location.hash !== '#sit') { location.hash = 'sit'; return; }
  document.body.classList.add('sitting');
  endAt = S.deadline || 0;
  shownAt = Date.now(); store.set('session', S);
  question();
}
function leave() { bank(); shownAt = 0; document.body.classList.remove('sitting'); }
function checkDeadline() {
  if (!timed(S)) return false;
  const left = remaining(S), c = $('.clock'), resume = $('.resume-time');
  if (c) { c.textContent = clock(left); c.classList.toggle('low', left < 300); }
  if (resume) resume.textContent = `, ${clock(left)} left (timer running)`;
  if (left <= 0) { finish(true); toast('Time is up. Your paper was submitted.'); return true; }
  return false;
}
function go(i) { if (!S || checkDeadline() || i < 0 || i >= S.ids.length) return; bank(); S.cur = i; store.set('session', S); question(true); }
function choose(i) {
  if (!S || checkDeadline()) return;
  const id = S.ids[S.cur]; if (S.mode === 'study' && S.ans[id] != null) return;
  S.ans[id] = i; bank(); question(false, true);
}
function clearAnswer() {
  if (!S || checkDeadline() || S.mode === 'study') return;
  delete S.ans[S.ids[S.cur]]; bank(); question(false, true);
}
function flag() { if (!S || checkDeadline()) return; const id = S.ids[S.cur]; if (S.flag[id]) delete S.flag[id]; else S.flag[id] = 1; bank(); question(false, true); }
const cells = (close, filter = 'all') => h('div.grid', S.ids.map((id, i) => {
  const answered = S.ans[id] != null, flagged = !!S.flag[id];
  if (filter === 'blank' && answered || filter === 'flag' && !flagged) return null;
  return h('button.cell' + (answered ? '.done' : '') + (flagged ? '.flag' : '') + (i === S.cur ? '.cur' : ''),
    { type: 'button', 'aria-label': `Question ${i + 1}${answered ? ', answered' : ', unanswered'}${flagged ? ', flagged' : ''}`, 'aria-current': i === S.cur ? 'true' : null, onclick: () => { if (close) dlg.close(); go(i); } }, i + 1, flagged ? ' ⚑' : '');
}));
function sheet(filter = 'all') {
  if (!S || checkDeadline()) return;
  const done = Object.keys(S.ans).length, blank = S.ids.length - done, flagged = Object.keys(S.flag).length;
  dlg.replaceChildren(h('div.stack', h('div.row.between', h('h2', { id: 'dlg-h' }, 'Review your answers'), btn('Close', () => dlg.close())),
    h('p.muted', `${done}/${S.ids.length} answered · ${blank} blank · ${flagged} flagged`),
    h('div.row', [['all', 'All'], ['blank', `Unanswered (${blank})`], ['flag', `Flagged (${flagged})`]].map(([k, label]) => btn(label, () => sheet(k), k === filter ? '.go' : '', { 'aria-pressed': k === filter }))),
    (filter === 'blank' && !blank || filter === 'flag' && !flagged) ? h('p.muted', 'No questions match this filter.') : cells(true, filter),
    h('p.muted.small', 'Tinted: answered. Yellow or ⚑: flagged. Select a number to return to that question.'),
    h('div.row', btn('Continue exam', () => dlg.close()), btn('Submit exam', () => { dlg.close(); submit(); }, '.go'))));
  if (!dlg.open) dlg.showModal();
}
const source = q => h('p.small.muted', 'DAMA-DMBOK2 Revised · ' + StudyEngine.formatRef(StudyEngine.references(q)[0]));
const saveBtn = q => { const b = btn('', () => { toggleSaved(q.id); paint(); }); const paint = () => { const on = saved.includes(q.id); b.textContent = on ? '★ Saved' : '☆ Save'; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }; paint(); return b; };

const tutor = createTutor({ h, btn, draw, store, toast, BY, shuffle, begin, timedAttempt: () => timed(S), guidedAttempt: () => S?.title==='Guided mock C', resume: open, saveBtn,
  bookHelp:q=>coverage.help(q), gapPlan:()=>coverage.plan(), gapCard:()=>coverage.summary('tutor'),
  patternHelp: (q,choice,r) => patterns.inTutor(q,choice,r) });
const patterns = createPatterns({h, btn, draw, store, toast, shuffle, dlg, tutor, BY, session: () => S, resume: open});

const coverage=createCoverage({h,btn,draw,toast,shuffle,store,tutor,patterns,begin,stats:()=>stats,session:()=>S,resume:open});

function question(focus = false, keep = false) {
  tutor.cancel();
  const id = S.ids[S.cur], q = BY[id], pick = S.ans[id], done = Object.keys(S.ans).length, N = S.ids.length, last = S.cur === N - 1;
  const show = S.mode === 'study' && pick != null, y = window.scrollY, was = document.activeElement?.dataset?.k;
  document.title = `Question ${S.cur + 1} of ${N}`;
  // pace: compare time used with questions answered
  let pace = '';
  if (S.total && done >= 5) { const ahead = done * S.total / N - (S.total - (endAt - Date.now()) / 1000); pace = Math.abs(ahead) < 60 ? ' · on pace' : ` · ${Math.round(Math.abs(ahead) / 60)} min ${ahead > 0 ? 'ahead' : 'behind'}`; }
  draw(
    h('div.bar', h('div.in', h('div', h('div.clock', S.total ? clock((endAt - Date.now()) / 1000) : S.title), h('div.small.num', `${done} of ${N} answered${pace}`)), h('div.row', btn('Exit', () => {
      const exit = () => { if (!S || checkDeadline()) return; leave(); location.hash = 'home'; };
      if (timed(S)) ask('Leave this attempt?', 'The timer will keep running. You can resume before time expires, but the clock cannot be paused.', 'Leave', exit, 'Stay');
      else exit();
    }), btn('Review', () => sheet(), '.sun'))), h('div.prog', h('b', width(done / N * 100)))),
    h('div.in.sit' + (show ? '.study-answer' : ''),
      h('section.stack',
        h('p.muted.num', `Question ${S.cur + 1} of ${N}`, S.mode === 'study' ? ` · ${q.topic}` : ''),
        h('p.small.muted', S.mode !== 'study' ? 'Select one best answer.' : show ? 'Answer recorded. Review the explanation or continue.' : 'Choose one answer to see the tutor’s explanation. Your first choice is final.'),
        h('h1.stem', { tabindex: -1, id: 'stem' }, q.q),
        h('div.opts', { role: 'radiogroup', 'aria-labelledby': 'stem' }, S.perm[id].map((o, i) => h('button.opt' + (show && o === q.a ? '.yes' : show && o === pick ? '.no' : ''), { type: 'button', role: 'radio', 'data-k': 'o' + i, 'aria-checked': pick === o ? 'true' : 'false', disabled: show, onclick: () => choose(o) }, h('b', LETTERS[i]), h('span', q.opts[o])))),
        timed(S) && pick != null && h('div', btn('Clear selection', clearAnswer, '.quiet')),
        show && h('div', saveBtn(q))),
      show ? h('section.feedback', {id:'feedback', tabindex:-1, 'aria-label':'Answer explanation'}, tutor.panel(q,S)) :
      h('aside.side.stack', h('h2', 'Answer sheet'), cells(), h('p.muted.small', 'Tinted: answered. Yellow: flagged. Keys: A–E answer, ← → move, F flag.'))),
    h('div.dock', h('div.in', btn('←', () => go(S.cur - 1), '', { 'aria-label': 'Previous question', disabled: !S.cur }), btn('Flag', flag, S.flag[id] ? '.on' : '', { 'aria-pressed': !!S.flag[id], 'data-k': 'flag' }), btn('Sheet', () => sheet()), last ? btn('Review & finish', () => sheet(), '.go') : btn('Next', () => go(S.cur + 1), '.go', { 'data-k': 'next' }))));
  if (keep) {
    window.scrollTo(0, y);
    const target = show && was !== 'flag' ? $('#feedback') : $(`[data-k="${was}"]`);
    target?.focus({ preventScroll: true });
    if (show && was !== 'flag') target?.scrollIntoView({block:'start'});
  }
  else if (focus) $('#stem').focus({ preventScroll: true });
}
function submit() {
  if (!S || checkDeadline()) return;
  bank(); const blank = S.ids.length - Object.keys(S.ans).length, fl = Object.keys(S.flag).length;
  ask('Submit your answers?', `${blank ? `${plural(blank, 'question')} still blank, which will be marked wrong.` : 'Every question is answered.'}${fl ? ` ${fl} flagged for review.` : ''}`, 'Submit', finish, 'Keep working');
}
function finish(timedOut = false) {
  if (!S) return;
  if (dlg.open) dlg.close(); leave();
  if (timed(S)) S.left = remaining(S);
  if (timedOut) S.left = 0;
  const topics = {}; let right = 0;
  for (const id of S.ids) {
    const q = BY[id], ok = S.ans[id] === q.a; if (ok) right++;
    (topics[q.topic] ??= [0, 0])[1]++; if (ok) topics[q.topic][0]++;
    if (S.ans[id] != null) { const s = stats[id] ??= { n: 0, r: 0 }; s.n++; if (ok) s.r++; s.last = ok; }
  }
  const rec = { t: Date.now(), title: S.title, mode: S.mode, full: S.full, n: S.ids.length, right, answered: Object.keys(S.ans).length, timedOut, secs: Math.round(S.total ? S.total - S.left : Object.values(S.spent).reduce((a, b) => a + b, 0)), topics };
  history = [rec, ...history].slice(0, 100);
  const ok = store.set('stats', stats) && store.set('history', history);
  tutor.remember({ ...rec, S });
  store.set('result', { ...rec, S }); store.del('session'); S = null; filter = 'missed'; rtopic = '';
  if (location.hash === '#result') results(); else location.hash = 'result'; if (!ok) toast('This browser is not letting the app save progress.');
}

/* ---------- results ---------- */
let filter = 'missed', rtopic = '';
function results() {
  if(timed(S)) { location.hash='sit'; return; }
  const R = tutor.reviews()[0] || store.get('result', null); if (!tutor.valid(R)) { location.hash = 'home'; return; }
  document.title = 'Your result';
  const p = pct(R.right, R.n), s = R.S, big = R.full && R.n === 100 && R.mode !== 'study';
  const raw = R.right / R.n * 100, answered = R.answered ?? Object.keys(s.ans).length;
  const verdict = !big ? `${R.right} of ${R.n} correct` : raw >= 80 ? 'Reached the Master exam benchmark' : raw >= 70 ? 'Reached the Practitioner exam benchmark' : raw >= 60 ? 'Reached the Associate exam benchmark' : `${Math.ceil(R.n * .6) - R.right} more correct answers to reach 60%`;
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
        h('div.why', h('p', q.why), source(q), h('div.row', tutor.reviewLink(R,id,'Ask tutor'), saveBtn(q))));
    }) : [h('p.muted', { style: 'padding-block:20px' }, 'Nothing to show here.')]));
  };
  paint();
  draw(
    h('section.hero', h('div.in.score', { style: 'grid-template-columns:' }, h('div.big.num', `${p}%`), h('div.stack', h('h1', verdict), h('p', `${R.title} · ${R.timedOut ? 'Time expired · ' : ''}${R.right} correct, ${answered - R.right} incorrect, ${R.n - answered} unanswered · ${clock(R.secs)} elapsed.`),
      big && h('p.small', 'Benchmarks: 60% Associate, 70% Practitioner, 80% Master. Practitioner and Master also require specialist exams; Master has experience requirements. This is a practice score, not certification.'),
      !big && h('p.small', 'Study or mini-mock score, not a full timed exam benchmark.'),
      big && h('div.scale', { 'aria-hidden': 'true' }, h('b', width(p)), [60, 70, 80].map(m => h('span', { style: `left:${m}%` }, h('em', m)))), h('div.row', tutor.reviewLink(R,null,'Review with tutor','.sun'), missed.length > 0 && btn(`Retry the ${missed.length} missed`, () => begin('Missed questions', missed, 'study')), btn('Home', () => { location.hash = 'home'; }))))),
    coverage.summary('result',R), patterns.suggestions(R),
    h('section.sec.in.stack', h('h2', 'Score by topic'), h('p.muted', weak.length ? `Reread first: ${weak.slice(0, 3).map(t => `chapter ${t.ch} (${t.name})`).join(', ')}.` : 'No topic fell below 60%.'), h('div.bars.cols', T.map(t => { const [r, n] = R.topics[t.name], x = pct(r, n); return h('div' + (x < PASS ? '.weak' : ''), h('span', t.name), h('span.num', `${r} of ${n}`), h('i', h('b', width(x)))); }))),
    h('section.sec.in.stack', h('h2', 'Review answers'), controls, list));
}

/* ---------- progress ---------- */
function progress() {
  document.title = 'Your progress';
  const seen = Object.keys(stats).filter(id => BY[id]), lv = level(), full = history.filter(x => x.full && x.n === 100 && x.mode !== 'study').slice(0, 12).reverse();
  const attempts = new Map(tutor.reviews().map(r => [r.t, r]));
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: restore });
  draw(
    h('section.hero', h('div.in', h('div.stack', h('h1', lv == null ? 'Build your study history' : `Weighted study accuracy: ${lv}%`), h('p', lv == null ? `You have answered ${seen.length} so far. Spread them across topics, or sit a full paper.` : 'Based on your latest answer to each question, weighted like the exam. This is not a validated readiness prediction.')),
      h('div.facts', h('div', h('b.num', `${seen.length}/${QUESTIONS.length}`), 'questions seen'), h('div', h('b.num', seen.filter(isMissed).length), 'to revisit'), h('div', h('b.num', history.length), 'attempts')))),
    h('section.sec.in.stack', h('h2', 'Accuracy by topic'), h('div.bars.cols', topicLevels().map(t => h('div' + (t.p != null && t.p < PASS ? '.weak' : ''), h('span', t.name), h('span.num.muted', t.p == null ? 'not started' : `${t.p}% · ${t.seen} of ${t.total} seen`), h('i', h('b', width(t.p || 0))))))),
    full.length > 0 && h('section.sec.in.stack', h('h2', 'Full timed attempts, oldest to newest'), h('div.trend', full.map(x => { const p = pct(x.right, x.n); return h('div' + (p < PASS ? '.low' : ''), { title: `${x.title}, ${new Date(x.t).toLocaleDateString()}` }, `${p}%`, h('i', { style: `height:${Math.max(3, p * .8)}%` })); })), h('p.muted.small', 'Red bars are below the 60% pass mark.')),
    coverage.summary('progress'), patterns.progress(),
    h('section.sec.in.stack', h('h2', 'Recent attempts'), history.length ? h('ul.hist', history.slice(0, 15).map(x => h('li', h('span', x.title, h('span.muted.small', ` · ${new Date(x.t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`)), h('div.row', h('b.num', `${x.right}/${x.n}`), attempts.has(x.t) && tutor.reviewLink(attempts.get(x.t), null, 'Review with tutor', '.quiet'))))) : h('p.muted', 'Nothing yet.')),
    h('section.sec.in.stack', h('h2', 'Back up your progress'), h('p.muted', 'Progress is saved only in this browser. Download a backup to move it to another phone or computer.'),
      h('div.row', btn('Download backup', backup), btn('Restore backup', () => file.click()), btn('Clear everything', () => ask('Clear all progress?', 'This removes your scores, saved questions and any attempt in progress from this browser. It cannot be undone.', 'Clear everything', () => { tutor.clear(); patterns.restore({}); coverage.restore({}); ['stats', 'saved', 'history', 'session', 'result'].forEach(store.del); stats = {}; saved = []; history = []; S = null; progress(); toast('Progress cleared.'); })), file)));
}
function backup() {
  const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'cdmp-practice', v: 4, stats, saved, history, reviews: tutor.reviews(), patterns: patterns.data(), book: coverage.data() })], { type: 'application/json' })), download: 'cdmp-progress.json' });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function restore(e) {
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (d.app !== 'cdmp-practice' || !Array.isArray(d.history) || !Array.isArray(d.saved) || !d.stats || typeof d.stats !== 'object'
        || !d.history.every(r => r && typeof r.title === 'string' && Number.isFinite(r.t) && Number.isInteger(r.right) && Number.isInteger(r.n))
        || (d.book !== undefined && !coverage.known(d.book))
        || (d.patterns !== undefined && !patterns.known(d.patterns))
        || (d.reviews != null && (!Array.isArray(d.reviews) || !d.reviews.every(tutor.valid)))) throw 0;
    ask('Restore this backup?', `It holds ${plural(d.history.length, 'attempt')}. It replaces the progress in this browser.`, 'Restore', () => {
      tutor.restore(d.reviews); patterns.restore(d.patterns); coverage.restore(d.book); stats = d.stats; saved = d.saved.filter(id => Object.hasOwn(BY,id)); history = d.history; store.set('stats', stats); store.set('saved', saved); store.set('history', history); progress(); toast('Backup restored.');
    });
  } catch { toast('That file is not a backup from this app.'); }
  e.target.value = '';
}

/* ---------- moving between screens ---------- */
function route() {
  tutor.cancel();
  const v = location.hash.slice(1) || 'home', isTutor = v === 'tutor' || v.startsWith('tutor/');
  const isPattern = v === 'patterns' || v.startsWith('patterns/');
  const isBook = v==='book' || v.startsWith('book/');
  const active = isBook ? 'book' : isPattern ? 'patterns' : isTutor ? 'tutor' : v === 'mock-d' ? 'home' : v;
  if (dlg.open) dlg.close();
  if (v !== 'sit' && sitting()) leave();
  if (checkDeadline()) return;
  document.querySelectorAll('.top nav a').forEach(a => a.getAttribute('href') === '#' + active ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (isBook) coverage.route(v); else if (isPattern) patterns.route(v); else if (isTutor) tutor.route(v); else if (v === 'sit' && S) open(); else if (v === 'result') results(); else if (v === 'progress') progress(); else {
    home();
    if (v === 'mock-d') $('#mock-d')?.scrollIntoView({ block: 'start' });
  }
}
addEventListener('hashchange', route);
addEventListener('pagehide', () => sitting() && bank());
document.addEventListener('visibilitychange', () => { if (!S || checkDeadline()) return; if (sitting()) { if (document.hidden) { bank(); shownAt = 0; } else shownAt = Date.now(); } });
setInterval(checkDeadline, 500);
document.addEventListener('keydown', e => {
  if (e.target?.closest?.('input, textarea, select, [contenteditable="true"], .teach')) return;
  if (!sitting() || !S || dlg.open || e.ctrlKey || e.metaKey || e.altKey || checkDeadline()) return;
  const k = e.key.toLowerCase(), i = LETTERS.toLowerCase().indexOf(k);
  if (k.length === 1 && i > -1) { const o = S.perm[S.ids[S.cur]][i]; if (o != null) choose(o); }
  else if (k === 'arrowright') go(S.cur + 1); else if (k === 'arrowleft') go(S.cur - 1); else if (k === 'f') flag(); else return;
  e.preventDefault();
});
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
