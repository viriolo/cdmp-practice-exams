// Structural validation and published topic-weight checks. Run: node check.js
const fs = require('fs');
const assert = require('node:assert/strict');
const { TOPICS, QUESTIONS } = new Function(
  ['questions.js', 'mock-questions.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') +
  ';return { TOPICS, QUESTIONS }'
)();
const officialWeights = [11, 11, 11, 11, 10, 10, 6, 6, 6, 6, 6, 2, 2, 2];
assert.deepEqual(TOPICS.map(t => t.weight), officialWeights);
assert.equal(TOPICS.reduce((a, t) => a + t.weight, 0), 100);
const bad = [], ids = new Set(), stems = new Set(), names = new Set(TOPICS.map(t => t.name));
for (const q of QUESTIONS) {
  if (ids.has(q.id)) bad.push(`${q.id}: duplicate id`);
  ids.add(q.id);
  const stem = q.q.trim().toLowerCase().replace(/\s+/g, ' ');
  // New mock stems must be unique across the entire bank.
  if (q.mock && stems.has(stem)) bad.push(`${q.id}: duplicate stem`);
  stems.add(stem);
  if (!Array.isArray(q.opts) || q.opts.length !== 5 || new Set(q.opts.map(o => o.trim().toLowerCase())).size !== 5 || q.opts.some(o => !o.trim())) bad.push(`${q.id}: needs five different non-empty options`);
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) bad.push(`${q.id}: answer must be 0 to 4`);
  if (!names.has(q.topic)) bad.push(`${q.id}: unknown topic ${q.topic}`);
  if (!q.q || !q.why || (!q.mock && !(q.page > 0))) bad.push(`${q.id}: question, explanation or legacy reference missing`);
  if (q.mock && !['A','B'].includes(q.paper)) bad.push(`${q.id}: invalid mock paper`);
}
for (const p of ['4', '5', '6', 'A', 'B']) {
  const paper = QUESTIONS.filter(q => q.paper === p);
  for (const t of TOPICS) {
    const n = paper.filter(q => q.topic === t.name).length;
    if (n !== t.weight) bad.push(`Paper ${p}: ${t.name} has ${n} questions, should be ${t.weight}`);
  }
  if (paper.length !== 100) bad.push(`Paper ${p} has ${paper.length} questions, should be 100.`);
  if (['A','B'].includes(p)) for (let a=0; a<5; a++) if (paper.filter(q=>q.a===a).length!==20) bad.push(`Paper ${p}: original correct positions not balanced.`);
}
console.log(bad.length ? bad.join('\n') : `All good: ${QUESTIONS.length} questions checked, including 200 original simulation items. Five full papers match the 100-question blueprint.`);
process.exitCode = bad.length ? 1 : 0;
