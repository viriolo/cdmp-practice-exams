// Checks the question bank for mistakes. Run with: node check.js
const fs = require('fs');
const { TOPICS, QUESTIONS } = new Function(fs.readFileSync(__dirname + '/questions.js', 'utf8') + ';return { TOPICS, QUESTIONS }')();
const bad = [], ids = new Set(), names = new Set(TOPICS.map(t => t.name));
for (const q of QUESTIONS) {
  if (ids.has(q.id)) bad.push(`${q.id}: this id is used twice`); ids.add(q.id);
  if (q.opts.length !== 5 || new Set(q.opts).size !== 5) bad.push(`${q.id}: needs five different options`);
  if (!(q.a in q.opts)) bad.push(`${q.id}: "a" must be 0 to 4`);
  if (!names.has(q.topic)) bad.push(`${q.id}: unknown topic ${q.topic}`);
  if (!q.q || !q.why || !(q.page > 0)) bad.push(`${q.id}: question, explanation or page is missing`);
}
for (const p of ['4', '5', '6']) for (const t of TOPICS) {
  const n = QUESTIONS.filter(q => q.paper === p && q.topic === t.name).length;
  if (n !== t.weight) bad.push(`Paper ${p}: ${t.name} has ${n} questions, should be ${t.weight}`);
}
console.log(bad.length ? bad.join('\n') : `All good: ${QUESTIONS.length} questions checked.`);
process.exitCode = bad.length ? 1 : 0;
