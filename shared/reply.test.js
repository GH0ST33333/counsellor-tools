/* Run with: node shared/reply.test.js
   Every learner here is made up. */
const assert = require('assert');
const R = require('./reply.js');
let n = 0, bad = 0;
function t(name, fn){ n++; try { fn(); } catch(e){ bad++; console.log('FAIL', name, '\n ', e.message); } }
const H = txt => R.toHandout(R.parse(txt));

t('filled-in copy of the questionnaire', () => {
  const txt = `Hi Herin 👋 To prepare your personal university guide, please reply with short answers to these. It takes 2 minutes 🙂

1. Full name: herin patel
2. City and state: Ahmedabad, Gujarat
3. Highest qualification, with % (12th / graduation): 12th Science, 72%
4. Working right now? If yes, your role and years of experience: No
5. Programme you want (MBA / BBA / BCA / MCA / other): BCA
6. Subjects or specialisation you're interested in: Cyber security, AI
7. Why this degree? (job switch, promotion, skills, govt exam, higher studies) skills
8. Total budget for the full course (₹): 150000
9. How you'd like to pay: one-time / per semester / EMI EMI
10. Any universities already in your mind? Chandigarh, UPES
11. What matters most to you: fees, university brand, syllabus and skills, placement support, or flexibility syllabus and skills
12. What you'll study on: Windows laptop / Mac / phone only Windows laptop
13. When do you want to start? January

Kshitij | College Vidya`;
  const P = R.parse(txt), h = R.toHandout(P);
  assert.strictEqual(h.name, 'Herin Patel');
  assert.strictEqual(h.course, 'Online BCA');
  assert.strictEqual(h.spec, 'Cyber security, AI');
  assert.strictEqual(h.qual, '12th Science, 72%');
  assert.strictEqual(h.status, 'Fresher');
  assert.strictEqual(h.budget, '₹1,50,000');
  assert.strictEqual(h.emi, 'Yes');
  assert.strictEqual(h.goal, 'Skills');
  assert.strictEqual(P.fields.unis, 'Chandigarh, UPES');
  assert.strictEqual(P.fields.priority, 'syllabus and skills');
  assert.strictEqual(P.fields.device, 'Windows laptop');
  assert.strictEqual(P.fields.start, 'January');
  assert.strictEqual(P.fields.city, 'Ahmedabad, Gujarat');
});

t('numbers only, Hinglish, missing answers', () => {
  const txt = `1) Rahul Verma
2) noida up
3) graduation BA 58%
4) haan, sales executive 2 saal
5) mba
6) marketing
7) promotion chahiye
8) 1.5 lakh
9) emi
11) fees
13) jaldi se jaldi`;
  const P = R.parse(txt), h = R.toHandout(P);
  assert.strictEqual(h.name, 'Rahul Verma');
  assert.strictEqual(h.course, 'Online MBA');
  assert.strictEqual(h.spec, 'Marketing');
  assert.strictEqual(h.status, 'Working professional');
  assert.strictEqual(h.budget, '₹1.5 lakh');
  assert.strictEqual(h.emi, 'Yes');
  assert.strictEqual(h.goal, 'Promotion chahiye');
  assert.strictEqual(P.fields.unis, undefined);
  assert.strictEqual(P.fields.device, undefined);
  assert.strictEqual(P.fields.start, 'jaldi se jaldi');
});

t('no numbers, no labels: read in order', () => {
  const txt = `Hello sir
Priya Singh
Lucknow
B.Com 65%
Fresher
MBA in finance
finance
higher studies
2 lakh
one time
no
brand
phone only
march`;
  const P = R.parse(txt), h = R.toHandout(P);
  assert.ok(P.inOrder);
  assert.strictEqual(h.name, 'Priya Singh');
  assert.strictEqual(h.course, 'Online MBA');
  assert.strictEqual(h.spec, 'Finance');
  assert.strictEqual(h.status, 'Fresher');
  assert.strictEqual(h.emi, 'No');
  assert.strictEqual(P.fields.device, 'phone only');
  assert.ok(P.warn.length >= 1);
});

t('own labels, out of order, extra chatter, WhatsApp export prefixes', () => {
  const txt = `[28/12/26, 12:31 pm] Aman: Name - Aman Gupta
[28/12/26, 12:31 pm] Aman: course: online mca
[28/12/26, 12:32 pm] Aman: budget: 1 to 1.2 lakh
[28/12/26, 12:32 pm] Aman: qualification: BCA 2023, 70%
[28/12/26, 12:33 pm] Aman: job: working as support engineer for 1 year
[28/12/26, 12:33 pm] Aman: payment: per semester`;
  const P = R.parse(txt), h = R.toHandout(P);
  assert.strictEqual(h.name, 'Aman Gupta');
  assert.strictEqual(h.course, 'Online MCA');
  assert.strictEqual(h.budget, '₹1 to 1.2 lakh');
  assert.strictEqual(h.qual, 'BCA 2023, 70%');
  assert.strictEqual(h.status, 'Working professional');
  assert.strictEqual(h.emi, 'No');
  assert.strictEqual(h.goal, '');
});

