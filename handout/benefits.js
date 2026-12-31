/* The College Vidya benefits handbook as 5 extra pages for the handout.
   CVBenefits.pages(D, start) returns the pages as HTML. D is the handout's data (adv, phone, help);
   start is the page number of the first one. Styles are in benefits.css. */
window.CVBenefits = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CV = 'https://collegevidya.com/', EDGE = 'https://insideedge.club/';
  const arrow = (cls, px) => `<svg class="${cls}" width="${px}" height="${px}" viewBox="0 0 12 12"><path d="M2 10 L10 2 M3.6 2 H10 V8.4" fill="none" stroke="#1044E9" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const link = url => url ? ` data-href="${url}"` : '';
  const card = (k, t, d, url, hi) => `<div class="card${hi ? ' hi' : ''}"${link(url)}>${url ? arrow('go', 13) : ''}<span class="k">${k}</span><span class="t">${t}</span><span class="d">${d}</span></div>`;
  const row = (...c) => `<div class="row">${c.join('')}</div>`;
  const tiles = (...p) => `<div class="tiles">${p.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
  const panel = ({side, big, line, k, h, d, t, url, cls = ''}) => `<div class="panel ${cls}"${link(url)}>${url ? arrow('go', 13) : ''}<div class="l"><div class="k">${side}</div><div class="big">${big}</div><div class="s">${line}</div></div><div class="r"><div class="k">${k}</div><div class="h">${h}</div><div class="d">${d}</div>${t}</div></div>`;
  const nn = n => String(n).padStart(2, '0');
  const foot = (n, white) => `<div class="foot${white ? ' w' : ''}"><span>www.collegevidya.com</span><span>${nn(n)}</span></div>`;
  const page = (n, body, white) => `<div class="bh"><img class="logo" src="../report/logo_blue.png" alt="College Vidya"><div class="pno">${nn(n)}</div>${body}${foot(n, white)}</div>`;
  const TAP = `Tap any card with ${arrow('tap', 10)} to open it.`;

  function pages(D, start) {
    const adv = esc(D.adv), n = start;
    return [
`<div class="bh"><div class="hero"><div class="glow"></div><div class="bar"></div><img class="logo" src="../report/logo_white.png" alt="College Vidya">
<div class="tag">COLLEGE VIDYA BENEFITS · ON TOP OF YOUR UNIVERSITY</div>
<h1>Admission is<br>only the <b>beginning.</b></h1>
<div class="sub">Everything your university promises in its brochure stays yours. On top of it,<br>College Vidya stays with you through your whole programme, free.</div>
<div class="figs"><div><b>₹0</b><span>YOU PAY TO COLLEGE<br>VIDYA, EVER</span></div><div><b>2 people</b><span>A BUDDY AND A<br>COUNSELLOR, JUST FOR<br>YOU</span></div><div><b>1 Lakh+</b><span>ALUMNI YOU CAN CONNECT<br>WITH</span></div></div></div>
<div class="in low"><div class="kick">AFTER YOUR ADMISSION</div><h2>Support that <em>stays with you</em></h2>
<div class="lead">Most advisors disappear once the fee is paid. This is where our work with you begins.</div>
${row(card('01 · CV BUDDY', 'Your academic mentor', 'A mentor for any doubt or query about your studies, from your first semester to your last.', '', 1), card('02 · CV COUNSELLOR', 'Your technical support', 'One person to call for every technical issue, so a problem never holds up your classes or exams.', '', 1))}
${row(card('03 · POST-ADMISSION SERVICES', 'Help with everything after you join', 'Whatever comes up after admission, you have College Vidya to turn to.'), card('04 · CAREERS', 'Internships and placements', 'Internship and placement opportunities to move your career forward while you study.'))}
<div class="vow">Your university gives you the degree. We stay with you until you hold it.</div></div>${foot(n)}</div>`,

page(n + 1, `<div class="in"><div class="kick">THE ONES TO KNOW FIRST</div><h2>Four benefits you will <em>be glad of</em></h2>
<div class="lead">A team beside you if plans change, people who have done your degree, and a stronger start on your next job. ${TAP}</div>
${panel({side:'YOUR SAFETY NET', big:'CV<br><i>Assured</i>', line:'A clear way forward, so you never chase a university alone.', k:'SUPPORT AFTER ADMISSION', h:'If plans change, we step in', d:'If you ever need to withdraw, a dedicated team guides you through it, in line with UGC rules.', url:CV + 'cv-assured/',
  t:tiles(['Your refund share', 'Know what applies to you'], ['The right papers', 'Know what to submit'], ['Follow-ups', 'Tracked for you'], ['Escalation', 'Help if a refund is delayed'])})}
<div class="fn mid">CV Assured guides you and is not a refund guarantee. The university pays any refund, under UGC timelines and its own policy. It covers universities where it is enabled, so ask me about yours.</div>
${panel({side:'FROM SOMEONE WHO DID IT', big:'Inside<br><i>Edge</i>', line:'Ask the questions a brochure will never answer.', k:'ALUMNI, ONE TO ONE', h:'Talk to someone who sat in your seat', d:'College Vidya has partnered with InsideEdge, an alumni network for online learners.', url:EDGE,
  t:tiles(['1:1 chat or call', 'Just you and them'], ['Verified people', 'Degree or ID checked'], ['First-hand answers', 'On faculty and exams'], ['Your choice', 'Pick who you talk to'])})}
<div class="fn mid">InsideEdge alumni set their own per-minute fee, so check the rate on a profile before you start.</div>
${row(card('JOB PORTAL', 'Openings that suit your profile', 'Verified jobs based on your degree and work experience. Filter by role, city, salary and years of experience, whether you are a fresher or already working.', CV + 'jobs', 1), card('CREATE RESUME', 'A resume recruiters notice', 'Build a clear, professional resume with the resume builder, so your new degree and your experience are seen the moment you apply. Then take it straight to the job portal.', '', 1))}</div>`),

page(n + 2, `<div class="in"><div class="kick">MORE AFTER YOUR ADMISSION</div><h2>Study with help, <em>grow with help</em></h2>
<div class="lead">Everything else that opens up once you join through College Vidya.</div>
<h3 style="margin-top:0">For your studies</h3>
${row(card('SAMPLE PAPERS AND NOTES', 'Walk into exams prepared', 'See how questions are asked before exam day, and revise from notes instead of starting from zero.'), card('24*7 ASSISTANCE', 'Help at any hour', 'Doubts often come late, after a full day of work. Support is there round the clock.'))}
<h3>For your career</h3>
${row(card('INTERNSHIP PORTAL', 'Experience while you study', 'Verified internships based on your degree and experience, so your resume grows before you graduate.', CV + 'internships'), card('LINKEDIN AND MOCK INTERVIEWS', 'Be ready when they call', 'Improve the profile recruiters look at, and practise real interview questions before the real interview.'))}
${row(card('ENGLISH SPEAKING REPORT', 'Know where you stand', 'Get a report on your spoken English, so you know what to work on before an interview or a meeting.'), card('NETWORKING OPPORTUNITIES', 'People who open doors', 'Learn with peers facing the same exams and timelines, and connect with alumni and mentors.'))}
<h3>And the everyday things</h3>
<div class="ev"><div><i></i>Reminders for exams and important dates</div><div><i></i>Guidance on using your university's LMS</div><div><i></i>Help to stay on track with assignments</div><div><i></i>Someone in touch until you finish</div></div></div>
<div class="band find"><h4>Where to find them</h4><div class="t2">All your services in one place, <i>linked to your programme.</i></div>
<div class="ct"><div><span>STEP 1</span>Log in to My Account</div><div><span>STEP 2</span>Open your dashboard</div><div><span>STEP 3</span>Pick your service</div></div></div>`, true),

page(n + 3, `<div class="in"><div class="kick">BEFORE YOUR ADMISSION</div><h2>Still deciding? <em>Start here</em></h2>
<div class="lead" style="margin-bottom:0">Eleven tools that help you choose with facts, not pressure. ${TAP}</div>
<div class="sm"><h3>Find what fits you</h3>
${row(card('CAREER FINDER', 'Which career suits you?', 'A 25-minute test that matches careers to your strengths, interests and personality.', CV + 'career-finder/'), card('IGNOU VS ONLINE UNIVERSITY', 'Distance or online?', 'Answer a few questions and see which way of studying suits your life.', CV + 'ignou-vs-online-universities/'))}
${row(card('CHECKLIST: PICK THE RIGHT UNI', 'Miss nothing important', 'The key details to check about a university and course before you apply.'), card('STUDENT REVIEWS', 'Hear it from students', 'Reviews on academics, LMS and placements from learners who took admission.', CV + 'universities/reviews/'))}
<h3>See it before you pay</h3>
${row(card('CHAT WITH ALUMNI', 'Ask someone who studied there', 'One-to-one answers through InsideEdge, at a per-minute fee the alum sets.', EDGE), card('LMS FREE TRIAL', 'See your online classroom', 'Look at the learning platform first, so nothing surprises you on day one.', CV + 'universities/lms-learning-management-system/'))}
${row(card('ONLINE UNIVERSITY EXPO', '100+ universities, from home', 'Meet university representatives on a video call and ask them directly.', CV + 'virtualexpo/'), card('WILL I PASS MY ONLINE DEGREE?', 'Know your chances first', 'A free predictor that estimates how likely you are to finish your degree.', CV + 'passing-percentage/'))}
<h3>Plan the money</h3>
${row(card('EMI CALCULATOR', 'Your monthly cost', 'Choose your university, course and loan partner to plan your EMI.', CV + 'emi-partners/'), card('COUPONS', 'Pay less if you can', 'Check for a coupon or cashback on your programme before you pay.', CV + 'coupons/'), card('IS IT WORTH IT? (ROI)', 'Return on your fee', 'Put your fee and duration in, and see an estimated return.', CV + 'tool/online-university-roi-calculator/'))}
</div><div class="vow">Not sure where to begin? Ask me, ${adv}, and we will go through them together.</div></div>`),

page(n + 4, `<div class="in"><div class="kick">WHAT YOU GET, AT A GLANCE</div><h2 style="margin-bottom:8px">Your university, <em>plus</em> us</h2>
<div class="two"><div class="a"><div class="k">FROM YOUR UNIVERSITY</div>Your degree, classes, study material and exams, exactly as your university's brochure describes them.</div>
<div class="b"><div class="k">EXTRA FROM COLLEGE VIDYA</div>A CV Kit, a buddy and a counsellor, CV Assured, job and internship portals, resume and interview help, an alumni network, a referral bonus and a subsidy.</div></div>
${panel({cls:'kit', side:'YOURS TO KEEP', big:'CV <i>Kit</i>', line:'A personalised welcome kit from College Vidya, alongside everything your university sends you.', k:'YOUR CV KIT', h:'A welcome kit, personalised for you', d:'Every learner who joins through College Vidya gets one.',
  t:tiles(['Water bottle', 'Personalised'], ['Diary', 'For notes and plans'], ['Pen', 'For every class'], ['Marker', 'For revision'])})}
<div class="row money"><div class="card"><span class="k">OUR SERVICES</span><span class="upto">you pay</span><span class="n">₹0</span><span class="d">You never pay any fee to College Vidya. Your fee goes only to the university.</span></div>
<div class="card"><span class="k">REFERRAL BONUS</span><span class="upto">up to</span><span class="n">₹12,000*</span><span class="d">Refer a friend who joins, and earn a bonus.</span></div>
<div class="card"><span class="k">SUBSIDY</span><span class="upto">up to</span><span class="n">₹20,000*</span><span class="d">A subsidy amount for you, depending on your university.</span></div></div>
<div class="fn">* The referral bonus depends on the university and the course, and the subsidy depends on the university. Ask me, ${adv}, what applies to your programme before you decide.</div></div>
<div class="band"><h4>Any doubts?</h4><div class="t2">You are never on your own, <i>before or after admission.</i></div>
<div class="ct"><div><span>YOUR ADVISOR</span>${adv}</div><div><span>WHATSAPP OR CALL</span>${esc(D.phone) || '–'}</div><div><span>HELPLINE</span>${esc(D.help) || '–'}</div></div>
${D.adv === 'Kshitij' ? `<div class="sign"><b>${adv}</b> · Guiding dreams to reality</div>` : ''}</div>`, true)
    ];
  }
  return {pages, COUNT:5};
})();
