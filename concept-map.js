// The contrast lessons and the additional links form one navigable graph.
// Each view shows a neighbourhood. All diagram labels and actions are ordinary HTML.
const ConceptMap = (() => {
  const nodes = new Map();
  const keyFor = name => ({
    'Recovery point objective (RPO)':'rpo', 'Recovery time objective (RTO)':'rto',
    'Making backups':'backup', 'Change data capture (CDC)':'cdc'
  })[name] || name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  function concept(s,p) {
    const id = keyFor(s.name);
    if (!nodes.has(id)) nodes.set(id,{id, name:s.name, rule:s.rule, topics:[], pairs:[], links:[]});
    const node = nodes.get(id);
    node.pairs.push(p);
    if (!node.topics.includes(p.topic)) node.topics.push(p.topic);
    return node;
  }
  function connect(a,b,forward,reverse,details) {
    a.links.push({target:b, label:forward, ...details});
    b.links.push({target:a, label:reverse, ...details});
  }
  for (const pair of PATTERNS) {
    const [a,b] = pair.sides.map(s=>concept(s,pair));
    connect(a,b,'Compare with','Compare with',{pair});
  }
  for (const [a,b,label,reverse,reason,example] of CONCEPT_LINKS) {
    connect(nodes.get(a), nodes.get(b), label, reverse, {reason,example});
  }
  const origin = source => {
    const raw = (source||'').replace(/^map\/(?:(?:case|path)\/)?[^/]+\/[^/]+\/?/,'');
    return /^(result|progress|sit|book\/\d+-[\d.]+|tutor\/\d+\/\d+)$/.test(raw) ? raw : '';
  };
  const suffix = from => origin(from)?'/'+origin(from):'';
  const href = (node,to,from) => '#patterns/map/'+node.id+'/'+to.id+suffix(from);
  function forPair(p,from,focus) {
    const [a,b] = p.sides.map(s=>nodes.get(keyFor(s.name)));
    const useB = focus ? keyFor(focus)===b.id : b.links.length>a.links.length;
    return useB ? href(b,a,from) : href(a,b,from);
  }
  const storyPath = (s,i,from) => '#patterns/map/case/'+s.id+'/'+i+suffix(from);
  const pathHref = (a,b,from) => '#patterns/map/path/'+a.id+'/'+b.id+suffix(from);

  // Breadth-first search only follows explicit teaching links. Pick one of the shortest routes.
  function between(start,end) {
    if (start.id>end.id) return between(end,start).reverse();
    const parents=new Map([[start,null]]);
    for (const current of parents.keys()) {
      if (current===end) {
        const path=[];
        for (let n=end;n;n=parents.get(n)) path.unshift(n);
        return path;
      }
      for(const {target} of current.links) if(!parents.has(target)) parents.set(target,current);
    }
    return [];
  }

  // Variable-height grid rows align each curved connector with the centre of its button.
  function wires(edges) {
    const svg = (tag,attrs) => {
      const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,v);
      return e;
    };
    const lines=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true',focusable:'false'});
    edges.forEach((edge,i)=>{
      const y=(i+.5)*100/edges.length;
      const path=svg('path',{d:'M0 50 C48 50 50 '+y+' 100 '+y,fill:'none',
        'vector-effect':'non-scaling-stroke','data-line':edge.target.id,
        'stroke-dasharray':edge.pair?'none':'5 4','stroke-linecap':'round'});
      lines.append(path);
    });
    return lines;
  }
  function create({h,btn,draw,dlg,tutor,marked,backLink,needs,score}) {
    const labelFor = n => n.id==='rpo'?'RPO':n.id==='rto'?'RTO':n.id==='cdc'?'CDC':n.name;
    function icon() {
      return h('span.cm-icon',{'aria-hidden':'true'},h('i'),h('i'),h('i'));
    }
    const mapLink = (pair,from,focus) => h('a.btn.quiet.cm-link',{href:forPair(pair,from,focus)},icon(),'Concept map');
    const lesson = (p,route,label) => h('a.btn.cm-lesson',{href:'#patterns/'+p.id+'/'+route.slice('#patterns/'.length)},label);
    const readings = list => {
      const refs = new Set();
      for(const node of list) for(const p of node.pairs) {
        for (const s of p.sides) if(keyFor(s.name)===node.id) refs.add(String(s.ref));
      }
      return h('details.tutor-details.cm-refs',h('summary','Find it in the DMBOK'),
        tutor.sources([...refs].map(StudyEngine.locationFor),{related:true}));
    };
    function picker(node,from,connecting=false) {
      const list=h('div.pattern-list'),status=h('p.muted.small',{role:'status'});
      const search=h('input',{type:'search','aria-label':'Find a concept',placeholder:'Search for a concept or acronym',oninput:paint});
      const filter=h('select',{'aria-label':'Choose a topic',onchange:paint},
        h('option',{value:''},'All topics'),h('option',{value:'retry'},'Needs practice'),
        [...new Set(PATTERNS.map(p=>p.topic))].map(t=>h('option',{value:t},t)));
      const terms=s=>s.toLowerCase().replaceAll('iz','is').replaceAll('modell','model').split(/[^a-z0-9]+/).filter(Boolean);
      const ordered=[...nodes.values()].filter(n=>!connecting || n!==node).sort((a,b)=>a.name.localeCompare(b.name,'en'));
      function paint() {
        const query=terms(search.value||''), topic=filter.value;
        const rows=ordered.filter(n=>(!topic || (topic==='retry'?n.pairs.some(needs):n.topics.includes(topic))) &&
          query.every(term=>terms(n.name+' '+n.id+' '+n.topics.join(' ')).some(t=>t.startsWith(term))));
        status.textContent=rows.length? rows.length+' concept'+(rows.length===1?'':'s'):'No matches. Try another term or topic.';
        list.replaceChildren(...rows.map(n=>h('a.pattern-list-item',
          {href:connecting?pathHref(node,n,from):href(n,n.links[0].target,from),onclick:()=>dlg.close(),'aria-current':n===node?'true':null},
          h('span',h('b',n.name),h('small',n.topics.join(' · '))),
          h('span.num',n.links.length+' links'))));
        list.scrollTop=0;
      }
      dlg.replaceChildren(h('div.stack.pattern-picker',
        h('div.row.between',h('h2',{id:'dlg-h'},connecting?'Connect '+labelFor(node)+' to…':'Find a concept'),btn('Close',()=>dlg.close(),'.quiet')),
        search,filter,status,list));
      paint(); dlg.showModal();search.focus();
    }
    function toolbar(node,from,story) {
      const pick=h('select',{'aria-label':'Follow a workplace case',onchange:e=>{
        const chosen=CONCEPT_STORIES.find(s=>s.id===e.target.value);
        location.hash=chosen?storyPath(chosen,0,from):href(node,node.links[0].target,from);
      }},h('option',{value:''},story?'Back to free exploration':'Follow a workplace case…'),
      CONCEPT_STORIES.map(s=>h('option',{value:s.id,selected:story===s?'':null},s.title)));
      return h('div.cm-head',h('div.stack',
        h('div.row',backLink(from) || h('a',{href:'#patterns'},'← Patterns')),
        h('h1',icon(),'Concept map')),
        h('div.row',btn('Find a concept',()=>picker(node,from),'.go'),
          !story && btn('Connect two concepts',()=>picker(node,from,true)),pick));
    }
    function explanation(edge) {
      if(!edge.pair) return [h('p',edge.reason),h('div.cm-applied',h('b','At work'),h('p',edge.example))];
      const pair=edge.pair;
      const cues=pair.sides.map(s=>h('p.cm-cue',h('b',s.name),h('span',marked(s.example))));
      return [h('p',pair.setup),h('div.cm-cues',cues),h('p.small.muted',pair.question)];
    }
    function pathView(path,from) {
      const start=path[0],end=path.at(-1),url=pathHref(start,end,from);
      const title=labelFor(start)+' → '+labelFor(end);
      document.title=title+' · Concept map · CDMP practice';
      const route=h('ol.cm-route',{'aria-label':'Concepts along the path'});
      path.forEach((node,i)=>{
        const next=path[i+1],edge=node.links.find(e=>e.target===next);
        const nodeLink=href(node,next||path[i-1],from);
        route.append(h('li'+(edge?.pair?'.cm-contrast':''),
          h('a.cm-waypoint',{href:nodeLink},h('strong',node.name),h('small',node.topics[0])),
          edge && h('details.cm-bridge',{open:path.length===2?'':null},
            h('summary',{'aria-label':node.name+' · '+edge.label+' · '+next.name},edge.label),
            h('div.stack',explanation(edge),
              h('div.row',h('a',{href:nodeLink},'View this branch →'),
                edge.pair && lesson(edge.pair,url,'Compare and practise')),readings([node,next])))));
      });
      draw(h('div.in.cm-home.stack',toolbar(start,from),
        h('section.cm-path.stack',h('div.row.between',h('h2',title),
          h('a',{href:pathHref(end,start,from)},'Reverse path ⇄')),
          h('p.muted','One route through the study topics. Open each line to see how the two neighbouring concepts relate.'),route)));
    }
    function storyView(story,step,from) {
      const [id,action,example]=story.steps[step],node=nodes.get(id);
      const path=storyPath(story,step,from), prev=step>0?nodes.get(story.steps[step-1][0]):null;
      const edge=prev?.links.find(e=>e.target===node);
      const last=step===story.steps.length-1;
      const move=(j,text,cls='')=>h('a.btn'+cls,{href:storyPath(story,j,from)},text);
      const active=h('h2',{tabindex:-1},action);
      document.title=story.title+' · CDMP practice';
      draw(h('div.in.cm-home.stack',toolbar(node,from,story),
        h('section.cm-story.stack',
          h('div.stack.cm-story-intro',h('span.cm-eyebrow','Follow a workplace case'),h('h2',story.title),h('p',story.lead)),
          h('nav.cm-road',{'aria-label':'Steps in this case'},story.steps.map(([key],i)=>
            h('a.cm-stop',{href:storyPath(story,i,from),'aria-current':i===step?'step':null,'data-complete':i<step?'yes':null},
              h('b',i+1),h('span',labelFor(nodes.get(key)))))),
          h('div.cm-story-detail.stack',
            h('span.cm-eyebrow','Step '+(step+1)+' of '+story.steps.length+' · '+node.name),
            active,h('p',example),
            edge && h('p.cm-connection',h('b',prev.name+' → '+node.name),edge.pair?edge.pair.question:edge.reason),
            h('div.row.between',h('div.row',step>0 && move(step-1,'← Previous'),last?move(0,'Start again'):move(step+1,'Next step →','.go')),
              h('a',{href:href(node,prev||nodes.get(story.steps[1][0]),from)},'Explore '+labelFor(node)+' →')),
            h('div',lesson(edge?.pair||node.pairs[0],path,'Open related pattern')),readings([node])))));
      active.focus({preventScroll:true});
      if(step>0 && window.matchMedia?.('(max-width: 740px)').matches) active.scrollIntoView({block:'start'});
    }
    function explore(node,selected,from) {
      document.title=node.name+' · Concept map · CDMP practice';
      const panel=h('section.cm-info.stack',{'aria-label':'Connection explained','aria-live':'polite'});
      const buttons=new Map(), strokes=new Map();
      const sides=[[],[]];
      // Alternate left and right to balance the graph, regardless of degree.
      node.links.forEach((edge,i)=>sides[i%2].push(edge));
      function wing(edges,side) {
        const svg=wires(edges);
        edges.forEach((e,i)=>strokes.set(e,svg.children[i]));
        return h('div.cm-wing.'+side,
          h('div.cm-leaves',edges.map(edge=>{
            const b=btn([h('span.cm-kind',edge.label),h('strong',edge.target.name),
              edge.pair && needs(edge.pair) && h('small','To revisit')],()=>choose(edge,true),
              '.cm-leaf'+(edge.pair?'.cm-contrast':'.cm-related'),
              {'aria-controls':'cm-detail','aria-pressed':'false'});
            buttons.set(edge,b);
            return h('div.cm-slot',b);
          })),h('div.cm-wires',svg));
      }
      function choose(edge,update=false) {
        const target=edge.target, pair=edge.pair;
        const path=href(node,target,from);
        if(update) window.history?.replaceState(null,'',path);
        for (const [e,b] of buttons) {
          b.setAttribute('aria-pressed',String(e===edge));
          strokes.get(e).setAttribute('data-active',String(e===edge));
        }
        const heading=h('h2',{id:'cm-detail',tabindex:-1},target.name);
        const related=target.pairs[0];
        panel.replaceChildren(
          h('div.cm-info-header.stack',h('span.cm-eyebrow',node.name+' · '+edge.label),heading),
          ...explanation(edge),
          h('div.cm-info-links',h('a.btn.go',{href:href(target,node,from)},'Explore '+labelFor(target)+' →'),
            lesson(pair||related,path,pair?'Compare and practise':'Practise '+labelFor(target)),
            pair?h('span.muted.small',score(pair)+' of 4 practice cases correct unaided'):
              h('span.muted.small',related.sides.map(s=>s.name).join(' vs '))),
          readings([node,target]));
        if (update && window.matchMedia?.('(max-width: 990px)').matches) {
          heading.focus({preventScroll:true});
          panel.scrollIntoView({block:'nearest'});
        }
      }
      const map=h('div.cm-stage.stack',
        h('div.cm-net',{'role':'group','aria-label':'Connections to '+node.name},
          wing(sides[0],'cm-left'),
          h('div.cm-core.stack',h('span',node.topics[0]),h('h2',node.name),h('p',node.rule)),
          wing(sides[1],'cm-right')),
        h('div.cm-legend',h('span','Compare two concepts'),h('span','How they work together')));
      choose(selected);
      draw(h('div.in.cm-home.stack',toolbar(node,from),
        h('p.muted','Choose a branch to see the connection. Select Explore to move that concept to the centre.'),
        h('div.cm-layout',map,panel),
        h('div.cm-footer.row.between',h('span.small.muted',nodes.size+' concepts · '+PATTERNS.length+' comparisons · '+CONCEPT_LINKS.length+' additional connections'),
          h('a',{href:'#patterns/'+node.pairs[0].id+suffix(from)},'View a pattern for '+labelFor(node)+' →'))));
    }
    function show(parts) {
      const [a,b,c,...rest]=parts;
      if (a==='path' && nodes.has(b) && nodes.has(c) && b!==c) {
        const path=between(nodes.get(b),nodes.get(c));
        if(path.length) return pathView(path,origin(rest.join('/')));
      }
      if (a==='case') {
        const story=CONCEPT_STORIES.find(s=>s.id===b);
        if (story) return storyView(story,/^\d+$/.test(c)&&Number(c)<story.steps.length?Number(c):0,origin(rest.join('/')));
      }
      const node=nodes.get(a)||nodes.get('accuracy');
      const edge=node.links.find(e=>e.target.id===b) || node.links[0];
      explore(node,edge,origin(parts.slice(2).join('/')));
    }
    return {show,mapLink};
  }
  return {create,nodes,forPair,between,keyFor};
})();
