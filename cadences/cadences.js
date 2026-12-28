// Follow-up cadences for College Vidya admissions counsellors.
// Each situation has steps in order. ch: 'wa' WhatsApp, 'email', 'call'.
// {placeholders} are filled on the page. Their labels are in FIELDS below.
// Keep fees, dates and offers as placeholders: check them in the University hub before sending.

var CVROOT = typeof window !== 'undefined' ? window : globalThis;

CVROOT.CV_FIELDS = {
  // advisor fields, remembered on this device
  advisor:   {label:'Your name', who:'me'},
  phone:     {label:'Your WhatsApp number', who:'me'},
  profile:   {label:'Your advisor profile link', who:'me'},
  form:      {label:'Pre-counselling form link', who:'me'},
  feedback:  {label:'Session feedback form link', who:'me'},
  // learner fields, cleared with New learner
  first:     {label:'Learner first name', who:'lead'},
  programme: {label:'Programme (e.g. MBA)', who:'lead'},
  spec:      {label:'Specialisation', who:'lead'},
  university:{label:'University', who:'lead'},
  university2:{label:'Second university', who:'lead'},
  slot:      {label:'Call or session time', who:'lead'},
  slot2:     {label:'Other time to offer', who:'lead'},
  link:      {label:'Meeting or portal link', who:'lead'},
  nextstep:  {label:'Next step you agreed', who:'lead'},
  budget:    {label:'Learner\'s budget', who:'lead'},
  fee:       {label:'Fee (checked)', who:'lead'},
  fee2:      {label:'Second fee (checked)', who:'lead'},
  emi:       {label:'EMI per month', who:'lead'},
  scholarship:{label:'Scholarship they qualify for', who:'lead'},
  offer:     {label:'Offer (real, checked)', who:'lead'},
  deadline:  {label:'Offer end date (real)', who:'lead'},
  session:   {label:'Intake (e.g. January 2027)', who:'lead'},
  paymode:   {label:'Payment mode (one-time, semester, EMI)', who:'lead'},
  exammode:  {label:'Exam mode', who:'lead'},
  device:    {label:'Device needed for exams', who:'lead'},
  date:      {label:'Date', who:'lead'},
  days:      {label:'Days for LMS login', who:'lead'},
  resource:  {label:'Helpful link to share', who:'lead'},
  documents: {label:'Documents needed', who:'lead'}
};

