/* Learner report engine: reads the intake text and builds the A4 pages as HTML strings.
   No DOM needed, so the same file runs in the page and in a test script. */
(function(root){
'use strict';

const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// escape, then turn a trailing or inline * into the blue asterisk
const ea = s => e(s).replace(/\*/g, '<span class="ast">*</span>');
const nk = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

/* ---------- parser ---------- */
const BLOCKS = {learner:'learner', student:'learner', profile:'learner', university:'uni', uni:'uni', shortlist:'uni', option:'uni',
  others:'others', otheroptions:'others', fullpicture:'others', everyuniversity:'others', allunis:'others',
  why:'why', recommendation:'why', whymypick:'why', pathway:'pathway', next:'next', nextsteps:'next', settings:'settings'};
const KEYS = {
  learner:{name:'name',learnername:'name',fullname:'name',studentname:'name',programme:'prog',program:'prog',course:'prog',degree:'prog',
    specialisation:'spec',specialization:'spec',specialisationwanted:'spec',specializationwanted:'spec',spec:'spec',focus:'spec',
    otherspecialisations:'alt',otherspecializations:'alt',alsoconsidering:'alt',alternatives:'alt',
    currentstatus:'status',status:'status',situation:'status',education:'edu',qualification:'edu',academics:'edu',
    workexperience:'exp',experience:'exp',work:'exp',goal:'goal',careergoal:'goal',goals:'goal',whynow:'why',motivation:'why',
    priorities:'prio',priority:'prio',rankedpriorities:'prio',musthaves:'must',musthave:'must',mustshave:'must',requirements:'must',
    nicetohaves:'nice',nicetohave:'nice',budget:'budget',emi:'emi',emineeded:'emi',studytime:'time',timeperweek:'time',
    studytimeperweek:'time',availability:'time',device:'setup',deviceexamsetup:'setup',setup:'setup',examsetup:'setup',
    concerns:'concerns',worries:'concerns',objections:'concerns',questions:'concerns',alreadyconsidered:'considered',
    considered:'considered',universitiesconsidered:'considered',lookedat:'considered',decisionmaker:'decider',decider:'decider',
    whodecides:'decider',timeline:'timeline',start:'timeline',startdate:'timeline',whentostart:'timeline',quote:'quote',
    intheirwords:'quote',intheirownwords:'quote',mode:'mode',location:'city',city:'city',documents:'docs',docs:'docs',
    notesforcounsellor:'private',counsellornotes:'private',notes:'private',privatenotes:'private',interests:'must'},
  uni:{name:'n',university:'n',programme:'p',program:'p',course:'p',track:'p',fee:'t',totalfee:'t',feesplit:'s',persemester:'s',
    peryear:'s',split:'s',offer:'o',scholarship:'o',discount:'o',approvals:'a',accreditation:'a',emifrom:'e',emi:'e',
    whyitfits:'f',fit:'f',why:'f',pick:'pick',mypick:'pick',covers:'cov',coverage:'cov',matrix:'cov',curriculum:'cur',
    semesters:'cur',syllabus:'cur',certificates:'certs',certifications:'certs',numbers:'nums',keynumbers:'nums',stats:'nums',
    rankings:'ranks',ranks:'ranks',ranking:'ranks',exams:'exams',exam:'exams',extras:'extras',support:'extras',knownfor:'known',
    bestknownfor:'known',watchout:'watch',watchouts:'watch',caution:'watch',cons:'watch',rating:'rating',quotes:'quotes',
    reviews:'quotes',intro:'intro',summary:'intro',deepdiveintro:'intro',sources:'src',source:'src',lms:'lms',footnote:'note',note:'note'},
  others:{intro:'intro',note:'note',options:'rows',universities:'rows',rows:'rows',list:'rows'},
  why:{intro:'intro',reasons:'reasons',reason:'reasons',hint:'hint',closing:'close',close:'close',closingline:'close'},
  pathway:{programme:'prog',program:'prog',course:'prog',specialisation:'spec',specialization:'spec',inoneline:'one',oneline:'one',
    suits:'suits',notfor:'notfor',roles:'roles',skills:'skills',tools:'tools',certifications:'certs',certificates:'certs',
    growth:'growth',demand:'demand',watchout:'watch',sources:'src',sample:'sample'},
  next:{steps:'steps'},
  settings:{pages:'pages',hide:'hide'}
};

function parse(text){
  const out = [];
  let cur = null, key = null;
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  for(const raw of lines){
    let t = raw.replace(/\*\*/g, '').replace(/^\s*>\s?/, '').trim();
    if(!t || /^\/\//.test(t) || /^```/.test(t) || /^=+.*=+$/.test(t) || /^-{3,}$/.test(t)) continue;
    let m = t.match(/^#*\s*\[\s*([A-Za-z][A-Za-z _-]*?)\s*(?:\d+)?\s*\]\s*$/);
    if(m && BLOCKS[nk(m[1])]){ cur = {type:BLOCKS[nk(m[1])], f:{}}; out.push(cur); key = null; continue; }
    if(!cur) continue;
    m = t.match(/^(?:[-•*·]|\d+[.)])\s+(.*)$/);
    if(m && key){ const f = cur.f; if(!Array.isArray(f[key])) f[key] = f[key] ? [f[key]] : []; f[key].push(m[1].trim()); continue; }
    m = t.match(/^([A-Za-z][A-Za-z0-9 &/()'’-]{0,44}?)\s*:\s*(.*)$/);
    if(m){
      const map = KEYS[cur.type] || {}, k0 = nk(m[1]);
      key = map[k0] || k0;
      const v = m[2].trim();
      if(Array.isArray(cur.f[key])){ if(v) cur.f[key].push(v); }
      else cur.f[key] = v;
      continue;
    }
    if(key){ const f = cur.f; if(Array.isArray(f[key])) f[key][f[key].length-1] += ' ' + t; else f[key] = (f[key] ? f[key] + ' ' : '') + t; }
  }
  return out;
}

const blank = v => { const s = String(v ?? '').trim(); return !s || /^(-|–|—|n\/?a|na|none|not (discussed|mentioned|known|asked)|unknown|\?)$/i.test(s); };
const val = v => Array.isArray(v) ? v.filter(x=>!blank(x)).join('; ') : (blank(v) ? '' : String(v).trim());
const list = (v, comma) => {
  const sep = comma ? /\s*;\s*|,\s+/ : /\s*;\s*/;
  const arr = Array.isArray(v) ? (comma ? v.flatMap(x=>String(x).split(sep)) : v) : (blank(v) ? [] : String(v).split(sep));
  return arr.map(x=>String(x).trim()).filter(x=>!blank(x));
};
const cols = s => String(s).split(/\s*\|\s*/).map(x=>x.trim());
const yes = v => /^(y|yes|true|1|✓|pick|my pick)$/i.test(String(v||'').trim());
function mark(v){
  const s = String(v ?? '').trim().toLowerCase();
  if(/^(y|yes|full|✓|✔|ok|strong|covered|true)/.test(s)) return 'ok';
  if(/^(some|part|partial|~|limited|elective|one|basic|optional)/.test(s)) return 'part';
  if(/^(n|no|–|-|—|x|✗|not|none|false)\b/.test(s) || s==='–' || s==='-') return 'no';
  return 'unk';
}
const MK = {ok:'<span class="ok">✓</span>', part:'<span class="part">~</span>', no:'<span class="no">–</span>', unk:'<span class="unk">?</span>'};
const LEGEND = '<div class="legend"><span class="ok">✓</span> fully covered &nbsp; <span class="part">~</span> some coverage &nbsp; <span class="no">–</span> not covered &nbsp; <span class="unk">?</span> not confirmed yet</div>';
const like = (a,b) => { a = nk(a); b = nk(b); return !!a && !!b && (a===b || a.includes(b) || b.includes(a)); };
const money = s => { const x = parseFloat(String(s).replace(/,/g,'').replace(/[^\d.]/g,'')); if(!isFinite(x)) return 0; return /l(akh|ac)?\b/i.test(s) && x < 100 ? x*100000 : x; };

/* ---------- build the data ---------- */
function build(text, opts){
  opts = opts || {};
  const blocks = parse(text);
  const warn = [];
  const L0 = (blocks.find(b=>b.type==='learner') || {f:{}}).f;
  const L = {
    name: val(L0.name), prog: val(L0.prog), spec: val(L0.spec), alt: list(L0.alt, true), status: val(L0.status), edu: val(L0.edu),
    exp: val(L0.exp), goal: val(L0.goal), why: val(L0.why), prio: list(L0.prio, true), must: list(L0.must, true).slice(0,6),
    nice: list(L0.nice, true), budget: val(L0.budget), emi: val(L0.emi), time: val(L0.time), setup: val(L0.setup),
    concerns: list(L0.concerns).map(c=>{ const [q,a] = cols(c); return {q, a: a||''}; }),
    considered: val(L0.considered), decider: val(L0.decider), timeline: val(L0.timeline), quote: val(L0.quote).replace(/^["“']|["”']$/g,''),
    mode: val(L0.mode) || '100% online', city: val(L0.city), docs: list(L0.docs)
  };
  if(!L.name) warn.push('No learner name. Add "Name:" under [LEARNER].');
  if(!L.prog) warn.push('No programme. Add "Programme: MBA" (or BBA, BCA) under [LEARNER].');
  L.first = (L.name || 'there').split(/\s+/)[0];
  const P = L.prog.replace(/^online\s+/i,'');
  L.progLabel = P ? 'Online ' + P : 'Online programme';

  const lib = opts.guide || [];
  const unis = blocks.filter(b=>b.type==='uni').map(b=>{
    const f = b.f, u = {n:val(f.n), p:val(f.p), t:val(f.t), s:val(f.s), o:val(f.o), a:val(f.a), e:val(f.e), f:val(f.f), pick:yes(f.pick),
      exams:val(f.exams), extras:val(f.extras), known:val(f.known), watch:val(f.watch), rating:val(f.rating), intro:val(f.intro),
      lms:val(f.lms), note:val(f.note), src:list(f.src)};
    // fill gaps from the university guide when the name and programme match
    if(u.n && lib.length){
      const g = lib.filter(x=>like(x.n,u.n)).find(x=>!u.p || like(x.p,u.p) || (u.p && x.p && nk(x.p).includes(nk(u.p.split(/[,·]/).pop()))));
      if(g){ ['p','t','s','a','e','o'].forEach(k=>{ if(!u[k] && g[k]) { u[k] = g[k]; u.fromGuide = true; } }); if(g.v) u.check = true; }
    }
    u.cov = {};
    list(f.cov, true).forEach(it=>{ const m = it.match(/^(.*?)\s*(?:=|\||:|-)\s*([^=|:]*)$/); if(m) u.cov[m[1].trim()] = m[2].trim(); });
    u.cur = list(f.cur).map(it=>{ const c = cols(it); return {h:c[0]||'', t:c[1]||'', items: list(c.slice(2).join('; ') || '', false)}; }).filter(x=>x.h||x.t);
    u.certs = list(f.certs).map(it=>{ const c = cols(it); return {n:c[0], d:c.slice(1).join(' · ')}; });
    u.nums = list(f.nums).map(it=>{ const c = cols(it); return {v:c[0], l:c.slice(1).join(' ')}; }).filter(x=>x.v);
    u.ranks = list(f.ranks).map(it=>{ const c = cols(it); return {v:c[0], l:c.slice(1).join(' ')}; }).filter(x=>x.v);
    u.quotes = list(f.quotes).map(it=>{ const c = cols(it); return {q:c[0].replace(/^["“]|["”]$/g,''), who:c.slice(1).join(', ')}; }).filter(x=>x.q);
    return u;
  }).filter(u=>u.n);
  if(!unis.length) warn.push('No universities. Add a [UNIVERSITY] block for each option.');
  if(unis.length && !unis.some(u=>u.pick)) unis[0].pick = true;
  if(unis.filter(u=>u.pick).length > 1) { let seen=false; unis.forEach(u=>{ if(u.pick){ if(seen) u.pick=false; seen=true; } }); warn.push('More than one university says Pick: yes. I used the first one.'); }
  unis.sort((a,b)=>(b.pick?1:0)-(a.pick?1:0));
  if(unis.length > 4){ warn.push('Only the first 4 universities fit the shortlist.'); }
  const shortlist = unis.slice(0,4);
  const pick = shortlist.find(u=>u.pick) || shortlist[0] || null;
  shortlist.forEach(u=>{ if(!u.t) warn.push(`No fee for ${u.n}.`); if(u.check) warn.push(`${u.n}: the fee came from the university guide and needs checking.`); });

  // columns for the tick grid: the learner's must-haves, or whatever the universities list
  let crit = L.must.slice(0,5);
  if(!crit.length){ const seen = []; shortlist.forEach(u=>Object.keys(u.cov).forEach(k=>{ if(!seen.some(s=>like(s,k))) seen.push(k); })); crit = seen.slice(0,5); }
  const covOf = (u,c) => { const k = Object.keys(u.cov).find(k=>like(k,c)); return mark(k ? u.cov[k] : ''); };

  const O0 = (blocks.find(b=>b.type==='others') || {f:{}}).f;
  const othersRows = [];
  Object.entries(O0).forEach(([k,v])=>{ if(Array.isArray(v) && k!=='intro' && k!=='note') othersRows.push(...v); });
  const others = othersRows.map(r=>{ const c = cols(r); return {n:c[0], p:c[1]||'', t:c[2]||'', cov:list(c[3]||'', true).map(mark), w:c[4]||''}; }).filter(x=>x.n);

  const W0 = (blocks.find(b=>b.type==='why') || {f:{}}).f;
  const why = {intro:val(W0.intro), hint:val(W0.hint), close:val(W0.close),
    reasons: list(W0.reasons).map(r=>{ const c = cols(r); return {t:c[0], d:c.slice(1).join(' ')}; }).filter(x=>x.t)};

  const N0 = (blocks.find(b=>b.type==='next') || {f:{}}).f;
  const next = list(N0.steps).map(r=>{ const c = cols(r); return {t:c[0], d:c.slice(1).join(' ')}; }).filter(x=>x.t);

  // pathway: one in the intake wins, otherwise the closest one in the library
  const paths = blocks.filter(b=>b.type==='pathway').map(b=>pathFrom(b.f)).concat(opts.paths || []);
  const progMatch = p => !P || !p.prog || nk(p.prog).replace(/^online/,'') === nk(P);
  let path = paths.find(p=>progMatch(p) && L.spec && like(p.spec, L.spec))
    || paths.find(p=>progMatch(p) && L.spec && L.spec.split(/[,&/]|and/).some(w=>w.trim().length>3 && like(p.spec, w.trim())))
    || null;
  if(!path && L.spec) warn.push(`No career pathway saved for ${P} ${L.spec}. That page is left out until you add one.`);
  if(path && path.sample) warn.push('The career pathway is sample text. Replace it with your Gemini research before sending.');

  return {L, unis:shortlist, extra:unis.slice(4), pick, crit, covOf, others, othersIntro:val(O0.intro), othersNote:val(O0.note), why, next, path, warn};
}

function pathFrom(f){
  const g = val(f.growth);
  const growth = g ? g.split(/\s*;\s*/).map(s=>{ const m = s.match(/^(.*?\d.*?)\s*:\s*(.*)$/); return m ? {h:m[1], t:m[2]} : {h:'', t:s}; }).filter(x=>x.t) : [];
  return {prog:val(f.prog).replace(/^online\s+/i,''), spec:val(f.spec), one:val(f.one), suits:val(f.suits), notfor:val(f.notfor),
    roles:list(f.roles).map(r=>{ const c = cols(r); return {r:c[0], lv:c[1]||'', pay:c[2]||'', src:c[3]||''}; }).filter(x=>x.r),
    skills:list(f.skills, true), tools:list(f.tools, true),
    certs:list(f.certs).map(r=>{ const c = cols(r); return {n:c[0], by:c[1]||'', cost:c[2]||'', why:c[3]||''}; }).filter(x=>x.n),
    growth, demand:val(f.demand), watch:val(f.watch), src:list(f.src).map(s=>cols(s)[0]), sample:yes(f.sample)};
}

function parsePaths(text){ return parse(text).filter(b=>b.type==='pathway').map(b=>pathFrom(b.f)).filter(p=>p.spec); }

/* ---------- pages ---------- */
const PAGES = [
  ['shortlist','Profile and shortlist'], ['needs','What you told me'], ['pathway','Career pathway'], ['deep','What you will learn (my pick)'],
  ['compare','Side-by-side comparison'], ['all','Every university checked'], ['why','Why my pick'], ['cv','About College Vidya'],
  ['journey','Admission journey'], ['assured','CV Assured'], ['tools','College Vidya tools'], ['next','Next steps and thank you']
];

function pages(D, A, on){
  A = A || {}; on = on || {};
  const show = id => on[id] !== false;
  const L = D.L, adv = A.adv || 'Your advisor', wa = A.wa || A.phone || '', help = A.help || '1800 420 5757';
  const logo = A.logoBase || '';
  const brand = `<div class="brand"><img class="logo" src="${e(logo)}logo_blue.png" alt="College Vidya"></div>`;
  const brandW = `<div class="brand"><img class="logo" src="${e(logo)}logo_white.png" alt="College Vidya"></div>`;
  const feeNote = `<p class="feenote">* Fees are subject to change by the university, so these are not final fees. Please verify the current fee with me, ${e(adv)}, before you pay.</p>`;
  const out = [];
  let n = 0;
  const foot = k => `<div class="foot"><span>www.collegevidya.com</span><span>${k ? String(k).padStart(2,'0') : ''}</span></div>`;
  const pg = (id, body, cls) => { n++; out.push({id, html:`<div class="page ${cls||''}" data-p="${id}">${brand}<div class="pno">${String(n).padStart(2,'0')}</div>${body}${foot(n)}</div>`}); };
  const crs = [L.progLabel, L.spec].filter(Boolean).join(' · ');

  // cover
  out.push({id:'cover', html:`<div class="page cover" data-p="cover"><div class="glow"></div><div class="bar"></div><div class="in">${brandW}</div>
<div class="tag">A PERSONAL GUIDE, PREPARED FOR YOU</div>
<h1>Everyone<br>else <b>sells.</b><br>We <b>guide.</b></h1>
<div class="card">
  <div><div class="lab">PREPARED FOR</div><div class="who">${e(L.name || 'Learner')}</div><div class="crs">${e(crs)}</div></div>
  <div class="side">
    <div><span class="lab">YOUR ADVISOR</span>${e(adv)}${A.role ? ', ' + e(A.role) : ''}</div>
    ${wa ? `<div><span class="lab">WHATSAPP OR CALL</span>${e(wa)}</div>` : ''}
    <div><span class="lab">PREPARED ON</span>${e(A.date || '')}</div>
  </div>
</div>
<div class="sub">India's leading online education advisory platform, an end-to-end ecosystem from guidance to post-admission support, helping you choose and succeed at the right online university.</div>
${foot(0)}</div>`});

  // 1 shortlist
  if(show('shortlist') && D.unis.length){
    const mx = Math.max(1, ...D.unis.map(u=>money(u.t)));
    const uh = D.unis.map(u=>`<div class="u ${u.pick?'pick':''}">${u.pick?'<span class="badge">MY PICK FOR YOU</span>':''}
<div class="hd"><div><div class="nm">${e(u.n)}</div><div class="pg">${e(u.p)}</div></div>
<div class="fee">${u.t ? e(u.t) + '*' : 'Fee to confirm'}<small>${e(u.s)}</small></div></div>
${money(u.t) ? `<div class="meter"><i style="width:${Math.round(money(u.t)/mx*100)}%"></i></div>` : ''}
<div class="row">${u.a ? `<span><b>Approvals:</b> ${e(u.a)}</span>` : ''}${u.e ? `<span><b>EMI from:</b> ${e(u.e)}</span>` : ''}${u.o ? `<span class="of">Offer: ${e(u.o)}</span>` : ''}</div>
${u.f ? `<div class="fit">${ea(u.f)}</div>` : ''}</div>`).join('');
    const pr = L.prio[0] || (L.must[0] || '');
    pg('shortlist', `<div class="kick">YOUR PROFILE AND SHORTLIST</div>
<h2>Chosen for <em>you,</em> ${e(L.first)}</h2>
<div class="ov">
  <div><span>PROGRAMME</span><strong>${e(L.progLabel)}</strong></div>
  <div><span>MODE</span><strong>${e(L.mode)}</strong></div>
  ${L.budget ? `<div><span>BUDGET</span><strong>${e(L.budget)}</strong></div>` : ''}
  ${pr ? `<div><span>TOP PRIORITY</span><strong>${e(pr)}</strong></div>` : ''}
  ${(L.must.length || L.spec) ? `<div class="wide"><span>WHAT YOU WANT FROM IT</span><strong>${e([L.spec, ...L.must].filter(Boolean).filter((x,i,a)=>a.findIndex(y=>like(x,y))===i).join(' · '))}</strong></div>` : ''}
</div>
<div class="unis">${uh}</div>${feeNote}`);
  }

  // 2 what you told me
  const hasNeeds = L.goal || L.status || L.prio.length || L.concerns.length || L.quote;
  if(show('needs') && hasNeeds){
    const now = [L.status, L.edu, L.exp, L.city].filter(Boolean);
    const want = [L.goal && `<b>Goal:</b> ${e(L.goal)}`, L.why && `<b>Why now:</b> ${e(L.why)}`, L.timeline && `<b>Start:</b> ${e(L.timeline)}`].filter(Boolean);
    const facts = [L.budget && `Budget: ${L.budget}`, L.emi && `EMI: ${L.emi}`, L.time && `Study time: ${L.time}`, L.setup && `Setup: ${L.setup}`, L.decider && `Deciding with: ${L.decider}`].filter(Boolean);
    const qa = L.concerns.slice(0,4).map(c=>`<div><b>${e(c.q)}</b><span>${c.a ? ea(c.a) : 'We will go through this together on our next call.'}</span></div>`).join('');
    pg('needs', `<div class="kick">WHAT YOU TOLD ME</div>
<h2>Your goals, in <em>your words</em></h2>
<p class="lead sm">${e(L.first)}, before suggesting anything I listened to what you need. Everything in this guide is built around these points.</p>
${L.quote ? `<div class="said">“${e(L.quote)}”<span>${e(L.first)}, on our call</span></div>` : ''}
<div class="two">
  <div class="box"><h5>WHERE YOU ARE NOW</h5>${now.length ? `<p>${now.map(e).join('<br>')}</p>` : '<p>–</p>'}</div>
  <div class="box blue"><h5>WHERE YOU WANT TO GO</h5>${want.length ? `<p>${want.join('<br>')}</p>` : '<p>–</p>'}</div>
  ${L.prio.length ? `<div class="box"><h5>YOUR PRIORITIES, IN ORDER</h5><ol>${L.prio.slice(0,5).map(x=>`<li>${e(x)}</li>`).join('')}</ol></div>` : ''}
  ${(L.must.length || L.nice.length) ? `<div class="box"><h5>MUST-HAVES</h5><div class="chips">${L.must.map(x=>`<span>${e(x)}</span>`).join('')}</div>${L.nice.length ? `<h5 style="margin-top:10px">GOOD TO HAVE</h5><div class="chips mint">${L.nice.map(x=>`<span>${e(x)}</span>`).join('')}</div>` : ''}</div>` : ''}
</div>
${facts.length ? `<div class="chips" style="margin-top:12px">${facts.map(x=>`<span>${e(x)}</span>`).join('')}</div>` : ''}
${qa ? `<div class="kick" style="margin-top:18px">YOU ASKED, HERE IS WHAT I FOUND</div><div class="qa">${qa}</div>` : ''}`);
  }

  // 3 pathway
  const Pth = D.path;
  if(show('pathway') && Pth){
    const roles = Pth.roles.slice(0,7).map(r=>`<tr><td>${e(r.r)}</td><td>${e(r.lv)}</td><td>${e(r.pay || '–')}${r.src ? `<small>${e(r.src)}</small>` : ''}</td></tr>`).join('');
    const certs = Pth.certs.slice(0,5).map(c=>`<li><b>${e(c.n)}</b> · ${[c.by, c.cost].filter(Boolean).map(e).join(' · ')}${c.why ? ` · ${e(c.why)}` : ''}</li>`).join('');
    pg('pathway', `${Pth.sample ? '<div class="sample">SAMPLE TEXT</div>' : ''}<div class="kick">WHERE ${e((L.progLabel + ' ' + (Pth.spec||'')).toUpperCase())} CAN TAKE YOU</div>
<h2>Your <em>career path</em></h2>
${Pth.one ? `<p class="lead sm">${ea(Pth.one)}</p>` : ''}
${(Pth.suits || Pth.notfor) ? `<div class="two" style="margin-top:6px">${Pth.suits ? `<div class="box"><h5>IT SUITS YOU IF</h5><p>${ea(Pth.suits)}</p></div>` : ''}${Pth.notfor ? `<div class="box"><h5>THINK TWICE IF</h5><p>${ea(Pth.notfor)}</p></div>` : ''}</div>` : ''}
${roles ? `<table class="roles"><tr><th>ROLE</th><th>LEVEL</th><th>TYPICAL PAY (₹ LAKH A YEAR)</th></tr>${roles}</table>` : ''}
${Pth.growth.length ? `<div class="grow">${Pth.growth.slice(0,3).map(g=>`<div><div class="n">${e((g.h||'').toUpperCase())}</div><p>${e(g.t)}</p></div>`).join('')}</div>` : ''}
<div class="two">
  ${(Pth.skills.length || Pth.tools.length) ? `<div class="box"><h5>SKILLS EMPLOYERS ASK FOR</h5><div class="chips">${Pth.skills.slice(0,8).map(x=>`<span>${e(x)}</span>`).join('')}</div>${Pth.tools.length ? `<h5 style="margin-top:10px">TOOLS</h5><div class="chips mint">${Pth.tools.slice(0,8).map(x=>`<span>${e(x)}</span>`).join('')}</div>` : ''}</div>` : ''}
  ${certs ? `<div class="box"><h5>CERTIFICATIONS TO ADD<span class="ast">*</span></h5><ul>${certs}</ul></div>` : ''}
  ${Pth.demand ? `<div class="box"><h5>DEMAND IN INDIA</h5><p>${ea(Pth.demand)}</p></div>` : ''}
  ${Pth.watch ? `<div class="box"><h5>BE REALISTIC ABOUT</h5><p>${ea(Pth.watch)}</p></div>` : ''}
</div>
<p class="fn">${certs ? '<span class="ast">*</span> Optional certifications you can take alongside or after your degree; they are separate from the university unless your programme includes them. ' : ''}Pay figures are typical ranges, not promises.${Pth.src.length ? ' Sources: ' + Pth.src.slice(0,5).map(e).join('; ') + '.' : ''}</p>`);
  }

  // 4 deep dive on the pick
  const k = D.pick;
  if(show('deep') && k && (k.cur.length || k.certs.length || k.nums.length)){
    const nCur = k.cur.length;
    const trk = k.cur.slice(0,6).map(c=>`<div class="hi"><div class="n">${e(c.h.toUpperCase())}</div>${c.t ? `<h5>${e(c.t)}</h5>` : ''}${c.items.length ? `<ul>${c.items.slice(0,6).map(i=>`<li>${ea(i)}</li>`).join('')}</ul>` : ''}</div>`).join('');
    const hasAst = k.cur.some(c=>c.items.some(i=>i.includes('*')));
    pg('deep', `<div class="kick">${e(k.n.toUpperCase())}${k.p ? ' · ' + e(k.p.toUpperCase()) : ''}</div>
<h2>What you will <em>actually learn</em></h2>
${k.intro ? `<p class="lead sm">${ea(k.intro)}</p>` : ''}
${trk ? `<div class="trk ${nCur===1?'one':nCur===3||nCur>4?'three':''}">${trk}</div>` : ''}
${k.certs.length ? `<div class="kick" style="margin-top:14px">CERTIFICATES WITH YOUR DEGREE</div><div class="certs">${k.certs.slice(0,6).map(c=>`<div><h5>${e(c.n)}</h5><p>${ea(c.d)}</p></div>`).join('')}</div>` : ''}
${k.nums.length ? `<div class="nums">${k.nums.slice(0,6).map(x=>`<div><strong>${e(x.v)}</strong><span>${e(x.l.toUpperCase())}</span></div>`).join('')}</div>` : ''}
<p class="fn">${hasAst ? '<span class="ast">*</span> These subjects follow the syllabus of a global industry certification, so you can take that exam as your next step. The exam itself is separate unless the university says otherwise. ' : ''}${k.src.length ? 'Details from ' + k.src.map(e).join(', ') + '. ' : 'Details from the university\'s own brochure and website. '}Confirm what your fee plan includes before paying.</p>`);
  }

  // 5 side-by-side
  if(show('compare') && D.unis.length > 1){
    const U = D.unis;
    const matrix = D.crit.length ? `<table class="matrix"><tr><th>WHAT YOU NEED</th>${U.map(u=>`<th>${e(u.n.replace(/ (Online|University Online)$/,''))}</th>`).join('')}</tr>
${D.crit.map(c=>`<tr><td>${e(c)}</td>${U.map(u=>`<td>${MK[D.covOf(u,c)]}</td>`).join('')}</tr>`).join('')}</table>${LEGEND}` : '';
    const rowsDef = [['Total fee*', u=>u.t ? u.t + (u.s ? ` (${u.s})` : '') : ''], ['Rankings', u=>u.ranks.slice(0,2).map(r=>r.v).join(' · ')],
      ['Approvals', u=>u.a], ['Certificates', u=>u.certs.map(c=>c.n).join(', ')], ['Exams', u=>u.exams], ['Learning platform', u=>u.lms], ['Extras', u=>u.extras], ['Best known for', u=>u.known], ['Watch out', u=>u.watch]];
    const rows = rowsDef.filter(([,fn])=>U.some(u=>fn(u))).map(([l,fn])=>`<tr><td>${e(l)}</td>${U.map(u=>`<td class="${u.pick?'w':''}">${ea(fn(u)||'–')}</td>`).join('')}</tr>`).join('');
    pg('compare', `<div class="kick">AN HONEST SIDE-BY-SIDE</div>
<h2>Your options, <em>compared</em></h2>
<p class="lead sm">Each option checked against what you told me you need, using each university's own brochure and website.</p>
${matrix}
<table class="vs ${U.length>2?'sm':''}"><tr><th></th>${U.map(u=>`<th>${e(u.n)}</th>`).join('')}</tr>${rows}</table>
<p class="fn">* Fees are subject to change by the university; verify the current fee with ${e(adv)}. Rankings as the universities publish them.</p>`);
  }

  // 6 every university checked
  if(show('all') && D.others.length){
    const c3 = D.crit.slice(0,3);
    const tick = cov => c3.map((c,i)=>`<td class="c">${MK[cov[i] || 'unk']}</td>`).join('');
    const mine = D.unis.map(u=>`<tr class="${u.pick?'cu':''}"><td><b>${e(u.n)}</b><i>${e(u.p)}</i></td><td>${e(u.t||'–')}</td>${tick(c3.map(c=>D.covOf(u,c)))}<td>${u.pick ? 'My pick: ' + ea(u.f || 'the closest fit to what you need.') : ea(u.watch || 'On your shortlist.')}</td></tr>`).join('');
    const rest = D.others.slice(0, 16 - D.unis.length).map(o=>`<tr><td><b>${e(o.n)}</b><i>${e(o.p)}</i></td><td>${e(o.t||'–')}</td>${tick(o.cov)}<td>${ea(o.w||'–')}</td></tr>`).join('');
    pg('all', `<div class="kick">EVERY UNIVERSITY WE CHECKED</div>
<h2>The full <em>picture</em></h2>
<p class="lead sm">${D.othersIntro ? ea(D.othersIntro) : `I checked ${D.unis.length + D.others.length} options against what you need. Here is every one, so you can see why your shortlist comes out on top.`}</p>
<table class="all"><colgroup><col class="n2"><col class="f2">${c3.map(()=>'<col class="t">').join('')}<col></colgroup>
<tr><th>UNIVERSITY &amp; TRACK</th><th>TOTAL FEE*</th>${c3.map(c=>`<th class="c k">${e(c.toUpperCase())}</th>`).join('')}<th>WHERE IT FALLS SHORT</th></tr>${mine}${rest}</table>
${LEGEND}<p class="fn">* Fees as published, some by third parties. Fees are subject to change by the university; verify the current fee with ${e(adv)}.${D.othersNote ? ' ' + ea(D.othersNote) : ''}</p>`);
  }

  // 7 why my pick
  if(show('why') && k && (D.why.reasons.length || k.ranks.length || k.quotes.length)){
    const W = D.why;
    pg('why', `<div class="kick">MY RECOMMENDATION</div>
<h2>Why <em>${e(k.n)}</em> is the one</h2>
${W.intro ? `<p class="lead sm">${ea(W.intro)}</p>` : `<p class="lead sm">${e(L.first)}, I judged every option on what you told me matters most${L.prio[0] ? ': ' + e(L.prio[0].toLowerCase()) : ''}. Here is why this one wins.</p>`}
${k.ranks.length ? `<div class="ranks">${k.ranks.slice(0,6).map(r=>`<div><strong>${e(r.v)}</strong><span>${e(r.l.toUpperCase())}</span></div>`).join('')}</div>` : ''}
${W.reasons.length ? `<ul class="why">${W.reasons.slice(0,6).map(r=>`<li><b>${e(r.t)}</b>${ea(r.d)}</li>`).join('')}</ul>` : ''}
${k.rating ? `<div class="score"><strong>${e(k.rating.split('|')[0].trim())}</strong><div>${e(k.rating.split('|').slice(1).join(' ').trim() || 'learner rating')}</div></div>` : ''}
${k.quotes.length ? `<div class="revs">${k.quotes.slice(0,3).map(q=>`<div><q>${e(q.q)}</q><span>${e(q.who)}</span></div>`).join('')}</div>` : ''}
${W.hint ? `<div class="hint">${ea(W.hint)}</div>` : ''}
${W.close ? `<div class="final"><div class="q">${ea(W.close)}</div><div class="by">${e(adv)}${A.role ? ', ' + e(A.role) : ''}</div></div>` : ''}`);
  }

  // standard College Vidya pages
  if(show('cv')) pg('cv', CV_ABOUT);
  if(show('journey')){
    const pre = [['Career Guidance Session','A dedicated 1:1 session to map your current situation, future goals and program requirements before any recommendation is made.'],['University Comparison','We compare 1,000+ evaluated programs across accreditation, outcomes, fees and real learner experiences, transparently.'],['Shortlisting & Decision Support','We help you shortlist the 2–3 programs genuinely suited to your profile. No upsell. Just clarity.'],['Admission & Document Support','From application to fee payment, we walk with you through every administrative step until your seat is confirmed.']];
    const post = [['Orientation & Onboarding','We help you navigate the LMS, understand your exam schedules and set up for academic success from day one.'],['Doubt Resolution & Support','Your advisor stays reachable throughout your program, for academic queries, personal concerns, or simply staying on track.'],['Career Acceleration','Resume guidance, role search support, and referrals to our alumni and partner network as you approach graduation.'],['Lifelong Community','Once you graduate, you join a growing network of College Vidya alumni for career growth and peer support.']];
    const lbl = ['STEP 01','STEP 02','STEP 03','STEP 04'], plbl = ['ONGOING','THROUGHOUT','NEAR GRADUATION','ALUMNI'];
    const form = fixUrl(A.form);
    const s1 = pre.map((s,i)=>`<div class="${i<2?'done':i===2?'here':''}"><div class="n">${lbl[i]}</div><h5>${e(s[0])}</h5><p>${e(s[1])}</p>${i===0 && form ? `<a class="form" href="${e(form)}" data-href="${e(form)}">Fill the pre-counselling form ↗</a>` : ''}</div>`).join('');
    const s2 = post.map((s,i)=>`<div><div class="n">${plbl[i]}</div><h5>${e(s[0])}</h5><p>${e(s[1])}</p></div>`).join('');
    pg('journey', `<div class="kick">PRE-ADMISSION JOURNEY</div>
<h2>Before you <em>enroll.</em></h2>
<p class="lead">Full information, zero pressure, and an advisor who understands your goals. ${e(L.first)}, you are at step 3: your shortlist is ready.</p>
<div class="track"><i style="width:62%"></i></div><div class="steps">${s1}</div>
<div class="kick">POST-ADMISSION JOURNEY</div>
<h2>After you <em>enroll.</em></h2>
<p class="lead">Enrollment is just the beginning. We remain your partner through the entire duration of the program, because finishing matters more than starting.</p>
<div class="steps">${s2}</div>`);
  }
  if(show('assured')) pg('assured', CV_ASSURED);
  if(show('tools')) pg('tools', CV_TOOLS);

  if(show('next')){
    const docs = L.docs.length ? L.docs : (DOCS[nk(L.prog).replace(/^online/,'')] || DOCS.default);
    const steps = D.next.length ? D.next : [
      ['Go through your shortlist', `Compare the options at your own pace.${k ? ` My pick is ${k.n}${k.p ? ', ' + k.p : ''}.` : ''}`],
      ['Ask me anything', `Message or call me${wa ? ' on ' + wa : ''} with any doubt. No question is too small, and there is no pressure to decide today.`],
      ['Keep these documents ready', docs.join(', ') + '.'],
      ['Pay only to the university', 'Fees go directly to the university, never to College Vidya. Your seat is confirmed by the university itself.']
    ].map(([t,d])=>({t,d}));
    pg('next', `<div class="kick">WHAT HAPPENS NEXT</div>
<h2>Your next <em>steps,</em> ${e(L.first)}</h2>
<ol class="next">${steps.slice(0,5).map((s,i)=>`<li><span class="nb">${i+1}</span><div><h5>${e(s.t)}</h5><p>${ea(s.d)}</p></div></li>`).join('')}</ol>
<div class="thanks">
  <h3>Thank You</h3>
  <div class="t2">Agents are selling universities. <i>We choose the truth instead.</i></div>
  <p>Every learner deserves guidance that is honest, informed, and free of pressure. Behind this guide stands a team of 600+ Career Development Advisors helping you choose the right path.</p>
  <div class="ct"><div><span>YOUR ADVISOR</span>${e(adv)}</div><div><span>WHATSAPP OR CALL</span>${e(wa || '–')}</div><div><span>HELPLINE</span>${e(help)}</div></div>
  ${A.sign !== '' ? `<div class="sign"><span>${e(adv)}</span> · ${e(A.sign || 'Guiding dreams to reality')}</div>` : ''}
</div>`);
  }
  return out;
}

const DOCS = {
  mba:['Your graduation marksheets or degree', 'your 10th and 12th marksheets', 'an Aadhaar card for your ABC ID and DEB ID', 'a recent passport-size photo', 'a work experience letter if you have one'],
  bba:['Your 10th and 12th marksheets', 'an Aadhaar card for your ABC ID and DEB ID', 'a recent passport-size photo'],
  bca:['Your 10th and 12th marksheets', 'an Aadhaar card for your ABC ID and DEB ID', 'a recent passport-size photo'],
  default:['Your marksheets', 'an Aadhaar card for your ABC ID and DEB ID', 'a recent passport-size photo']
};

function fixUrl(u){ u = String(u || '').trim(); if(!u) return ''; if(!/^https?:\/\//i.test(u)) u = 'https://' + u; try{ const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; }catch(err){ return ''; } }

const CV_ABOUT = `<div class="kick">ABOUT COLLEGE VIDYA</div>
<h2>What is <em>College Vidya</em></h2>
<p class="lead">College Vidya is India's first dedicated online education comparison portal. We help learners and professionals choose the university that is genuinely right for them, not the one that pays the most. We aren't a directory or an agent; we are your decision partner.</p>
<div class="stats">
  <div><strong>1.25 Lakh+</strong><span>TRUSTED BY LEARNERS</span></div>
  <div><strong>100+</strong><span>ONLINE UNIVERSITIES LISTED ON OUR PLATFORM</span></div>
  <div><strong>1,000+</strong><span>PROGRAMS EVALUATED ON REAL OUTCOMES</span></div>
  <div><strong>600+</strong><span>EXPERT CAREER DEVELOPMENT ADVISORS</span></div>
  <div><strong>Zero</strong><span>ENROLLMENTS IN THE WRONG PROGRAM</span></div>
  <div><strong>4.8/5</strong><span>GOOGLE RATING</span></div>
</div>
<div class="kick" style="margin-top:0">OUR FOUNDATION</div>
<h2 style="font-size:30px">Three things we never <em>compromise</em></h2>
<div class="found">
  <div><h4>Direct-to-University <i>Payments</i></h4><p>Learners pay their fees directly to the university, not to College Vidya. Since we don't earn by pushing one university over another, our guidance stays focused on what's right for the learner.</p></div>
  <div><h4>Transparency, <i>Authenticity, Clarity</i></h4><p>When a university highlights their highest package, we show the median. When they claim 100% placement, we show the actual report. You get the truth, always.</p></div>
  <div><h4>Support <i>Beyond Enrollment</i></h4><p>Admission is just the start. We stay with learners until they get their degree, because finishing matters more than starting.</p></div>
</div>`;

const CV_ASSURED = `<div class="kick">CV ASSURED</div>
<h2>Your post-admission <em>support partner</em></h2>
<p class="lead">CV Assured is College Vidya's post-admission support framework. Whether it's understanding policies, resolving concerns, or seeking guidance on refunds and withdrawals, we're here to support you every step of the way.</p>
<div class="promise">No hidden charges. No pressure. No wrong enrollments. If we fail on any count, we make it right.</div>
<div class="pillars">
  <div><div class="n">PILLAR 01 · VERIFIED</div><h5>Verified university information</h5><p>Verified university information, including policies, fees, academic processes, deadlines and updates.</p></div>
  <div><div class="n">PILLAR 02 · ZERO HIDDEN FEES</div><h5>Financial clarity</h5><p>Clear, transparent information on university fees, payment schedules and related policies.</p></div>
  <div><div class="n">PILLAR 03 · REFUND POLICY</div><h5>Refund &amp; withdrawal support</h5><p>Understand refund and withdrawal policies, prepare the right documents, and complete the process smoothly.</p></div>
  <div><div class="n">PILLAR 04 · HONEST</div><h5>Dedicated learner support</h5><p>The right information and support for admissions, policies and university-related concerns.</p></div>
</div>
<div class="kick">SUPPORT AT EVERY STEP, AT NO COST TO YOU</div>
<div class="keys">
  <div><h5>Free 1:1 Counselling</h5><p>Talk to an expert advisor as often as you need, before and after you enroll, at no cost.</p></div>
  <div><h5>100% Refund Assistance</h5><p>UGC-aligned, guided withdrawal, with active university follow-ups till resolved.</p></div>
  <div><h5>Post-Admission Support</h5><p>One toll-free number, one email, one team, coordinating with your university whenever you need it.</p></div>
</div>
<div class="kick">ACCOUNTABILITY THAT MEANS SOMETHING</div>
<p class="lead">Experience pressure tactics from our career development advisors? Report it and we'll refund your fees. Our commitment to learners comes with real consequences if we fall short.</p>`;

const TOOL_LINKS = [['Career Finder','https://collegevidya.com/career-finder/','Programs that match your interests and goals'],['Student Reviews','https://collegevidya.com/universities/reviews/','Real experiences from real students'],['Checklist: Pick the Right Uni','https://collegevidya.com/checklist/online-degree-course/','So nothing important slips through'],['EMI Calculator','https://collegevidya.com/emi-partners/','Know your monthly commitment up front'],['Will I Pass My Online Degree?','https://collegevidya.com/passing-percentage/','An honest check before you commit'],['LMS Experience','https://collegevidya.com/universities/lms-learning-management-system/','See how classes and exams run online'],['Coupons','https://collegevidya.com/coupons/','University coupons and cashback'],['Online University Expo','https://collegevidya.com/virtualexpo/','Meet universities and ask questions']];
const CV_TOOLS = `<div class="kick">FREE FOR EVERYONE · EXCLUSIVE AFTER ADMISSION</div>
<h2>Tools that help you <em>choose and grow</em></h2>
<p class="lead">Start strong before you even enroll, and get everything you need to grow while you study.</p>
<div class="tools">
  <div><h5>Before admission</h5><div class="click">Click any tool to go directly there ↗</div><ul>
  ${TOOL_LINKS.map(([t,u,d])=>`<li class="lk"><a href="${u}" data-href="${u}"><b>${t}</b> ↗<span>${d}</span></a></li>`).join('\n  ')}
  </ul></div>
  <div><h5>After admission</h5><ul>
    <li>Job Portal and Internship Portal<span>Openings matched to your degree</span></li>
    <li>Create Resume<span>A resume that shows your skills</span></li>
    <li>Networking Opportunities<span>Learners, alumni and professionals</span></li>
    <li>CV Assured<span>One team for every post-admission concern</span></li>
    <li>Round-the-Clock Support<span>24/7 help with academic and technical queries</span></li>
    <li>Sample Papers and Notes<span>Prepare better for exams</span></li>
    <li>English Speaking Report<span>Where you're strong and what to work on</span></li>
    <li>LinkedIn Optimisation &amp; Mock Interviews<span>Walk into interviews prepared</span></li>
  </ul></div>
</div>
<div class="sara"><div class="dot"></div><div><b>CV Sara</b><p>College Vidya's own AI, built for online learners. From course queries to career guidance, Sara is always on, free, and factors in your budget, goals, marks and work experience.</p></div></div>`;

const API = {parse, build, pages, parsePaths, pathFrom, PAGES, fixUrl, esc:e};
if(typeof module !== 'undefined' && module.exports) module.exports = API; else root.CVReport = API;
})(typeof self !== 'undefined' ? self : this);
