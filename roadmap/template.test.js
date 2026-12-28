/* Run with: node roadmap/template.test.js
   Every learner and university figure here is made up. */
const assert = require('assert');
const T = require('./template.js');
const R = require('../shared/reply.js');
let n = 0, bad = 0;
function t(name, fn){ n++; try { fn(); } catch(e){ bad++; console.log('FAIL', name, '\n ', e.message); } }
const DEC = new Date('2026-12-28T12:00:00Z');

const TEACHER = {
  name:'Asha Example', pron:'she', city:'Indore, Madhya Pradesh', qual:'Graduation with 72%', years:'6', role:'Teacher',
  background:'School teaching and private tuition', prog:'MBA', spec:'Human Resource Management', interest:'HR Analytics',
  objective:'Career transition from teaching to corporate HR', budgetMin:'100000', budgetMax:'150000', pay:'EMI',
  prefs:'Manipal, Amity', intake:'January', counsellor:'Test Counsellor', focus:'Learning and Development',
  firstChoice:'Example University A', firstWhy:'its HR Analytics curriculum',
  unis:[
    {name:'Example University A', findings:'Published programme fee — ₹1,02,000\nSemester fee — ₹25,500', links:'https://example.edu/mba\nhttps://example.edu/fees'},
    {name:'Example University B', compare:true, findings:'Published MBA fee — Approximately ₹2,07,000', links:'https://example.org/mba https://example.edu/mba'}
  ]
};

t('teacher to HR reads like the original prompt', () => {
  const p = T.build(TEACHER, DEC);
  assert.ok(p.startsWith('Act as a senior career strategist'));
  assert.ok(p.includes('Learner name — Asha Example'));
  assert.ok(p.includes('Budget — ₹1,00,000 to ₹1,50,000'));
  assert.ok(p.includes('Maximum affordable total — ₹1,50,000'));
  assert.ok(p.includes('Monthly EMI restriction — Flexible, provided the overall payable amount remains within ₹1,50,000'));
  assert.ok(p.includes('Planning assumption — January 2027, subject to learner confirmation'));
  assert.ok(p.includes('Asha, Your Journey from Teaching to Corporate HR'));
  assert.ok(p.includes('What your 6 years of teaching bring to HR'));
  assert.ok(p.includes('Do not assume that 6 years of teaching automatically translates into 6 years of HR experience.'));
  assert.ok(p.includes('PAGE 3 — WHICH HR CAREER SUITS YOU?'));
  assert.ok(p.includes('Learning and Development\nCorporate Training\nTalent Acquisition'));
  assert.ok(p.includes('Give particular attention to Learning and Development as a potential transition route.'));
  assert.ok(p.includes('Indore-specific opportunities'));
  assert.ok(p.includes('Suitability for working teachers'));
  assert.ok(p.includes('Example University A is the preliminary first choice because of its HR Analytics curriculum.'));
  assert.ok(p.includes('Address her original preference for Manipal, Amity respectfully.'));
  assert.ok(p.includes('PAGE 7 — YOUR 24-MONTH CAREER TRANSITION PLAN'));
  assert.ok(p.includes('Months 1–3\n\nHR fundamentals'));
  assert.ok(p.includes('Months 19–24'));
  assert.ok(p.includes('1. Employee training effectiveness dashboard.'));
  assert.ok(p.includes('1. Personalised PDF named Asha_Example_MBA_Career_Roadmap.pdf'));
  assert.ok(p.includes('Test Counsellor\nCollege Vidya'));
});

t('universities: research list, findings, budget comparison, links without repeats', () => {
  const p = T.build(TEACHER, DEC);
  assert.ok(p.includes('Research these universities first.\n\n1. Example University A\n2. Example University B'));
  assert.ok(p.includes('EXAMPLE UNIVERSITY A\n\nPublished programme fee — ₹1,02,000\nSemester fee — ₹25,500'));
  assert.ok(p.includes('Include Example University B as a budget comparison if its verified fee remains above'));
  const links = p.split('OFFICIAL RESEARCH STARTING POINTS')[1].split('DOCUMENT STRUCTURE')[0];
  assert.strictEqual((links.match(/https:\/\/example\.edu\/mba/g) || []).length, 1);
  assert.ok(links.includes('https://example.org/mba'));
  assert.ok(links.trim().endsWith('https://deb.ugc.ac.in/Home/HEI_Prog_List'));
});

