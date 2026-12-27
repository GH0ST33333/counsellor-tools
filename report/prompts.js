/* The call questionnaire and the AI prompts that fill the intake. Shown in the page with Copy buttons. */
(function(root){
const QUESTIONS = `CALL QUESTIONNAIRE FOR THE DETAILED REPORT
Ask in this order. Each answer fills one line of the [LEARNER] block.

1. WHO THEY ARE
- What are you doing right now: studying, working, business, or a break? (Current status)
- What did you study, which year, and roughly what percentage? (Education)
- If working: which company type, what role, how many years? (Work experience)
- Which city are you in? (Location)

2. WHERE THEY WANT TO GO
- Where do you want to be in 2 to 3 years? A role, a salary, a promotion, a switch, your own business? (Goal)
- Why now? What changed that made you start looking? (Why now)
- When do you want to start: this session or the next? (Timeline)

3. THE PROGRAMME
- Which programme are you sure about, and which are you still weighing? (Programme)
- Which specialisation, and which others are you also thinking about? Why that one? (Specialisation, Other specialisations considered)

4. WHAT MATTERS MOST
- If you had to rank these: skills, university brand, fee, placements, flexibility, certificates. What comes first, second, third? (Priorities)
- What does a university absolutely need to have, or you won't consider it? (Must-haves, keep it to 3 to 5)
- What would be nice but isn't a deal-breaker? (Nice-to-haves)

5. PRACTICAL LIMITS
- What total fee feels comfortable, and do you want EMI? Up to how much a month? (Budget, EMI)
- How many hours a week can you really study, and when: weekdays, evenings, weekends? (Study time per week)
- Do you have a laptop with a webcam and a quiet place for online exams? (Device and exam setup)

6. DOUBTS AND OTHERS INVOLVED
- What worries you most about doing this online? Anything you've heard that put you off? (Concerns: one line per worry)
- Which universities have you already looked at, and what did you like or not like? (Already considered)
- Who else is part of this decision: parents, spouse, employer? (Decision maker)

7. CLOSE
- In one sentence, what do you want this degree to do for you? (Quote: write their exact words)
- Can I send you a detailed comparison on WhatsApp by tomorrow?`;

const TRANSCRIPT_PROMPT = `You are helping an admissions counsellor at College Vidya, an online education advisory platform in India. Below is a call transcript or the counsellor's notes from a call with a learner. Turn it into the intake format below so a report tool can read it.

RULES
1. Output ONLY the [LEARNER] block, inside one code block. No commentary before or after.
2. Keep every label exactly as written. One field per line. List fields use lines starting with "- ".
3. Use only what the learner or counsellor actually said. If something was not discussed, leave the field empty after the colon. Never guess a budget, marks, a name spelling or a university.
4. Write the learner-facing fields (Goal, Why now, Concerns answers) to the learner in the second person ("you"), plain and warm. Do not write "he", "she" or "the learner".
5. Quote: copy one sentence the learner said in their own words that sums up what they want. If there isn't one, leave it empty.
6. Priorities: rank them in the order the learner gave or clearly implied, most important first, maximum 5.
7. Must-haves: 3 to 5 short phrases of 2 to 4 words each (for example "Weekend live classes", "Marketing electives", "Under ₹1.5 lakh"). These become the columns of a comparison grid, so keep them short and comparable.
8. Concerns: one line per worry, written as the learner's question, then " | ", then a short honest answer if the counsellor gave one on the call. If no answer was given, leave the part after " | " empty.
9. Notes for counsellor: anything useful for follow-up that should NOT appear in the learner's PDF (best time to call, objections, competitor mentioned).
10. Programme must be one of: MBA, BBA, BCA, MCA, BCom, MCom, BA, MA, MSc, or what was said.

FORMAT
[LEARNER]
Name:
Programme:
Specialisation:
Other specialisations considered:
Current status:
Education:
Work experience:
Location:
Goal:
Why now:
Priorities:
-
Must-haves:
-
Nice-to-haves:
-
Budget:
EMI:
Study time per week:
Device and exam setup:
Concerns:
- question | answer
Already considered:
Decision maker:
Timeline:
Quote:
Notes for counsellor:

TRANSCRIPT OR NOTES
(paste here)`;

const SHORTLIST_PROMPT = `I am an admissions counsellor at College Vidya, an online education advisory platform in India. Research the online programmes below for one learner and fill the format at the end, so a report tool can read it.

LEARNER'S MUST-HAVES (use these exact phrases in "Covers"):
(paste the Must-haves lines from the [LEARNER] block)

PROGRAMMES TO RESEARCH (the first one is my pick):
1. (University, Online programme and specialisation)
2.
3.

OPTIONAL: also list up to 10 other UGC-entitled online universities offering the same programme and specialisation, for a "full picture" table.

RULES
1. Use each university's official website and its latest brochure first. Use College Vidya, Shiksha or Careers360 only when the official page doesn't say. Name the source for every fee and ranking.
2. Fee: the total programme fee in INR as currently published, plus the per-semester or per-year split. Put any scholarship or early-bird offer in "Offer" with its end date if shown.
3. Covers: for each must-have, write "= yes" (fully covered, for example full subjects), "= some" (one subject or partly), "= no" (not covered), or "= ?" (could not confirm). Never guess.
4. Curriculum (pick only): up to 6 lines, one per semester or group of semesters: "Semester 3 | short heading | subject; subject; subject". Put an asterisk right after any subject that follows a global industry certification syllabus (for example AWS, Azure, Google Ads, CEH).
5. Certificates: certificates the programme itself includes, "Name | what it is".
6. Rankings: "rank or grade | what it is and the year", for example "NIRF #19 | among universities in India, NIRF 2024". Only rankings the university itself publishes.
7. Rating and Quotes (pick only): the learner rating on College Vidya if shown, and up to 3 short real learner quotes with the reviewer's first name and where they were posted. Copy quotes word for word. If you can't find real ones, leave them empty.
8. Watch out: one honest limitation per university.
9. Output ONLY the blocks below, inside one code block. Keep every label exactly as written. Leave a field empty rather than guessing.

FORMAT (repeat [UNIVERSITY] for each programme; "Pick: yes" only on the first)
[UNIVERSITY]
Name:
Programme:
Pick: yes
Fee:
Fee split:
Offer:
Approvals:
EMI from:
Why it fits:
Covers:
- must-have = yes
Curriculum:
- Semester 1 | heading | subject; subject
Certificates:
- name | what it is
Numbers:
- 120 | credits
Rankings:
- NIRF #00 | what it is, year
Exams:
Learning platform:
Extras:
Known for:
Watch out:
Rating: 4.5/5 | from 000 reviews on College Vidya
Quotes:
- quote | first name, programme, where posted
Sources:
- source name

[OTHERS]
Options:
- University | programme and specialisation | total fee | yes, some, no (one per must-have, in order) | where it falls short`;

const PATHWAY_PROMPT = `Below is a deep research report on career pathways. Convert it into PATHWAY blocks for my report tool. Output ONLY the blocks, inside one code block. One [PATHWAY] block per specialisation. Keep every label exactly as written, every line on one line, " | " between columns, and leave a field empty rather than guessing. Keep pay figures and sources exactly as the report gives them.

[PATHWAY]
Programme:
Specialisation:
In one line:
Suits:
Not for:
Roles:
- Role title | Entry or Experienced | ₹ range LPA | Source, year
Skills:
- skill
Tools:
- tool
Certifications:
- Name | Provider | Cost | Why it helps
Growth: Years 0-2: titles ; Years 3-5: titles ; Years 6+: titles
Demand: one or two sentences with the source
Watch out: one or two sentences
Sources:
- Source title | link

REPORT
(paste here)`;

const API = {QUESTIONS, TRANSCRIPT_PROMPT, SHORTLIST_PROMPT, PATHWAY_PROMPT};
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.CVPrompts = API;
})(typeof self !== 'undefined' ? self : this);
