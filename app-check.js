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
    querySelectorAll(){return [];}, createElement: el, createElementNS: (_,tag)=>el(tag), addEventListener(k,v){this[k]=v;}, activeElement: null,
    body:{classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)}}
  };
  const C = vm.createContext({
    document, window:{scrollTo(){},scrollY:0}, location:{hash:'#home',protocol:'http:'}, navigator:{},
    localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},
    Date:class extends Date{static now(){ return now; }}, setInterval(){}, clearInterval(){}, setTimeout(){}, clearTimeout(){},
    addEventListener(){}, console, AbortController, LanguageModel, URL, Blob,
  });
  vm.runInContext(['questions.js','mock-questions.js','lessons.js','choice-notes.js','mock-d.js','book-cases.js','book-guide.js','study-engine.js','tutor.js','pattern-cases.js','concept-links.js','book-patterns.js','concept-map.js','patterns.js','coverage.js'].map(read).join('\n'),C);
  const source = read('app.js').replace(/\nroute\(\);\nif \('serviceWorker'/, `
globalThis.test = { coverage, patterns, tutor, app, restore, progress, weightedPaper, begin, open, route, leave, choose, clearAnswer, flag, go, sheet, submit, finish, checkDeadline, home, results, topicLevels, level, get S(){return S}, get stats(){return stats}, get history(){return history}, get BY(){return BY}, get TOPICS(){return TOPICS} };
route();
if ('serviceWorker'`);
  vm.runInContext(source,C);
  const click = (name, from=document.querySelector('#dlg')) => {
    const find = e => e?.nodeType ? (e.name==='button'&&(e.children.includes(name)||e.textContent===name)?e:e.children.map(find).find(Boolean)):undefined;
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
// Exercise all pairs through the same buttons as the learner, regardless of display order.
function testPatterns() {
  const env = boot(), library = vm.runInContext('PATTERNS',env.C);
  const cases = new Set(), pathIds = new Set(), mapped = new Set();
  const at = (node,cls) => byClass(node,cls);
  const screen = env.t.app;
  const items = node => node?.nodeType ? [node, ...node.children.flatMap(items)] : [];
  const match = (node,cls) => items(node).filter(n=>n.className?.split(' ').includes(cls));
  const has = (node,name) => !!getEl(node,n=>n.name===name);
  const click = name => env.click(name,screen);
  assert.equal(library.length,82);
  assert.equal(new Set(library.map(p=>p.topic)).size,17);
  for(const pair of library) {
    assert.match(pair.id,/^[a-z-]+$/);
    assert(!pathIds.has(pair.id));pathIds.add(pair.id);
    assert(pair.sides.length===2 && pair.sides[0].name!==pair.sides[1].name);
    assert((pair.book || pair.ids.length) && new Set(pair.ids).size===pair.ids.length);
    for(const id of pair.ids) {
      assert(env.t.BY[id],id);mapped.add(id);
    }
    const keys = new Map();
    for(const [k,side] of pair.sides.entries()) {
      assert(side.name && side.rule && side.cases.length===2);
      assert(vm.runInContext('StudyEngine.locationFor('+JSON.stringify(side.ref)+').label',env.C));
      for(const s of [side.example,...side.cases]) assert.match(s,/^[^*]*\*[^*]+\*[^*]*$/);
      for(const [j,s] of side.cases.entries()) {
        assert(!cases.has(s));cases.add(s);
        keys.set(s.replaceAll('*',''),{side,slot:2*k+j});
      }
    }
    visit(env,'patterns/'+pair.id);
    assert.equal(match(screen,'pattern-side').length,2);
    assert.equal(items(screen).filter(n=>n.name==='mark').length,2);
    assert(at(screen,'reading'));
    click('Try 4 cases');
    for(let i=0;i<4;i++){
      assert(!has(screen,'mark'));
      const text=contents(at(screen,'pattern-test-case')).trim();
      const answer=keys.get(text);assert(answer,text);keys.delete(text);
      const choices=match(screen,'pattern-option');
      const correct=choices.find(o=>contents(o).endsWith(answer.side.name));
      const wrong=choices.find(o=>o!==correct);
      assert.equal(choices.length,2);assert(correct && wrong);
      if(i===1) {click('Show the clue');assert(has(screen,'mark'));}
      (i===0?wrong:correct).click();
      assert(choices.every(o=>o.disabled));
      assert(has(screen,'mark'));
      assert(contents(at(screen,'pattern-note')).includes(answer.side.rule));
      assert.equal(env.t.patterns.data()[pair.id][answer.slot],[1,2,3,3][i]);
      click(i===3?'See results':'Next case →');
    }
    assert.equal(keys.size,0);
    assert.match(contents(screen),/2 of 4 correct unaided/);
    assert.equal(match(screen,'pattern-recap').length,4);
  }
  assert.equal(cases.size,328);
  assert(Object.values(env.t.BY).filter(q=>q.guide).every(q=>mapped.has(q.id)));
  assert.equal(mapped.size,323);
  assert.equal(env.t.S,null);
  assert.equal(env.t.history.length,0);
  assert.equal(Object.keys(env.t.stats).length,0);
  const back=boot(Object.fromEntries(env.data));
  assert.match(contents(visit(back,'progress')),/164 of 328 correct unaided/);
  const home=visit(back,'patterns');
  back.click('Browse patterns',home);
  const dlg=back.C.document.querySelector('#dlg');
  const search=getEl(dlg,n=>n.attrs.type==='search');
  const picker=getEl(dlg,n=>n.name==='select');
  assert.equal(match(dlg,'pattern-list-item').length,82);
  search.value='RPO';search.input();
  assert.equal(match(dlg,'pattern-list-item').length,1);
  search.value='';picker.value='Data Ethics';picker.change();
  assert.equal(match(dlg,'pattern-list-item').length,2);
  back.click('Close');
  back.click('Mix 5 patterns',home);
  const mixed=new Set();
  for(let i=0;i<5;i++){
    const stem=contents(at(home,'pattern-test-case')).trim();
    const pair=library.find(p=>p.sides.some(s=>s.cases.some(c=>c.replaceAll('*','')===stem)));
    assert(pair && !mixed.has(pair.id));mixed.add(pair.id);
    match(home,'pattern-option')[0].click();
    back.click(i===4?'See results':'Next case →',home);
  }
  assert.equal(mixed.size,5);
  assert.equal(match(home,'pattern-recap').length,5);
  back.t.patterns.restore({recovery:[3,3,2,3]});
  visit(back,'patterns/recovery');
  back.click('Retry weak cases',home);
  assert.match(contents(home),/1 of 1/);
  const only=library.find(p=>p.id==='recovery');
  assert(contents(home).includes(only.sides[1].cases[0].replaceAll('*','')));
  match(home,'pattern-option').find(o=>contents(o).includes(only.sides[1].name)).click();
  back.click('See results',home);
  assert.equal(back.t.patterns.data().recovery[2],3);
  back.click('Back to lesson',home);
  assert(!contents(home).includes('Retry weak cases'));
  assert(!back.t.patterns.known({unknown:[3,2,1,0]}));
  assert(!back.t.patterns.known({recovery:[9,1,3,2]}));
  assert(!back.t.patterns.known({recovery:[3,1]}));
  assert(back.t.patterns.known({recovery:[0,1,2,3]}));
  console.log('Patterns passed: 82 comparisons, 328 unique cases, 323 question links, hint and unaided outcomes, search, filters, mixed practice and persistence.');
}
testPatterns();

// Walk the complete diagram, including both directions of every labelled connection.
function testConceptMap() {
  const env=boot(),screen=env.t.app, go=route=>visit(env,'patterns/map'+route);
  const {nodes,between}=vm.runInContext('ConceptMap',env.C);
  const stories=vm.runInContext('CONCEPT_STORIES',env.C);
  const all=n=>n?.nodeType?[n,...n.children.flatMap(all)]:[];
  const group=(root,cls)=>all(root).filter(n=>n.className?.split(' ').includes(cls));
  const seen=new Set(['accuracy']);
  let directed=0,comparisons=0,steps=0;
  env.C.window.history={replaceState(_,__,hash){env.C.location.hash=hash;}};
  for (const id of seen) {
    const node=nodes.get(id);
    assert.match(id,/^[a-z0-9-]+$/);
    assert(node.links.length>=2 && node.links.length<=6);
    assert.equal(new Set(node.links.map(e=>e.target)).size,node.links.length);
    go('/'+id);
    assert(contents(byClass(screen,'cm-core')).includes(node.name));
    const buttons=group(screen,'cm-leaf'),paths=all(screen).filter(n=>n.name==='path');
    assert.equal(buttons.length,node.links.length);
    assert.equal(paths.length,buttons.length);
    for(const e of node.links) {
      const other=e.target;
      assert(other!==node && other.links.some(r=>r.target===node));
      seen.add(other.id);
      const button=buttons.find(b=>getEl(b,n=>n.name==='strong').children[0]===other.name);
      assert(contents(button).includes(e.label));
      button.click();
      assert.equal(env.C.location.hash,'#patterns/map/'+id+'/'+other.id);
      assert.deepEqual(buttons.filter(b=>b.attrs['aria-pressed']==='true'),[button]);
      const selected=paths.filter(p=>p.attrs['data-active']==='true');
      assert.equal(selected.length,1);
      assert.equal(selected[0].attrs['data-line'],other.id);
      assert.equal(selected[0].attrs['stroke-dasharray'],e.pair?'none':'5 4');
      const info=byClass(screen,'cm-info');
      assert(contents(info).includes(e.pair?e.pair.setup:e.reason));
      if (e.pair) comparisons++;
      else assert(e.example && contents(info).includes(e.example));
      assert(byClass(info,'ref-title'));
      assert.equal(getEl(info,n=>n.name==='a').attrs.href,'#patterns/map/'+other.id+'/'+id);
      directed++;
    }
  }
  assert.equal(seen.size,nodes.size);assert.equal(seen.size,149);
  assert.equal(directed,412);assert.equal(comparisons,164);
  // Routes between any two concepts use only real edges and reverse exactly.
  for (const a of nodes.values()) for (const b of nodes.values()) if (a.id<b.id) {
    const path=between(a,b);
    assert(path[0]===a && path.at(-1)===b);
    assert.equal(path.length,new Set(path).size);
    assert(path.slice(1).every((n,i)=>path[i].links.some(e=>e.target===n)));
    const reverse=between(b,a).reverse();
    assert(path.every((n,i)=>n===reverse[i]));
  }
  const dlg=env.C.document.querySelector('#dlg');
  const search=term=>{
    const input=getEl(dlg,n=>n.attrs.type==='search');
    input.value=term; input.input();
    return group(dlg,'pattern-list-item');
  };
  env.t.patterns.restore({recovery:[3,3,2,3]});
  go('');
  env.click('Find a concept',screen);
  assert.equal(search('').length,149);
  assert.equal(search('RPO').length,1);
  assert.equal(search('authorization').length,1);
  search('');
  const filter=getEl(dlg,n=>n.name==='select');
  filter.value='retry';filter.change();
  assert.equal(group(dlg,'pattern-list-item').length,2);
  env.click('Close');
  go('/business-glossary/data-standard/progress');
  env.click('Connect two concepts',screen);
  assert.equal(search('').length,148);
  const choice=search('accuracy')[0];
  assert.equal(choice.attrs.href,'#patterns/map/path/business-glossary/accuracy/progress');
  choice.click();assert(!dlg.open);
  visit(env,choice.attrs.href.slice(1));
  assert.deepEqual(group(screen,'cm-waypoint').map(n=>getEl(n,x=>x.name==='strong').children[0]),
    ['Business glossary','Data standard','Validity','Accuracy']);
  assert.equal(group(screen,'cm-bridge').length,3);
  assert.equal(group(screen,'reading').length,3);
  assert.match(contents(screen),/Back to progress/);
  go('/path/invalid/accuracy');assert(byClass(screen,'cm-core'));
  for (const s of stories) for (const [i,[id,action,example]] of s.steps.entries()) {
    if(i) assert(nodes.get(s.steps[i-1][0]).links.some(e=>e.target.id===id));
    const route='/case/'+s.id+'/'+i;
    go(route);
    const stops=group(screen,'cm-stop');
    assert.equal(stops.length,s.steps.length);
    assert.equal(stops[i].attrs['aria-current'],'step');
    assert(contents(screen).includes(action) && contents(screen).includes(example));
    assert(byClass(screen,'ref-title'));
    visit(env,byClass(screen,'cm-lesson').attrs.href.slice(1));
    assert(getEl(screen,n=>n.attrs.href==='#patterns/map'+route));
    steps++;
  }
  assert.equal(stories.length,5);assert.equal(steps,26);
  console.log('Map passed: 149 concepts, 206 two-way links, all 11,026 routes, search, practice filter, references and 26 steps in 5 workplace cases.');
}
testConceptMap();
function testBook(){
  const env=boot(),{coverage,app}=env.t;
  const {rows}=coverage, sections=rows.filter(r=>r.rule);
  const B=vm.runInContext('BookGuide',env.C), E=vm.runInContext('StudyEngine',env.C);
  const items=n=>n?.nodeType?[n,...n.children.flatMap(items)]:[];
  const match=(root,cls)=>items(root).filter(n=>n.className?.split(' ').includes(cls));
  const links=(root,href)=>getEl(root,n=>n.attrs.href===href);
  const show=path=>visit(env,'book'+path);
  const has=(n,k)=>!!byClass(n,k);
  const go=href=>visit(env,href.slice(1));
  const answered=()=>Object.values(coverage.data()).filter(x=>x.outcome).length;
  assert.equal(rows.length,449);
  assert.equal(new Set(rows.map(r=>r.id)).size,449);
  assert.equal(sections.length,432);
  assert.equal(new Set(sections.map(r=>r.situation)).size,432);
  assert.equal(rows.flatMap(r=>r.terms).length,169);
  const primary=rows.flatMap(r=>r.main.map(q=>q.id));
  assert.equal(primary.length,730);assert.equal(new Set(primary).size,730);
  assert.equal(new Set(rows.filter(r=>r.links.length).map(r=>r.ch)).size,17);
  assert.equal(match(show(''),'bk-chapter').length,17);
  assert.equal(match(app,'bk-strip').flatMap(i=>i.children).length,432);
  for(const {ch,rows:entries} of B.chapters){
    const view=show('/'+ch);
    assert.equal(match(view,'bk-section').length,entries.length);
    assert.equal(match(view,'bk-badge').length,entries.length);
  }
  assert.equal(coverage.queue().length,5);
  assert.match(coverage.plan().body,/untried sections/);
  const selected=coverage.queue().map(t=>t.r.id);
  assert.deepEqual(coverage.queue().map(t=>t.r.id),selected);
  assert.equal(new Set(coverage.queue().map(t=>t.r.ch)).size,5);
  // Reading, marking and searching do not award a correct answer.
  show('/14/3.2');env.click('Mark read',app);
  assert.equal(coverage.data()['14-3.2'].read,true);assert.equal(answered(),0);
  assert(contents(app).includes('PDF 496'));
  const deep=match(app,'bk-pair')[0].children[1].attrs.href;
  go(deep);assert(links(app,'#book/14/3.2'));
  show('/13/1.3');
  const firstTerm=byClass(app,'bk-term');env.click('Mark studied',firstTerm);
  assert(contents(firstTerm).includes('Studied'));
  assert(coverage.known(coverage.data()));
  show('');
  const input=getEl(app,n=>n.attrs.type==='search'),filter=getEl(app,n=>n.name==='select');
  input.value='Hadoop';input.input();assert(links(app,'#book/14/3.2'));
  assert.match(contents(app),/1 pattern\b/);
  assert.doesNotMatch(contents(app),/\b1 patterns\b/);
  input.value='Ch. 15';input.input();assert.equal(match(app,'bk-section').length,21);
  input.value='';filter.value='terms';filter.change();
  assert.equal(match(app,'bk-concept').length,169);
  filter.value='unseen';filter.change();assert.equal(match(app,'bk-section').length,430);
  env.click('Clear',app);assert.equal(match(app,'bk-chapter').length,17);
  assert.equal(E.reply('What is Hadoop?').refs[0].page,492);
  assert.equal(E.reply('Where is adoption measurement in the book?').refs[0].page,530);
  assert.equal(E.reply('Explain Kotter').refs[0].page,545);
  // All references including the 17 further reading entries. Then exercise every option set.
  let i=0;
  for(const r of rows) {
    const ref=E.locationFor(r.ref);
    assert.equal(ref.ch,r.ch);assert.equal(ref.pdf,r.page+4);assert.equal(ref.section,'§'+r.section);
    assert(r.page>=19 && r.page<=575);
    show('/'+r.ch+'/'+r.section);
    assert(has(app,'ref-title'));assert(contents(app).includes(r.label));
    if(!r.rule){assert(!links(app,'#book/check/'+r.id));continue;}
    assert(links(app,'#book/check/'+r.id));
    assert.match(r.situation,/^[^*]*\*[^*]+\*[^*]*$/);
    assert(r.peers.length>=2 && !r.peers.includes(r.id) && new Set(r.peers).size===r.peers.length);
    for(const id of r.peers)assert(B.byId.get(id).rule && B.byId.get(id).ch===r.ch);
    show('/check/'+r.id);
    assert(!getEl(app,n=>n.name==='mark'));
    assert(contents(app).includes(r.situation.replaceAll('*','')));
    const opts=match(app,'pattern-option');
    assert.equal(opts.length,3);
    const right=opts.find(o=>contents(o).endsWith(' '+r.label)),wrong=opts.find(o=>o!==right);
    assert(right,r.id);
    if(i===1)env.click('Show the clue',app);
    const chosen=i===0?wrong:right;
    chosen.click();wrong.click();
    if(!i)assert.match(coverage.plan().body,/Revisit 1 section check you missed/);
    assert.equal(coverage.data()[r.id].outcome,i===0?1:i===1?2:3);
    assert(contents(byClass(app,'pattern-note')).includes(r.rule));
    assert(has(app,'reading'));assert(has(app,'ask-panel'));
    assert.equal(match(app,'bk-other').length,2);
    env.click('See results',app);
    assert(links(app,'#book/'+r.ch+'/'+r.section));
    i++;
  }
  assert.equal(i,432);assert.equal(coverage.queue('new').length,0);
  assert.equal(coverage.queue('retry').length,2);
  assert.equal(coverage.queue()[0].r.ch,1);
  assert.equal(coverage.data()['14-3.2'].read,true);
  assert.equal(env.t.S,null);assert.equal(env.t.history.length,0);
  assert.equal(Object.keys(env.t.stats).length,0);
  const back=boot(Object.fromEntries(env.data));
  assert.match(contents(visit(back,'book')),/432 \/ 432 tried/);
  assert.equal(back.t.coverage.queue('retry').length,2);
  for(const corrupt of [{'18-1':{read:true}},{'7-1':{outcome:-1}},{'4-1':{time:-1}},
    {'1-5':{outcome:3}},{'5-1':{read:'yes'}},{'term/unknown':{}},[]])assert(!coverage.known(corrupt));
  // Timed lock applies equally to all deep links.
  for(const path of ['book','book/16','book/14/3.2','book/check/15-2.3','book/practice','book/retry','book/new']){
    const locked=visit(y,path);
    assert.match(contents(locked),/Timed exam in progress/);assert(!has(locked,'bk-question'));
  }
  const test=boot(), t=test.t;
  t.begin('Gap check',['L-023','L-024','MD-083'],'study');
  visit(test,'sit');t.go(t.S.ids.indexOf('L-023'));t.choose(t.BY['L-023'].opts.indexOf('Consistency'));
  const saved=JSON.stringify(t.S.ans);
  visit(test,'book/practice');byClass(t.app,'pattern-option').click();
  assert.equal(JSON.stringify(t.S.ans),saved);assert.equal(t.history.length,0);
  visit(test,'sit');t.finish();visit(test,'result');
  assert(links(t.app,'#book/result'));
  const follow=t.coverage.queue('result',null,t.tutor.reviews()[0]);
  assert(follow.length && follow.every(x=>x.r.ch===13));assert.equal(follow[0].p.id,'consistency-accuracy');
  visit(test,'book/result');
  const record=JSON.stringify(t.stats);
  byClass(t.app,'pattern-option').click();
  assert(Object.keys(t.patterns.data()).length>0);
  assert.equal(JSON.stringify(t.stats),record);
  visit(test,'tutor');test.click('What should I study next?',t.app);
  assert(contents(byClass(t.app,'dialogue')).includes('saved exam history'));
  assert(links(byClass(t.app,'dialogue'),'#book/practice'));
  console.log('Book passed: 449 entries, all 432 checks, 169 terms, 730 primary locations, tutor recommendations, progress, lock and study-session safety.');
}
testBook();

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
  const patternEnv=boot();
  const pt=patternEnv.t, pv=path=>visit(patternEnv,path);
  pt.begin('Test review',['L-023','L-024','MD-083'],'study');
  const ps=pv('sit');
  pt.go(pt.S.ids.indexOf('L-023'));
  assert(!byClass(ps,'pattern-inline'));
  pt.choose(pt.BY['L-023'].opts.indexOf('Consistency'));
  assert.match(contents(byClass(ps,'pattern-inline')),/Consistency vs Accuracy/);
  const openPattern = getEl(byClass(ps,'pattern-inline'),n=>n.name==='a').attrs.href;
  assert.equal(openPattern,'#patterns/consistency-accuracy/sit');
  pv(openPattern.slice(1));assert.match(contents(ps),/Resume study/);
  patternEnv.click('Try 4 cases',ps);
  byClass(ps,'pattern-option').click();
  assert.equal(pt.S.ids[pt.S.cur],'L-023');assert.equal(pt.history.length,0);
  pv('sit');pt.go(pt.S.ids.indexOf('L-024'));pt.choose(pt.BY['L-024'].a);
  pt.finish();pv('result');
  assert.match(contents(ps),/Patterns to revisit/);
  assert.match(contents(byClass(ps,'pattern-rec')),/Consistency vs Accuracy/);
  assert.doesNotMatch(contents(ps),/Recovery point objective \(RPO\)/);
  const detail=pt.tutor.reviews()[0];
  pv('tutor/'+detail.t+'/'+(detail.S.ids.indexOf('L-023')+1));
  const returnURL=getEl(byClass(ps,'pattern-inline'),n=>n.name==='a').attrs.href;
  assert.equal(returnURL,'#patterns/consistency-accuracy/'+patternEnv.C.location.hash.slice(1));
  const fromReview=patternEnv.C.location.hash;
  pv(byClass(ps,'cm-link').attrs.href.slice(1));
  assert(byClass(ps,'cm-core'));
  assert(getEl(ps,n=>n.attrs.href===fromReview));
  const mapURL=patternEnv.C.location.hash;
  pv(byClass(ps,'cm-lesson').attrs.href.slice(1));
  assert(getEl(ps,n=>n.attrs.href===mapURL));
  pv('patterns');assert.match(contents(ps),/Suggested from a missed answer/);
  assert.match(contents(ps),/Consistency vs Accuracy/);
  pv('progress');
  const manual={app:'cdmp-practice',v:3,history:[],stats:{},saved:[],reviews:[],patterns:{recovery:[3,2,1,0]}};
  const importFile = d => pt.restore({target:{files:[{text:async()=>JSON.stringify(d)}]}});
  const v4={...manual,v:4,book:{'15-2.3':{outcome:2,read:true,time:12345},'term/Accuracy':{read:true}}};
  await importFile(v4);patternEnv.click('Restore');
  assert.equal(pt.coverage.data()['15-2.3'].outcome,2);
  assert(pt.coverage.data()['term/Accuracy'].read);
  await importFile({...v4,book:{'15-2.3':{outcome:9}}});
  assert(!patternEnv.C.document.querySelector('#dlg').open);
  assert.equal(pt.coverage.data()['15-2.3'].outcome,2);
  await importFile(manual);
  patternEnv.click('Restore');
  assert(!patternEnv.data.has('cdmp:book'));
  assert.match(contents(ps),/1 of 328 correct unaided/);
  await importFile({...manual,patterns:{recovery:[3,3,4,3]}});
  assert(!patternEnv.C.document.querySelector('#dlg').open);
  assert.equal(pt.patterns.data().recovery[2],1);
  await importFile(data);patternEnv.click('Restore');
  assert(!patternEnv.data.has('cdmp:patterns'));
  pt.patterns.restore(manual.patterns); pt.coverage.restore(v4.book);
  patternEnv.click('Clear everything',ps);patternEnv.click('Clear everything');
  assert(!patternEnv.data.has('cdmp:patterns'));
  assert(!patternEnv.data.has('cdmp:book'));
  pv('patterns/unknown');assert(byClass(ps,'pattern-pair'));
  const protectedView=visit(y,'patterns/recovery');
  assert.match(contents(protectedView),/Timed exam in progress/);
  assert(!byClass(protectedView,'pattern-map'));
  for(const path of ['patterns/map','patterns/map/case/outage/1','patterns/map/path/rpo/rto']){
    const locked=visit(y,path);
    assert.match(contents(locked),/Timed exam in progress/);
    assert(!byClass(locked,'cm-home'));
  }
  assert(!byClass(visit(y,'progress'),'pattern-title'));
  console.log('Patterns passed: matching a real distractor, preserving the study question, skipping blanks, results, tutor navigation, timed lock, backups and reset.');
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
