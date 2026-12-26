// Comparison lessons and short, unscored transfer exercises. No dependency on a model.
function createPatterns({h, btn, draw, store, toast, shuffle, dlg, tutor, BY, session, resume}) {
  const pairs = PATTERNS, byId = new Map(pairs.map(p => [p.id, p]));
  const byQuestion = new Map();
  for (const p of pairs) for (const id of p.ids) {
    if (!byQuestion.has(id)) byQuestion.set(id, []);
    byQuestion.get(id).push(p);
  }
  const title = p => p.sides.map(s => s.name).join(' vs ');
  const blocked = () => session() && session().mode !== 'study';
  const slots = [0, 1, 2, 3];
  const priority = [2, 0, 1, 3]; // Retry mistakes first, then hints, new cases and successes.
  const total = pairs.length * slots.length;
  const unseen = 0, retry = 1, helped = 2, solo = 3;
  const states = ['New', 'Try again', 'With clue', 'Unaided'];
  const known = rows => rows && typeof rows === 'object' && !Array.isArray(rows) &&
    Object.entries(rows).every(([id,list]) => byId.has(id) && Array.isArray(list) &&
      list.length === slots.length && list.every(n => Number.isInteger(n) && n >= unseen && n <= solo));
  // Store just the latest outcome of each distinct case, separately from scored attempts.
  let answers = store.get('patterns', {});
  if (!known(answers)) answers = {};
  const data = () => answers;
  const state = (p,i) => answers[p.id]?.[i] ?? unseen;
  const count = (p,n) => slots.filter(i => state(p,i) === n).length;
  const summary = n => pairs.reduce((sum,p) => sum + count(p,n),0);
  function restore(rows) {
    answers = known(rows) ? rows : {};
    if (!Object.keys(answers).length) store.del('patterns');
    else if (!store.set('patterns', answers)) toast('Pattern results are available in this tab only.');
  }
  function record(p,i,n) {
    const row = answers[p.id] ??= slots.map(() => unseen);
    row[i] = n;
    if (!store.set('patterns', answers)) toast('Pattern results are available in this tab only.');
  }
  // For questions linked to several pairs, prefer the actual distractor the student chose.
  function match(q,pick) {
    const choices = byQuestion.get(q.id) || [];
    const other = q.choices?.[pick];
    const picked = q.opts[pick]?.toLowerCase();
    return choices.find(p => p.sides.some(s => (other != null && s.term === other) ||
      s.name.toLowerCase() === picked)) || choices[0];
  }
  function missedIn(attempts) {
    const seen = new Set(), groups = new Map();
    for (const r of attempts) for (const id of r.S.ids) {
      const pick = r.S.ans[id], q = BY[id];
      if (seen.has(id) || pick == null) continue;
      seen.add(id);
      if (q.a === pick) continue;
      const p = match(q, pick);
      if (!p) continue;
      if (!groups.has(p)) groups.set(p,{p, n:0, r, id});
      groups.get(p).n++;
    }
    return [...groups.values()].sort((a,b) => b.n - a.n);
  }
  const reviewPath = (r,id) => 'tutor/'+r.t+'/'+(r.S.ids.indexOf(id)+1);
  const url = (p,from='') => '#patterns/'+p.id+(from?'/'+from:'');
  const link = (p,text,from='',cls='') => h('a'+cls,{href:url(p,from)},text);
  function rowFor({p,n,r,id},from) {
    const number = r.S.ids.indexOf(id)+1;
    return h('div.pattern-rec',
      link(p,title(p),from,'.pattern-title'),
      h('span.small.muted',n+(n===1?' missed question':' missed questions')),
      h('a.small',{href:'#'+reviewPath(r,id)},r.title+' · Q'+number+' ↗'));
  }
  function suggestions(r) {
    if (blocked()) return null;
    const list = missedIn([r]);
    if (!list.length) return null;
    return h('section.sec.in.stack',h('h2','Patterns to revisit'),
      h('p.muted','Compare the concepts behind your missed answers. Skipped questions are left out.'),
      list.slice(0,3).map(item => rowFor(item,'result')));
  }
  function progress() {
    if (blocked()) return null;
    const done = summary(solo), hints = summary(helped), redo = summary(retry);
    return h('section.sec.in.stack',h('div.row.between',h('h2','Pattern practice'),h('a.btn.go',{href:'#patterns'},'Practise patterns')),
      h('p',done+' of '+total+' correct unaided · '+hints+' with a clue · '+redo+' to retry'),
      h('p.muted.small','Each case counts once, using your latest answer. These exercises do not change your exam scores.'),
      pairs.filter(p => count(p,retry)+count(p,helped)).slice(0,3).map(p =>
        link(p,title(p)+' · '+count(p,solo)+'/4 unaided','progress','.pattern-title')));
  }
  function marked(sentence, show=true) {
    const [before, clue, after] = sentence.split('*');
    return show ? [before,h('mark',clue),after] : before+clue+after;
  }
  function comparison(p) {
    return h('div.pattern-map',
      h('div.pattern-root',h('p',p.setup),h('strong',p.question)),
      h('div.pattern-fork',{'aria-hidden':'true'}),
      h('div.pattern-pair',p.sides.map((s,i) =>
        h('article.pattern-side',h('span.pattern-label','Case '+(i?'B':'A')),
          h('p.pattern-example',marked(s.example)),h('div.pattern-rule',
            h('h3',h('span',{'aria-hidden':'true'},'→ '),s.name),h('p',s.rule))))));
  }
  function sources(p) {
    const refs = [...new Set(p.sides.map(s => String(s.ref)))].map(StudyEngine.locationFor);
    return h('details.tutor-details.pattern-ref',h('summary','Find it in the DMBOK'),tutor.sources(refs));
  }
  const map = ConceptMap.create({h,btn,draw,dlg,tutor,marked,backLink,
    needs:p=>count(p,retry)+count(p,helped)>0,score:p=>count(p,solo)});
  function inTutor(q,pick,result) {
    if (blocked()) return null;
    const p = match(q,pick);
    const from = result ? reviewPath(result,q.id) : 'sit';
    if (!p) {
      const related = pairs.find(item => item.topic === q.topic);
      return related && link(related,'Explore patterns in '+q.topic,from,'.pattern-title');
    }
    return h('details.tutor-details.pattern-inline',h('summary','Spot the pattern · '+title(p)),
      comparison(p),h('div.row',link(p,'Practise this pattern',from,'.btn.go'),map.mapLink(p,from,q.opts[q.a])));
  }
  // Recommend recent mistakes without counting unanswered items or treating a topic as a diagnosis.
  function priorities() {
    const misses = new Map(missedIn(tutor.reviews()).map(x => [x.p,x.n]));
    const weight = p => count(p,retry)*20 + count(p,helped)*10 +
      (count(p,solo)<4 ? Math.min(6,misses.get(p)||0) : 0) + count(p,unseen)/5;
    return shuffle(pairs).sort((a,b) => weight(b)-weight(a));
  }
  function dots(p) {
    return h('span.pattern-dots',{'aria-label':count(p,solo)+' of 4 unaided'},
      slots.map(i => h('i.p-state-'+state(p,i),{title:states[state(p,i)]})));
  }
  function browse(current,from,filter='') {
    const list = h('div.pattern-list'), status = h('p.small.muted',{role:'status'});
    const search = h('input',{type:'search',placeholder:'Find a concept, e.g. RPO', 'aria-label':'Find a pattern',oninput:paint});
    const select = h('select',{'aria-label':'Filter patterns',onchange:paint},
      h('option',{value:''},'All topics'),h('option',{value:'retry'},'Retry or used a clue'),
      h('option',{value:'new'},'Not started'), [...new Set(pairs.map(p=>p.topic))].map(t=>h('option',{value:t},t)));
    select.value = filter;
    function paint() {
      const words = text => text.toLowerCase().replaceAll('iz','is').replaceAll('modell','model').split(/[^a-z0-9]+/).filter(Boolean);
      const query = words(search.value||'');
      const key = select.value;
      const rows = pairs.filter(p => (!key ||
        (key==='retry' ? count(p,retry)+count(p,helped) : key==='new' ? count(p,unseen)===4 : key===p.topic)) &&
        query.every(w => words([title(p),p.question,p.topic,...p.sides.map(s => s.rule)].join(' ')).some(token=>token.startsWith(w))));
      status.textContent = rows.length ? rows.length+(rows.length===1?' pattern':' patterns')+' · latest unaided answers' : 'No matches. Try a shorter word or another topic.';
      list.replaceChildren(...rows.map(p => h('a.pattern-list-item',
        {href:url(p,from),onclick:()=>dlg.close(),'aria-current':p===current?'true':null},
        h('span',h('b',title(p)),h('small',p.topic)),
        h('span.num',count(p,solo)+'/4'))));
      list.scrollTop=0;
    }
    dlg.replaceChildren(h('div.stack.pattern-picker',
      h('div.row.between',h('h2',{id:'dlg-h'},'Browse patterns'),btn('Close',()=>dlg.close(),'.quiet')),
      search, select, status, list));
    paint(); dlg.showModal(); search.focus();
  }
  function backLink(from) {
    if (/^book\/\d+-[\d.]+$/.test(from)) return h('a',{href:'#'+from.replace('-','/')},'← Back to book');
    if (/^map\/[a-z0-9/.-]+$/.test(from)) return h('a',{href:'#patterns/'+from},'← Back to concept map');
    if (from === 'result') return h('a',{href:'#result'},'← Back to results');
    if (from === 'progress') return h('a',{href:'#progress'},'← Back to progress');
    if (/^tutor\/\d+\/\d+$/.test(from)) return h('a',{href:'#'+from},'← Back to review');
    return session() ? h('a',{href:'#sit'},'← Resume study') : null;
  }
  function route(hash) {
    document.title='Patterns · CDMP practice';
    if (blocked()) {
      draw(h('div.in.sec.stack',h('h1','Timed exam in progress'),
        h('p','Pattern practice opens when you submit. Your timer is still running.'),
        h('div',btn('Resume exam',resume,'.go'))));
      return;
    }
    const [,key,...rest] = hash.split('/'), from = rest.join('/');
    if (key==='map') return map.show(rest);
    const recommendations = missedIn(tutor.reviews()).filter(x => count(x.p,solo)<4);
    const p = byId.get(key) || recommendations[0]?.p ||
      pairs.find(x => count(x,retry)) || pairs.find(x => count(x,solo)<4) || pairs[0];
    const index = pairs.indexOf(p), next = pairs[(index+1)%pairs.length];
    const openNext = () => {location.hash=url(next,from);};
    const mix = () => play(priorities().slice(0,5),true);
    const start = () => play([p],false);
    const revisit = () => play(priorities().filter(x=>count(x,retry)+count(x,helped)).slice(0,5),true);
    function lesson(focus=false) {
      const heading=h('h1',{tabindex:-1},title(p));
      const retryCount=summary(retry)+summary(helped);
      const thisRec = recommendations.find(item=>item.p===p);
      draw(h('div.in.pattern-home.stack',backLink(from),
        h('div.pattern-tools',
          h('div.row',h('b','Learn by patterns'),h('span.muted.small.num',(index+1)+' of '+pairs.length)),
          h('div.row',map.mapLink(p,from),btn('Browse patterns',()=>browse(p,from),'.quiet'),btn('Mix 5 patterns',mix,'.quiet'))),
        h('div.pattern-heading',h('span.pattern-label',p.topic),heading,
          h('p.muted','Same situation, one detail changes. Compare the highlighted clues.')),
        comparison(p),
        h('div.pattern-actions',
          h('div.row',btn('Try 4 cases',start,'.go'),btn('Next pattern →',openNext)),
          h('div.row.small.num',dots(p),count(p,solo)+'/4 unaided')),
        thisRec && h('p.small.muted','Suggested from a missed answer in ',
          h('a',{href:'#'+reviewPath(thisRec.r,thisRec.id)},thisRec.r.title+' · Q'+(thisRec.r.S.ids.indexOf(thisRec.id)+1)),'.'),
        sources(p),
        h('div.pattern-summary.stack',h('div.row.between',h('h2','Your practice'),
          h('span.num.small',summary(solo)+' / '+total+' cases correct unaided')),
          h('progress',{max:total,value:summary(solo),'aria-label':'Cases correct unaided'}),
          retryCount>0 && h('div.row',btn('Retry weak cases',revisit),
            h('span.small.muted',retryCount+' to revisit · one case per pattern, up to five at a time')),
          recommendations.length>0 && h('h3','From your recent mistakes'),
          recommendations.slice(0,3).map(item=>rowFor(item,from)),
          h('p.muted.small','Saved on this device. Practice is separate from your mock scores.'))));
      if (focus) heading.focus({preventScroll:true});
    }
    function play(selected,mixed) {
      if (blocked()) return;
      const items = selected.flatMap(pair=>{
        const order = shuffle(slots).sort((a,b) => priority[state(pair,a)]-priority[state(pair,b)]);
        return (mixed ? order.slice(0,1) : order).map(i=>({pair,i,correct:Math.floor(i/2)}));
      });
      const outcomes = [];
      function question() {
        const item=items[outcomes.length], {pair,i,correct}=item;
        const side=pair.sides[correct], sentence=side.cases[i%2];
        let assisted=false, answered=false;
        const heading = h('h1',{tabindex:-1},'Which concept fits?');
        const text = h('p.pattern-test-case',marked(sentence,false));
        const hint = btn('Show the clue',()=>{
          if (answered) return;
          assisted=true; text.replaceChildren(...marked(sentence));
          hint.disabled=true; hint.textContent='Clue shown';
          options[0].focus({preventScroll:true});
        },'.text-action');
        const response=h('div.pattern-response');
        const order = shuffle([0,1]);
        const options = order.map((choice,j) => {
          const option=btn([h('b','AB'[j]),h('span',pair.sides[choice].name)],()=>{
            if (answered || blocked()) return;
            answered=true; hint.hidden=true;
            const right=choice===correct, outcome=right?(assisted?helped:solo):retry;
            outcomes.push({...item,outcome,choice}); record(pair,i,outcome);
            text.replaceChildren(...marked(sentence));
            options.forEach(o=>{o.disabled=true;});
            options[order.indexOf(correct)].classList.add('is-right');
            if (!right) option.classList.add('is-wrong');
            const last=outcomes.length===items.length;
            const message=h('div.pattern-note.stack',{tabindex:-1,role:'status'},
              h('h2.'+(right?'good':'attention'),right?(assisted?'Correct with a clue':'Correct')+' · '+side.name:'The answer is '+side.name),
              h('p',side.rule),h('p.small',h('b',pair.sides[1-correct].name+' — '),pair.sides[1-correct].rule));
            response.replaceChildren(message,
              h('div.row',btn(last?'See results':'Next case →',last?finish:question,'.go')),
              h('details.tutor-details',h('summary','Compare the two examples'),comparison(pair)),sources(pair));
            message.focus({preventScroll:true}); message.scrollIntoView({block:'nearest'});
          },'.pattern-option');
          return option;
        });
        draw(h('div.in.pattern-home.pattern-drill.stack',
          h('div.pattern-tools',h('b.num',(mixed?'Mixed practice':'Pattern practice')+' · '+(outcomes.length+1)+' of '+items.length),
            btn('Exit practice',()=>lesson(true),'.quiet')),
          h('progress',{max:items.length,value:outcomes.length,'aria-label':'Cases answered'}),
          heading,text,h('div.pattern-options',options),h('div',hint),response));
        heading.focus({preventScroll:true});
      }
      function finish(){
        const n = code => outcomes.filter(x=>x.outcome===code).length;
        const heading=h('h1',{tabindex:-1},n(solo)+' of '+items.length+' correct unaided');
        draw(h('div.in.pattern-home.pattern-drill.stack',h('span.pattern-label','Practice complete'),heading,
          h('p.muted',n(helped)+' correct with a clue · '+n(retry)+' incorrect. Your exam score is unchanged.'),
          h('div.row',btn(mixed?'Mix 5 more':'Try again',mixed?mix:start,'.go'),
            !mixed && btn('Next pattern →',openNext),btn('Back to lesson',()=>lesson(true),'.quiet')),
          h('h2','Clues to remember'),
          outcomes.map(({pair,i,correct,outcome,choice})=>{
            const side=pair.sides[correct], cue=side.cases[i%2].split('*')[1];
            return h('div.pattern-recap',h('div.row.between',h('b',side.name),h('span.small.'+(outcome===solo?'good':'muted'),states[outcome])),
              h('p',h('mark',cue)),outcome===retry && h('p.small','You chose '+pair.sides[choice].name+'. '+side.rule),
              pair===p ? btn('Compare again',()=>lesson(true),'.text-action') : link(pair,title(pair),from,'.small'));
          })));
        heading.focus({preventScroll:true});
      }
      question();
    }
    lesson();
  }
  return {match, record, route, progress, suggestions, inTutor, known, restore, data};
}
