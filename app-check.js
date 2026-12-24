// Runs the production app in a lightweight DOM/storage harness without dependencies.
// Run: node app-check.js. This checks state and logic, not browser rendering or layout.
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8');
function boot(initial = {}, time = 1000000, LanguageModel) {
  let now = time, data = new Map(Object.entries(initial));
  const elements = new Map(), classes = new Set();
  function el(name) {
    return {
      nodeType: 1, name, children: [], attrs: {}, dataset: {},
      classList:{add(){},remove(){},toggle(){}}, textContent: '', open:false,
      append(...v){ this.children.push(...v); },
      replaceChildren(...v){ this.children=v; },
      setAttribute(k,v){this.attrs[k]=v;}, removeAttribute(k){delete this.attrs[k];},
      addEventListener(k,v){this[k]=v;}, showModal(){this.open=true;}, close(){this.open=false;},
      focus(){}, scrollIntoView(){}, click(){}
    };
  }
  const document = {
    querySelector(s) { if (!elements.has(s)) elements.set(s, el(s)); return elements.get(s); },
    querySelectorAll(){return [];}, createElement: el, addEventListener(k,v){this[k]=v;}, activeElement: null,
    body:{classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}}
  };
  const C = vm.createContext({
    document, window:{scrollTo(){},scrollY:0}, location:{hash:'#home',protocol:'http:'}, navigator:{},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    Date:class extends Date{static now(){ return now; }}, setInterval(){}, clearInterval(){}, setTimeout(){}, clearTimeout(){},
    addEventListener(){}, console, AbortController, LanguageModel, URL, Blob,
  });
  vm.runInContext(['questions.js','mock-questions.js','lessons.js','choice-notes.js','mock-d.js','study-engine.js','tutor.js'].map(read).join('\n'),C);
  const source = read('app.js').replace(/\nroute\(\);\nif \('serviceWorker'/, `
globalThis.test = { tutor, app, restore, progress, weightedPaper, begin, open, route, leave, choose, clearAnswer, flag, go, sheet, submit, finish, checkDeadline, home, results, topicLevels, level, get S(){return S}, get stats(){return stats}, get history(){return history}, get BY(){return BY}, get TOPICS(){return TOPICS} };
route();
if ('serviceWorker'`);
  vm.runInContext(source,C);
  const click = (name, from=document.querySelector('#dlg')) => {
    const find = e => e?.nodeType ? (e.name==='button'&&e.children.includes(name)?e:e.children.map(find).find(Boolean)):undefined;
    const b=find(from); assert(b,'button not found: '+name); b.click();
  };
  return { t:C.test, C, data, advance:ms=>now+=ms, click };
}
const checkWeights = (t, ids, count) => {
  assert.equal(ids.length,count); assert.equal(new Set(ids).size,count);
  for (const topic of t.TOPICS) {
    const n=ids.filter(id=>t.BY[id].topic===topic.name).length;
    assert(count===100?n===topic.weight:Math.abs(n-topic.weight*count/100)<1);
  }
};
const x=boot(), t=x.t;
const pool=Object.values(t.BY).filter(q=>q.mock);
for(let i=0;i<100;i++){ checkWeights(t,t.weightedPaper(100,pool),100); checkWeights(t,t.weightedPaper(40,pool),40); }
t.begin('Mock A',pool.filter(q=>q.paper==='A').map(q=>q.id),'std',true);
x.click('Start timer'); x.C.location.hash='#sit'; t.route();
assert.equal(t.S.total,5400); checkWeights(t,t.S.ids,100);
const deadline=t.S.deadline,id=t.S.ids[0]; assert.equal(deadline,1000000+5400000);
const correct=t.BY[id].a;
t.choose(correct); assert.equal(t.S.ans[id],correct);
t.clearAnswer(); assert.equal(t.S.ans[id],undefined);
t.choose(correct); t.flag(); assert.equal(t.S.flag[id],1);
t.go(1); assert.equal(t.S.cur,1);
x.advance(10000); t.leave(); x.C.location.hash='#home'; t.route();
x.advance(20000); t.open(); x.C.location.hash='#sit'; t.route();
assert.equal(t.S.deadline,deadline); assert.equal(t.S.cur,1); assert.equal(t.S.ans[id],correct);
const resumed=boot(Object.fromEntries(x.data),1030000);
resumed.C.location.hash='#sit'; resumed.t.route();
assert.equal(resumed.t.S.deadline,deadline); assert.equal(resumed.t.S.ans[id],correct); assert.equal(resumed.t.S.flag[id],1);
resumed.t.finish();
const r=JSON.parse(resumed.data.get('cdmp:result')); assert.equal(r.right,1); assert.equal(r.answered,1); assert.equal(r.n,100); assert.equal(r.secs,30);
assert.equal(resumed.t.S,null);
const e=boot(); e.t.begin('Mock B',pool.filter(q=>q.paper==='B').map(q=>q.id),'esl',true);e.click('Start timer');e.C.location.hash='#sit';e.t.route();assert.equal(e.t.S.total,6600);
for(const id of e.t.S.ids.slice(0,70))e.t.S.ans[id]=e.t.BY[id].a;
e.advance(6600001);assert(e.t.checkDeadline());const expired=JSON.parse(e.data.get('cdmp:result'));assert.equal(expired.right,70);assert.equal(expired.answered,70);assert.equal(expired.secs,6600);assert(expired.timedOut);assert.equal(e.t.S,null);
const y=boot(); y.t.begin('Mini',y.t.weightedPaper(40,pool),'std'); y.click('Start timer'); y.C.location.hash='#sit'; y.t.route(); assert.equal(y.t.S.total,2160);
const z=boot(); z.t.begin('Drill',pool.slice(0,10).map(q=>q.id),'study');z.C.location.hash='#sit';z.t.route();const q=z.t.BY[z.t.S.ids[0]];z.t.choose(q.a);z.t.choose((q.a+1)%5);assert.equal(z.t.S.ans[q.id],q.a);assert.equal(z.t.S.total,0);
console.log('App checks passed: 100 random full and mini blueprint draws, timed/ESL/mini timing, change/clear/flag, persistent deadline after exit/reload, blank scoring, expiration, study answer locking.');