t('all answers on one line', () => {
  const P = R.parse('1. Sneha 2. Pune 3. 12th commerce 80% 4. student 5. BBA 6. digital marketing');
  const h = R.toHandout(P);
  assert.strictEqual(h.name, 'Sneha');
  assert.strictEqual(P.fields.city, 'Pune');
  assert.strictEqual(h.qual, '12th commerce 80%');
  assert.strictEqual(h.status, 'Student');
  assert.strictEqual(h.course, 'Online BBA');
  assert.strictEqual(h.spec, 'Digital marketing');
});

t('AI prompt output', () => {
  const txt = `Learner name: Herin
City: Not given
Qualification: 12th (Science), 72%
Work experience: Fresher
Programme: Online BCA
Mode: 100% online
Interests: Cyber security · Digital forensics · AI & ML · FinTech
Priority: Skills first
Goal: Build a career in cyber security
Budget (total): ₹1.5 lakh
Payment preference: EMI
Universities in mind: Chandigarh University
Device: Windows laptop
Start date: January 2027

MISSING INFO:
- City and state
- Exact budget ceiling
WATCH-OUTS:
- None`;
  const P = R.parse(txt), h = R.toHandout(P);
  assert.strictEqual(h.name, 'Herin');
  assert.strictEqual(P.fields.city, undefined);
  assert.strictEqual(h.course, 'Online BCA');
  assert.strictEqual(h.spec, 'Cyber security · Digital forensics · AI & ML · FinTech');
  assert.strictEqual(h.status, 'Fresher');
  assert.strictEqual(h.budget, '₹1.5 lakh');
  assert.strictEqual(h.emi, 'Yes');
  assert.strictEqual(h.goal, 'Build a career in cyber security');
  assert.strictEqual(P.fields.missing, 'City and state\nExact budget ceiling');
  assert.strictEqual(P.fields.priority, 'Skills first');
  const block = R.toLearnerBlock(P);
  assert.ok(block.startsWith('[LEARNER]\nName: Herin\nProgramme: BCA\n'));
  assert.ok(block.includes('- Cyber security\n- Digital forensics'));
  assert.ok(block.includes('Notes for counsellor: Missing: City and state; Exact budget ceiling'));
});

t('multi-line answer stays with its question', () => {
  const P = R.parse('7. Why this degree?\nI want to switch from BPO\nto an IT job\n8. 2 lakh');
  assert.strictEqual(P.fields.why, 'I want to switch from BPO; to an IT job');
  assert.strictEqual(R.toHandout(P).budget, '₹2 lakh');
});

t('a budget like 2-3 lakh is not read as question 2', () => {
  const P = R.parse('8. Total budget for the full course (₹):\n2-3 lakh');
  assert.strictEqual(R.toHandout(P).budget, '₹2 to 3 lakh');
  assert.strictEqual(P.fields.city, undefined);
});

t('partly answered choices are kept', () => {
  const P = R.parse('11. What matters most to you: fees\n9. How you\'d like to pay: one-time');
  assert.strictEqual(P.fields.priority, 'fees');
  assert.strictEqual(R.toHandout(P).emi, 'No');
});

t('unclear status and payment stay empty', () => {
  assert.strictEqual(R.statusFrom('', ''), '');
  assert.strictEqual(R.statusFrom('abhi soch raha hu', ''), '');
  assert.strictEqual(R.emiFrom(''), '');
  assert.strictEqual(R.emiFrom('emi or one time, whichever is cheaper'), 'Maybe');
});

t('mera naam ... hai', () => { assert.strictEqual(R.cleanName('mera naam rohit hai'), 'Rohit'); });
t('budget forms', () => {
  assert.strictEqual(R.budgetText('Rs 80,000'), '₹80,000');
  assert.strictEqual(R.budgetText('80k'), '₹80,000');
  assert.strictEqual(R.budgetText('1.5-2 lakh'), '₹1.5 to 2 lakh');
  assert.strictEqual(R.budgetText('2 lac'), '₹2 lakh');
});
t('empty paste', () => { const P = R.parse('   '); assert.deepStrictEqual(P.found, []); assert.strictEqual(R.toHandout(P).name, ''); });

t('emoji numbers and Q1 style', () => {
  const P = R.parse('1️⃣ Kavya\n🔟 none\nQ5: MBA');
  assert.strictEqual(P.fields.name, 'Kavya');
  assert.strictEqual(P.fields.unis, 'none');
  assert.strictEqual(R.toHandout(P).course, 'Online MBA');
});
t('answer on the line after the question', () => {
  const P = R.parse('4. Working right now? If yes, your role and years of experience:\nYes, HR executive, 3 years\n5. Programme you want (MBA / BBA / BCA / MCA / other):\nMBA HR');
  const h = R.toHandout(P);
  assert.strictEqual(h.status, 'Working professional');
  assert.strictEqual(h.course, 'Online MBA');
  assert.strictEqual(P.fields.work, 'Yes, HR executive, 3 years');
});

console.log(`${n - bad} of ${n} passed`);
process.exit(bad ? 1 : 0);