CVROOT.CV_CADENCES = [
{
  id:'new', title:'New lead: first contact', tag:'Start here',
  when:"A fresh lead lands in LeadSquared and you haven\'t spoken yet.",
  aim:"Get the first real conversation within 24 hours, without chasing.",
  steps:[
    {day:'Day 0 · within 5 min', ch:'call', goal:'Call first. Fresh leads pick up most in the first few minutes.',
     text:`• Say who you are and that you're from College Vidya
• Ask what made them look at the online {programme}
• Ask: working or studying right now? Budget in mind?
• If they're busy, book a 20-minute session and send the form`},
    {day:'Day 0 · right after a missed call', ch:'wa', goal:'Introduce yourself and make replying easy.',
     text:`Hi {first} 👋 I'm {advisor}, your Career Development Advisor at College Vidya. I just tried calling you about the online {programme} you were exploring.

Instead of you comparing universities, fees and specialisations for hours, I can shortlist the 2 or 3 that fit your budget and career goals.

✅ Counselling is completely free
✅ Fees are paid directly to the university

My advisor profile: {profile}

When is a good time for a 10-minute call today?

{advisor} | College Vidya`},
    {day:'Day 0 · same day', ch:'email', goal:'Give them a second way in, with the form.',
     subject:'Your online {programme} shortlist, {first}',
     text:`Hi {first},

I'm {advisor}, your Career Development Advisor at College Vidya. I saw you were exploring an online {programme}, and I tried calling you today.

In a short call, I can help you shortlist the universities that fit your budget, eligibility and career goals, so you don't have to compare dozens of websites. The counselling is free, and fees are paid directly to the university.

To save time on the call, you can fill this 2-minute form first: {form}

Or just reply with a time that suits you, and I'll call you then.

You can read reviews from learners I've guided here: {profile}

Regards,
{advisor}
Career Development Advisor, College Vidya
{phone}`},
    {day:'Day 0 · evening', ch:'call', goal:'Second try at a different time.',
     text:`• Working learners pick up more between 6 and 8 PM
• If no answer, don't send another message today`},
    {day:'Day 1 · morning', ch:'wa', goal:'Offer two times. A choice is easier to answer than an open question.',
     text:`Good morning {first} 🙂 Would a quick call today at 12 PM or 6 PM work for you?

If you'd rather read first, I can send the top options for the online {programme} here on WhatsApp.`},
    {day:'Day 2', ch:'wa', goal:'A one-tap reply for people who don\'t like calls.',
     text:`Hi {first}, I tried you again today. No rush at all.

Reply *1* if you'd like a shortlist for the online {programme} based on your budget.
Reply *2* if now isn't the right time, and I'll check back later.`},
    {day:'Day 4', ch:'email', goal:'Short and useful, not a repeat of Day 0.',
     subject:'Still looking at an online {programme}?',
     text:`Hi {first},

Quick check: are you still looking at an online {programme}?

If yes, fill this 2-minute form and I'll come back with 2 or 3 universities that match your budget and goals: {form}

If your plans have changed, just reply "not now" and I won't follow up.

Regards,
{advisor}
College Vidya`},
    {day:'Day 6 · last touch', ch:'wa', goal:'Close the loop politely. Leave the door open.',
     text:`Hi {first}, I won't keep messaging you. If you'd like help choosing an online {programme} later, just text me here and I'll pick it up from where we are.

All the best! 🙂
{advisor} | College Vidya`}
  ]
},
{
  id:'callback', title:'Asked for a call back',
  when:"They picked up but asked you to call later (RCB).",
  aim:"Turn the call back into a booked, kept slot.",
  steps:[
    {day:'Right after the call', ch:'wa', goal:'Confirm the time in writing so it sits in their chat.',
     text:`Sure {first}, I'll call you at {slot}. Talk soon! 🙂

{advisor} | College Vidya`},
    {day:'15 min before', ch:'wa', goal:'A heads-up gets more calls answered.',
     text:`Hi {first}, calling you in about 15 minutes for our chat about the online {programme}. Does {slot} still work for you?`},
    {day:'At the time', ch:'call', goal:'Call on time. Being late on the first promise costs trust.',
     text:`• If no answer, try once more after 5 minutes`},
    {day:'If missed', ch:'wa', goal:'No guilt, just a new time.',
     text:`Hi {first}, I called at {slot} but couldn't reach you. No problem. Shall I try again at {slot2}, or is there a better time?`},
    {day:'Next day', ch:'call', goal:'One more try at the time they first chose.',
     text:`• If still no answer, move them to "Gone quiet"`}
  ]
},
{
  id:'session', title:'Counselling session booked',
  when:"They agreed to a proper session (call or Google Meet).",
  aim:"Make sure they show up, and come prepared.",
  steps:[
    {day:'On booking', ch:'wa', goal:'Confirm and send the form so you come with a plan.',
     text:`Your session is booked ✅
📅 {slot}
⏱ 20 minutes

To make it useful, please fill this short form before we talk: {form}

It helps me bring options that fit your budget and goals, so we use the time well.

{advisor} | College Vidya`},
    {day:'On booking', ch:'email', goal:'A written confirmation for people who live in their inbox.',
     subject:'Confirmed: your College Vidya counselling session, {slot}',
     text:`Hi {first},

Your free counselling session is confirmed for {slot}.

Joining link: {link}

Before we talk, please fill this 2-minute form, so I can come prepared with options that fit you: {form}

Keep your 12th and graduation percentages handy if you can. They help me check eligibility.

See you then,
{advisor}
Career Development Advisor, College Vidya
{phone}`},
    {day:'Day before', ch:'wa', goal:'Reminder with one small ask.',
     text:`Hi {first}, a reminder about our session tomorrow at {slot}.

If you can, keep your 12th and graduation % handy. It helps me check eligibility for each university.`},
    {day:'30 min before', ch:'wa', goal:'Link ready so they don\'t have to search for it.',
     text:`See you in 30 minutes, {first}! Here's the link: {link}`},
    {day:'10 min after start, if no-show', ch:'wa', goal:'Assume something came up. Offer a new slot.',
     text:`Hi {first}, I'm on the session link, but it looks like something came up. No problem at all.

Shall we move it to {slot2}, or is another time better?`},
    {day:'Next day, if no-show', ch:'call', goal:'One call to rebook, then follow "Gone quiet".',
     text:`• Keep it light: "Just wanted to find a better time"`}
  ]
},
{
  id:'after', title:'After the counselling session', tag:'Most closes happen here',
  when:"You've had the session and sent (or are sending) their guide.",
  aim:"Keep the decision moving while the session is fresh.",
  steps:[
    {day:'Within 1 hour', ch:'wa', goal:'Recap in writing. Attach the learner handout PDF.',
     text:`Thanks for your time today, {first} 🙏

Here's what we discussed:
• Programme: {programme} in {spec}
• Shortlist: {university} and {university2}
• Next step: {nextstep}

I've attached your personal guide with fees, EMI options and what each university offers. Have a look and note down any questions.

{advisor} | College Vidya`},
    {day:'Same day', ch:'email', goal:'The guide in their inbox too, easy to forward to family.',
     subject:'Your College Vidya guide: online {programme}',
     text:`Hi {first},

Thank you for the session today. As promised, your personal guide is attached. It covers the universities we shortlisted, their fees and EMI options, the exam pattern and what you get with each programme.

Our next step: {nextstep}

If any question comes up while you read it, reply here or message me on WhatsApp at {phone}.

Regards,
{advisor}
Career Development Advisor, College Vidya`},
    {day:'Day 1', ch:'wa', goal:'Check they opened it. Invite questions.',
     text:`Hi {first}, did you get a chance to go through the guide?

Happy to explain anything: the fees, the exam pattern or the specialisation.`},
    {day:'Day 1', ch:'wa', goal:'Ask for feedback while the session is fresh.',
     text:`One small request, {first}: could you rate yesterday's session? It takes a minute and helps me guide learners better.

{feedback}

Thank you! 🙏`},
    {day:'Day 3', ch:'call', goal:'Find the real blocker.',
     text:`• Ask: "What's holding you back from deciding?"
• Listen for fees, family, trust, timing or another university
• Then use the matching situation on this page`},
    {day:'Day 5', ch:'wa', goal:'Offer to help with the people they decide with.',
     text:`Hi {first}, where are you on the decision?

If it helps, I can do a 10-minute call with your family too, to answer their questions on fees, validity and placements.`},
    {day:'Day 8', ch:'wa', goal:'If still no answer, move to "Gone quiet".',
     text:`Hi {first}, just checking in. Is the online {programme} still something you're planning for the {session} session?`}
  ]
},
{
  id:'fee', title:'Fee or budget concern',
  when:"They say it's too expensive, or the budget is lower than the fee.",
  aim:"Find a version that fits, or tell them honestly that it doesn't.",
  steps:[
    {day:'Reply now', ch:'wa', goal:'Agree first, then show ways to lower the monthly cost.',
     text:`Totally fair, {first}. Fees matter, and you should be comfortable with what you pay.

A few ways to bring the cost down:
• *No-cost EMI* at {university}, from {emi} a month
• *Scholarship* you may qualify for: {scholarship}
• *Semester-wise payment* instead of the full amount upfront

What monthly amount would feel comfortable for you? I'll find options that fit.`},
    {day:'Same day', ch:'wa', goal:'Give real alternatives within their budget.',
     text:`Based on your budget of {budget}, these also fit:

1. *{university}*: {fee}
2. *{university2}*: {fee2}

Both are UGC-entitled online programmes. Want me to compare them side by side?`},
    {day:'Day 1', ch:'call', goal:'Walk through the numbers together.',
     text:`• Show the EMI breakdown month by month
• Ask what's included in their own comparison (live classes, exams, certificates)
• Never cut a price you can't confirm`},
    {day:'Day 3', ch:'wa', goal:'An honest point about value, with no pressure.',
     text:`Hi {first}, one honest point: the cheapest option isn't always the best value.

Before you decide, check what's included: live classes, exam mode, certificates and placement support. Happy to show you the difference on a quick call.`},
    {day:'If it truly doesn\'t fit', ch:'wa', goal:'Keep their trust for later.',
     text:`Hi {first}, I don't want you to stretch beyond what's comfortable. If the budget changes, or you'd like to start later, message me and I'll find the best option at that time.`}
  ]
},
{
  id:'compare', title:'Comparing other universities or counsellors',
  when:"They mention another university, another platform or another counsellor.",
  aim:"Be the most useful comparison they get. Facts only, never run anyone down.",
  steps:[
    {day:'Reply now', ch:'wa', goal:'Welcome the comparison and offer to do it for them.',
     text:`Good that you're comparing, {first}. That's the right way to choose.

Send me the names (or a screenshot of the options) and I'll give you an honest side-by-side: fees, exam mode, live classes, specialisations and reviews. If the other option suits you better, I'll tell you that too.`},
    {day:'Same day', ch:'email', goal:'Send the comparison in writing (use the University hub Compare view).',
     subject:'Your side-by-side: {university} vs {university2}',
     text:`Hi {first},

As promised, here's an honest comparison of {university} and {university2} for the online {programme}. It covers fees, EMI, exam mode, live classes, specialisations and what learners say.

My view, based on your goals: {nextstep}

Happy to go through it on a call. Just reply with a time.

Regards,
{advisor}
College Vidya`},
    {day:'Day 2', ch:'wa', goal:'Check they read it.',
     text:`Hi {first}, did the comparison help? Anything in it you'd like me to explain?`},
    {day:'Day 4', ch:'call', goal:'Ask what would make them choose.',
     text:`• "If both were the same price, which would you pick and why?"
• Their answer tells you what matters most`}
  ]
},
{
  id:'trust', title:'Doubts about validity or College Vidya',
  when:"They ask if the degree is valid, if it's really online, or why they should trust you.",
  aim:"Answer straight, with proof they can check themselves.",
  steps:[
    {day:'Is the degree valid?', ch:'wa', goal:'A straight yes, with a way to verify.',
     text:`Great question, {first}. {university}'s online programmes are UGC-entitled, so the degree is valid for government jobs, private jobs and higher studies, the same as a regular degree.

You can check it yourself on the UGC-DEB website (deb.ugc.ac.in), in the list of universities approved for online programmes. I can send you a screenshot too.`},
    {day:'Why College Vidya?', ch:'wa', goal:'Explain how College Vidya works, plainly.',
     text:`Fair to ask, {first}. College Vidya is an advisory platform. Our counselling is free, and you pay the fees directly to the university, not to us.

You can read what other learners say about my guidance here: {profile}`},
    {day:'Is it really online?', ch:'wa', goal:'Set honest expectations about exams and devices.',
     text:`Yes, {first}. At {university}, classes run on the university's learning app, and exams are {exammode}.

You'll need {device} for the exams, so it's worth checking that before you enrol.`},
    {day:'Day 1', ch:'call', goal:'Ask if anything is still unclear.',
     text:`• Doubts often come from family. Offer to speak with them`}
  ]
},
{
  id:'family', title:'Needs to discuss with family or "will think"',
  when:"They're interested but want time or someone else's okay.",
  aim:"Help them have that conversation, then follow up gently.",
  steps:[
    {day:'Reply now', ch:'wa', goal:'Respect the decision and offer help.',
     text:`Of course, {first}. It's a big decision, and it's good to involve your family.

If it helps, I can join a short call with them to answer their questions on fees, validity and placements. Just tell me a time that suits everyone.`},
    {day:'Day 2', ch:'wa', goal:'Ask what came up.',
     text:`Hi {first}, did you get a chance to talk to your family? Any questions came up that I can answer?`},
    {day:'Day 4', ch:'call', goal:'Offer the family call again.',
     text:`• Ask who else is part of the decision
• Offer a time when they're all free`},
    {day:'Day 7', ch:'wa', goal:'Re-send the guide, ask one question.',
     text:`Hi {first}, sharing your guide again in case it got buried. What's the one thing you'd still like to be sure about before deciding?`}
  ]
},
{
  id:'quiet', title:'Gone quiet after showing interest',
  when:"They were interested, but haven't replied for 3 days or more.",
  aim:"Find out where they are, add something useful, then step back.",
  steps:[
    {day:'Day 3', ch:'wa', goal:'A simple, human check-in.',
     text:`Hi {first}, hope all's well. Last time we spoke about the online {programme} at {university}. Is that still on your mind, or has something changed?`},
    {day:'Day 7', ch:'wa', goal:'Give, don\'t ask.',
     text:`Hi {first}, thought this might help: {resource}

It answers a question many learners ask before choosing an online {programme}.`},
    {day:'Day 10', ch:'email', goal:'Short, with an easy way to say no.',
     subject:'Still planning your online {programme}?',
     text:`Hi {first},

I haven't heard from you in a while, so I wanted to check: are you still planning to do an online {programme}?

Just reply with one word:
"Yes" if you'd like an updated shortlist,
"Later" if the timing isn't right,
"No" if your plans have changed.

Regards,
{advisor}
College Vidya`},
    {day:'Day 14 · last touch', ch:'wa', goal:'Step back politely. People often reply to this one.',
     text:`Hi {first}, I haven't heard back, so I'll take it that the timing isn't right. That's completely okay.

Whenever you're ready, just message me here and we'll start from where we left off. All the best! 🙂`},
    {day:'Day 30+', ch:'call', goal:'Move them to "Re-engage old leads".',
     text:`• Set a LeadSquared task for 30 days out`}
  ]
},
{
  id:'ready', title:'Ready to enrol', tag:'Close',
  when:"They've said yes and want to start the admission.",
  aim:"Make the admission smooth, step by step, so nothing stalls.",
  steps:[
    {day:'Reply now', ch:'wa', goal:'Celebrate, then give the steps in order.',
     text:`Great decision, {first}! 🎉 Here's how the admission works at {university}:

1. Fill the application on the university's official portal: {link}
2. Upload your documents
3. Pay the fee directly to the university: {fee} ({paymode})

Send me a screenshot after each step and I'll check everything with you.`},
    {day:'Reply now', ch:'wa', goal:'The document list, so they can gather it today.',
     text:`Keep these ready (clear photos or PDFs):
• {documents}

If anything is missing, tell me and I'll check what the university accepts instead.`},
    {day:'Same day', ch:'call', goal:'Stay on the call while they fill the form.',
     text:`• Screen-share or go field by field
• Check name spelling matches their marksheets`},
    {day:'After payment', ch:'wa', goal:'Get the receipt so you can track the enrolment.',
     text:`Thank you, {first}! Please send me the payment receipt so I can track your enrolment and make sure your College Vidya benefit ({offer}) reaches you.`},
    {day:'After payment', ch:'email', goal:'A written summary they can keep.',
     subject:'Your admission to {university}: what happens next',
     text:`Hi {first},

Congratulations on your admission to the online {programme} at {university}!

What happens next:
• The university sends your learning app login by email, usually within {days}
• Orientation: {date}

Your College Vidya benefit: {offer}

I'm still your advisor, so reply here or message me on WhatsApp at {phone} anytime.

Regards,
{advisor}
College Vidya`},
    {day:'Day 2, if stuck', ch:'wa', goal:'Unblock a form that stopped halfway.',
     text:`Hi {first}, are you stuck anywhere on the form? Happy to stay on a call while you finish it.`}
  ]
},
{
  id:'enrolled', title:'After admission: welcome, review, referral',
  when:"The fee is paid and the admission is confirmed.",
  aim:"Help them start well, then ask for a review and a referral.",
  steps:[
    {day:'Day 0', ch:'wa', goal:'Welcome them and set expectations.',
     text:`Welcome to {university}, {first}! 🎓 Congratulations on taking this step.

What happens next:
• Your learning app login comes from the university by email, usually within {days}
• Orientation: {date}

I'm still your advisor, so message me anytime you need help.`},
    {day:'Day 7', ch:'wa', goal:'Check the login worked.',
     text:`Hi {first}, did your login for the university's learning app come through? If not, tell me and I'll follow up with the university.`},
    {day:'Day 14', ch:'wa', goal:'Ask for the review on your advisor profile.',
     text:`Hi {first}, hope classes are going well!

If my guidance helped you choose, could you leave a short rating on my advisor profile? It takes 30 seconds and helps other learners.
{profile}

Thank you so much 🙏`},
    {day:'Day 30', ch:'wa', goal:'Ask for a referral, once.',
     text:`Hi {first}, one month in! 🙌 If a friend or colleague is also thinking about an online degree, feel free to share my number. I'll guide them the same way, for free.`},
    {day:'Before first exams', ch:'wa', goal:'Help with the exam setup.',
     text:`Hi {first}, your first exams are coming up around {date}. Need any help with the exam portal or the device setup? Happy to help.`}
  ]
},
{
  id:'old', title:'Re-engage old leads (30+ days)',
  when:"A lead went cold a month or more ago.",
  aim:"Restart the conversation with something new and true.",
  steps:[
    {day:'Day 0', ch:'wa', goal:'Remind them who you are. Give a reason to reply.',
     text:`Hi {first}, it's {advisor} from College Vidya. A while back you were exploring an online {programme}.

Admissions for the {session} session are open now. Are you still planning to start? I can send you an updated shortlist.`},
    {day:'Only if there\'s a real offer', ch:'wa', goal:'Only send when the offer and its date are real.',
     text:`Hi {first}, {university} has {offer} for the {session} session, valid till {deadline}. Want me to check if you qualify?`},
    {day:'Day 3', ch:'email', goal:'The same news by email.',
     subject:'Updated options for the {session} session',
     text:`Hi {first},

You were looking at an online {programme} a while back. Admissions for the {session} session are open, and some fees and scholarships have changed since we last spoke.

If you'd like an updated shortlist, fill this 2-minute form: {form}

If it's no longer on your plans, just reply "no" and I won't follow up.

Regards,
{advisor}
College Vidya`},
    {day:'Day 7 · last touch', ch:'wa', goal:'Step back.',
     text:`Hi {first}, I'll leave it here for now. If you'd like help later, just message me. All the best! 🙂`}
  ]
},
{
  id:'no', title:'Not interested or wrong lead',
  when:"They say no, ask you to stop, or the lead is wrong.",
  aim:"Close kindly and stop. A good exit protects the brand.",
  steps:[
    {day:'Reply now', ch:'wa', goal:'Thank them and confirm you\'ll stop.',
     text:`No problem at all, {first}. Thanks for letting me know. I won't message you about this again.

If anything changes, you can reach me here anytime. All the best!`},
    {day:'Same day', ch:'call', goal:'No call. Update LeadSquared instead.',
     text:`• Set the disposition to Not interested (or Wrong number)
• Stop every other step for this lead`}
  ]
}
];

if (typeof module !== 'undefined') module.exports = {FIELDS: CVROOT.CV_FIELDS, CADENCES: CVROOT.CV_CADENCES};
