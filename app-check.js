// Runs the production app in a lightweight DOM/storage harness without dependencies.
// Run: node app-check.js. This checks state and logic, not browser rendering or layout.
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const read = name => fs.readFileSync(__dirname + '/' + name, 'utf8');
function boot(initial = {}, time = 1000000) {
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
    querySelectorAll(){return [];}, createElement: el, addEventListener(){}, activeElement: null,
    body:{classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}}
  };
  const C = vm.createContext({
    document, window:{scrollTo(){},scrollY:0}, location:{hash:'#home',protocol:'http:'}, navigator:{},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    Date:class extends Date{static now(){ return now; }}, setInterval(){}, clearInterval(){}, setTimeout(){}, clearTimeout(){},
    addEventListener(){}, console,
  });
  vm.runInContext(read('questions.js')+'\n'+read('mock-questions.js'),C);
  const source = read('app.js').replace(/\nroute\(\);\nif \('serviceWorker'/, `
globalThis.test = { weightedPaper, begin, open, route, leave, choose, clearAnswer, flag, go, sheet, submit, finish, checkDeadline, home, results, topicLevels, level, get S(){return S}, get stats(){return stats}, get history(){return history}, get BY(){return BY}, get TOPICS(){return TOPICS} };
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
