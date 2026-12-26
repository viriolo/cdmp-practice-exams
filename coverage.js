// Book practice is independent of the timed exam pool. A book check, a reading
// mark, an exam answer and a contrast exercise each keep their own evidence.
function createCoverage({h,btn,draw,toast,shuffle,store,tutor,patterns,stats,session,resume,begin}) {
  const E=StudyEngine, B=BookGuide;
  const blocked=()=>session() && session().mode!=='study';
  const chapterTitle=ch=>E.locationFor(B.chapters[ch-1].rows[0].ref).chapter;
  const url=r=>'#book/'+r.ch+'/'+r.section;
  const rows=B.rows.map(r=>({...r,main:[],related:[],terms:[],links:[]}));
  const byId=new Map(rows.map(r=>[r.id,r]));
  const lessons=rows.filter(r=>r.rule);
  const chapters=B.chapters.map(({ch,topic})=>{
    const entries=rows.filter(r=>r.ch===ch);
    return {ch,topic,name:chapterTitle(ch),entries,lessons:entries.filter(r=>r.rule)};
  });
  // Prefer the numbered section, including its deeper subsections. Older references
  // sometimes only identify a printed page. Those give a reading location, not a grade.
  function locate(ref) {
    const options=chapters[ref.ch-1].lessons;
    const exact=options.findLast(r=>(ref.section+'.').startsWith('§'+r.section+'.'));
    if (exact) return exact;
    if(ref.page===458 && /root cause/i.test(ref.label))return byId.get('13-4.5');
    return options.findLast(r=>r.page<=ref.page);
  }
  const questionRow=new Map();
  for(const q of QUESTIONS){
    const [primary,secondary]=E.references(q).map(locate);
    primary.main.push(q);questionRow.set(q.id,primary);
    if(secondary && secondary!==primary)secondary.related.push(q);
  }
  const termName=t=>t.opts[t.a];
  for(const t of E.dictionary) locate(E.references(t)[0]).terms.push(t);
  const pairsByQuestion=new Map();
  for(const p of PATTERNS){
    for(const id of p.ids) {
      if(!pairsByQuestion.has(id)) pairsByQuestion.set(id,[]);
      pairsByQuestion.get(id).push(p);
    }
    for(const s of p.sides) {
      const r=locate(E.locationFor(s.ref));
      if(!r.links.some(a=>a.p===p))r.links.push({p,focus:s.name});
    }
  }
  const termKey=t=>'term/'+termName(t);
  const termIds=new Set(E.dictionary.map(termKey));
  const validEntry=(id,x)=>(byId.has(id)||termIds.has(id)) && x && typeof x==='object' && !Array.isArray(x) &&
    Object.keys(x).every(k=>['read','outcome','time'].includes(k)) &&
    (x.read===undefined || typeof x.read==='boolean') &&
    (x.outcome===undefined || (byId.get(id)?.rule && [1,2,3].includes(x.outcome))) &&
    (x.time===undefined || (Number.isSafeInteger(x.time) && x.time>=0));
  const known=value=>!!value && typeof value==='object' && !Array.isArray(value) &&
    Object.entries(value).every(([id,x])=>validEntry(id,x));
  let state=store.get('book',{});
  if(!known(state)) state={};
  function restore(value){
    state=known(value)?value:{};
    if(!Object.keys(state).length)store.del('book');
    else if(!store.set('book',state))toast('Book progress is available in this tab only.');
  }
  const result=r=>state[r.id]?.outcome||0;
  const isRead=r=>!!state[r.id]?.read;
  const retry=r=>result(r)===1 || result(r)===2;
  const attempts=r=>r.main.filter(q=>stats()[q.id]?.n>0);
  const missed=r=>attempts(r).filter(q=>stats()[q.id].last===false);
  const labels=['New','Review','With clue','Unaided'];
  const status=r=>!r.rule?(isRead(r)?'Read':'Bibliography'):labels[result(r)];
  const badge=r=>h('span.bk-badge',{'data-state':result(r)},status(r));
  const counts=list=>({tried:list.filter(result).length,read:list.filter(isRead).length,
    retry:list.filter(retry).length,solo:list.filter(r=>result(r)===3).length});
  const bookLink=(r,text,cls='')=>h('a'+cls,{href:url(r)},text);
  const title=p=>p.sides.map(s=>s.name).join(' vs ');
  const practiceLink=(mode,label,cls='.go')=>h('a.btn'+cls,{href:'#book/'+mode},label);
  const from=r=>'book/'+r.id;
  const patternLink=(p,r)=>h('a',{href:'#patterns/'+p.id+'/'+from(r)},title(p));
  const mapLink=(p,r,focus)=>h('a',{href:ConceptMap.forPair(p,from(r),focus)},'Concept map →');
  const weight=r=>chapters[r.ch-1].topic?.weight||0;
  const countLabel=(n,label)=>n+' '+label+(n===1?'':'s');
  const signal=r=>r.main.length?attempts(r).length+' of '+countLabel(r.main.length,'primary question')+' tried':
    r.related.length?'Related reading only':'Book practice only';
  const clue=s=>h('span',s.split('*').map((v,i)=>i===1?h('mark',v):v));
  const searchText=t=>t.toLowerCase().replaceAll('iz','is').replaceAll('modell','model').replace(/[^a-z0-9]+/g,' ').trim();
  for(const r of rows)r.search=searchText([r.label,r.section,'page '+r.page,...(B.aliases[r.id]||[]),
    ...r.terms.flatMap(t=>[termName(t),...t.aliases]),...r.links.map(x=>title(x.p))].join(' '));

  // Prefer the latest missed concepts and assisted answers, then unseen material.
  // Pull a different example for an exam mistake whenever a contrast lesson exists.
  const outcomes=p=>patterns.data()[p.id]||[0,0,0,0];
  // Keep the plan shown by the tutor stable until the learner changes its evidence.
  const tieBreak=new Map(shuffle(lessons).map((r,i)=>[r,i]));
  const slotOrder=shuffle([0,1,2,3]);
  function queue(mode='practice',chapter=null,recent=null) {
    const fresh=mode==='new', redo=mode==='retry';
    const candidates=[], errors=new Map(), weakIds=new Map();
    if(!fresh && !redo){
      const lastChoice=new Map();
      for(const prev of (recent?[recent]:tutor.reviews()))for(const id of prev.S.ids){
        if(prev.S.ans[id]!=null && !lastChoice.has(id))lastChoice.set(id,prev.S.ans[id]);
      }
      const add=id=>{
        const r=questionRow.get(id);
        if(!r)return;
        const p=patterns.match(QUESTIONS_BY_ID.get(id),lastChoice.get(id));
        if(p)weakIds.set(p,(weakIds.get(p)||0)+1);
        errors.set(r,(errors.get(r)||0)+1);
      };
      if(recent){
        for(const id of recent.S.ids)if(recent.S.ans[id]!=null && recent.S.ans[id]!==QUESTIONS_BY_ID.get(id).a)add(id);
      }else for(const r of lessons)for(const q of missed(r))add(q.id);
    }
    const fraction=new Map(chapters.map(c=>[c.ch,c.lessons.filter(result).length/c.lessons.length]));
    const source=chapter?chapter.lessons:lessons;
    for(const r of source) {
      const code=result(r);
      if((fresh&&code)||(redo&&!retry(r))||(recent&&!errors.has(r)))continue;
      const need=errors.has(r)&&code!==3;
      const priority=retry(r)?90:need?75:!code?40+(1-fraction.get(r.ch))*18:0;
      const reason=retry(r)?'A previous check needed another try.':need?'A missed question points to this section.':
        !code?'You have not tried this section check yet.':'Revisit a completed section.';
      candidates.push({r,reason,score:priority+Math.min(8,need?errors.get(r):0)+weight(r)/2,
        time:state[r.id]?.time||0});
    }
    if(!chapter && !fresh && !redo){
      for(const p of PATTERNS) {
        const codes=outcomes(p), weak=codes.some(v=>v===1||v===2);
        if((recent||!weak)&&!weakIds.has(p))continue;
        const open=slotOrder.filter(i=>codes[i]!==3);
        if(!open.length)continue;
        // Transfer a missed idea into an unseen setting before reusing a clue.
        const slot=open.find(i=>codes[i]===0)??open[0];
        const r=locate(E.locationFor(p.sides[Math.floor(slot/2)].ref));
        const reason=weakIds.has(p)?'A different setting for a concept you missed.':'A pattern needed a clue or another try.';
        candidates.push({p,r,slot,reason,score:100+Math.min(8,weakIds.get(p)||0),time:0});
      }
    }
    const ranked=candidates.sort((a,b)=>b.score-a.score||a.time-b.time||tieBreak.get(a.r)-tieBreak.get(b.r));
    const chosen=[], used=new Set();
    // At equal priority, vary chapters before repeating one area.
    for(const floor of [90,75,40,0]){
      const band=ranked.filter(t=>t.score>=floor&&!chosen.includes(t));
      for(const diverse of [true,false])for(const item of band){
        if(chosen.length===5)return chosen;
        if(used.has(item.r.id)||diverse&&chosen.some(o=>o.r.ch===item.r.ch))continue;
        chosen.push(item);used.add(item.r.id);
      }
    }
    return chosen;
  }
  const QUESTIONS_BY_ID=new Map(QUESTIONS.map(q=>[q.id,q]));
  function plan(){
    const list=queue(),c=counts(lessons),n=lessons.filter(r=>missed(r).length).length;
    const summary=[];
    if(c.retry)summary.push('Revisit '+countLabel(c.retry,'section check')+' you missed or solved with a clue.');
    if(n)summary.push('Missed questions in your saved exam history point to '+countLabel(n,'section')+'.');
    if(!summary.length && list[0]?.p)summary.push('Start with a pattern you found difficult.');
    if(!summary.length && c.tried<lessons.length)summary.push('Start with these untried sections. I give more weight to topics that appear more often on the exam.');
    if(!summary.length)summary.push('Your last answer to every section check was correct without a clue. Try a mixed review to see what you remember.');
    const body=[summary.join(' '),
      ...list.slice(0,3).map(({r,reason,p},i)=>(i+1)+'. '+(p?title(p):r.label)+' · Ch. '+r.ch+'\n'+reason)].join('\n\n');
    return {body,refs:list.slice(0,3).map(t=>E.locationFor(t.r.ref)),link:practiceLink('practice','Practise my gaps')};
  }
  function summary(where,record){
    if(blocked())return null;
    const c=counts(lessons), resultView=where==='result';
    if(resultView && !queue('practice',null,record).length)return null;
    const feedback=resultView?'Try the ideas you missed in a different setting. Blank answers are left out.':
      c.tried+' of '+lessons.length+' section checks tried · '+c.retry+' to review. The tutor uses your mistakes, clues and untried sections.';
    return h('section.stack.bk-summary'+(where==='tutor'?'':'.in.sec'),
      h('h2',resultView?'Apply what you missed':'DMBOK coverage'),h('p.muted',feedback),
      h('div.row',practiceLink(resultView?'result':'practice',resultView?'Practise missed concepts':'Practise my gaps'),
        h('a',{href:'#book'},'View all 17 chapters →')));
  }
  function help(q){
    if(blocked())return null;
    const r=questionRow.get(q.id);
    return r && bookLink(r,'Open book section · Ch. '+r.ch+' §'+r.section+' →','.small');
  }
  function practiceCards(task){
    const {r,p,slot}=task;
    if(p)return p.sides.map((s,i)=>({label:s.name,ref:s.ref,situation:s.cases[slot%2],example:s.example,rule:s.rule,correct:i===Math.floor(slot/2)}));
    const others=shuffle(r.peers).slice(0,2).map(k=>byId.get(k));
    return [r,...others].map(row=>({label:row.label,rule:row.rule,situation:row.situation,ref:row.ref,correct:row===r}));
  }
  function practise(tasks,exit,heading){
    const completed=[];
    if(!tasks.length){
      draw(h('div.in.bk-drill.stack',h('h1','No checks waiting'),h('p','Try another chapter or a mixed set.'),
        h('div.row',practiceLink('practice','Practise my gaps'),h('a',{href:exit},'Back'))));
      return;
    }
    function next(){
      if(blocked())return;
      tutor.cancel();
      const task=tasks[completed.length],{r,p,slot}=task;
      const cards=shuffle(practiceCards(task)),answer=cards.findIndex(c=>c.correct),best=cards[answer];
      const stem=best.situation.replaceAll('*','');
      let helped=false,answered=false;
      const text=h('p.bk-question',stem),response=h('div.pattern-response');
      const hint=btn('Show the clue',()=>{
        if(answered||blocked())return;
        helped=true;text.replaceChildren(clue(best.situation));hint.disabled=true;hint.textContent='Clue shown';
      },'.text-action');
      const options=cards.map((c,i)=>btn([h('b','ABC'[i]),h('span',c.label)],()=>choose(i),'.pattern-option'));
      function choose(i){
        if(answered||blocked())return;
        answered=true;hint.hidden=true;
        const good=i===answer,code=good?(helped?2:3):1;
        if(p)patterns.record(p,slot,code);
        else restore({...state,[r.id]:{...state[r.id],outcome:code,time:Date.now()}});
        completed.push({task,best,code});
        text.replaceChildren(clue(best.situation));options.forEach(o=>o.disabled=true);
        options[answer].classList.add('is-right');
        if(!good)options[i].classList.add('is-wrong');
        const notice=h('div.pattern-note.stack',{role:'status',tabindex:-1},
          h('h2.'+(good?'good':'attention'),(good?helped?'Correct with a clue':'Correct':'Best match')+' · '+best.label),
          h('p',best.rule),h('p.small.muted',task.reason));
        const contrast=j=>h('div.stack.bk-other',h('b',cards[j].label),h('p',cards[j].rule),
          h('p.small',clue(cards[j].example||cards[j].situation)));
        const context={book:r.id,card:true,q:stem,opts:cards.map(c=>c.label),a:answer,
          why:best.rule+' The deciding detail is “'+best.situation.split('*')[1]+'”.',
          contrasts:cards.map(c=>c.rule+' '+(c.example||c.situation).replaceAll('*','')),
          refs:[best.ref],example:(best.example||best.situation).replaceAll('*','')};
        const last=completed.length===tasks.length;
        response.replaceChildren(notice,
          h('div.row',btn(last?'See results':'Next case →',last?finish:next,'.go'),bookLink(r,'Read §'+r.section+' →')),
          h('details.tutor-details',{open:good?null:''},h('summary','When the other choices fit'),
            cards.map((c,j)=>j===answer?null:contrast(j))),
          h('details.tutor-details',h('summary','Find it in the DMBOK'),tutor.sources([E.locationFor(best.ref)])),
          h('details.tutor-details',h('summary','Ask the tutor'),tutor.chat({q:context,choice:i,order:cards.map((_,j)=>j)})));
        notice.focus({preventScroll:true});notice.scrollIntoView({block:'nearest'});
      }
      const prompt=h('h1',{tabindex:-1},'Which idea fits best?');
      draw(h('div.in.pattern-home.pattern-drill.stack.bk-drill',
        h('div.row.between',h('b',heading+' · '+(completed.length+1)+' of '+tasks.length),h('a',{href:exit},'Exit practice')),
        h('progress',{max:tasks.length,value:completed.length,'aria-label':'Checks completed'}),
        prompt,text,h('div.pattern-options',options),h('div',hint),response,
        h('p.muted.small',p?'Pattern practice · Your answer updates the pattern.':'Section check · Saved separately from your exam score.')));
      prompt.focus({preventScroll:true});
    }
    function finish(){
      tutor.cancel();
      const repeat=completed.filter(x=>x.code!==3);
      draw(h('div.in.stack.bk-drill',h('span.pattern-label','Practice complete'),
        h('h1',completed.length-repeat.length+' of '+completed.length+' correct unaided'),
        h('p',repeat.length+' to revisit. Your mock scores are unchanged.'),
        h('div.row',repeat.length>0 && btn('Retry these cases',()=>practise(repeat.map(x=>x.task),exit,'Review'),'.go'),
          btn('Next set',()=>practise(queue(),exit,'Gap practice')),h('a',{href:exit},'Back')),
        completed.map(({task,best,code})=>h('section.pattern-recap.stack',
          h('div.row.between',h('b',best.label),h('span.small',labels[code])),h('p',clue(best.situation)),
          h('p',best.rule),h('div.row',bookLink(task.r,'Ch. '+task.r.ch+' §'+task.r.section),
            task.p && mapLink(task.p,task.r,best.label))))));
    }
    next();
  }
  function toggle(id,caption,after){
    const b=btn('',()=>{
      if(blocked())return;
      restore({...state,[id]:{...state[id],read:!state[id]?.read}});
      show();after?.();
    },'.bk-mark');
    function show(){
      const checked=!!state[id]?.read;
      b.textContent=checked?'✓ '+caption:'Mark '+caption.toLowerCase();
      b.setAttribute('aria-pressed',String(checked));
    }
    show();return b;
  }
  const studied=t=>state[termKey(t)]?.read || (t.guide&&stats()[t.id]?.n>0);
  function termCard(t) {
    const ref=E.references(t)[0], answer=t.guide && stats()[t.id];
    const label=h('small');
    const refresh=()=>{label.textContent=answer?.n?(answer.last?'Correct':'Review'):state[termKey(t)]?.read?'Studied':'New';};
    refresh();
    return h('details.bk-term',h('summary',termName(t),label),
      h('div.stack',h('p',E.definitionFor(t)),t.example && h('p.muted',t.example),
        h('div.row',toggle(termKey(t),'Studied',refresh),h('span.small.muted',E.formatRef(ref)))));
  }
  function detail(r) {
    const ch=chapters[r.ch-1],back='#book/'+ch.ch;
    const refs=E.locationFor(r.ref);
    document.title=r.label+' · DMBOK coverage';
    const index=ch.entries.indexOf(r),prev=ch.entries[index-1],next=ch.entries[index+1];
    const links=r.links.slice();
    for(const q of r.main)for(const p of pairsByQuestion.get(q.id)||[]){
      if(!links.some(a=>a.p===p))links.push({p});
    }
    const sideActions=links.map(({p,focus})=>h('div.row.between.bk-pair',patternLink(p,r),mapLink(p,r,focus)));
    const bank=(list,other)=>h('details.tutor-details',
      h('summary',(other?'Related reading for ':'Primary reading for ')+list.length+' question'+(list.length===1?'':'s')),
      h('p.muted.small',other?'These questions point here for context.':'These questions start in this part of the book. A section may contain several different ideas.'),
      h('div.bk-pool',list.map(q=>h('div.bk-q',h('small',q.id+' · '+(stats()[q.id]?.n?stats()[q.id].last?'Correct':'Review':'Untried')),
        h('p',q.q),btn('Study this question',()=>begin('Book question',[q.id],'study'),'.text-action')))));
    draw(h('div.in.bk-home.bk-detail.stack',
      h('div.row.between',h('a',{href:back},'← Ch. '+ch.ch+' · '+ch.name),h('a',{href:'#book'},'All chapters')),
      h('section.stack.bk-lead',h('div.row.between',h('b','§'+r.section+' · p. '+r.page+' · PDF '+refs.pdf),badge(r)),
        h('h1',r.label),r.rule && h('p',r.rule),
        h('div.row',r.rule && practiceLink('check/'+r.id,result(r)?'Try again':'Try this case','.sun'),toggle(r.id,'Read'))),
      r.rule && h('p.muted.small','Reading is self-reported. Only answering a section check changes its practice status.'),
      r.rule && h('details.tutor-details',h('summary','Show the worked example'),
        h('p',clue(r.situation)),h('p',r.rule)),
      tutor.sources([refs]),
      r.terms.length>0 && h('section.stack',h('h2','Concepts in this section'),h('div',r.terms.map(termCard))),
      sideActions.length>0 && h('section.stack',h('h2','Explore the connections'),h('div',sideActions)),
      (r.main.length>0||r.related.length>0) && h('section.stack',h('h2','Linked questions'),
        h('p.muted.small',(r.main.length?signal(r)+' · '+missed(r).length+' missed. ':'')+'Study questions use the existing question bank and count towards question history.'),
        r.main.length>0 && bank(r.main,false),r.related.length>0 && bank(r.related,true)),
      h('div.row.between',prev?bookLink(prev,'← §'+prev.section+' '+prev.label):h('span'),
        next?bookLink(next,'§'+next.section+' '+next.label+' →'):h('a',{href:'#book'},'All chapters →'))));
  }
  function blocks(ch) {
    const c=counts(ch.lessons);
    return h('a.bk-chapter',{href:'#book/'+ch.ch},
      h('div.row.between',h('span.bk-number','Ch. '+ch.ch),h('small',ch.topic?ch.topic.weight+'% exam topic':'Supporting chapter')),
      h('h3',ch.name),
      h('div.bk-strip',{'aria-hidden':'true'},ch.lessons.map(r=>h('i',{'data-state':result(r),'data-read':String(isRead(r))}))),
      h('div.row.between.small',h('span',c.tried+' / '+ch.lessons.length+' tried'),
        h('span',c.retry?c.retry+' review':c.solo?c.solo+' unaided':c.read?c.read+' read':'Not tried')));
  }
  function sectionRow(r){
    const n=missed(r).length,linkCount=r.links.length;
    return bookLink(r,[
      h('span.bk-number','§'+r.section),h('div.stack',h('b',r.label),
        h('small.muted','Ch. '+r.ch+' · p. '+r.page+(r.rule?' · '+signal(r):'')+
          (r.terms.length?' · '+countLabel(r.terms.length,'term'):'')+(linkCount?' · '+countLabel(linkCount,'pattern'):'')+
          (n?' · '+n+' missed':'')+(isRead(r)&&r.rule?' · Read':''))),badge(r)
    ],'.bk-section');
  }
  const filters=new Map();
  function dashboard(ch) {
    const list=ch?ch.lessons:lessons, c=counts(list);
    const active=ch?'#book/'+ch.ch:'#book';
    const level=ch?ch.name:'Book coverage';
    const scope=ch?ch.entries:rows, title=ch?'Chapter '+ch.ch+' · '+level:level;
    document.title=title+' · CDMP practice';
    const panel=h('div.bk-results'), report=h('div.small.muted',{role:'status'});
    const recent=filters.get(active);
    const search=h('input',{type:'search','aria-label':'Search the book guide',placeholder:'Find a concept, chapter or section',oninput:paint});
    const filter=h('select',{'aria-label':'Filter sections',onchange:paint},
      [['','All sections'],['new','New checks'],['review','To review'],['missed','Missed questions'],['read','Marked read'],
       ['unread','Not marked read'],['unseen','Unstudied'],['terms','Tutor concepts'],['linked','Related reading only'],['solo','Correct unaided']]
        .map(([value,text])=>h('option',{value},text)));
    search.value=recent?.search||'';filter.value=recent?.filter||'';
    const reset=btn('Clear',()=>{search.value='';filter.value='';paint();search.focus();},'.text-action');
    function paint(){
      const query=searchText(search.value).split(' ').filter(Boolean),mode=filter.value;
      filters.set(active,{search:search.value,filter:mode});
      reset.hidden=!mode&&!query.length;
      if(!ch&&!mode&&!query.length) {
        report.textContent='Each block is a check. An underline means marked read. Reading lists are excluded from the totals.';
        panel.replaceChildren(h('div.bk-grid',chapters.map(blocks)));return;
      }
      const chapterSearch=/^(?:ch|chapter) (\d+)$/.exec(searchText(search.value));
      const match=r=>chapterSearch?String(r.ch)===chapterSearch[1]:query.every(k=>
        r.search.includes(k)||searchText(chapterTitle(r.ch)).includes(k));
      const include=r=>{
        switch(mode){
          case 'read':return isRead(r);
          case 'unread':return !isRead(r);
          case 'unseen':return r.rule && !result(r)&&!isRead(r)&&!attempts(r).length&&!r.terms.some(studied)&&!r.links.some(({p})=>outcomes(p).some(Boolean));
          case 'new':return r.rule && !result(r);
          case 'review':return retry(r);
          case 'solo':return result(r)===3;
          case 'missed':return missed(r).length;
          case 'linked':return !r.main.length&&r.related.length;
          case 'terms':return r.terms.length;
          default:return true;
        }
      };
      const visible=scope.filter(r=>include(r)&&match(r));
      const terms=mode==='terms' ? visible.flatMap(r=>r.terms.filter(t=>query.every(k=>searchText([termName(t),...t.aliases].join(' ')).includes(k))).map(t=>({t,r}))) : [];
      const termList=mode==='terms';
      const n=termList?terms.length:visible.length;
      report.textContent=n?countLabel(n,termList?'concept':'section')+(termList?' · '+terms.filter(x=>!studied(x.t)).length+' new':''):'No matches. Try another search or filter.';
      const links=termList && terms.map(({t,r})=>bookLink(r,[h('b',termName(t)),
        h('span.small','Ch. '+r.ch+' §'+r.section+' · '+(studied(t)?stats()[t.id]?.last===false?'Review':'Studied':'New'))],'.bk-concept'));
      panel.replaceChildren(...(termList?links:visible.map(sectionRow)));
    }
    const action=ch?'chapter/'+ch.ch:'practice';
    const nav=ch?h('a',{href:'#book'},'← Book coverage'):h('a',{href:'#patterns/map'},'Concept map →');
    const fresh=list.length-c.tried;
    const suffix=ch?'/'+ch.ch:'';
    draw(h('div.in.bk-home.stack',h('div.row.between',nav,session()&&h('a',{href:'#sit'},'Resume study →')),
      h('div.stack.bk-heading',h('span.pattern-label',ch?'Chapter '+ch.ch+' · '+(ch.topic?ch.topic.weight+'% exam topic':'Supporting chapter'):'DAMA-DMBOK2 Revised · 17 chapters'),
        h('h1',level)),
      h('section.bk-overview',h('div.stack.bk-lead',
        h('h2',ch?'Practise this chapter':'What should I study next?'),
        h('p',ch?'Try short workplace cases. Start with mistakes and clues, then move to new situations.':
          'Your tutor picks five cases using missed questions, clues and untried sections. Each case is separate from your exam score.'),
        h('div.row',practiceLink(action,ch?'Practise chapter':'Practise my gaps','.sun'),
          fresh>0 && practiceLink('new'+suffix,'New cases only',''))),
        h('div.bk-tally.stack',h('div.row.between',h('b','Section checks'),h('b.num',c.tried+' / '+list.length+' tried')),
          h('progress',{value:c.tried,max:list.length,'aria-label':'Section checks tried'}),
          h('div.bk-totals',[[3,c.solo,'Unaided'],[1,c.retry,'Review'],[0,fresh,'New']].map(([code,n,name])=>
            h('span',{'data-state':code},h('b.num',n),name))),
          c.retry?practiceLink('retry'+suffix,'Retry weak sections',''):h('p.small.muted',c.read+' marked read. A reading link alone earns no credit.'))),
      h('div.stack.bk-catalogue',
        h('div.row.between',h('h2',ch?'Sections':'Explore the book'),reset),
        h('div.bk-filter',search,filter),report,panel),
      h('details.tutor-details',h('summary','How coverage works'),
        h('p','Each numbered entry in the contents has a reading location. Each learning section has one original case. The labels describe study ideas. Deeper headings and figures are grouped under their sections.'),
        h('p','Unaided means your latest response was correct without the clue. Review includes mistakes and answers with a clue. These are learning signals, not evidence that you know a whole section.'),
        h('p','Unstudied excludes sections marked read or with a section attempt, primary bank answer, studied term or directly linked pattern attempt. Related reading alone does not count. Exam weights describe topics. Chapters 15–17 are supporting material.'))));
    paint();
  }
  function route(hash) {
    if(blocked()){
      draw(h('div.in.sec.stack',h('h1','Timed exam in progress'),h('p','Book practice opens after submission. Your timer is still running.'),
        h('div',btn('Resume exam',resume,'.go'))));return;
    }
    const [,key,part]=hash.split('/');
    const chapter=n=>chapters.find(c=>String(c.ch)===n);
    const ch=chapter(key),r=ch&&byId.get(key+'-'+part);
    if(r)return detail(r);
    if(key==='check'&&byId.get(part)?.rule){
      const row=byId.get(part);
      return practise([{r:row,reason:'Chapter '+row.ch+' · §'+row.section}],url(row),'Section check');
    }
    if(['practice','chapter','result','new','retry'].includes(key)){
      const scope=chapter(part), recent=key==='result'?tutor.reviews()[0]:null;
      const exit=scope?'#book/'+part:recent?'#result':'#book';
      document.title='Book practice · CDMP practice';
      return practise(queue(key,scope,recent),exit,key==='new'?'New cases':key==='retry'?'Review':'Gap practice');
    }
    dashboard(ch);
  }
  return {route,summary,help,plan,data:()=>state,known,restore,rows,queue};
}
