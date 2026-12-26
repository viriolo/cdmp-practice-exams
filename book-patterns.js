// Transfer exercises use different settings from the section checks. The chapter tags
// here organise study only. They never enter the weighted exam pool.
(() => {
  const side=(key,example,...cases)=>{
    const r=BookGuide.byId.get(key);
    return {name:r.label,rule:r.rule,ref:r.ref,example,cases};
  };
  function pair(id,ids,question,setup,a,b) {
    const loc=StudyEngine.locationFor(a.ref);
    const topic=BookGuide.chapters[loc.ch-1].topic?.name||loc.chapter;
    PATTERNS.push({id,topic,ids,question,setup,sides:[a,b],book:true});
  }
  pair('quality-goals',['6-33','MB-027'],'Is this an observation or an intended result?','A clinic wants to reduce duplicate files.',
    side('13-2.4','A count *before any intervention finds 8% duplicates*.','A payroll review *establishes the starting error rate*.','Before changing the form, a team *records the current failure rate*.'),
    side('13-2.6','The clinic wants *fewer than 2% duplicates by July*.','The board *sets a desired accuracy of 99% for next year*.','A manager *aims to halve rejected invoices within six months*.'));
  pair('improving-values',['4-32','5-46'],'Was existing information reformatted or new information added?','An office improves its address register.',
    side('13-3.4','An editor *converts all variants of Street to St*.','A directory *converts different phone formats to a common representation*.','An importer *normalises existing country names to an approved spelling*.'),
    side('13-3.5','An editor *adds coordinates obtained from a mapping service*.','A catalogue *adds an external industry classification to each firm*.','Postcodes are *supplemented with census population estimates*.'));
  pair('catalogue-work',['MD-039','MD-042'],'Is someone updating descriptions or using them to answer a question?','A data catalogue holds details of 800 tables.',
    side('12-2.4','A steward *updates the owner after a transfer*.','A crawler *refreshes column descriptions when a schema changes*.','A clerk *replaces a retired term in a catalogue entry*.'),
    side('12-2.5','A steward *counts entries with a missing owner*.','An auditor *lists every asset without a classification*.','A manager *queries registered sources to identify unused feeds*.'));
  pair('service-expectations',[],'Is the figure a promise or a measured outcome?','Finance uses a daily warehouse report.',
    side('11-6.3','IT *agrees to deliver by 6 am each workday*.','A team *promises 99.5% dashboard availability in a signed agreement*.','Support *agrees to restore a failed reporting feed within two hours*.'),
    side('11-6.5','IT *reports that 18 of 20 loads finished on time*.','A team *calculates average dashboard loading time last week*.','A log shows *only 92% of daily summaries were ready on schedule*.'));
  pair('compute-location',[],'Does the job reduce grouped outputs from files or run inside the database?','A team needs the total trips per driver.',
    side('14-3.2','Workers *map distributed log files to key-value pairs and reduce by driver*.','A cluster *emits word counts and reduces the counts by word* from raw documents.','Workers *map log records into pairs then combine grouped results* across files.'),
    side('14-3.3','The team *runs a built-in analytic function directly in the database*.','The algorithm *scores borrowers inside the database holding the accounts*.','Engineers *execute the clustering routine in the database engine* to avoid exporting data.'));
  pair('model-life',['MD-098'],'Has the model been released?','A bank checks its late-payment predictor.',
    side('14-2.6','Researchers *compare candidate models before release*.','Two experimental classifiers *compete on a validation set*.','A trial compares alternative forecasting methods *before a winner is selected*.'),
    side('14-2.7','Researchers *track declining accuracy in production*.','A dashboard *flags input drift in a deployed scoring service*.','Staff *compare live predictions with subsequent outcomes every month*.'));
  pair('assessment-evidence',[],'Are the boundaries being agreed or evidence being collected?','A group wants to assess how consistently its teams handle data.',
    side('15-2.1','Managers *choose the participating offices and set the dates*.','A sponsor *limits the first review to supplier information*.','The lead *agrees the review objectives and interview schedule*.'),
    side('15-2.2','Assessors *inspect completed issue logs and interview their owners*.','A reviewer *observes how staff actually approve new terms*.','Auditors *sample signed records to check whether a policy is followed*.'));
  pair('assessment-action',[],'Is the team explaining the findings or assigning work to fix them?','An assessment shows weak stewardship.',
    side('15-2.3','Analysts *explain the difference between observed and desired capability*.','Reviewers *explain why two divisions received different ratings*.','The board *examines what a low score means for risk*.'),
    side('15-2.4','Managers *fund a training programme with owners and deadlines*.','The sponsor *assigns actions and milestones to address assessment gaps*.','The office *schedules a sequence of projects to close the largest gaps*.'));
  pair('assessment-cycle',['4-11'],'Is this the initial picture or a check after improvement?','A retailer evaluates data practices across branches.',
    side('15-1','The retailer *establishes its first capability rating*.','A school system *assesses its governance practices for the first time*.','An insurer *establishes its starting level of data management capability*.'),
    side('15-2.5','The retailer *repeats last year’s review to check progress*.','After new rules, auditors *repeat the earlier capability evaluation*.','A survey is *run again against the same criteria after the improvement plan*.'));
  pair('network-roles',[],'Are cross-unit responsibilities informal or explicitly documented?','Different departments have their own data staff.',
    side('16-3.1','Teams *coordinate informally without a common accountability structure*.','Separate branches *manage their own records with only informal coordination*.','No enterprise owner exists. Units *make their own arrangements independently*.'),
    side('16-3.2','Teams *publish a matrix of cross-unit duties without changing reporting lines*.','Distributed participants *agree documented links between responsible and accountable roles*.','A shared RACI *formalises duties across locally staffed teams*.'));
  pair('regional-model',['MA-003','MD-008','6-5'],'Is there a single central partnership or several coordinated layers?','A large company keeps local data teams.',
    side('16-3.4','One centre of excellence *works directly with business units in one layer*.','A single central office *partners directly with decentralised teams*.','Local groups *share one centre of expertise without intermediate coordinating offices*.'),
    side('16-3.5','A global office *coordinates regional centres that each coordinate local units*.','Several divisions *each run a central and local structure linked by an enterprise body*.','A group office *links national hubs, each with its own local governance groups*.'));
  pair('training-adoption',['5-2','MD-010'],'Is the team developing skill or checking real use?','A council introduces an exception process.',
    side('16-4.7','New staff *rehearse the steps in a workshop*.','Stewards *practise classifying sample files with a coach*.','A mentor *shows a new officer how to route issues*.'),
    side('16-4.8','The sponsor *checks actual workflow use after rollout*.','An auditor *counts staff using the required register in daily work*.','Managers *compare real submissions through the new and old processes*.'));
  pair('people-in-change',['4-10'],'What changed outside the person, and how are they responding inside?','A department replaces its register.',
    side('17-1','Management *retires the old system on Friday*.','A merger *formally replaces two offices with one*.','A policy *transfers final approval to a new committee*.'),
    side('17-3','Staff *feel lost while adapting to the loss of familiar routines*.','A clerk *struggles to let go of a former role*.','Workers *regain confidence as new responsibilities begin to feel normal*.'));
  pair('maintaining-change',['4-9'],'Did leaders stop too early or fail to make the behaviour permanent?','A shared catalogue initially succeeds.',
    side('17-4.7','Leaders *cancel remaining rollout work after the first pilot succeeds*.','Funding *ends after one early win while most sites still wait*.','The first team adopts the tool and managers *declare the whole transformation finished*.'),
    side('17-4.8','New hires revert because *onboarding and rewards still reinforce the old process*.','After a champion leaves, *old incentives undo the new behaviour*.','A practice fades because *the permanent procedures never incorporated it*.'));
  pair('mobilising-change',[],'Is the sponsor showing why to act or building a team to lead?','A health service wants to reduce duplicate patient records.',
    side('17-5.1','The director *shares evidence of delays caused by duplicates*.','A manager *demonstrates the immediate cost of leaving errors unresolved*.','Leaders *show the risk of delaying reform another year*.'),
    side('17-5.2','The director *recruits respected nurses and managers to lead together*.','A sponsor *assembles influential people from several units to drive adoption*.','A group of trusted peers *joins senior managers to lead a joint initiative*.'));
  pair('sponsor-support',['4-2','MA-008'],'Who supplies authority and who shapes the work through participation?','A quality programme needs organisational support.',
    side('16-4.1','A director *authorises spending and removes a staffing obstacle*.','A senior leader *secures resources when a project stalls*.','A deputy secretary *uses formal authority to resolve a funding dispute*.'),
    side('16-4.6','Officers *help design the checks they will use*.','Branch representatives *shape a proposed policy during consultation*.','Frontline staff *participate in redesigning the approval process*.'));
})();

