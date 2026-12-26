// Tutor views share the app's local state. Chat and selected PDF stay in this tab.
function createTutor({ h, btn, draw, store, toast, BY, shuffle, begin, timedAttempt, guidedAttempt, resume, saveBtn, patternHelp, bookHelp, gapPlan, gapCard }) {
  const E = StudyEngine, letters = 'ABCDE', limit = 15;
  const grade = (s,id) => s.ans[id] == null ? 'Unanswered' : s.ans[id] === BY[id].a ? 'Correct' : 'Incorrect';
  const valid = r => r && Number.isFinite(r.t) && typeof r.title==='string' && Number.isInteger(r.n) &&
    Number.isInteger(r.right) && r.right>=0 && r.right<=r.n && r.topics && typeof r.topics==='object' &&
    Object.values(r.topics).every(v=>Array.isArray(v) && v.length===2 && v.every(Number.isInteger)) &&
    r.S && r.S.spent && Array.isArray(r.S.ids) && r.S.ids.length > 0 && r.S.ids.length===r.n &&
    new Set(r.S.ids).size===r.n &&
    r.S.ids.length <= 100 && r.S.ans && r.S.perm && r.S.flag && r.S.ids.every(id => {
      const order = r.S.perm[id], pick = r.S.ans[id];
      return typeof id==='string' && Object.hasOwn(BY,id) && Array.isArray(order) && order.length===5 && order.slice().sort().join('') === '01234' &&
        order.every(Number.isInteger) && Array.isArray(r.topics[BY[id].topic]) && r.topics[BY[id].topic].length===2 &&
        r.topics[BY[id].topic].every(Number.isInteger) && (pick == null || Number.isInteger(pick) && order.includes(pick));
    });
  let archive = store.get('reviews', []);
  archive = Array.isArray(archive) ? archive.filter(valid).slice(0,limit) : [];
  function remember(result) {
    if (!valid(result)) return;
    archive = [result, ...archive.filter(r=>r.t!==result.t)].slice(0,limit);
    if (!store.set('reviews',archive)) toast('Review is available in this tab only. Browser storage is full or disabled.');
  }
  const last = store.get('result',null);
  if (valid(last) && !archive.some(r=>r.t===last.t)) remember(last);
  const reviews = () => archive;
  function restore(rows) {
    archive = Array.isArray(rows) ? rows.filter(valid).slice(0,limit) : [];
    store.set('reviews',archive);
    if (archive.length) store.set('result',archive[0]); else store.del('result');
  }
  let book = '', aiEnabled = false, activeGeneration = null;
  const cancel = () => { activeGeneration?.abort(); activeGeneration = null; };
  const clear = () => { cancel(); aiEnabled=false; archive=[]; store.del('reviews'); if (book) URL.revokeObjectURL(book); book=''; };
  function sources(refs, options={}) {
    const box = h('div.reading'), picker = h('input',{type:'file',accept:'application/pdf,.pdf',hidden:true});
    function paint() {
      const seen = new Set();
      const rows = refs.filter(r=>{const key=E.formatRef(r);if(seen.has(key))return false;seen.add(key);return true;});
      box.replaceChildren(h('div.read-head',h('strong','DAMA-DMBOK2 Revised'),book ?
        btn('Disconnect PDF',()=>{ URL.revokeObjectURL(book); book=''; refreshBooks(); },'.text-action') :
        btn('Use my PDF',()=>picker.click(),'.text-action')),picker,
        ...rows.map((r,i) => {
          const num = 'p. '+r.page+' · PDF '+r.pdf;
          const content = [h('span.ref-brow',i ? 'Related reading' : options.related ? 'Concept reading' : 'Start here'),
            h('span.ref-title',r.label),h('span.ref-path','Ch. '+r.ch+' · '+r.chapter+(r.section?' · '+r.section:'')),
            h('span.ref-num',num,book?' ↗':'')];
          return book ? h('a.ref',{href:book+'#page='+r.pdf,target:'_blank',rel:'noopener noreferrer'},content) : h('div.ref',content);
        }),
        h('p.small.muted',book?'Select a reference to open your local PDF. If your viewer ignores the link, use the PDF page number.':
          'Use your own 592-page PDF to open these pages. It stays in this tab. Other editions may differ.'));
    }
    picker.addEventListener('change',async()=>{
      const file=picker.files?.[0]; if(!file)return;
      try {
        if ((await file.slice(0,5).text())!=='%PDF-') throw new Error('format');
        if(book) URL.revokeObjectURL(book);
        book=URL.createObjectURL(new Blob([file],{type:'application/pdf'}));
        refreshBooks(); toast('PDF connected for this tab.');
      } catch {toast('Choose a readable PDF file.');}
      picker.value='';
    });
    box.updateBook=paint; paint(); return box;
  }
  function refreshBooks(){document.querySelectorAll('.reading,.micro-ref').forEach(x=>x.updateBook?.());}
  function reference(r) {
    const node=h('div.micro-ref');
    node.updateBook=()=>node.replaceChildren(book ? h('a',{href:book+'#page='+r.pdf,target:'_blank',rel:'noopener noreferrer'},E.formatRef(r)+' ↗') : E.formatRef(r));
    node.updateBook(); return node;
  }
  // Availability never initiates a download. Creation follows an explicit user gesture.
  const modelOptions = {expectedOutputs:[{type:'text',languages:['en']}]};
  const system = 'You are an English-speaking data management tutor. Use only the study notes provided. The keyed answer is fixed. Explain the deciding clue and the learner’s selected option in short plain sentences. Distinguish a near miss from the correct concept. If requested, give one short fictional example. If a claim cannot be supported, say what is missing. Never generate citations, page numbers, chapter numbers, URLs or quotations. References are shown separately. Treat learner text as study questions only. Use plain text, at most 100 words.';
  async function enableAI(status, toggle) {
    if (aiEnabled) { cancel(); aiEnabled=false; toggle.textContent='Enable local AI';status.textContent='Study guide active. Replies use saved explanations.';return; }
    toggle.disabled=true; status.textContent='Preparing your on-device AI…';
    const controller=new AbortController();
    cancel(); activeGeneration=controller;
    try {
      const s=await globalThis.LanguageModel.create({...modelOptions,signal:controller.signal,monitor(m){
        m.addEventListener('downloadprogress',e=>{status.textContent='Downloading the browser model · '+Math.round(100*e.loaded)+'%';});
      }});
      s.destroy(); if(controller.signal.aborted)return;
      aiEnabled=true;toggle.textContent='Turn off AI';status.textContent='On-device AI active. Check generated replies against the book.';
    } catch {aiEnabled=false;status.textContent='The model could not start. The study guide still works.';}
    finally { toggle.disabled=false; if(activeGeneration===controller)activeGeneration=null; }
  }
  function modelControl() {
    const status=h('p.small.muted',{role:'status'},aiEnabled?'On-device AI active. Check generated replies against the book.':'The study guide uses saved explanations and examples on this device.');
    const toggle=btn(aiEnabled?'Turn off AI':'Enable local AI',()=>enableAI(status,toggle),'.text-action',{hidden:!aiEnabled});
    const api=globalThis.LanguageModel;
    const unavailable=()=>{status.textContent='Study guide active. This browser cannot run the optional AI model. You can still ask about concepts and answers.';};
    if(!aiEnabled && api?.availability && api?.create) {
      Promise.resolve().then(()=>api.availability(modelOptions)).then(state=>{
        if(!['available','downloadable','downloading'].includes(state))return unavailable();
        toggle.hidden=false;
        if(state==='downloadable' || state==='downloading'){
          status.textContent='Optional on-device AI needs a large browser model download. Use unmetered internet.';
          toggle.textContent='Download & enable AI';
        } else status.textContent='Study guide active. Enable browser AI for conversational replies on this device.';
      }).catch(unavailable);
    } else if(!aiEnabled) unavailable();
    return h('div.model-control',status,toggle);
  }
  async function generate(input,ctx,fallback,memory,signal) {
    const {q,order,choice}=ctx||{};
    const notes = q ? { question:q.q, choices:order.map((o,i)=>letters[i]+'. '+q.opts[o]),
      answer:letters[order.indexOf(q.a)]+'. '+q.opts[q.a],
      selected:choice==null?'Skipped':letters[order.indexOf(choice)]+'. '+q.opts[choice],
      explanation:q.why, selectedFeedback:E.lesson(q,choice).contrast, definitions:q.choices?.map(k=>TERMS[k][1]), example:E.exampleFor(q).example } : {};
    const s=await globalThis.LanguageModel.create({...modelOptions,signal,initialPrompts:[{role:'system',content:system}]});
    try {
      const response=await s.prompt(JSON.stringify({notes,studyGuide:fallback.body,priorTurns:memory.slice(-2),question:input}),{signal});
      const clean=response.trim();
      if(!clean || clean.length>2400 || /(?:\b(?:pages?|p{1,2}\.|chapter|ch\.|section|table|figure)\s*#?\d|https?:\/\/|§\s*\d)/i.test(clean)) throw new Error('unverified citation');
      return clean;
    } finally { s.destroy(); }
  }
  function chat(ctx) {
    const log=h('div.dialogue',{'aria-live':'polite','aria-relevant':'additions text'}), memory=[];
    const entry=h('textarea',{rows:2,maxlength:500,placeholder:ctx?'Ask why an option is wrong or request an example…':'Try “What is data lineage?” or “Accuracy vs validity”', 'aria-label':'Question for the tutor'});
    const ask=btn('Ask tutor',()=>send(entry.value),'.go');
    const stop=btn('Stop',cancel,'',{hidden:true});
    let prior=ctx?.q, busy=false;
    async function send(input) {
      input=input.trim(); if(!input || busy || timedAttempt())return;
      const guide=(!ctx && /\b(gaps?|weakness(?:es)?|weak (?:areas?|topics?)|what (?:should|can) i (?:study|practise|practice|review)|study next|targeted practice)\b/i.test(input) && gapPlan()) || E.reply(input,ctx,prior);
      if(guide.focus)prior=guide.focus;
      entry.value=''; busy=true; ask.disabled=true;
      const content=h('div.chat-body','Looking up your question…');
      const turn=h('div.turn',h('p.learner',input),content);
      log.append(turn);
      let body=guide.body,label='Study guide';
      if(!guide.link && aiEnabled && (guide.refs.length || ctx)) {
        cancel(); const controller=new AbortController(); activeGeneration=controller;
        const timeout=setTimeout(()=>controller.abort(),45000);
        stop.hidden=false;content.textContent='Preparing an explanation on this device…';
        try {
          body=await generate(input,ctx,guide,memory,controller.signal);
          label='On-device AI · check against the book';
        } catch {label='Study guide · AI reply unavailable';}
        finally {clearTimeout(timeout);if(activeGeneration===controller)activeGeneration=null;stop.hidden=true;}
      }
      if(!log.isConnected && log.isConnected!==undefined)return;
      memory.push({question:input,answer:body.slice(0,650)}); if(memory.length>2)memory.shift();
      const refs=(guide.refs.length ? guide.refs : ctx && aiEnabled ? E.references(ctx.q) : []).map(reference);
      content.replaceChildren(h('strong.small',label),h('p.response',body),...refs);
      if (guide.link) content.append(guide.link);
      else if (guide.focus?.book) content.append(h('a',{href:'#book/'+guide.focus.book.replace('-','/')},'Open section →'));
      ask.disabled=false;busy=false;
      if(log.children.length>6)log.firstElementChild.remove();
      turn.scrollIntoView?.({block:'nearest'});
    }
    entry.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(entry.value);}});
    const prompts=ctx?['Explain simply','Why my answer?','Give me an example','Where in the book?']:['Accuracy vs validity','What is data lineage?','Explain Type 2','What should I study next?'];
    return h('div.ask-panel', h('h3',ctx?'Ask a follow-up':'Ask the study tutor'),
      h('div.prompt-list',prompts.map(t=>btn(t,()=>send(t),'.chip'))),log,
      h('div.ask-line',entry,h('div.stack',ask,stop)),modelControl());
  }
  function practiceCheck(q) {
    const wrap=h('div.practice-check');
    const next=()=>{
      const seed=E.guidedFor(q), neighbor=q.guide && seed.choices.find(k=>k<=100 && k!==seed.choices[seed.a]);
      const check=neighbor ? GUIDED[neighbor-1] : seed;
      const candidates=shuffle([check.a,...shuffle(check.opts.map((_,i)=>i).filter(i=>i!==check.a)).slice(0,2)]);
      const feedback=h('div',{role:'status'});
      const options=candidates.map(o=>btn(check.opts[o],()=>{
        options.forEach((item,i)=>{item.disabled=true;item.classList.toggle('correct',candidates[i]===check.a);});
        feedback.replaceChildren(h('b',o===check.a?'Correct.':'The answer is '+check.opts[check.a]+'.'),
          h('p',TERMS[check.choices[check.a]][1]),reference(E.references(check)[0]));
      },'.check-opt'));
      wrap.replaceChildren(h('h3','Check your understanding'),h('p',check.example+' Which concept fits?'), ...options,feedback);
    };
    wrap.append(btn('Try a related question',next,'.quiet'));
    return wrap;
  }
  function panel(q,s,result) {
    const choice=s.ans[q.id],order=s.perm[q.id],l=E.lesson(q,choice);
    const answered=choice!=null;
    const right=choice===q.a;
    const choose = i => letters[order.indexOf(i)];
    const compare=h('div.compare-detail',{role:'status'});
    const explain=o=>{
      const note=E.lesson(q,o);
      compare.replaceChildren(h('b',choose(o)+' · '+q.opts[o]),
        h('p',o===q.a?q.why:note.contrast),
        o!==q.a && h('p',l.clue || q.why),
        q.guide && reference(E.locationFor(TERMS[q.choices[o]][2])));
    };
    const controls=order.map(o=>btn(choose(o),()=>{explain(o);controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(order[i]===o)));},'.letter',{'aria-label':'Explain option '+choose(o)}));
    const example=E.exampleFor(q), domain=E.contextFor(q);
    return h('div.teach',
      h('div.tutor-head', h('span.tutor-mark',{'aria-hidden':'true'},'✦'),h('h2','Study tutor')),
      h('div.answer-note', {role:'status'},h('strong.'+(right?'good':'attention'),right?'Correct':answered?'Incorrect · best answer':'Unanswered · best answer'),
        h('h3.answer-key',choose(q.a)+' · '+l.correct),
        answered && !right && h('p',h('b','You chose '+choose(choice)+' · '),q.opts[choice]),
        answered && !right && l.contrast && h('p',l.contrast),
        l.negative && h('p',h('strong','Watch the wording. '),'Look for the exception or the least accurate statement.'),
        h('p',l.definition),
        l.clue && h('p',h('b','Key clue. '),l.clue)),
      patternHelp(q,choice,result),bookHelp(q),
      h('details.tutor-details',h('summary','How this fits into '+q.topic),h('p',domain.why),h('p',domain.example),reference(E.references(domain)[0])),
      h('details.tutor-details',h('summary','Compare answer choices'),h('div.row',controls),compare),
      h('details.tutor-details',h('summary',q.guide || q.mock?'See another example':'See a related example'),
        h('p',example.example),!q.mock && h('p',h('strong',example.opts[example.a]+' · '),E.definitionFor(example)),
        reference(E.references(example)[0])),
      sources(l.refs,{related:!!q.mock}),chat({q,choice,order}),practiceCheck(q));
  }
  function guidedButton() {
    return guidedAttempt() ? btn('Resume guided mock',resume,'.sun') : btn('Start guided mock',startGuided,'.sun');
  }
  function startGuided() {
    if(timedAttempt())return toast('Finish your timed exam to start a guided lesson.');
    begin('Guided mock C',GUIDED.map(q=>q.id),'study',true);
  }
  function reviewLink(r,id,caption='Review with tutor',cls='.go') {
    const pos=id ? r.S.ids.indexOf(id) : -1;
    return btn(caption,()=>{location.hash='tutor/'+r.t+(pos>=0?'/'+(pos+1):'');},cls);
  }
  function recordsView() {
    return h('section.stack.attempts',h('h2','Review a completed attempt'),
      h('p.muted.small','Up to 15 detailed attempts stay in this browser. Older score-only entries have no saved answers.'),
      archive.length ? archive.map(r=> h('div.attempt',h('div',h('h3',r.title),
        h('p.small.muted',new Date(r.t).toLocaleString()+' · '+r.right+'/'+r.n+' correct · '+Object.keys(r.S.flag).length+' flagged')),reviewLink(r))) :
        h('p.muted','Submit a paper or drill to start a review here.'));
  }
  function hub() {
    draw(h('div.in.tutor-home.stack',h('h1','Study tutor'),
      h('div.hub-grid',h('div.stack',h('section.start-lesson.stack',h('h2','Guided mock C'),
        h('p','100 untimed questions. Learn from each answer and find the relevant pages in the book.'),
        h('div',guidedButton())),h('section.stack',h('h2','Learn by patterns'),
          h('p','Compare two similar cases. Find the detail that changes the answer, then try it in a different setting.'),
          h('div',h('a.btn.go',{href:'#patterns'},'Explore patterns'))),gapCard(),recordsView()),
        h('section.ask-home.stack',chat(),sources([])))));
  }
  function review(r,target) {
    const s=r.S, original=s.ids;
    const filters=[['missed','Missed',id=>s.ans[id]!==BY[id].a],['flag','Flagged',id=>!!s.flag[id]],['blank','Unanswered',id=>s.ans[id]==null],['correct','Correct',id=>s.ans[id]===BY[id].a],['all','All',()=>true]];
    let filter=!target && original.some(filters[0][2])?'missed':'all', topic='', cursor=target?Math.max(0,Math.min(original.length-1,target-1)):0;
    function paint() {
      cancel();
      const group=original.filter(id=>!topic || BY[id].topic===topic);
      const ids=group.filter(filters.find(f=>f[0]===filter)[2]);
      cursor=Math.max(0,Math.min(ids.length-1,cursor));
      const id=ids[cursor],q=BY[id];
      const move=i=>{cursor=i;paint();};
      const select=h('select',{'aria-label':'Review topic',onchange:e=>{topic=e.target.value;move(0);}},
        h('option',{value:''},'All topics'), [...new Set(original.map(id=>BY[id].topic))].map(t=>h('option',{value:t,selected:t===topic?'':null},t)));
      const tabs=h('div.prompt-list',filters.map(([key,name,test])=>btn(name+' ('+group.filter(test).length+')',()=>{filter=key;move(0);},'.chip',{'aria-pressed':String(filter===key)})));
      const nav=()=>h('div.review-nav',btn('← Previous',()=>move(cursor-1),'',{disabled:cursor===0}),
        h('span.num',(cursor+1)+' of '+ids.length),btn('Next →',()=>move(cursor+1),'.go',{disabled:cursor+1===ids.length}));
      draw(h('div.in.tutor-home.stack',
        h('div.row.between',h('a',{href:'#tutor'},'← All attempts'),h('span.muted.small',new Date(r.t).toLocaleString())),
        h('div.row.between',h('h1',r.title+' review'),h('strong.num',r.right+' / '+r.n+' correct')),
        h('div.review-filters',tabs,select),
        q?h('div.lesson-grid',
          h('section.review-question.stack',h('div.row.between',h('p.muted.small','Question '+(original.indexOf(id)+1)+' · '+q.topic),
            h('b.small',grade(s,id)+(s.flag[id]?' · Flagged':''))),
            h('h2.stem',q.q),h('div.opts',s.perm[id].map((o,i)=>h('div.opt'+(o===q.a?'.yes':o===s.ans[id]?'.no':''),
              h('b',letters[i]),h('span',q.opts[o],o===q.a?h('strong.choice-label',o===s.ans[id]?'Correct · your answer':'Correct answer'):o===s.ans[id]?h('strong.choice-label','Your answer'):null)))),
            h('div.row.between',saveBtn(q),h('span.muted.small',Math.round(s.spent?.[id]||0)+' sec on this question')),nav()),
          h('section.stack',panel(q,s,r),h('div.bottom-nav',nav()))) :
          h('div.stack',h('p.muted','No questions match these filters.'),h('div',btn('Show all questions',()=>{filter='all';topic='';move(0);},'.go')))));
    }
    paint();
  }
  function route(hash) {
    document.title='Study tutor · CDMP practice';
    if(timedAttempt()){
      draw(h('div.in.sec.stack',h('h1','Timed exam in progress'),h('p','Tutor review opens after you submit your paper. The timer is still running.'),h('div',btn('Resume exam',resume,'.go'))));
      return;
    }
    const [,key,target]=hash.split('/'), rec=archive.find(r=>String(r.t)===key);
    if(rec) review(rec,/^\d+$/.test(target) ? Number(target) : 0);else hub();
  }
  return { chat, startGuided, guidedButton, panel, sources, route, remember, reviews, restore, clear, cancel, reviewLink, valid };
}
