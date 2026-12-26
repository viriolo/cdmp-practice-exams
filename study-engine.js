// Answers and page pointers are independent from the optional generative model.
// Every resource used by the search index ships with the static app.
const StudyEngine = (() => {
  const chapterStarts = [19, 51, 69, 99, 123, 166, 209, 257, 287, 329, 361, 395, 424, 471, 503, 521, 541];
  const chapters = ['Data Management', 'Data Handling Ethics', 'Data Governance', 'Data Architecture',
    'Data Modeling and Design', 'Data Storage and Operations', 'Data Security', 'Data Integration and Interoperability',
    'Document and Content Management', 'Reference and Master Data', 'Data Warehousing and Business Intelligence',
    'Metadata Management', 'Data Quality Management', 'Big Data and Data Science', 'Data Management Maturity Assessment',
    'Data Management Organization and Role Expectations', 'Data Management and Organizational Change Management'];
  function locationFor(key) {
    if (typeof key==='string' && key.startsWith('book/')) {
      const {ch,section,page,label}=BookGuide.byId.get(key.slice(5));
      return {ch,chapter:chapters[ch-1],section:'§'+section,page,pdf:page+4,label};
    }
    const page = parseInt(key, 10), ch = chapterStarts.filter(n => n <= page).length;
    const [section, label] = READINGS[key] || ['', ''];
    return { page, pdf:page + 4, ch, chapter:chapters[ch - 1],
      section: /^\d/.test(section) ? '§' + section : section, label };
  }
  // Related reading for the original papers, selected by the subject on the printed page.
  const links = [
    [22,34],[29,38],[32,169],[39,34],[56,67],[62,54],[67,61],
    [75,93],[76,89],[77,526],[79,76],[80,22],[85,34],[89,76],[92,403],[96,530],
    [104,115],[108,143],[110,417],[120,106],[129,144],[132,153],[134,154],[136,145],
    [139,368],[143,106],[147,267],[149,155],[154,130],[156,195],[164,462],[171,195],[174,271],
    [176,193],[179,201],[183,126],[187,266],[200,192],[215,237],[220,243],[225,217],[234,245],[255,239],
    [264,371],[266,186],[271,276],[285,417],[292,400],[297,336],[301,311],[302,308],[312,299],[326,302],
    [335,356],[338,332],[342,350],[346,339],[350,352],[359,335],[367,368],[371,138],[376,260],[393,374],
    [399,421],[401,405],[407,403],[410,415],[416,408],[419,285],[423,399],[429,442],[434,445],
    [440,458],[449,454],[453,456],[457,442],[470,434],[478,499],[501,476],[520,34],[570,87]
  ];
  function references(q) {
    if (q.guide || q.mock || q.card) return (q.refs || MOCK_READINGS[q.id]).map(locationFor);
    if (q.id === '4-41') return [locationFor(413), locationFor(414)];
    const corrections = { '4-53':334, '4-65':105, '5-126':180, '5-130':65, '6-20':150, '6-34':398 };
    const source = locationFor(corrections[q.id] || q.page);
    const label = q.sec.replace(/^Ch\.\s*\d+\s*[–—-]?\s*/, '');
    const parts = label.match(/^(§[\d.\u2013]+)\s+(.+)$/);
    source.section = parts ? parts[1] : '';
    source.label = parts ? parts[2] : label;
    const related = links.find(([last]) => q.page <= last)?.[1] || 38;
    return [source, locationFor(related === q.page ? 38 : related)];
  }
  const formatRef = r => ['Ch. ' + r.ch, r.section, r.label, 'p. ' + r.page, 'PDF ' + r.pdf].filter(Boolean).join(' · ');
  const normal = s => s.toLowerCase().replace(/\b(\w+)isation\b/g, '$1ization').replace(/\b(\w+)ised\b/g,'$1ized')
    .replace(/\bmodelling\b/g,'modeling').replace(/[^a-z0-9]+/g,' ').trim();
  const stop = new Set('a an and are as at be by can could did do does for from get give go has have how i in into is it its me my of on or our please should show so tell that the their them these this to use was we what when where which who why will with would you your explain difference between simply simple example examples data answer book about understand mean means instead than versus vs more option correct wrong concept again compare'.split(' '));
  const words = text => [...new Set(normal(text).split(' ').filter(x => (x.length > 1 || /^[0-9]$/.test(x)) && !stop.has(x)).map(x=>x.replace(/s$/,'')))];
  const aliases = { 'dq':'data quality', 'mdm':'master data management','bi':'business intelligence',
    'dw':'data warehouse','rbac':'role based access control','scd':'dimension change',
    'cdc':'change data capture','rpo':'recovery point objective','rto':'recovery time objective',
    'erd':'entity relationship','technical steward':'technical data steward','data steward':'data stewardship',
    'lineage':'lineage','data quality dimensions':'validity completeness consistency accuracy timeliness uniqueness' };
  const expand = s => normal(s).replace(/\b(dq|mdm|bi|dw|rbac|scd|cdc|rpo|rto|erd|technical steward|data quality dimensions)\b/g, k=>aliases[k] || k);
  const index = QUESTIONS.map(q => {
    const title = q.opts[q.a], key = normal(title), label = references(q)[0].label;
    return { q, key, title:words(title), head:words(label), body:words(q.q + ' ' + q.why), area:words(q.topic) };
  });
  const counts = new Map();
  for (const d of index) for (const w of new Set([...d.title, ...d.head, ...d.body]))
    counts.set(w, (counts.get(w) || 0) + 1);
  // Inverse document frequency gives a rare subject term more weight than generic exam wording.
  function search(text, opts={}) {
    const query = expand(text), tokens = words(query);
    if (!tokens.length) return [];
    const scored = [];
    for (const d of index) {
      if (opts.skip === d.q.id || (opts.topic && d.q.topic !== opts.topic) || (opts.guided && !d.q.guide)) continue;
      const exact = d.key.length >= 3 && (' ' + query + ' ').includes(' ' + d.key + ' ');
      let score = 0, hits = 0;
      for (const w of tokens) {
        const weight = d.title.includes(w) ? 5 : d.head.includes(w) ? 3 : d.body.includes(w) ? 1 : d.area.includes(w) ? .3 : 0;
        if (weight) { score += weight * Math.log(1 + index.length / ((counts.get(w)||0)+1)); hits++; }
      }
      if (hits) scored.push({q:d.q, score:score * hits / tokens.length + (exact ? 55 : 0) + (d.q.guide ? 1 : 0)});
    }
    return scored.sort((a,b) => b.score - a.score).slice(0,opts.limit || 3).map(d=>d.q);
  }
  // Prefer a taught concept over a passing mention in an exam distractor.
  const core = CONCEPTS.map(([title, why, example, refs, aliases]) =>
    ({ card:true, q:title, a:0, opts:[title], why, example, refs, aliases }));
  const aliasById = {
    1:['owner'],2:['business steward'],3:['technical steward'],6:['dgc'],8:['dgo'],12:['cardinality'],13:['arity'],
    17:['fk'],20:['composite key'],23:['accurate'],24:['valid data'],30:['profiling'],31:['root cause','rca'],
    37:['glossary'],38:['dictionary'],45:['reference'],46:['master'],48:['sor'],57:['grain','granularity'],
    60:['type 1','scd1','scd 1'],61:['type 2','scd2','scd 2'],62:['type 3','scd3','scd 3'],
    65:['edm'],68:['conceptual model'],69:['logical model'],70:['physical model'],71:['elt','extract load transform'],
    72:['etl','extract transform load'],73:['cdc','change data capture'],74:['pub sub','publish subscribe'],
    82:['rbac'],85:['durable'],95:['data life cycle','lifecycle'],103:['pk'],118:['ods'],121:['encryption'],125:['backup','backups'],
    131:['warehouse','dw','warehousing','data warehousing'],132:['predictive'],98:['prescriptive']
  };
  const vocabulary = [...core];
  for (const [id,[title,why,page]] of Object.entries(TERMS)) {
    const item = GUIDED[id-1] || {card:true,q:title,opts:[title],a:0,why,example:TERM_EXAMPLES[id],refs:[page]};
    if (vocabulary.some(d=>d.opts[d.a] === title)) continue;
    vocabulary.push({...item,aliases:aliasById[id]||[]});
  }
  const dictionary = vocabulary.slice();
  for (const card of BookGuide.cards) {
    if (!dictionary.some(entry=>normal(entry.opts[entry.a])===normal(card.q))) vocabulary.push(card);
  }
  const phrases = vocabulary.flatMap(item=>[item.opts[item.a],...item.aliases].map(name=>[normal(name),item]))
    .sort((a,b)=>b[0].length-a[0].length);
  function concepts(text) {
    const seen=[], hits=[];
    const haystack = ' '+text.replace(/\btype (one|two|three)\b/g,(_,n)=>'type '+({one:1,two:2,three:3})[n])+' ';
    for (const [name,item] of phrases) {
      if (seen.includes(item)) continue;
      if (name==='reference' && !/\bmaster\b/.test(text) || name==='master' && !/\breference\b/.test(text)) continue;
      const i = haystack.indexOf(' '+name+' ');
      if (i<0 || hits.some(h=>i<h.end && i+name.length>h.start)) continue;
      hits.push({item,start:i,end:i+name.length}); seen.push(item);
    }
    return hits.sort((a,b)=>a.start-b.start).map(hit=>hit.item);
  }
  const definitionFor = item => item.guide ? TERMS[item.choices[item.a]][1] : item.why;
  const describe = item => [item.opts[item.a],definitionFor(item),item.example].filter(Boolean).join('\n');
  function contextFor(q) {
    if (q.book) return BookGuide.cards.find(d=>d.book===BookGuide.byId.get(q.book).ch+'-1');
    const key=TOPIC_KEYS[TOPICS.findIndex(t=>t.name===q.topic)];
    return core.find(d=>d.q===key);
  }
  const TOPIC_KEYS=['Data governance','Data modelling','Data quality','Metadata','Master data management',
    'Business intelligence','Data architecture','Data integration','Data security','Data storage and operations',
    'Document and content management','Data management','Big data','Data ethics'];
  function exampleFor(q) {
    if (q.guide || q.card && q.example) return q;
    if (q.mock) return {...q, example:MOCK_EXAMPLES[q.id]};
    if (q.card) return q;
    const concept = concepts(normal(q.opts[q.a])).find(d=>d.example && normal(d.opts[d.a])===normal(q.opts[q.a]));
    if(concept) return concept;
    const close = GUIDED.filter(g=>references(g)[0].page===references(q)[0].page);
    if(close.length) return close.find(g=>normal(q.q).includes(normal(g.opts[g.a]))) || close[0];
    return contextFor(q);
  }
  function guidedFor(q) {
    if (q.guide) return q;
    const matches = search(q.opts[q.a]+' '+q.q, {guided:true,topic:q.topic,limit:1});
    return matches[0] || GUIDED.find(g=>g.topic===q.topic) || GUIDED[0];
  }
  function lesson(q, choice) {
    const correct = q.opts[q.a];
    const negative = /\b(NOT|FALSE|LEAST|EXCEPT|INCORRECT)\b/.test(q.q);
    const definition = definitionFor(q);
    let contrast = '';
    if (choice == null) contrast = 'You left this unanswered. Look for the condition that separates the best choice from the other options.';
    else if (choice !== q.a) {
      if (q.book) contrast = q.contrasts[choice];
      else if (q.guide) contrast = TERMS[q.choices[choice]][1];
      else if (q.mock) contrast = CHOICE_NOTES[q.id][choice - (choice>q.a ? 1 : 0)];
      else {
        const match = termMatch(q.opts[choice]);
        contrast = match ? match[1] : negative ? 'This question asks for the exception. Check which choice conflicts with the rule.' :
          'Test that choice against the condition in the question, then compare it with the explanation below.';
      }
    }
    return { correct, definition, contrast, clue:q.clue || '', negative, refs:references(q) };
  }
  function termMatch(text) {
    const value = normal(text);
    const item = vocabulary.find(d=>normal(d.opts[d.a])===value);
    return item && [item.opts[item.a],definitionFor(item)];
  }
  function reply(question, ctx, prior) {
    const raw = question.trim(), text = normal(raw);
    const lookup = s => search(s,{limit:2});
    const { q, choice, order } = ctx || {};
    const refs = q ? references(q) : [];
    const direct = q && (/^(?:why |what about |explain |compare |why not |why is |why was |why isn t |why wasn t |)(?:answer |option |choice )?([a-e])(?: |$)/i.exec(text) ||
      /\b(?:option|choice|answer) ([a-e])\b/i.exec(text));
    const isExample = /\b(examples?|scenario|illustrate|real life|analogy)\b/.test(text);
    const pointer = /\b(book|pages?|where|chapter|section|dmbok2?|references|pdf|read more|look it up|source)\b/.test(text) || /\breference\b(?! data| list| and master)/.test(text);
    const contextual = /\b(my|wrong|picked|chose|missed|instead|here|this question|right answer|correct answer|not correct|incorrect|this answer|clue|this option|my choice)\b/.test(text);
    if (direct && order['ABCDE'.indexOf(direct[1].toUpperCase())]===undefined)
      return {body:'Choose an option from A to '+ 'ABCDE'[order.length-1]+'.',refs,focus:q};
    if (direct) {
      const label = direct[1].toUpperCase(), option = order['ABCDE'.indexOf(label)], l = lesson(q,option);
      const prefix = label + ' · ' + q.opts[option];
      const body = option===q.a ? 'This is the correct choice. ' + q.why : [l.contrast, 'The best answer is ' + l.correct + '.', q.why].join(' ');
      const alt = q.guide && option!==q.a ? [locationFor(TERMS[q.choices[option]][2])] : [];
      return {body:prefix+'\n'+body,refs:unique([...refs,...alt]),focus:q};
    }
    const terms = concepts(text);
    if (terms.length>=2 && /\b(vs|versus|difference|compare|different|and|between|or|distinguish)\b/.test(text)) {
      const pair = terms.slice(0,2);
      return {body:pair.map(describe).join('\n\n'),refs:unique(pair.map(item=>references(item)[0])),focus:pair[0]};
    }
    if(q && /\b(context|bigger picture|how does this fit|why does this matter|why is this important)\b/.test(text)) {
      const domain=contextFor(q);
      return {body:domain.q+'\n'+domain.why+'\n\nIn this question\n'+q.why,
        refs:unique([refs[0],references(domain)[0]]),focus:q};
    }
    if (q && contextual && !isExample && !pointer) {
      const l=lesson(q,choice);
      const detail=choice==null ? 'You skipped this item.' : choice===q.a ? 'You chose the correct answer.' : 'You chose '+q.opts[choice]+'. '+l.contrast;
      return {body:detail+'\nThe best answer is '+l.correct+'. '+q.why,refs,focus:q};
    }
    const general = /^(explain( it| this| simply| again| in simple terms)?|simplify|simpler|in plain english|why|why is that|what does that mean|give me an example|another example|show me an example|example|what s the clue|help me understand|explain more|what does this mean)$/.test(text);
    const topic = text.replace(/\b(book|pages?|references?|dmbok2?|chapter|section|pdf|find|further|read|source|look|up|that|this|there|covered|found|located|other|example|real life|another|scenario|instead|explanation|simpler|context|practical|plain english|terms|words)\b/g,' ');
    // A request for elaboration should stay on the current lesson even if a
    // generic word like 'step' also occurs in a different question stem.
    const followUp = (q || prior) && (general || pointer || isExample ||
      /\b(it|this|that|why|answer|question|step by step|help me|simplify|elaborate|simpler|more detail|clue|i am new|explain again|confused)\b/.test(text));
    const match = terms[0] || (general || followUp || !words(topic).length ? null : lookup(topic)[0]);
    const focus = contextual && q ? q : match || prior || q;
    if (!focus || (!followUp && !general && !isExample && !contextual && !match && !pointer && words(topic).length)) {
      return {body:'I could not find a reliable match in the study guide. Try a term such as “data lineage” or “accuracy vs validity”, or ask about an option by letter.',refs:[]};
    }
    if (isExample) {
      const e=exampleFor(focus);
      return {body:(e.id===focus.id?'Example':'Related example')+'\n'+(e.example||e.q)+'\n\n'+e.opts[e.a]+' — '+definitionFor(e),refs:references(e),focus:e};
    }
    const r=references(focus), l=lesson(focus);
    if (pointer) {
      const connection=r[1]?' Then read “'+r[1].label+'” for the connection.':'';
      return {body:'Start with “'+r[0].label+'” in '+r[0].chapter+'.'+connection+'\n'+focus.why,refs:r,focus};
    }
    if (q && focus===q && /\b(step by step|help me|explain simply|in simple|simpler|i am new|plain english|break it down)\b/.test(text)) {
      const worked=exampleFor(q);
      const steps=['1. The best answer is '+l.correct, '2. '+q.why, '3. '+(q.guide || q.mock?'Example':'Related example')+' — '+worked.example];
      return {body:steps.join('\n\n'),refs:r,focus:q};
    }
    const answer = focus.card || (focus.guide && focus.id !== q?.id) ? describe(focus) :
      l.correct+'\n'+l.definition+(l.clue?'\n\n'+l.clue:'');
    return {body:answer,refs:r,focus};
  }
  function unique(refs) {
    return refs.filter((r,i)=>refs.findIndex(x=>formatRef(x)===formatRef(r))===i);
  }
  return { dictionary, references, formatRef, locationFor, lesson, exampleFor, guidedFor, definitionFor, search, reply, contextFor };
})();
