/* Builds the "career roadmap" AI prompt from a learner's details.
   Runs in the browser (window.CVRoadmap) and in Node (module.exports).
   Nothing is sent anywhere. Blank fields come out as "Not specified". */
(function(root){
'use strict';

/* ---------- small helpers ---------- */

const NS = 'Not specified';
const txt = v => String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
const or = (v, d) => txt(v) || d;
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* Indian digit grouping: 150000 -> 1,50,000 */
function inr(n){
  n = Math.round(+n);
  if(!isFinite(n) || n <= 0) return '';
  const s = String(n);
  if(s.length <= 3) return '₹' + s;
  return '₹' + s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
}
const num = v => { const n = +String(v == null ? '' : v).replace(/[₹,\s]/g, ''); return isFinite(n) && n > 0 ? n : 0; };

/* "1-1.5 lakh", "₹1,00,000 to ₹1,50,000", "150000", "1.5L", "80k" -> {min, max} in rupees.
   One amount gives only max. Nothing found gives zeros. */
function parseBudget(s){
  s = String(s || '').toLowerCase().replace(/rs\.?|inr|₹/g, ' ').replace(/(\d),(?=\d)/g, '$1');
  const unitAll = /\b(lakhs?|lacs?|lac|lakh|l)\b/.test(s) ? 100000 : 0;
  const re = /(\d+(?:\.\d+)?)\s*(lakhs?|lacs?|lac|lakh|l|k|thousand)?\b/g;
  const out = []; let m;
  while((m = re.exec(s))){
    let v = +m[1];
    const u = m[2] || '';
    if(/^l/.test(u)) v *= 100000;
    else if(u === 'k' || u === 'thousand') v *= 1000;
    else if(v < 100 && unitAll) v *= 100000;
    else if(v < 1000) continue;            // a stray small number, not an amount
    out.push(Math.round(v));
  }
  if(!out.length) return {min:0, max:0};
  if(out.length === 1) return {min:0, max:out[0]};
  return {min:Math.min(...out), max:Math.max(...out)};
}

/* "Yes, teacher, 7 years" -> {years:'7', role:'Teacher'}. "No" / "fresher" -> {years:'0', role:''}. */
function parseWork(s){
  const raw = txt(s);
  if(!raw) return {years:'', role:''};
  if(/^(no|nahi|nhi|nahin|not working|fresher|student|no experience)\b/i.test(raw)) return {years:'0', role:''};
  let years = '';
  const y = raw.match(/(\d+(?:\.\d+)?)\s*\+?\s*(years?|yrs?|y)\b/i);
  const mo = raw.match(/(\d+)\s*(months?|mos?)\b/i);
  if(y) years = y[1]; else if(mo) years = (Math.round(+mo[1] / 12 * 10) / 10) + '';
  let role = raw
    .replace(/(\d+(?:\.\d+)?)\s*\+?\s*(years?|yrs?|y|months?|mos?)\b/ig, ' ')
    .replace(/\b(yes|yeah|haan|han|ha|working( as)?|i am|i'm|currently|as an?|as|role|experience|exp|of|in|since|with|total)\b/ig, ' ')
    .replace(/[(),;:.\-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
  return {years, role: role ? cap(role) : ''};
}

/* Next year in which `month` starts on or after today. "January" in Dec 2026 -> 2027. */
const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
function planningYear(intake, today){
  const t = String(intake || '').toLowerCase();
  if(/\b20\d\d\b/.test(t)) return '';                 // the counsellor already gave a year
  const i = MONTHS.findIndex(m => t.includes(m.slice(0, 3)));
  if(i < 0) return '';
  const d = today instanceof Date ? today : new Date();
  return d.getMonth() > i ? d.getFullYear() + 1 : d.getFullYear();
}

const PRON = {
  she:  {obj:'her',  pos:'her'},
  he:   {obj:'him',  pos:'his'},
  they: {obj:'them', pos:'their'}
};

/* What the current job is called as a field, for the cover line. */
const FROM_WORD = [
  [/teach|tutor|lecturer|educator|faculty|professor/i, 'Teaching'],
  [/sales|business development|bde|bdm/i, 'Sales'],
  [/account|bookkeep|ca article|audit/i, 'Accounts'],
  [/customer (support|service|care)|call cent|bpo|process associate/i, 'Customer Support'],
  [/nurs/i, 'Nursing'], [/bank/i, 'Banking'], [/engineer|technician/i, 'Engineering'],
  [/develop|programm|software/i, 'Software Development'], [/govt|government|clerk/i, 'Government Service'],
  [/army|navy|air force|defence|defense/i, 'Defence Service'], [/retail|store|shop/i, 'Retail']
];
const fromWord = role => { const hit = FROM_WORD.find(([re]) => re.test(role)); return hit ? hit[1] : cap(role); };
/* "teaching" for a teacher, "store manager work" for a role the list doesn't know. */
const fieldWord = role => { if(!role) return 'current work'; const hit = FROM_WORD.find(([re]) => re.test(role)); return hit ? hit[1].toLowerCase() : role.toLowerCase() + ' work'; };

/* ---------- specialisation packs ----------
   target  - what the cover calls the destination
   domain  - short name used in headings ("What you bring to HR")
   paths   - career pathways analysed on page 3
   phases  - five stages of the transition plan, in order
   projects- three portfolio projects */
const PACKS = [
  {id:'hr', name:'Human Resource Management', match:/\bhr\b|human resource|hrm|people|talent/i,
   target:'Corporate HR', domain:'HR',
   paths:['Learning and Development','Corporate Training','Talent Acquisition','Employee Engagement','HR Operations','HR Analytics'],
   phases:[
     ['HR fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement','Microsoft Excel fundamentals'],
     ['Recruitment processes','HR documentation','Employee lifecycle','Applicant tracking systems','Interview coordination'],
     ['Advanced Excel','Power BI fundamentals','HR dashboards','Employee engagement','Learning and Development fundamentals'],
     ['HR Analytics','Workforce reporting','Recruitment metrics','Practical HR projects','Internship or project opportunities'],
     ['Portfolio development','Interview preparation','HR-specific networking','Targeted job applications','Career transition planning']],
   projects:['Employee training effectiveness dashboard','Recruitment funnel and hiring performance dashboard','Corporate employee onboarding and training module']},
  {id:'mkt', name:'Marketing', match:/market|brand|advertis|sales/i,
   target:'Marketing', domain:'marketing',
   paths:['Digital Marketing','Brand Management','Sales and Business Development','Performance Marketing','Content and Social Media','Marketing Analytics'],
   phases:[
     ['Marketing fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement','Microsoft Excel fundamentals'],
     ['Consumer behaviour','Digital marketing basics','Content writing for business','Social media management','Google Analytics basics'],
     ['Search and paid advertising','Marketing campaign planning','Customer research','CRM tools','Marketing reporting'],
     ['Marketing analytics','Brand strategy','Practical campaign projects','Internship or project opportunities','Certifications such as Google or Meta'],
     ['Portfolio development','Interview preparation','Marketing networking','Targeted job applications','Career transition planning']],
   projects:['Digital campaign plan with budget and expected reach','Competitor and brand audit for a real company','Social media content calendar with performance report']},
  {id:'ba', name:'Business Analytics', match:/analytic|data science|\bdata\b|business intelligence|\bbi\b/i,
   target:'Business Analytics', domain:'analytics',
   paths:['Business Analyst','Data Analyst','MIS and Reporting Analyst','Product or Operations Analyst','Marketing Analyst','Junior Data Scientist'],
   phases:[
     ['Business and statistics fundamentals','Microsoft Excel fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement'],
     ['SQL fundamentals','Advanced Excel','Data cleaning','Business problem framing','Reporting basics'],
     ['Power BI or Tableau','Dashboard design','Python fundamentals for analysis','Descriptive statistics','Domain knowledge in a chosen industry'],
     ['Predictive analytics basics','Case studies with real business questions','Practical analytics projects','Internship or project opportunities','Presenting insights to managers'],
     ['Portfolio development','Interview preparation and case rounds','Analytics networking','Targeted job applications','Career transition planning']],
   projects:['Sales performance dashboard with drill-downs','Customer churn or retention analysis','Operations or inventory KPI report with recommendations']},
  {id:'fin', name:'Finance', match:/financ|fintech|banking|account|invest|insurance/i,
   target:'Corporate Finance', domain:'finance',
   paths:['Financial Analyst','Banking and Financial Services','Accounts and Taxation','Credit Analyst','Investment Research','FinTech Operations'],
   phases:[
     ['Accounting and finance fundamentals','Microsoft Excel fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement'],
     ['Financial statements','Corporate finance basics','Taxation basics','Banking products','Accounting software such as Tally or Zoho Books'],
     ['Advanced Excel','Financial modelling','Valuation basics','Power BI fundamentals','Budgeting and forecasting'],
     ['Credit and risk analysis','Equity research basics','Practical finance projects','Internship or project opportunities','Certifications such as NISM where relevant'],
     ['Portfolio development','Interview preparation','Finance networking','Targeted job applications','Career transition planning']],
   projects:['Three-statement financial model of a listed company','Personal finance or loan comparison calculator','Budget versus actual variance report for a small business']},
  {id:'ops', name:'Operations and Supply Chain', match:/operation|supply chain|logistic|procure|production/i,
   target:'Operations and Supply Chain', domain:'operations',
   paths:['Operations Executive','Supply Chain Analyst','Procurement and Vendor Management','Logistics Coordinator','Inventory and Warehouse Planning','Quality and Process Improvement'],
   phases:[
     ['Operations fundamentals','Microsoft Excel fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement'],
     ['Supply chain basics','Procurement process','Inventory management','ERP concepts such as SAP','Vendor coordination'],
     ['Advanced Excel','Power BI fundamentals','Demand forecasting basics','Lean and Six Sigma basics','Logistics planning'],
     ['Operations analytics','Process mapping','Practical operations projects','Internship or project opportunities','Six Sigma Yellow or Green Belt where useful'],
     ['Portfolio development','Interview preparation','Operations networking','Targeted job applications','Career transition planning']],
   projects:['Inventory reorder and stock-out dashboard','Process map with an improvement plan for a real workflow','Vendor comparison and cost analysis']},
  {id:'it', name:'IT, software and technology', match:/\bit\b|information technology|systems|computer|software|cloud|cyber|\bai\b|artificial|machine learning|full stack|web|app develop/i,
   target:'a Technology Career', domain:'technology',
   paths:['Software Developer','Web or Full Stack Developer','Cloud and DevOps Support','Cyber Security Analyst','Data or AI roles','IT Project Coordination'],
   phases:[
     ['Programming fundamentals in one language','Computer and networking basics','Git and GitHub','Corporate resume preparation','LinkedIn profile improvement'],
     ['Data structures basics','Databases and SQL','Web fundamentals','Linux basics','Small coding projects'],
     ['One specialisation track in depth','Frameworks used in jobs','Cloud fundamentals','APIs and testing','Entry-level certification where useful'],
     ['Larger practical projects','Open source or team projects','Internship or project opportunities','Problem solving practice','System design basics'],
     ['Portfolio and GitHub clean-up','Interview preparation','Tech networking','Targeted job applications','Career planning']],
   projects:['A working web or mobile app deployed online','A data or automation project that solves a real task','A specialisation project, such as a secured network lab or a cloud deployment']},
  {id:'gen', name:'General management', match:/general|dual|management|business|entrepreneur|international/i,
   target:'a Management Career', domain:'management',
   paths:['Business Development','Operations','Marketing','Human Resources','Finance','Entrepreneurship'],
   phases:[
     ['Management fundamentals','Professional communication','Corporate resume preparation','LinkedIn profile improvement','Microsoft Excel fundamentals'],
     ['Choosing a functional focus','Business documentation','Customer and market basics','Team coordination','Presentation skills'],
     ['Advanced Excel','Power BI fundamentals','Function-specific skills','Project management basics','Business case writing'],
     ['Practical business projects','Case studies','Internship or project opportunities','Leadership practice in the current job','Industry certifications where useful'],
     ['Portfolio development','Interview preparation','Industry networking','Targeted job applications','Career transition planning']],
   projects:['Business plan or market entry plan for a product','Process improvement proposal for a real workplace','Management dashboard of key numbers for a small business']}
];

/* Ready-made skill mappings for common moves: "current field>pack". The counsellor can edit them. */
const SUGGEST = {
  'teaching>hr': {focus:'Learning and Development', skills:['Classroom management → Employee engagement','Lesson planning → Training programme design','Student assessment → Performance management','Mentoring → Employee development','Progress tracking → HR reporting','Communication → Stakeholder management']},
  'sales>hr': {focus:'Talent Acquisition', skills:['Prospecting and cold calling → Candidate sourcing','Pitching → Employer branding and offer discussions','Handling objections → Negotiating with candidates','CRM discipline → Applicant tracking','Hitting targets → Hiring metrics and deadlines']},
  'sales>marketing': {focus:'Performance Marketing', skills:['Understanding customer needs → Customer research','Pitching → Messaging and copy','Lead follow-up → Funnel and nurture campaigns','Sales targets → Marketing metrics','CRM use → Marketing automation']},
  'customer support>hr': {focus:'HR Operations', skills:['Resolving queries → Employee helpdesk','Process adherence → HR policy and compliance','Ticket tracking → HR documentation','Calm communication → Employee relations']},
  'accounts>finance': {focus:'Financial Analyst', skills:['Bookkeeping → Financial statements','Reconciliations → Controls and audit support','Tally or Excel work → Financial modelling','Tax filing → Tax planning and compliance']},
  'teaching>management': {focus:'Operations', skills:['Classroom management → Team management','Lesson planning → Project planning','Parent meetings → Stakeholder management','Results tracking → Performance reporting']}
};
function suggest(role, spec){
  const pack = packFor(spec);
  if(!role || !pack) return null;
  return SUGGEST[fieldWord(role) + '>' + pack.domain.toLowerCase()] || null;
}

function packFor(spec){
  const s = String(spec || '');
  if(!s.trim()) return null;
  return PACKS.find(p => p.match.test(s)) || null;
}

function months(prog){
  const p = String(prog || '').toLowerCase();
  if(/\b(bba|bca|ba|b\.?com|bcom|b\.?sc|bsc|bjmc)\b/.test(p)) return 36;
  return 24;
}
/* Month ranges for the five phases, for a 24 or 36 month plan. */
function phaseRanges(total){
  const ends = total === 36 ? [5, 9, 18, 27, 36] : [3, 6, 12, 18, 24];
  let start = 1;
  return ends.map(e => { const r = `Months ${start}–${e}`; start = e + 1; return r; });
}

/* ---------- universities from the University hub ---------- */

/* Findings and links for one hub record, for the programme chosen. Returns {name, findings, links}. */
function fromHub(rec, prog){
  const code = (String(prog || '').match(/\b(mba|mca|bba|bca|b\.?com|m\.?com|ba|ma|m\.?sc|b\.?sc|bjmc|mjmc)\b/i) || [''])[0].toUpperCase().replace(/\./g, '');
  const name = String(rec.online_name || rec.name || '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  const L = [];
  const fees = (rec.fees || []).filter(f => !code || new RegExp('^' + code.replace(/COM$/, '\\.?\\s?com') + '\\b', 'i').test(f.p || ''));
  fees.slice(0, 4).forEach(f => {
    const bits = [];
    if(f.list) bits.push('Published programme fee — ' + inr(f.list));
    if(f.after && f.after !== f.list) bits.push('after the listed offer ' + inr(f.after) + (f.pct ? ' (' + String(f.pct).replace(/[()]/g, '').trim() + ')' : ''));
    if(f.sem) bits.push('semester ' + inr(f.sem));
    if(bits.length) L.push(`${f.p}: ${bits.join('; ')}`);
    if(f.alt) L.push(`Note: ${f.alt}`);
  });
  if(code && !fees.length) L.push(`No ${code} fee found in the hub record. Check whether the university offers it.`);
  (rec.extra_costs || []).slice(0, 3).forEach(c => L.push('Additional charge: ' + c));
  const spec = (rec.specs || []).find(s => code && new RegExp('^' + code + '\\b', 'i').test(s.p || ''));
  if(spec && spec.list) L.push(`${spec.p} specialisations: ${spec.list}`);
  L.push(`From the College Vidya University hub${rec.updated ? ', checked ' + rec.updated : ''}. Verify on the official site.`);
  const host = u => { try { return new URL(u).hostname.toLowerCase(); } catch(e) { return ''; } };
  const base = u => host(u).split('.').slice(-2).join('.');
  const own = [rec.url].concat((rec.sites || []).map(x => x.url)).map(base).filter(Boolean);
  const links = (rec.links || []).filter(l => /^https:\/\//.test(l.u || '') && own.includes(base(l.u)) && (/official|fee|admission/i.test(l.l || '') || (code && new RegExp('\\b' + code + '\\b', 'i').test(l.l || ''))))
    .slice(0, 5).map(l => l.u);
  if(!links.length && /^https:\/\//.test(rec.url || '')) links.push(rec.url);
  return {name, findings: L.join('\n'), links: links.join('\n')};
}

/* ---------- the prompt ---------- */

const UGC_DEB = 'https://deb.ugc.ac.in/Home/HEI_Prog_List';

/* L: learner details (see FIELDS in index.html). today: a Date, for the intake year. */
function build(L, today){
  L = L || {};
  const name = or(L.name, 'the learner');
  const first = txt(L.name).split(' ')[0] || 'the learner';
  const P = PRON[L.pron] || PRON.they;
  const prog = or(L.prog, 'MBA');
  const spec = txt(L.spec);
  const pack = packFor(spec);
  const target = or(L.target, pack ? pack.target : (spec || prog));
  const domain = pack ? pack.domain : (spec || 'the new field');
  const interest = txt(L.interest);
  const years = txt(L.years);
  const yrsN = +years || 0;
  const role = txt(L.role);
  const fresher = years === '0' || /fresher|student/i.test(role) || (!role && !yrsN);
  const expText = yrsN ? `${years} year${yrsN === 1 ? '' : 's'}` : '';
  const objective = or(L.objective, fresher ? `Start a career in ${target}` : `Career transition from ${role ? role.toLowerCase() : 'current work'} to ${target}`);
  const min = num(L.budgetMin), max = num(L.budgetMax);
  const ceiling = num(L.ceiling) || max;
  const ceil = inr(ceiling) || 'the budget the learner confirms';
  const budget = min && max ? `${inr(min)} to ${inr(max)}` : (max ? `Up to ${inr(max)}` : or(L.budgetText, NS));
  const intake = or(L.intake, NS);
  const yr = planningYear(L.intake, today);
  const plan = or(L.planning, yr ? `${cap(txt(L.intake))} ${yr}, subject to learner confirmation` : (txt(L.intake) ? `${cap(txt(L.intake))}, subject to learner confirmation` : 'Next available intake, subject to learner confirmation'));
  const total = months(prog);
  const ranges = phaseRanges(total);
  const unis = (L.unis || []).filter(u => txt(u.name));
  const research = unis;
  const compare = unis.filter(u => u.compare);
  const counsellor = or(L.counsellor, '[Your name]');
  const org = or(L.org, 'College Vidya');
  const fileBase = [txt(L.name).replace(/[^A-Za-z0-9 ]+/g, '').trim().split(/\s+/).filter(Boolean).join('_') || 'Learner', prog.replace(/[^A-Za-z0-9]+/g, ''), 'Career_Roadmap'].join('_');
  const pathways = (txt(L.paths) ? String(L.paths).split(/\n|,/) : (pack ? pack.paths : [])).map(txt).filter(Boolean);
  const focus = txt(L.focus);
  const cover = or(L.cover, fresher ? `${first}, Your Path into ${target}` : `${first}, Your Journey from ${role ? fromWord(role) : 'Your Current Role'} to ${target}`);
  const fw = fieldWord(role);
  const skillsFrom = fresher ? 'studies, projects, internships and interests' : fw;

  const o = [];
  const line = s => o.push(s);
  const gap = () => o.push('');
  const head = s => { gap(); o.push(s); gap(); };

  line('Act as a senior career strategist, online higher education consultant, university research analyst and premium editorial designer working with ' + org + '.');
  gap();
  line('Your task is to create a highly personalised, research-backed university recommendation and career ' + (fresher ? 'planning' : 'transition') + ' handout for a learner.');
  gap();
  line('Create the actual finished handout as a professionally designed, downloadable PDF and an editable source document. If file generation is unavailable, create a complete print-ready HTML document with A4 PDF export functionality.');
  gap();
  line('Do not simply provide suggestions or an outline. Produce the finished deliverable.');

  head('LEARNER PROFILE');
  [
    ['Learner name', or(L.name, NS)],
    ['Refer to the learner as', L.pron === 'she' ? 'she / her' : L.pron === 'he' ? 'he / him' : 'their name, or they / them'],
    ['City', or(L.city, NS)],
    ['Qualification', or(L.qual, NS)],
    ['Graduation stream', or(L.stream, NS)],
    ['Work experience', fresher ? (years === '0' ? 'None (fresher)' : or(L.workText, NS)) : (expText || or(L.workText, NS))],
    ['Current profession', or(role, fresher ? 'None' : NS)],
    ['Experience background', or(L.background, NS)],
    ['Programme', prog],
    ['Mode', or(L.mode, '100% Online')],
    ['Preferred specialisation', or(spec, NS)],
    ['Additional interest', or(interest, 'None stated')],
    ['Primary objective', objective],
    ['Secondary objective', or(L.objective2, NS)],
    ['Budget', budget],
    ['Maximum affordable total', ceiling ? inr(ceiling) : NS],
    ['Payment preference', or(L.pay, NS)],
    ['Monthly EMI restriction', or(L.emiLimit, ceiling ? `Flexible, provided the overall payable amount remains within ${ceil}` : NS)],
    ['University preferences', or(L.prefs, 'None stated')],
    ['Decision factors', or(L.factors, NS)],
    ['Device', or(L.device, NS)],
    ['Preferred intake', intake],
    ['Planning assumption', plan]
  ].forEach(([k, v]) => line(`${k} — ${v}`));
  if(txt(L.notes)){ gap(); line('Other notes from the counsellor — ' + txt(L.notes)); }

  head('COUNSELLOR DETAILS');
  line('Name — ' + counsellor);
  line('Organisation — ' + org);

  head('CORE OBJECTIVE');
  if(fresher){
    line(`${name} is starting out and wants to build a career in ${target}.`);
  } else {
    line(`${name} has ${expText ? 'spent ' + expText : 'worked'}${role ? ' as a ' + role.toLowerCase() : ''}${txt(L.background) ? ' (' + txt(L.background).toLowerCase() + ')' : ''} and wants to move into ${target}.`);
  }
  gap();
  line(`Understand ${P.pos} profile deeply before recommending universities.`);
  gap();
  line(`The document should make ${first} feel that someone has genuinely understood ${P.pos} ${fresher ? 'background' : 'professional journey'}, financial circumstances and career aspirations.`);
  gap();
  if(fresher) line(`Explain how ${P.pos} ${skillsFrom} can support a start in ${target}${pathways.length ? ', particularly ' + listText(pathways.slice(0, 5)) : ''}.`);
  else line(`Explain how ${P.pos} existing experience as a ${role ? role.toLowerCase() : 'professional'} can support a move into ${target}${pathways.length ? ', particularly ' + listText(pathways.slice(0, 5)) : ''}.`);
  if(interest){ gap(); line(`Explain where ${interest} can complement ${P.pos} career and what additional technical skills ${first} will need.`); }
  if(!fresher){ gap(); line(`Do not assume that ${expText || 'years'} of ${fw} automatically translates into ${expText || 'the same'} of ${domain} experience.`); }

  head('RESEARCH REQUIREMENTS');
  line('Conduct fresh research using official university websites, official programme brochures, UGC-DEB records and reliable primary sources.');
  gap();
  line('Verify the relevant academic session wherever possible.');
  if(research.length){
    gap();
    line('Research these universities first.');
    gap();
    research.forEach((u, i) => line(`${i + 1}. ${txt(u.name)}`));
  }
  gap();
  line(`Independently investigate other recognised online ${prog} programmes if they provide a genuinely stronger combination of ${listText([spec || 'the right curriculum', interest, 'affordability', 'career support'])} within ${ceil}.`);
  gap();
  line('Do not include universities simply to increase the number of options.');

  const withNotes = unis.filter(u => txt(u.findings));
  if(withNotes.length){
    head('INITIAL RESEARCH FINDINGS');
    line('Use these as starting points and independently verify them before publishing.');
    withNotes.forEach(u => {
      gap();
      line(txt(u.name).toUpperCase());
      gap();
      String(u.findings).split('\n').map(s => s.trim()).filter(Boolean).forEach(s => line(s));
    });
  }
  if(compare.length){
    gap();
    line(compare.length === 1 ? `Include ${txt(compare[0].name)} as a budget comparison if its verified fee remains above the learner's financial ceiling.` : `Include ${listText(compare.map(u => txt(u.name)))} as budget comparisons if their verified fees remain above the learner's financial ceiling.`);
    gap();
    line(`Do not recommend exceeding ${P.pos} budget.`);
  }
  if(interest){
    gap();
    line(`Clearly explain the difference between a dedicated ${interest} specialisation, an individual ${interest} subject and general exposure through another specialisation. Do not describe a related subject as ${interest}.`);
  }

  const links = [];
  unis.forEach(u => String(u.links || '').split(/\s+/).map(s => s.trim()).filter(s => /^https?:\/\//.test(s)).forEach(s => { if(!links.includes(s)) links.push(s); }));
  if(!links.includes(UGC_DEB)) links.push(UGC_DEB);
  head('OFFICIAL RESEARCH STARTING POINTS');
  links.forEach((s, i) => { if(i) gap(); line(s); });

  head('DOCUMENT STRUCTURE');
  line('Create a premium 6–8 page personalised career advisory booklet.');

  head('PAGE 1 — PERSONALISED COVER');
  line('Main heading');
  gap(); line(cover); gap();
  line('Subheading');
  gap(); line(`A personalised ${prog} and career ${fresher ? 'planning' : 'transition'} roadmap`); gap();
  line(`Include ${fresher ? P.pos + ' qualification' : P.pos + ' ' + (expText ? expText + ' of ' : '') + 'professional experience'}, preferred specialisation and ${intake === NS ? 'planned' : txt(L.intake)} intake.`);
  gap();
  line('Add a small ' + org + ' identity and counsellor details.');
  gap();
  line(`Open with a thoughtful personalised paragraph acknowledging the professional value of ${P.pos} ${fresher ? 'education and ambitions' : (role ? fw + ' experience' : 'experience')}.`);
  gap();
  line('Avoid generic motivational quotes.');

  head('PAGE 2 — UNDERSTANDING YOUR PROFILE');
  line(`Present ${P.pos} complete learner profile in a clean and elegant layout.`);
  gap();
  line('Include education, experience, location, career objective, interests, financial preferences, learning requirements and device compatibility.');
  gap();
  line('Add a section titled');
  gap();
  line(fresher ? `What you already bring to ${domain}` : expText ? `What your ${expText} of ${fw} bring to ${domain}` : `What your ${fw} brings to ${domain}`);
  gap();
  line(`Create a structured mapping between transferable skills from ${P.pos} ${skillsFrom} and ${target} responsibilities.`);
  const ex = String(L.skills || '').split('\n').map(s => s.trim()).filter(Boolean);
  if(ex.length){ gap(); line('Examples include'); gap(); ex.forEach(s => line(s)); }
  else { gap(); line(`Choose examples that fit ${P.pos} real work. Do not invent experience or achievements.`); }
  gap();
  line('Explain these as potential transferable skills.');

  head(`PAGE 3 — WHICH ${domain === 'HR' ? 'HR' : (pack ? pack.domain.toUpperCase() : 'CAREER PATH')}${domain === 'HR' || pack ? ' CAREER' : ''} SUITS YOU?`);
  if(pathways.length){
    line('Analyse the following career pathways individually.');
    gap();
    pathways.forEach(s => line(s));
  } else {
    line(`Choose the six most realistic entry pathways for ${spec || prog} and analyse each one individually.`);
  }
  gap();
  line('For each pathway explain');
  gap();
  ['Typical responsibilities', `Relevance to ${P.pos} ${fresher ? 'background' : (role ? fw + ' background' : 'background')}`, 'Transferable skills', 'Missing skills', 'Realistic entry-level job titles', `Difficulty of ${fresher ? 'entry' : 'transition'}`, 'Recommended additional learning'].forEach(s => line(s));
  gap();
  line('Identify the strongest three pathways for ' + P.obj + ' and explain the reasoning.');
  gap();
  line(focus ? `Give particular attention to ${focus} as a potential ${fresher ? 'entry' : 'transition'} route.` : `Give particular attention to the pathway that builds most directly on ${P.pos} ${skillsFrom}.`);
  gap();
  line(`If salary figures are included, use credible current Indian salary data, cite the sources and distinguish national figures from ${txt(L.city) ? txt(L.city).split(',')[0].trim() + '-specific' : 'local'} opportunities.`);
  gap();
  line('Never guarantee a salary, designation or placement.');

  head('PAGE 4 — UNIVERSITY COMPARISON');
  line('Create an objective comparison of the strongest three suitable universities.');
  gap();
  line('Compare');
  gap();
  ['University name','Degree and specialisation','UGC-DEB programme entitlement for the relevant session','NAAC accreditation','Programme duration','Eligibility','Total programme fee','Additional mandatory charges','EMI availability']
    .concat(interest ? [`${interest} curriculum`] : [])
    .concat(spec ? [`${spec} curriculum`] : [])
    .concat(['Live and recorded lectures','Examination mode','Project opportunities','Internship support','Career services',`Suitability for ${fresher ? 'learners at this stage' : (role ? 'working ' + plural(role.toLowerCase()) : 'working learners')}`,'Personalised advantages','Limitations'])
    .forEach(s => line(s));
  gap();
  line(interest ? `Clearly distinguish a dedicated ${interest} specialisation from an individual ${interest} subject or general exposure.` : 'Clearly distinguish a dedicated specialisation from a single elective subject or general exposure.');
  gap();
  line('Use concise wording and avoid overcrowding.');

  head('PAGE 5 — MY RECOMMENDATION FOR YOU');
  line('Select one primary university and one alternative after completing the research.');
  gap();
  if(txt(L.firstChoice)){
    line(`${txt(L.firstChoice)} is the preliminary first choice${txt(L.firstWhy) ? ' because of ' + txt(L.firstWhy).replace(/\.$/, '') : ''}.`);
    gap();
    line('Reassess this recommendation objectively against the latest evidence.');
  } else {
    line('There is no preliminary first choice. Decide objectively from the latest evidence.');
  }
  gap();
  line('Explain');
  gap();
  [`Why the recommended university fits ${first}`, `How its subjects support ${P.pos} career ${fresher ? 'start' : 'transition'}`, `What ${first} will learn`, `What ${first} may need to learn independently`, `What compromises ${first} should understand`, 'Why other universities were placed lower'].forEach(s => line(s));
  if(txt(L.prefs)){
    gap();
    line(`Address ${P.pos} original preference for ${txt(L.prefs)} respectfully.`);
    gap();
    line(`Explain the financial difference and whether any additional expenditure offers meaningful value for ${P.pos} particular career objective.`);
  }
  gap();
  line('Do not use biased statements or unsupported negative claims.');

  head('PAGE 6 — FINANCIAL PLANNING');
  line('Present a detailed fee breakdown for each shortlisted university.');
  gap();
  line('Include');
  gap();
  ['Tuition fees','Registration fees','Examination fees','Other mandatory charges','Total estimated payable amount','Available verified scholarships','EMI eligibility','Processing charges','Down payment','Repayment tenure','Total financed cost',`Remaining amount within ${P.pos} ${ceil} budget`].forEach(s => line(s));
  gap();
  line('Show illustrative 12, 18 and 24-month calculations when helpful.');
  gap();
  line('Label these clearly as illustrative calculations unless the university officially offers the exact financing plan.');
  gap();
  line('Do not assume zero interest, guaranteed loan approval or scholarship eligibility.');
  gap();
  line('If the official financing terms cannot be verified, write “Confirmation required”.');
  gap();
  line(`Keep the learner's final financial ceiling strictly within ${ceil}, including mandatory charges and financing costs.`);

  head(`PAGE 7 — YOUR ${total}-MONTH CAREER ${fresher ? 'PLAN' : 'TRANSITION PLAN'}`);
  line(`Create a realistic roadmap that ${first} can follow alongside ${fresher ? P.pos + ' current commitments' : P.pos + ' ' + (role ? fw + ' ' : 'work ') + 'responsibilities'}.`);
  const phases = pack ? pack.phases : null;
  if(phases){
    phases.forEach((items, i) => { gap(); line(ranges[i]); gap(); items.forEach(s => line(s)); });
    gap();
    line(`Include three practical portfolio projects tailored to ${P.pos} background.`);
    gap();
    pack.projects.forEach((s, i) => line(`${i + 1}. ${s}.`));
  } else {
    gap();
    line(`Split the plan into five stages (${ranges.join(', ')}), moving from fundamentals to skills, tools, practical projects and job applications for ${spec || prog}.`);
    gap();
    line(`Include three practical portfolio projects tailored to ${P.pos} background.`);
  }
  gap();
  line('Explain the tools, expected output and employability value of each project.');
  gap();
  line('Use fictional or anonymised data for projects.');
  gap();
  line('Suggest verified free or affordable learning resources where available.');
  gap();
  line('Clearly separate independent learning recommendations from university-provided benefits.');

  head('PAGE 8 — FINAL PERSONALISED ADVICE');
  line(`Write a warm, professional closing note directly to ${first}.`);
  gap();
  line(fresher ? `Acknowledge the significance of choosing this path at the start of ${P.pos} career.` : `Acknowledge the significance of moving into a new profession after ${expText ? expText + ' of ' : ''}${fw}.`);
  gap();
  line(fresher ? `Explain how ${first} can build on ${P.pos} existing strengths while developing the practical skills needed for ${target}.` : `Explain that ${first} can build upon ${P.pos} existing capabilities while developing the ${domain === 'technology' ? 'technical' : 'corporate and analytical'} skills necessary for ${target}.`);
  gap();
  line('Include a simple next-step checklist.');
  gap();
  ['Confirm preferred university.','Verify final fees and EMI terms.',`Confirm ${intake === NS ? 'the' : txt(L.intake)} intake and programme entitlement.`,'Review the curriculum.','Prepare admission documents.','Begin the recommended skill-development plan.'].forEach(s => line(s));
  gap();
  line('Close with');
  gap();
  line(counsellor);
  line(org);
  gap();
  line('Include a discreet references section containing clickable official sources and the date of verification.');

  head('DESIGN DIRECTION');
  line('Create a premium, minimalist educational advisory document.');
  gap();
  line('The visual quality should resemble a professionally designed university prospectus combined with an individual career consultation report.');
  gap();
  line('Use');
  gap();
  ['A4 portrait format','White or warm off-white background','Deep navy typography','Restrained blue accents','Subtle grey dividers','Generous margins','Professional typography','Consistent spacing','Clear visual hierarchy','Elegant comparison tables','Simple career timelines','Minimal iconography','Page numbers','Clickable source references','Indian currency formatting'].forEach(s => line(s));
  gap();
  line('Use official university logos only if genuine assets are accessible.');
  gap();
  line('Do not generate imitation logos.');
  gap();
  line('Avoid');
  gap();
  ['Generic AI-generated student photographs','Excessive gradients','Large decorative illustrations','Overwhelming colours','Unnecessary badges','Sales-heavy language','Fake urgency','Artificial admission deadlines','Invented scholarships','Guaranteed placement claims','Unsupported salary projections','Unverified rankings','Misleading accreditation claims','Repetitive content','Overcrowded pages'].forEach(s => line(s));
  gap();
  line(`The document should feel personally prepared for ${first}.`);

  head('QUALITY CONTROL');
  line('Before delivering the final document');
  gap();
  ['Verify every fee calculation.','Verify university names and specialisations.','Check that the recommendations fit the learner\'s budget.','Check programme recognition for the relevant intake.','Check all research references.','Check that placement assistance is accurately described.','Check that no personal information has been invented.','Check that no tables overflow the page.','Check that text is readable on mobile.','Render and inspect every page before finalising.'].forEach(s => line(s));
  gap();
  line('If internet access is unavailable, explicitly identify unverified information and do not fabricate research.');

  head('FINAL DELIVERABLES');
  line(`1. Personalised PDF named ${fileBase}.pdf`);
  line('2. Editable source document.');
  line('3. A separate internal counsellor summary explaining the recommended university, alternatives, potential objections and points requiring confirmation.');
  line(`4. A personalised WhatsApp message of 80–120 words that I can send to ${first} along with the PDF.`);
  gap();
  line('Generate the completed deliverables directly.');

  return o.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function listText(a){
  a = a.filter(Boolean);
  if(a.length <= 1) return a.join('');
  return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
}
function plural(w){ return /s$/.test(w) ? w : /y$/.test(w) && !/[aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'; }

/* What is still missing for a good prompt. */
function missing(L){
  L = L || {};
  const m = [];
  if(!txt(L.name)) m.push('Learner name');
  if(!txt(L.prog)) m.push('Programme');
  if(!txt(L.spec)) m.push('Specialisation');
  if(!num(L.ceiling) && !num(L.budgetMax)) m.push('Maximum budget');
  if(!txt(L.intake)) m.push('Intake');
  if(!(L.unis || []).some(u => txt(u.name))) m.push('At least one university');
  if(!txt(L.counsellor)) m.push('Your name');
  return m;
}

/* Learner fields from a reply that shared/reply.js has read (its parse() result). */
function fromReply(P){
  const F = (P && P.fields) || {};
  const w = parseWork(F.work);
  const b = parseBudget(F.budget);
  const out = {};
  if(F.name) out.name = F.name;
  if(F.city) out.city = F.city;
  if(F.qual) out.qual = F.qual;
  if(F.work){ out.workText = F.work; if(w.years) out.years = w.years; if(w.role) out.role = w.role; }
  if(F.prog){ const m = F.prog.match(/\b(mba|mca|bba|bca|b\.?com|m\.?com|pgdm|m\.?sc|b\.?sc|bjmc)\b/i); out.prog = m ? m[1].toUpperCase().replace('B.COM','B.Com').replace('M.COM','M.Com') : F.prog; }
  if(F.spec || F.interests) out.spec = F.spec || F.interests;
  if(F.why) out.objective = cap(F.why);
  if(b.max){ if(b.min) out.budgetMin = b.min; out.budgetMax = b.max; out.ceiling = b.max; }
  else if(F.budget) out.budgetText = F.budget;
  if(F.pay) out.pay = cap(F.pay);
  if(F.unis) out.prefs = F.unis;
  if(F.priority) out.factors = cap(F.priority);
  if(F.device) out.device = cap(F.device);
  if(F.start) out.intake = cap(F.start);
  if(F.mode) out.mode = F.mode;
  const notes = [F.missing && 'Missing: ' + F.missing.replace(/\n/g, '; '), F.watch && 'Watch-outs: ' + F.watch.replace(/\n/g, '; ')].filter(Boolean).join(' ');
  if(notes) out.notes = notes;
  return out;
}

const api = {build, suggest, fieldWord, missing, fromReply, fromHub, packFor, PACKS, parseBudget, parseWork, planningYear, inr, months, phaseRanges};
if(typeof module === 'object' && module.exports) module.exports = api;
else root.CVRoadmap = api;
})(typeof window !== 'undefined' ? window : this);
