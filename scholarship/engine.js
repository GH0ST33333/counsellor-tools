/* Scholarship offer maker: sums and page HTML. No DOM access here, so it can be tested in Node. */
(function(root){
const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const num = s => { const v = Number(String(s == null ? '' : s).replace(/[^0-9.]/g, '')); return isFinite(v) ? v : 0; };
const fmtDate = s => { if(!s) return ''; const [y,m,d] = String(s).split('-').map(Number); if(!y || !m || !d) return ''; return new Date(y, m-1, d).toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'}); };
const semsFor = p => /\b(MBA|MCA|M\.?\s?Com|M\.?\s?Sc|MA|PGD|Master)/i.test(p) ? 4 : 6;

/* sem1: the % is on the first semester fee only. full: needs the full fee paid up front. split: uneven semester fees. semFee: the university's own rounded semester fee.
   S = {list, sems, exam, semFee, split:[], schemes:[{l,pct,amt,who,sem1,full}], pay:{l,pct,amt}|null, cashback, admin:[{l,v}]} */
function compute(S){
  const list = num(S.list), sems = Math.max(1, Math.round(num(S.sems)) || 1), exam = num(S.exam);
  const base = Math.max(0, list - exam * sems);
  const split = Array.isArray(S.split) && S.split.length === sems ? S.split.map(num) : null, semFee = num(S.semFee) || (split ? split[0] : Math.round(list / sems));
  let left = base;
  const lines = (S.schemes || []).map(s => {
    const want = s.amt ? num(s.amt) : Math.round((s.sem1 ? semFee - exam : base) * num(s.pct) / 100);
    const v = Math.min(want, left); left -= v;
    return {l:s.l, who:s.who || '', pct:s.amt ? 0 : num(s.pct), v, sem1:!!s.sem1, full:!!s.full};
  }).filter(x => x.v > 0);
  const sch = lines.reduce((a, x) => a + x.v, 0);
  const net = list - sch;
  const s1 = lines.filter(x => x.sem1).reduce((a, x) => a + x.v, 0), later = list ? (net + s1) / list : 1, full = lines.some(x => x.full);
  const one = split ? Math.round(split[0] * later) : (sch === s1 ? semFee : Math.round((net + s1) / sems));
  /* how the fee is paid, in the words that fit this offer */
  const how = full ? {lab:'PAY IN', big:'1 or 2 parts', sm:'within 15 days', row:'Paid in full, in one or two parts', plan:null}
    : s1 ? {lab:'FIRST SEMESTER', big:inr(one - s1), sm:`then ${inr(one)} each`, row:`${inr(one - s1)} in semester 1, then ${inr(one)} a semester`, plan:`${inr(one - s1)} first, then ${inr(one)} each`}
    : split ? {lab:'FIRST SEMESTER', big:inr(one), sm:`${sems} semesters`, row:`${inr(one)} in semester 1`, plan:`${inr(one)} in semester 1`}
    : {lab:'PER SEMESTER', big:inr(sch ? net / sems : semFee), sm:`${sems} semesters`, row:`${inr(sch ? net / sems : semFee)} per semester`, plan:`${inr(sch ? net / sems : semFee)} each semester`};
  const listNote = split ? 'By semester: ' + split.filter(Boolean).map(inr).join(' + ') : num(S.semFee) ? `${sems} semesters, ${inr(semFee)} each` : `${sems} semesters × ${inr(list / sems)}`;
  const pay = S.pay && (num(S.pay.pct) || num(S.pay.amt)) ? S.pay : null;
  const payOff = pay ? (num(pay.amt) || Math.round(net * num(pay.pct) / 100)) : 0;
  const cash = num(S.cashback);
  const lowest = Math.max(0, net - payOff - cash);
  return {how, full, listNote, list, sems, exam, base, lines, sch, net, perSemList: Math.round(list / sems), perSem: Math.round(net / sems),
    pay, payOff, payNet: net - payOff, cash, lowest, pctTotal: lines.length && lines.every(x => x.pct && !x.sem1) ? Math.min(100, lines.reduce((a, x) => a + x.pct, 0)) : (list ? Math.round(sch / list * 100) : 0),
    admin: (S.admin || []).filter(a => a && a.l && num(a.v) > 0).map(a => ({l:a.l, v:num(a.v)}))};
}

/* D = {first, name, prog, uni, uniShort, city, ref, date, valid, image, emi, docs:[], perks:[], schemes, pay, cashback, list, sems, exam, admin, checked}
   A = {adv, role, wa, help, sign, logoBase} */
function pages(D, A){
  A = A || {};
  const C = compute(D), lb = A.logoBase || '';
  const adv = A.adv || 'Your advisor', wa = A.wa || '', help = A.help || '1800 420 5757', sign = A.sign || 'Guiding dreams to reality';
  const first = D.first || (D.name || '').split(/\s+/)[0] || 'there';
  const uni = D.uni || 'Your university', prog = D.prog || 'Online programme';
  const valid = fmtDate(D.valid), date = fmtDate(D.date);
  const foot = n => `<div class="foot"><span>www.collegevidya.com</span><span>${n ? String(n).padStart(2,'0') : ''}</span></div>`;
  const top = n => `<div class="top"><img class="logo" src="${e(lb)}logo_blue.png" alt="College Vidya"><div class="meta"><b>${D.style === 'low' ? 'LOWEST FEE OFFER' : 'SCHOLARSHIP OFFER'}</b><span>${e(D.ref || '')}</span></div></div>`;
  const art = D.image ? `<div class="art"><img src="${e(D.image)}" alt=""></div>`
    : `<div class="art blank"><div class="ring r1"></div><div class="ring r2"></div><div class="artname">${e(D.uniShort || uni)}</div><div class="artprog">${e(prog)}</div></div>`;
  const out = [];
  /* no scholarship ticked, only a payment discount or cashback: talk about a saving, not a scholarship */
  const only = !C.lines.length && C.lowest < C.list, word = only ? 'offer' : 'scholarship';
  const headV = only ? C.list - C.lowest : C.sch, headP = only ? Math.round(headV / C.list * 100) : C.pctTotal;
  const payHow = C.payOff ? {lab:'PAYING', big:/annual|year/i.test(C.pay.l || '') ? 'Yearly' : 'In full', sm:'to get this price'} : {lab:C.how.lab, big:C.how.big, sm:C.how.sm};
  const block = only ? payHow : C.how;

  // page 1, option 2: lowest price first
  const low = D.style === 'low', title = low ? 'LOWEST FEE OFFER' : 'SCHOLARSHIP OFFER';
  const cond = C.payOff ? (/annual|year/i.test(C.pay.l || '') ? 'when you pay the fee yearly' : 'when you pay the full fee at once')
    : C.full ? 'when you pay in one or two parts within 15 days' : C.how.row.charAt(0).toLowerCase() + C.how.row.slice(1);
  const extra = C.admin.filter(a => !/adjusted/i.test(a.l)).reduce((a, x) => a + x.v, 0);
  const sum = [`<div><span>Programme fee</span><s>${inr(C.list)}</s></div>`]
    .concat(C.lines.map(x => `<div><span>${e(x.l)}${x.who ? `<small>${e(x.who)}</small>` : ''}</span><b>− ${inr(x.v)}</b></div>`))
    .concat(C.payOff ? [`<div><span>${e(C.pay.l)} discount</span><b>− ${inr(C.payOff)}</b></div>`] : [])
    .concat(C.cash ? [`<div><span>College Vidya cashback<small>Credited after your admission is confirmed</small></span><b>− ${inr(C.cash)}</b></div>`] : []);
  if(low) out.push({id:'offer', html:`<div class="page p1 lowp">
<div class="band"><img class="logo" src="${e(lb)}logo_white.png" alt="College Vidya"><div class="meta"><b>${title}</b><span>${e(D.ref || '')}</span><span>${e(date)}</span></div></div>
<div class="hello">
  <div class="kick">PREPARED FOR</div>
  <div class="who">${e(D.name || 'Learner')}</div>
  <h1>${e(first)}, <em>your lowest fee</em></h1>
  <p class="lead"><b>${e(prog)}</b> at <b>${e(uni)}</b></p>
</div>
<div class="price"><span class="lab">THE LOWEST YOU PAY</span><strong>${inr(C.lowest)}</strong><p>${e(cond)}${C.cash ? `, after your ${inr(C.cash)} cashback` : ''}</p>${C.list > C.lowest ? `<span class="pct">YOU SAVE ${inr(C.list - C.lowest)}</span>` : ''}</div>
<div class="sum">${sum.join('')}<div class="end"><span>Lowest you pay</span><b>${inr(C.lowest)}</b></div></div>
${extra ? `<p class="plus">Plus ${inr(extra)} in one-time charges, listed on page 2.</p>` : ''}
${D.image || sum.length <= 3 ? art : ''}
${valid ? `<div class="valid"><span>PRICE VALID TILL</span><b>${e(valid)}</b><i>Worked out from the discounts listed above. The university confirms them at admission.</i></div>` : ''}
<div class="cvrow">
  <div><b>Unbiased guidance</b><span>Compare approved online universities with one advisor.</span></div>
  <div><b>Admission help</b><span>Forms, documents and fee steps, done with you.</span></div>
  <div><b>Support after admission</b><span>College Vidya stays with you till your degree.</span></div>
</div>
${foot(1)}</div>`});

  // page 1, option 1: scholarship first
  else out.push({id:'offer', html:`<div class="page p1">
<div class="band"><img class="logo" src="${e(lb)}logo_white.png" alt="College Vidya"><div class="meta"><b>SCHOLARSHIP OFFER</b><span>${e(D.ref || '')}</span><span>${e(date)}</span></div></div>
<div class="hello">
  <div class="kick">PREPARED FOR</div>
  <div class="who">${e(D.name || 'Learner')}</div>
  <h1>Congratulations, <em>${e(first)}!</em></h1>
  <p class="lead">${only ? 'Here is your saving' : 'You are eligible for ' + (C.lines.length > 1 ? 'these scholarships' : 'a scholarship')} on <b>${e(prog)}</b> at <b>${e(uni)}</b>.</p>
</div>
${art}
<div class="save">
  <div class="sv1"><span class="lab">${only ? 'YOUR SAVING' : 'YOUR SCHOLARSHIP'}</span><strong>${inr(headV)}</strong>${headP ? `<span class="pct">${headP}% OFF</span>` : ''}</div>
  <div class="sv2">
    <div><span class="lab">PROGRAMME FEE</span><s>${inr(C.list)}</s></div>
    <div class="arrow">→</div>
    <div><span class="lab">YOUR FEE</span><b>${inr(only ? C.lowest : C.net)}</b></div>
    <div class="ps"><span class="lab">${block.lab}</span><b>${block.big}</b><small>${block.sm}</small></div>
  </div>
  ${!only && C.lowest < C.net ? `<div class="low">Pay as low as <b>${inr(C.lowest)}</b>${C.payOff ? ` with ${e((C.pay.l || 'one-time payment').toLowerCase())}` : ''}${C.cash ? `${C.payOff ? ' and' : ' with'} your College Vidya cashback` : ''}</div>` : ''}
</div>
${C.lines.length ? `<div class="chips">${C.lines.map(x => `<span><b>${e(x.l)}</b>${x.who ? ' · ' + e(x.who) : ''}</span>`).join('')}</div>` : ''}
${valid ? `<div class="valid"><span>OFFER VALID TILL</span><b>${e(valid)}</b><i>Seats and scholarships are limited for each intake.</i></div>` : ''}
<div class="cvrow">
  <div><b>Unbiased guidance</b><span>Compare approved online universities with one advisor.</span></div>
  <div><b>Admission help</b><span>Forms, documents and fee steps, done with you.</span></div>
  <div><b>Support after admission</b><span>College Vidya stays with you till your degree.</span></div>
</div>
${foot(1)}</div>`});

  // page 2: breakdown and next steps
  const rows = [`<tr><td>Programme fee<small>${C.listNote}</small></td><td>${inr(C.list)}</td></tr>`]
    .concat(C.lines.map(x => `<tr class="minus"><td>${e(x.l)}${x.pct ? ` (${x.pct}%${x.sem1 ? ' of semester 1' : ''})` : ''}<small>${e(x.who)}</small></td><td>− ${inr(x.v)}</td></tr>`))
    .concat([`<tr class="tot"><td>${only ? 'Your fee, paid by semester' : 'Your fee after scholarship'}<small>${C.how.row}</small></td><td>${inr(C.net)}</td></tr>`]);
  if(C.payOff) rows.push(`<tr class="minus"><td>${e(C.pay.l)}${num(C.pay.pct) ? ` (${num(C.pay.pct)}%)` : ''}<small>If you pay this way</small></td><td>− ${inr(C.payOff)}</td></tr>`);
  if(C.cash) rows.push(`<tr class="minus cv"><td>College Vidya cashback<small>Credited after your admission is confirmed</small></td><td>− ${inr(C.cash)}</td></tr>`);
  if(C.payOff || C.cash) rows.push(`<tr class="tot low2"><td>Lowest you pay</td><td>${inr(C.lowest)}</td></tr>`);
  const exam = C.exam ? `<p class="fn">The semester fee includes an exam fee of ${inr(C.exam)}, which the scholarship does not cover.</p>` : '';
  const admin = C.admin.length ? `<div class="admin">${C.admin.map(a => `<div><span>${e(a.l)}</span><b>${inr(a.v)}</b></div>`).join('')}</div>` : '';
  const plans = C.full ? [`<div class="hi"><b>Full fee, 1 or 2 parts</b><span>${inr(C.net)} in total</span></div>`, `<div><b>Semester-wise</b><span>${inr(C.list)}, no scholarship</span></div>`] : [`<div><b>Semester-wise</b><span>${C.how.plan}</span></div>`];
  if(C.payOff) plans.push(`<div class="hi"><b>${e(C.pay.l)}</b><span>${inr(C.payNet)} in total</span></div>`);
  if(D.emi) plans.push(`<div><b>EMI</b><span>${e(D.emi)}</span></div>`);
  const docs = (D.docs || []).filter(Boolean);
  const steps = [
    ['Confirm your programme', `Tell ${adv} your specialisation.`],
    ['Register on the university portal', `${adv} sends you the official ${e(D.uniShort || uni)} admission link.`],
    ['Upload your documents', 'Clear scans of the originals.'],
    [C.full || (low && C.payOff && !/annual|year/i.test(C.pay.l || '')) ? 'Pay the full fee' : 'Pay your first fee', valid ? `Before ${e(valid)}, to keep the ${word}.` : `To keep the ${word}.`]
  ];
  out.push({id:'details', html:`<div class="page p2">${top(2)}
<div class="kick">YOUR FEE, LINE BY LINE</div>
<h2>${e(prog)} <em>at ${e(D.uniShort || uni)}</em></h2>
<table class="fee">${rows.join('')}</table>
${exam}
<div class="two">
  <div><div class="kick sm">WAYS TO PAY</div><div class="plans">${plans.join('')}</div>${admin ? `<div class="kick sm">ONE-TIME CHARGES</div>${admin}` : ''}</div>
  <div><div class="kick sm">HOW TO LOCK YOUR ${word.toUpperCase()}</div><ol class="steps">${steps.map((s, i) => `<li><i>${i+1}</i><b>${e(s[0])}</b><span>${s[1]}</span></li>`).join('')}</ol></div>
</div>
<div class="two">
  ${(D.perks || []).length ? `<div><div class="kick sm">WHAT YOU GET</div><ul class="ticks">${D.perks.map(p => `<li><i></i>${e(p)}</li>`).join('')}</ul></div>` : '<div></div>'}
  ${docs.length ? `<div><div class="kick sm">DOCUMENTS TO KEEP READY</div><ul class="ticks docs">${docs.map(p => `<li><i></i>${e(p)}</li>`).join('')}</ul></div>` : '<div></div>'}
</div>
<div class="advisor">
  <div><span class="lab">YOUR ADVISOR</span><b>${e(adv)}</b><small>${e(A.role || '')}</small></div>
  ${wa ? `<div><span class="lab">WHATSAPP OR CALL</span><b>${e(wa)}</b></div>` : ''}
  <div><span class="lab">COLLEGE VIDYA HELPLINE</span><b>${e(help)}</b></div>
  <div class="sig">${e(sign)}</div>
</div>
<p class="fine">Prepared by College Vidya, an online education advisory platform, from ${e(uni)}'s published fees${D.checked ? ' as on ' + e(fmtDate(D.checked)) : ''}. The university grants scholarships under its own rules and confirms them at admission. Fees can change, so confirm the final amount with your advisor and pay only through the official links they share.</p>
${foot(2)}</div>`});
  return {C, pages: out};
}

const api = {esc:e, inr, num, fmtDate, semsFor, compute, pages};
if(typeof module !== 'undefined') module.exports = api; else root.CVOffer = api;
})(this);
