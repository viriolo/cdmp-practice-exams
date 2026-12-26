// Structural validation and published topic-weight checks. Run: node check.js
const fs = require('fs');
const assert = require('node:assert/strict');
const { TOPICS, QUESTIONS, GUIDED, TERMS, CONCEPTS, CHOICE_NOTES, StudyEngine } = new Function(
  ['questions.js', 'mock-questions.js', 'lessons.js', 'choice-notes.js', 'mock-d.js', 'book-cases.js','book-guide.js','study-engine.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n') +
  ';return { TOPICS, QUESTIONS, GUIDED, TERMS, CONCEPTS, CHOICE_NOTES, StudyEngine }'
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
  if ((q.mock || q.guide) && stems.has(stem)) bad.push(`${q.id}: duplicate stem`);
  stems.add(stem);
  if (!Array.isArray(q.opts) || q.opts.length !== 5 || new Set(q.opts.map(o => o.trim().toLowerCase())).size !== 5 || q.opts.some(o => !o.trim())) bad.push(`${q.id}: needs five different non-empty options`);
  if (!Number.isInteger(q.a) || q.a < 0 || q.a > 4) bad.push(`${q.id}: answer must be 0 to 4`);
  if (!names.has(q.topic)) bad.push(`${q.id}: unknown topic ${q.topic}`);
  if (!q.q || !q.why || (!q.mock && !q.guide && !(q.page > 0))) bad.push(`${q.id}: question, explanation or legacy reference missing`);
  if (q.mock && !['A','B','D'].includes(q.paper)) bad.push(`${q.id}: invalid mock paper`);
}
for (const p of ['4', '5', '6', 'A', 'B', 'C', 'D']) {
  const paper = QUESTIONS.filter(q => q.paper === p);
  for (const t of TOPICS) {
    const n = paper.filter(q => q.topic === t.name).length;
    if (n !== t.weight) bad.push(`Paper ${p}: ${t.name} has ${n} questions, should be ${t.weight}`);
  }
  if (paper.length !== 100) bad.push(`Paper ${p} has ${paper.length} questions, should be 100.`);
  if (['A','B','C','D'].includes(p)) for (let a=0; a<5; a++) if (paper.filter(q=>q.a===a).length!==20) bad.push(`Paper ${p}: original correct positions not balanced.`);
}
const E = StudyEngine;
assert.equal(QUESTIONS.length,730);
assert.equal(GUIDED.length,100);
assert.equal(Object.keys(CHOICE_NOTES).length,300);
for (const q of QUESTIONS) {
  const refs = E.references(q);
  assert.equal(refs.length,2,q.id);
  assert.notEqual(E.formatRef(refs[0]),E.formatRef(refs[1]),q.id);
  for (const r of refs) {
    assert(r.label && r.chapter && r.page>0 && r.pdf===r.page+4 && r.pdf<=592,q.id);
    if (q.guide || q.mock) assert(r.section,q.id);
  }
  if (q.mock) {
    const example = E.exampleFor(q);
    assert.equal(example.id,q.id);
    assert(example.example.length>45);
    assert(E.reply('Give me an example',{q}).body.includes(example.example));
  }
  if(q.guide) assert(q.example && q.clue && q.choices.length===5,q.id);
  assert(E.contextFor(q)?.example,q.id);
  assert(E.exampleFor(q)?.example,q.id);
  const choices=q.opts.map((_,o)=>E.lesson(q,o).contrast);
  assert.equal(choices[q.a],'');
  if(q.guide || q.mock) {
    assert.equal(new Set(choices).size,5,q.id);
    assert(choices.every((note,i)=>i===q.a || note?.length>8),q.id);
  }
}
const scenarios = QUESTIONS.filter(q=>q.paper==='D');
assert.equal(scenarios.filter(q=>q.kind==='scenario').length,90);
assert.equal(scenarios.filter(q=>q.kind==='concept').length,10);
assert.equal(new Set(scenarios.map(q=>E.exampleFor(q).example)).size,100);
for (const item of scenarios) {
  assert(item.mock && /^MD-\d{3}$/.test(item.id));
  assert.equal(CHOICE_NOTES[item.id].length,4);
  const order = [3,2,1,4,0];
  for (const [i,o] of order.entries()) {
    const answer = E.reply('Explain option '+'ABCDE'[i]+'?', {q:item,order,choice:o});
    assert(answer.body.includes(item.opts[o]),item.id);
    assert(answer.body.includes(o===item.a ? item.why : E.lesson(item,o).contrast),item.id);
    assert.deepEqual(answer.refs,E.references(item));
  }
}
const allScripts=Array.from(fs.readFileSync(__dirname+'/index.html','utf8').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
const worker=fs.readFileSync(__dirname+'/sw.js','utf8');
assert(allScripts.includes('mock-d.js'));
for(const script of allScripts) assert(worker.includes("'"+script+"'"),script+' must be cached for offline use');
for(const row of Object.values(TERMS)) assert(E.locationFor(row[2]).label,row[0]);
for(const [name,,,refs] of CONCEPTS) for(const key of refs) assert(E.locationFor(key).label,name);
const q=GUIDED[22], ctx={q,choice:0,order:[2,0,1,3,4]};
assert.equal(E.reply('What part of the book explains this?',ctx).refs[0].page,432);
assert.match(E.reply('Explain it to me like I am new to this',ctx).body,/1. The best answer is Accuracy/);
assert.equal(E.reply('Please explain the answer step by step',ctx).focus.id,q.id);
assert.match(E.reply('Give me an example',null,E.reply('What is indexing?').focus).body,/without scanning/);
assert.match(E.reply('Why not B?',ctx).body,/B · Validity/);
assert.match(E.reply('Why is my choice wrong?',ctx).body,/Validity/);
assert.match(E.reply('What is the context?',ctx).body,/intended use/);
assert.deepEqual(E.reply('Where in the book?',ctx).refs.map(r=>r.pdf),[436,434]);
assert.match(E.reply('Accuracy vs validity').body,/Accuracy[\s\S]+Validity/);
assert.match(E.reply('Explain type 2').body,/Type 2 keeps history/);
assert.match(E.reply('Explain data governance').body,/Governance sets/);
assert.match(E.reply('RTO vs RPO').body,/Recovery time objective[\s\S]+Recovery point objective/);
const lineage=E.reply('What is data lineage?');
assert.equal(lineage.refs[0].page,417);
assert.equal(E.reply('Where in the book?',null,lineage.focus).refs[0].page,417);
assert.equal(E.reply('What is a giraffe?').refs.length,0);
console.log(bad.length ? bad.join('\n') : `All good: ${QUESTIONS.length} questions checked, including 100 guided lessons and 1,200 option explanations. Seven full papers match the 100-question blueprint.`);
process.exitCode = bad.length ? 1 : 0;