// A link explains one relationship. Neither direction implies a required sequence.
CONCEPT_LINKS.push(
  ['quality-baseline','data-profiling','Can use','Can establish',
    'Profiling can supply a starting measurement before any intervention.','The first scan shows missing dates on 11% of claims.'],
  ['improvement-targets','preventive-control','Can motivate','Can support',
    'A target can guide the design of an entry check.','To cut blank codes below 1%, a form requires a selection.'],
  ['standardisation','deterministic-matching','Can prepare data for','Can benefit from',
    'Comparable formats help rules find exact agreements.','Staff normalise spacing before comparing membership numbers.'],
  ['enrichment','reference-data','Can draw on','Can support',
    'A controlled list can supply a descriptive attribute.','A lookup adds a region name to each district code.'],
  ['metadata-maintenance','technical-metadata','Keeps current','Needs',
    'When systems change, their descriptions can go out of date.','A new column length is imported into the catalogue.'],
  ['metadata-analysis','impact-analysis','Can support','Can use',
    'Analysing dependencies helps estimate the effect of a change.','A catalogue query finds nine reports using a retiring view.'],
  ['service-commitments','timeliness','Can define','Can be specified by',
    'A service agreement can define when information is needed.','Sales must arrive before 7 am for the replenishment run.'],
  ['bi-performance-measures','operational-metadata','Can use','Can supply',
    'Execution logs provide evidence of actual service levels.','Job completion timestamps reveal the number of late loads.'],
  ['hadoop-and-mapreduce','data-lake','Can process files in','Can use',
    'Distributed jobs can process a lake’s stored files in parallel.','Workers group three months of event files by district.'],
  ['in-database-analytics','data-warehouse','Can run within','Can host',
    'A warehouse engine can run analytical routines where the data is stored.','A built-in function scores existing sales records without an export.'],
  ['exploring-models','predictive-analytics','Can test','Benefits from',
    'Comparing predictive models on independent evidence helps estimate future performance.','Two demand models compete on held-out weeks.'],
  ['model-monitoring','sampling-bias','May uncover','May surface during',
    'Comparisons with live populations may expose unrepresentative training samples.','A model trained mostly on cities performs poorly at rural clinics.'],
  ['scoping-the-assessment','maturity-assessment','Sets boundaries for','Starts with',
    'A review needs a clear purpose and agreed organisational boundaries.','The first review covers the registration team at two clinics.'],
  ['gathering-evidence','interpreting-findings','Supplies facts for','Relies on',
    'Documents and observations help explain a capability rating.','Logs confirm that a written review procedure is rarely followed.'],
  ['improvement-roadmap','reassessment','Can be checked by','Can evaluate',
    'A follow-up review can show whether planned changes improved practice.','Reviewers repeat the check after the new workflow has run for six months.'],
  ['maturity-assessment','data-management-strategy','Informs','Can draw on',
    'The current capability and the desired outcomes help determine investment priorities.','A lender plans a stewardship programme after finding unclear ownership.'],
  ['improvement-roadmap','role-training','May include','Can be part of',
    'A capability gap sometimes stems from missing skills.','A plan funds supervised exercises for newly appointed stewards.'],
  ['adoption-measurement','reassessment','Supplies evidence for','Can use',
    'Evidence of routine use helps assess whether capability has changed.','Reviewers examine three months of actual log entries after training.'],
  ['decentralised-model','replicated-governance','Can coexist with','May use',
    'Local groups can have separate responsibilities while using a common set of practices.','Independent divisions adopt the same committee template.'],
  ['network-model','coordinating-data-steward','May involve','May work within',
    'Documented working relationships help stewards coordinate across teams.','A matrix names the lead for resolving cross-branch code disputes.'],
  ['hybrid-model','enterprise-data-steward','Can involve','May work within',
    'Central expertise can support local stewards in a hybrid structure.','A central steward helps branch teams align their address definitions.'],
  ['federated-model','federated-governance','Can support','Can operate within',
    'A layered organisation can distribute decision rights across enterprise and local groups.','Regional teams decide local fields under global identifier rules.'],
  ['organisational-change','improvement-roadmap','May follow','Can require',
    'A capability plan often requires different procedures and responsibilities.','A review leads to a new escalation route for duplicate accounts.'],
  ['personal-transition','role-training','Can be supported by','Can help during',
    'Practising unfamiliar duties can help people adjust.','A mentor guides a former clerk through the first week as a steward.'],
  ['premature-victory','adoption-measurement','Can be exposed by','Can guard against',
    'Measuring real use helps distinguish a pilot result from widespread adoption.','A pilot succeeds while only two of 40 offices use the tool.'],
  ['failure-to-embed-change','stakeholder-engagement','May be reduced by','Can help prevent',
    'People who carry out the work can help make new routines durable.','Local managers include the process in onboarding after consulting staff.'],
  ['building-urgency','quality-baseline','Can draw on','Can support',
    'An initial measurement can make the cost of inaction visible.','A hospital shows how many patients wait for corrections each day.'],
  ['guiding-coalition','executive-sponsorship','Can benefit from','Can strengthen',
    'A credible team can combine leadership authority and practical knowledge.','A director secures funding while nurses demonstrate a safer intake process.'],
  ['executive-sponsorship','data-governance-steering-committee','May come from','Can provide',
    'Senior decision makers can support work across departmental boundaries.','A steering group commits resources for an enterprise programme.'],
  ['stakeholder-engagement','business-data-steward','May involve','Can contribute to',
    'A business steward can bring local users into decisions about shared terms.','Staff who record visits help define an attendance event.']
);
CONCEPT_STORIES.push({
  id:'adoption',title:'Staff trained, old habits remain',
  lead:'A network of clinics introduced a rule for duplicate records. Everyone attended training. Why are errors still reaching billing?',
  steps:[
    ['scoping-the-assessment','Choose the boundary','Review registration at two clinics and check whether staff use the duplicate rule.'],
    ['gathering-evidence','Observe the work','Reviewers compare the signed procedure with exception logs and observe the morning shift.'],
    ['interpreting-findings','Explain the gap','Staff can recite the rule, but nobody demonstrated the exception queue. Most duplicate alerts remain untouched.'],
    ['improvement-roadmap','Assign the work','The clinic lead assigns the queue, schedules supervised practice and sets a review date.'],
    ['role-training','Build practical skill','Clerks work through a simulated duplicate and receive feedback on the decision.'],
    ['adoption-measurement','Check real use','Supervisors measure the share of actual alerts reviewed on time. Attendance alone cannot show this.'],
    ['reassessment','Check whether it lasted','Three months later the reviewers repeat the same observations at both clinics and compare the findings.']
  ]
});
