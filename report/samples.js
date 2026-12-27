/* Blank intake template and two made-up test profiles. Nothing here is a real learner or a real university. */
(function(root){
const TEMPLATE = `[LEARNER]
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
// e.g. - question | answer
Already considered:
Decision maker:
Timeline:
Quote:
Documents:
Notes for counsellor:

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
// e.g. - must-have = yes / some / no
Curriculum:
// e.g. - Semester 1 | heading | subject; subject; subject*
Certificates:
// e.g. - name | what it is
Numbers:
// e.g. - 120 | credits
Rankings:
// e.g. - NIRF #00 | what the rank is, year
Exams:
Learning platform:
Extras:
Known for:
Watch out:
Rating:
// e.g. Rating: 4.5/5 | from 000 reviews on College Vidya
Quotes:
// e.g. - quote | name, programme, where
Sources:
// e.g. - brochure or page name

[UNIVERSITY]
Name:
Programme:
Fee:
Fee split:
Offer:
Approvals:
Why it fits:
Covers:
// e.g. - must-have = yes / some / no
Exams:
Extras:
Known for:
Watch out:

[OTHERS]
Intro:
Options:
// e.g. - University | track | fee | yes, some, no | where it falls short

[WHY]
Intro:
Reasons:
// e.g. - reason title | one or two sentences
Hint:
Closing:
`;

const DUMMY_MBA = `// DUMMY PROFILE FOR TESTING. The learner and the universities are made up.
[LEARNER]
Name: Aarav Sample
Programme: MBA
Specialisation: Marketing
Other specialisations considered: Business Analytics, Digital Marketing
Current status: Working professional, Inside Sales Executive at an EdTech company
Education: B.Com, 2021, 68%
Work experience: 3.5 years in B2C sales
Location: Pune
Goal: Move from sales into a brand or product marketing role within 2 years
Why now: Your promotion to team lead needs a postgraduate degree, and you feel stuck in pure calling work
Priorities:
- Skills you can use at work
- Brand value of the university
- Fee within budget
- Weekend classes
Must-haves:
- Marketing electives
- Weekend live classes
- Analytics tools
- Placement support
- EMI
Nice-to-haves:
- Dual specialisation
- Campus visit
Budget: ₹1.5 to 2 lakh
EMI: Yes, about ₹8,000 a month
Study time per week: 8 to 10 hours, weekends
Device and exam setup: Laptop with webcam, works from home on Saturdays
Concerns:
- Will companies value an online MBA? | A UGC-entitled online MBA is legally equal to a regular one; recruiters look at the skills and projects you can show.
- Can I manage it with a full-time job? | All three options run live classes on weekends with recordings, and exams can be taken from home.
- Is marketing better than analytics for me? | With your sales background, marketing builds on what you already do; add one analytics certification to cover both.
Already considered: Sample University C after an ad on Instagram
Decision maker: Self, discussing with wife
Timeline: January 2027 session
Quote: I don't want just a degree, I want to actually learn marketing that I can use from day one.
Notes for counsellor: Prefers WhatsApp after 7 PM. Not printed.

[UNIVERSITY]
Name: Sample University A
Programme: Online MBA · Marketing
Pick: yes
Fee: ₹1,80,000
Fee split: ₹45,000 per semester
Offer: 10% early scholarship (test value)
Approvals: UGC-Entitled · NAAC A+ (test value)
EMI from: ₹7,500 a month
Why it fits: Marketing track with Google and Meta ad certifications built in, weekend live classes, and a capstone with a real brand.
Covers:
- Marketing electives = yes
- Weekend live classes = yes
- Analytics tools = yes
- Placement support = yes
- EMI = yes
Curriculum:
- Semester 1 | Management foundations | Managerial Economics; Accounting for Managers; Organisational Behaviour; Business Communication
- Semester 2 | Core business | Marketing Management; Financial Management; Business Analytics with Excel*; Research Methods
- Semester 3 | Marketing track | Consumer Behaviour; Digital Marketing with Google Ads*; Brand Management; Sales & Distribution
- Semester 4 | Prove it | Marketing Analytics with Power BI*; Integrated Marketing Communication; Capstone with a live brand project
Certificates:
- Google Ads | Search and display certification prepared in semester 3
- Meta Blueprint | Social media advertising
- Power BI | Dashboards for marketing data
Numbers:
- 80 | credits
- 40+ | live sessions
- 20+ | case studies
- 200+ | hiring partners
Rankings:
- NIRF #25 | among universities in India (test value)
- A+ | NAAC grade (test value)
- UGC | entitled online degree
Exams: Online, proctored from home, on weekends
Learning platform: App and web LMS with recordings and self-tests
Extras: Career services, resume reviews, alumni mentoring
Known for: Management and commerce programmes
Watch out: Fee is the highest of the three
Rating: 4.6/5 | from 900 test reviews on College Vidya
Quotes:
- The weekend classes fit around my job | Test learner, Online MBA, sample review
- Faculty answer doubts quickly on the LMS | Test learner, Online MBA, sample review
Sources:
- Sample University A brochure (test data)

[UNIVERSITY]
Name: Sample University B
Programme: Online MBA · Marketing
Fee: ₹1,50,000
Fee split: ₹37,500 per semester
Approvals: UGC-Entitled · NAAC A (test value)
EMI from: ₹6,250 a month
Why it fits: Lowest fee on your shortlist with a general marketing track.
Covers:
- Marketing electives = yes
- Weekend live classes = some
- Analytics tools = no
- Placement support = some
- EMI = yes
Rankings:
- NIRF #60 | among universities in India (test value)
Exams: Online, fixed dates
Extras: Placement assistance
Known for: Engineering programmes
Watch out: No analytics subjects in the marketing track

[UNIVERSITY]
Name: Sample University C
Programme: Online MBA · Digital Marketing
Fee: ₹1,95,000
Fee split: ₹97,500 per year
Approvals: UGC-Entitled (test value)
Why it fits: Strong digital focus, but over your budget.
Covers:
- Marketing electives = yes
- Weekend live classes = yes
- Analytics tools = some
- Placement support = ?
- EMI = yes
Exams: Online, proctored
Known for: Digital marketing tie-ups
Watch out: Above your ₹2 lakh ceiling once exam fees are added

[OTHERS]
Options:
- Sample University D | Online MBA · Marketing | ₹1,20,000 | some, no, no | Recorded classes only, no live weekend sessions
- Sample University E | Online MBA · General | ₹1,10,000 | no, yes, no | No marketing specialisation
- Sample University F | Online MBA · Marketing & Analytics | ₹2,40,000 | yes, yes, yes | Good fit but ₹40,000 over budget

[WHY]
Reasons:
- Skills you can use from day one | Google Ads, Meta and Power BI are part of the subjects, not add-ons.
- Built around your job | Weekend live classes with recordings, and exams from home.
- Fits your budget | ₹1,80,000 with no-cost EMI of about ₹7,500 a month, under your ₹8,000 limit.
- A capstone you can show | A live brand project to talk about in your next interview.
Hint: Scholarship values in this test profile are made up. In a real report, put the offer's real deadline here.
Closing: Aarav, you told me you want marketing you can use from day one. Sample University A is the one that teaches it that way.
`;

const DUMMY_BBA = `// DUMMY PROFILE FOR TESTING. The learner and the universities are made up.
[LEARNER]
Name: Diya Sample
Programme: BBA
Specialisation: Digital Marketing
Other specialisations considered: General BBA, Finance
Current status: 12th pass, 2026, Commerce
Education: Class 12 Commerce, 74%
Work experience: Runs Instagram page for her family's clothing shop
Location: Jaipur
Goal: Grow the family business online, then maybe an MBA
Why now: You want a recognised degree while working in the shop
Priorities:
- Practical digital marketing skills
- Low fee
- Valid degree for government jobs later
Must-haves:
- Digital marketing subjects
- Flexible timings
- Valid for government jobs
Nice-to-haves:
- Internship help
Budget: Under ₹1.2 lakh
EMI: Yes
Study time per week: 10 hours, evenings
Device and exam setup: Smartphone and a shared family laptop
Concerns:
- Is an online BBA valid for government jobs? | A UGC-entitled online degree is treated as equal to a regular degree under the UGC 2020 regulations.
- Can I do it on my phone? | Classes yes; for proctored exams most universities ask for a laptop with a webcam.
Decision maker: Parents
Timeline: July 2027 session
Quote: I want to learn how to sell our clothes online properly.

[UNIVERSITY]
Name: Sample University P
Programme: Online BBA · Digital Marketing
Pick: yes
Fee: ₹1,10,000
Fee split: ₹18,334 per semester
Approvals: UGC-Entitled · NAAC A (test value)
EMI from: ₹3,000 a month
Why it fits: Digital marketing from semester 3 with hands-on Instagram and Google projects, inside your budget.
Covers:
- Digital marketing subjects = yes
- Flexible timings = yes
- Valid for government jobs = yes
Curriculum:
- Semester 1-2 | Business basics | Principles of Management; Business Accounting; Business Communication; Micro Economics
- Semester 3-4 | Marketing core | Marketing Management; Social Media Marketing*; Content and Design with Canva; E-commerce Operations
- Semester 5-6 | Grow online | Search Engine Optimisation*; Performance Marketing with Google Ads*; Marketing Analytics; Live business project
Certificates:
- Google Digital Marketing | free course mapped to semester 3
- HubSpot Content Marketing | free certificate
Numbers:
- 120 | credits
- 6 | semesters
Rankings:
- NAAC A | grade (test value)
- UGC | entitled online degree
Exams: Online, proctored from home
Watch out: Live classes are in the evening only on weekdays
Rating: 4.4/5 | from 300 test reviews on College Vidya

[UNIVERSITY]
Name: Sample University Q
Programme: Online BBA · General
Fee: ₹90,000
Approvals: UGC-Entitled (test value)
Why it fits: The cheapest option, but marketing is only one elective.
Covers:
- Digital marketing subjects = some
- Flexible timings = yes
- Valid for government jobs = yes
Watch out: No digital marketing specialisation

[WHY]
Reasons:
- Learn what you need for the shop | Social media, Google Ads and SEO are full subjects.
- Inside your budget | ₹1,10,000 with EMI from ₹3,000 a month.
- A degree that counts later | UGC-entitled, so it keeps government jobs and an MBA open.
Closing: Diya, this degree lets you grow the family shop now and keeps every door open for later.
`;
const API = {TEMPLATE, DUMMY_MBA, DUMMY_BBA};
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.CVSamples = API;
})(typeof self !== 'undefined' ? self : this);
