// A locator covers a numbered entry in the contents, including the sections for further reading.
// Names are learning prompts. The printed page and section locate the corresponding entry.
const BookGuide = (() => {
  const chapters=Array.from({length:17},(_,i)=>({ch:i+1,rows:[],topic:TOPICS.find(t=>t.ch===i+1)}));
  const byId=new Map();
  const rows=BOOK_CASES.map(([ch,section,page,label,situation,rule])=>{
    const id=ch+'-'+section, ref='book/'+id;
    const row={id,ch,section,page,ref,label:label||'Further reading',situation,rule};
    byId.set(id,row);
    chapters[ch-1].rows.push(row);
    return row;
  });
  const lessons=rows.filter(r=>r.situation);
  // Each group provides possible alternatives for one three-way recognition check.
  // Related choices stay in one chapter. Broad headings are kept apart from their subtopics.
  const groups=[
    '1 2.3 3|2 2.4 4|2.1 2.2 2.5 2.6|3.1 3.2 3.3 3.4 3.5',
    '1 2 3.6|3 3.3 3.4|3.1 3.2 3.5',
    '1 2.8 3|1.1 1.2 4.1 5|1.3 2.2 2.11 2.16|2 4 3.1|2.1 2.5 2.6 2.7|2.3 2.4 2.10 2.14|2.9 2.12 2.13 2.15 2.17|3.2 3.3 3.4 3.5|4.2 2.16 2.11',
    '1 3 6.1|1.1 1.2 1.3|2 4 5 6|2.1 2.2 4.1 4.2|3.1 3.2 3.3|5.1 5.2 6.1',
    '1 3 5|1.1 1.2 1.3|2 4 5.2|2.1 2.2 2.3 2.4|3.1 3.2 3.3 3.4|3.5 3.6 4.1|4.2 5.1 5.2',
    '1 3 4|1.1 1.2 1.3|2 5 6|2.1 2.2 5.1 5.2|3.1 3.2 3.3 3.4|4.1 4.2 4.3|6.1 6.2 6.3',
    '1 3.6 6.2|1.1 1.2 1.3|2 3 5 6|2.1 2.2 2.3|3.1 3.2 3.4 3.5|3.3 3.6 3.7|4 5.2 5.4|4.1 4.2 4.3 4.4|4.5 4.6 5.3|5.1 5.5 6.1 6.2',
    '1 3 6|1.1 1.2 1.3|2 4 5|2.1 2.2 2.3 2.4|3.1 3.2 3.3 3.4|3.5 3.6 3.7|5.1 5.2 6.1 6.2 6.3',
    '1 3 4|1.1 1.2 1.3|2 5 6|2.1 2.2 2.3|3.1 3.2 3.3 3.4|3.5 4.1 4.2|5.1 5.2 6.1|6.2 6.3 6.4',
    '1 3 4|1.1 1.2 1.3|2 5 6|2.1 2.2 6.1|4.1 4.2 4.3 4.4',
    '1 3 6|1.1 1.2 1.3|2 4 5|2.1 2.2 2.3 2.4|2.5 2.6 6.4|3.1 3.2 3.3|4.1 4.2 4.3|5.1 5.2 5.3 5.4|6.1 6.2 6.3 6.5',
    '1 3 5|1.1 1.2 1.3|2 4 6|2.1 2.2 2.3 2.4 2.5|3.1 4.1 4.2|5.1 5.2 6.1|6.2 6.3 6.4',
    '1 3 8|1.1 1.2 1.3|2 5 6|2.1 2.2 2.3|2.4 2.5 2.6 2.7|3.1 3.2 3.6|3.3 3.4 3.5|4 5.1 5.2|4.1 4.2 4.4|4.3 4.5 4.6|6.1 6.2 6.3 6.4 6.5|8.1 8.2 8.3',
    '1 3 6|1.1 1.2 1.3|2 4 5|2.1 2.2 2.3 2.4|2.5 2.6 2.7|3.1 3.2 3.3 3.4|3.5 3.6 4.2|4.1 5.1 5.2 5.3|6.1 6.2 6.3|6.4 6.5 6.6',
    '1 3 6|1.1 1.2 1.3|2 4 5|2.1 2.2 2.3|2.4 2.5 6.2|4.1 4.2 5.1|5.2 6.1 2.2',
    '1 4.7 6.1|2 3 4|3.1 3.2 3.3|3.4 3.5 3.7|3.6 4.1 4.2|4.3 4.4 4.5 4.6|4.7 4.8 4.9 4.10|5 6 7|5.1 5.2 5.3 5.4|6.1 6.2 6.3 6.4 6.5|7.1 7.2 3.6',
    '1 3 6|2 7 9|4 5 8|4.1 4.2 4.3 4.4|4.5 4.6 4.7 4.8|5.1 5.2 5.3 5.4|7.1 7.2 7.3 7.4|8.1 8.2 8.3 8.4|9.1 9.2 9.3 9.4 9.5'
  ];
  groups.forEach((line,i)=>line.split('|').forEach(g=>{
    const ids=g.split(' ').map(n=>(i+1)+'-'+n);
    for(const id of ids) byId.get(id).peers=ids.filter(k=>k!==id);
  }));
  const aliases={
    '14-3.2':['hadoop','mapreduce','map reduce'], '14-3.1':['mpp','shared nothing'],
    '15-1':['data management maturity assessment','dmma'], '15-1.3':['maturity level','maturity model'],
    '16-3.2':['raci','networked model'],'16-6.1':['cdo'],
    '17-1':['organisational change management','organizational change management','change management'],
    '17-3':['bridges','neutral zone'], '17-4':['kotter','kotter s eight errors'],
    '17-5':['kotter s eight stages'], '17-7':['diffusion of innovations'], '13-8.3':['spc','control chart']
  };
  const cards=lessons.map(r=>({
    card:true,book:r.id,opts:[r.label],a:0,q:r.label,why:r.rule,example:r.situation.replaceAll('*',''),
    refs:[r.ref],aliases:aliases[r.id]||[]
  }));
  return {chapters,byId,rows,lessons,cards,aliases};
})();