t('no first choice and no universities still makes a sound prompt', () => {
  const p = T.build({name:'Ravi Test', prog:'MBA', spec:'Marketing', intake:'July'}, DEC);
  assert.ok(p.includes('There is no preliminary first choice.'));
  assert.ok(!p.includes('Research these universities first.'));
  assert.ok(!p.includes('INITIAL RESEARCH FINDINGS'));
  assert.ok(p.includes('https://deb.ugc.ac.in/Home/HEI_Prog_List'));
  assert.ok(p.includes('July 2027, subject to learner confirmation'));
  assert.ok(p.includes('WHICH MARKETING CAREER SUITS YOU?'));
});

t('pronouns: they by default, never a guessed she or he', () => {
  const p = T.build(Object.assign({}, TEACHER, {pron:''}), DEC);
  assert.ok(p.includes('Understand their profile deeply'));
  assert.ok(!/\b(her|she|his|him)\b/.test(p.replace(/her Learner|other|further|whether|There|There's/g, '')));
  const h = T.build(Object.assign({}, TEACHER, {pron:'he'}), DEC);
  assert.ok(h.includes('Understand his profile deeply'));
});

t('fresher BCA in data science: 36 months, no transition wording', () => {
  const p = T.build({name:'Neha Test', prog:'BCA', spec:'Data Science', years:'0', budgetMax:'120000', intake:'July', counsellor:'X'}, DEC);
  assert.ok(p.includes('PAGE 7 — YOUR 36-MONTH CAREER PLAN'));
  assert.ok(p.includes('Months 1–5') && p.includes('Months 28–36'));
  assert.ok(p.includes('Neha, Your Path into Business Analytics'));
  assert.ok(p.includes('What you already bring to analytics'));
  assert.ok(!p.includes('Do not assume that'));
  assert.ok(p.includes('Work experience — None (fresher)'));
});

t('a specialisation with no pack asks the AI to choose pathways', () => {
  const p = T.build({name:'Kiran Test', prog:'MA', spec:'Psychology', years:'3', role:'Counsellor'}, DEC);
  assert.ok(p.includes('Choose the six most realistic entry pathways for Psychology'));
  assert.ok(p.includes('Split the plan into five stages'));
  assert.ok(p.includes('What your 3 years of counsellor work bring to Psychology'));
});

t('blank learner fields become "Not specified", and missing() lists them', () => {
  const p = T.build({}, DEC);
  assert.ok(p.includes('Learner name — Not specified'));
  assert.ok(!/undefined|NaN|null/.test(p));
  assert.deepStrictEqual(T.missing({}), ['Learner name','Programme','Specialisation','Maximum budget','Intake','At least one university','Your name']);
  assert.deepStrictEqual(T.missing(TEACHER), []);
});

t('specialisation packs', () => {
  assert.strictEqual(T.packFor('Human Resource Management').id, 'hr');
  assert.strictEqual(T.packFor('HR').id, 'hr');
  assert.strictEqual(T.packFor('Business Analytics').id, 'ba');
  assert.strictEqual(T.packFor('Marketing Management').id, 'mkt');
  assert.strictEqual(T.packFor('Banking and Financial Services').id, 'fin');
  assert.strictEqual(T.packFor('Operations and Supply Chain Management').id, 'ops');
  assert.strictEqual(T.packFor('Cloud Computing and Cyber Security').id, 'it');
  assert.strictEqual(T.packFor('International Business').id, 'gen');
  assert.strictEqual(T.packFor('Psychology'), null);
  T.PACKS.forEach(p => { assert.strictEqual(p.phases.length, 5, p.id); assert.strictEqual(p.projects.length, 3, p.id); assert.strictEqual(p.paths.length, 6, p.id); });
});

t('skill suggestions', () => {
  const s = T.suggest('Teacher', 'HR');
  assert.strictEqual(s.focus, 'Learning and Development');
  assert.ok(s.skills.includes('Lesson planning → Training programme design'));
  assert.strictEqual(T.suggest('Sales executive', 'Human Resource Management').focus, 'Talent Acquisition');
  assert.strictEqual(T.suggest('Chef', 'HR'), null);
});

t('budget and work parsing', () => {
  assert.deepStrictEqual(T.parseBudget('1-1.5 lakh'), {min:100000, max:150000});
  assert.deepStrictEqual(T.parseBudget('₹1,00,000 to ₹1,50,000'), {min:100000, max:150000});
  assert.deepStrictEqual(T.parseBudget('150000'), {min:0, max:150000});
  assert.deepStrictEqual(T.parseBudget('1.5L'), {min:0, max:150000});
  assert.deepStrictEqual(T.parseBudget('around 80k'), {min:0, max:80000});
  assert.deepStrictEqual(T.parseBudget('not sure'), {min:0, max:0});
  assert.deepStrictEqual(T.parseWork('Yes, teacher, 7 years'), {years:'7', role:'Teacher'});
  assert.deepStrictEqual(T.parseWork('Sales executive (3 yrs)'), {years:'3', role:'Sales executive'});
  assert.deepStrictEqual(T.parseWork('No'), {years:'0', role:''});
  assert.deepStrictEqual(T.parseWork('fresher'), {years:'0', role:''});
  assert.strictEqual(T.inr(150000), '₹1,50,000');
  assert.strictEqual(T.inr(1205000), '₹12,05,000');
  assert.strictEqual(T.inr(0), '');
});

t('intake year', () => {
  assert.strictEqual(T.planningYear('January', DEC), 2027);
  assert.strictEqual(T.planningYear('December', DEC), 2026);
  assert.strictEqual(T.planningYear('July', new Date('2026-03-01')), 2026);
  assert.strictEqual(T.planningYear('January 2027', DEC), '');
  assert.strictEqual(T.planningYear('as soon as possible', DEC), '');
});

t('a pasted WhatsApp reply fills the fields', () => {
  const txt = `1. Full name: asha example
2. City and state: Indore, Madhya Pradesh
3. Highest qualification, with % (12th / graduation): Graduation 72%
4. Working right now? If yes, your role and years of experience: Yes, teacher, 6 years
5. Programme you want (MBA / BBA / BCA / MCA / other): MBA
6. Subjects or specialisation you're interested in: HR
7. Why this degree? (job switch, promotion, skills, govt exam, higher studies) job switch
8. Total budget for the full course (₹): 1-1.5 lakh
9. How you'd like to pay: one-time / per semester / EMI EMI
10. Any universities already in your mind? Manipal, Amity
11. What matters most to you: fees, university brand, syllabus and skills, placement support, or flexibility placement support
12. What you'll study on: Windows laptop / Mac / phone only Windows laptop
13. When do you want to start? January`;
  const f = T.fromReply(R.parse(txt));
  assert.strictEqual(f.city, 'Indore, Madhya Pradesh');
  assert.strictEqual(f.years, '6');
  assert.strictEqual(f.role, 'Teacher');
  assert.strictEqual(f.prog, 'MBA');
  assert.strictEqual(f.spec, 'HR');
  assert.strictEqual(f.budgetMin, 100000);
  assert.strictEqual(f.ceiling, 150000);
  assert.strictEqual(f.pay, 'EMI');
  assert.strictEqual(f.prefs, 'Manipal, Amity');
  assert.strictEqual(f.intake, 'January');
  const p = T.build(Object.assign({pron:'she'}, f, {name: R.cleanName(f.name)}), DEC);
  assert.ok(p.includes('Asha, Your Journey from Teaching to Corporate HR'));
});

t('a hub record becomes findings and official links', () => {
  const rec = {name:'Sample University', online_name:'Sample University Online (Sample, Town)', url:'https://online.sample.edu/', updated:'2026-12-28',
    fees:[{p:'MBA (dual)', list:120000, after:108000, pct:'10%', sem:27000, alt:'EMI from Rs 4,500/month'}, {p:'MCA', list:110000}],
    extra_costs:['Rs 500 application fee.'], specs:[{p:'MBA', list:'HR, Marketing'}],
    links:[{l:'Official online site', u:'https://online.sample.edu/'}, {l:'Online MBA', u:'https://online.sample.edu/mba'}, {l:'Online MBA reviews', u:'https://reviews.example.com/mba'}, {l:'Online MCA', u:'https://online.sample.edu/mca'}]};
  const u = T.fromHub(rec, 'MBA');
  assert.strictEqual(u.name, 'Sample University Online');
  assert.ok(u.findings.includes('MBA (dual): Published programme fee — ₹1,20,000; after the listed offer ₹1,08,000 (10%); semester ₹27,000'));
  assert.ok(!u.findings.includes('MCA'));
  assert.ok(u.findings.includes('Additional charge: Rs 500 application fee.'));
  assert.ok(u.findings.includes('MBA specialisations: HR, Marketing'));
  assert.ok(u.findings.includes('Verify on the official site.'));
  assert.strictEqual(u.links, 'https://online.sample.edu/\nhttps://online.sample.edu/mba');
  assert.ok(T.fromHub(rec, 'BBA').findings.includes('No BBA fee found'));
});

t('the real hub file loads and every record converts', () => {
  const d = require('../hub/data/universities.json');
  d.forEach(r => { const u = T.fromHub(r, 'MBA'); assert.ok(u.name); assert.ok(!/undefined|NaN/.test(u.findings + u.links), r.id); });
});

console.log(`${n - bad} of ${n} tests passed`);
if(bad) process.exit(1);