// Exercise the real handlers, including unsupported browsers and a simulated browser model.
const contents = el => el?.nodeType ? [el.textContent, ...el.children.map(contents)].join(' ') : String(el || '');
const getEl = (el,test) => el?.nodeType ? test(el) ? el : el.children.map(c=>getEl(c,test)).find(Boolean) : null;
const byClass = (el,cls) => getEl(el,n=>n.className?.split(' ').includes(cls));
const visit = (env, path) => {env.C.location.hash='#'+path;env.t.route();return env.t.app;};
const wait = () => new Promise(resolve=>setImmediate(resolve));
(async()=>{
  // Run the featured paper from the actual home control in each mode.
  for (const [mode,seconds] of [['std',5400],['esl',6600],['study',0]]) {
    const d=boot({'cdmp:mode':JSON.stringify(mode)});
    const screen=visit(d,'mock-d');
    d.click('Start Mock D',screen);
    if(seconds) d.click('Start timer');
    visit(d,'sit');
    const session=d.t.S;
    checkWeights(d.t,session.ids,100);
    assert(session.ids.every(id=>d.t.BY[id].paper==='D'));
    assert.equal(session.total,seconds);
    assert.equal(session.title,'Mock D');
    assert(!byClass(screen,'teach'));
    for(const [i,id] of session.ids.entries()) {
      const item=d.t.BY[id];
      d.t.go(i);
      d.t.choose(i%5 ? item.a : (item.a+1)%5);
      if(i===0)d.t.flag();
      assert.equal(!!byClass(screen,'teach'),!seconds);
    }
    d.t.finish();visit(d,'result');
    assert.equal(d.t.history[0].right,80);
    assert.equal(d.t.history[0].answered,100);
    d.click('Review with tutor',screen);
    visit(d,d.C.location.hash.replace(/^#/, ''));
    d.click('Flagged (1)',screen);
    assert(contents(screen).includes(d.t.BY[session.ids[0]].why));
    d.click('Give me an example',screen);
    assert.match(contents(screen),/Example/);
    assert.match(contents(screen),/PDF [0-9]+/);
  }
  console.log('Mock D passed in standard, ESL and study modes with full scoring and flagged review.');
  const timedApp = visit(y,'tutor');
  assert.match(contents(timedApp),/Timed exam in progress/);
  assert(!byClass(timedApp,'ask-panel'));
  const legacy=boot({'cdmp:result':JSON.stringify(r)});
  assert.equal(legacy.t.tutor.reviews().length,1);
  const review=visit(legacy,'tutor/'+r.t);
  assert.match(contents(review),/Unanswered/);
  legacy.click('Flagged (1)',review);
  assert.match(contents(review),/Correct · Flagged/);
  assert.match(contents(review),/Correct · your answer/);
  legacy.click('Give me an example',review);
  assert.match(contents(review),/Example/);
  legacy.click('Try a related question',review);
  assert(byClass(review,'practice-check'));
  byClass(review,'check-opt').click();
  const g=boot(), a=visit(g,'tutor');
  g.click('Start guided mock',a);
  visit(g,'sit'); const s=g.t.S;
  checkWeights(g.t,s.ids,100);
  assert.equal(s.total,0);assert(s.ids.every(id=>g.t.BY[id].guide));
  assert(!byClass(a,'teach'));
  const target='L-023';g.t.go(s.ids.indexOf(target));g.t.choose(0);
  assert.match(contents(a),/Validity checks whether/);
  assert.match(contents(a),/PDF 436/);assert.match(contents(a),/PDF 434/);
  g.click('Where in the book?',a);assert.match(contents(a),/Start with/);
  g.click('Why my answer?',a);assert.match(contents(a),/You chose Validity/);
  const pos=s.cur;g.C.document.keydown({key:'ArrowRight',target:{closest:()=>true}});
  assert.equal(s.cur,pos);
  const input=getEl(a,n=>n.attrs.type==='file');
  const reading=byClass(a,'reading');g.C.document.querySelectorAll=selector=>selector.includes('.reading')?[reading]:[];
  input.files=[new Blob(['%PDF-test'])];await input.change();
  const link=getEl(a,n=>n.attrs.href?.endsWith('#page=436'));
  assert(link && link.attrs.href.startsWith('blob:'));
  g.click('Disconnect PDF',a);
  assert(!getEl(a,n=>n.attrs.href?.endsWith('#page=436')));
  g.t.flag(); g.t.finish();visit(g,'result');
  assert.match(contents(a),/Review with tutor/);
  assert.match(contents(a),/Accuracy and real-world evidence/);
  const hist=JSON.parse(g.data.get('cdmp:reviews'));assert.equal(hist[0].S.ans[target],0);
  visit(g,'tutor/'+hist[0].t+'/'+(pos+1));
  assert.match(contents(a),/Validity checks whether/);
  const back=boot(Object.fromEntries(g.data));visit(back,'progress');
  assert.match(contents(back.t.app),/Review with tutor/);
  for(let t=1;t<20;t++) back.t.tutor.remember({...r,t});
  assert.equal(back.t.tutor.reviews().length,15);
  back.t.tutor.clear();assert.equal(back.t.tutor.reviews().length,0);
  const data={app:'cdmp-practice',v:2,history:g.t.history,saved:[],stats:g.t.stats,reviews:hist};
  await back.t.restore({target:{files:[{text:async()=>JSON.stringify(data)}]}});
  back.click('Restore');assert.equal(back.t.tutor.reviews()[0].S.ans[target],0);
  assert(!back.t.tutor.valid({...hist[0],title:{onclick:'bad'}}));
  assert(!back.t.tutor.valid({...hist[0],S:{...hist[0].S,perm:{}}}));
  let creates=0,closed=0,answer='A stored value can disagree with reality.';
  const ai=boot({},1000000,{
    availability:async()=> 'available',
    create:async()=>{creates++;return {destroy(){closed++;},prompt:async json=>{
      const message=JSON.parse(json);assert(message.studyGuide);assert(!json.includes('%PDF'));return answer;
    }}}
  });
  const hub=visit(ai,'tutor');await wait();assert.equal(creates,0);
  const toggle=byClass(hub,'text-action');assert.equal(toggle.hidden,false);
  await toggle.click();assert.equal(creates,1);
  ai.click('Accuracy vs validity',hub);await wait();assert.match(contents(hub),/stored value can disagree/);
  answer='Unverified page 999';ai.click('What is data lineage?',hub);await wait();
  assert(!contents(hub).includes(answer));assert.match(contents(hub),/AI reply unavailable/);
  assert.equal(creates,closed);
  console.log('Tutor checks passed for timed limits, guided study, exact choice order, PDF links, local history, backup restore, AI opt-in and citation fallback.');
})().catch(err=>{console.error(err);process.exitCode=1;});
