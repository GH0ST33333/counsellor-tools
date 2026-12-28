/* Reads a learner's reply to the 13-question WhatsApp questionnaire, or the labelled
   output of the AI prompt, and turns it into fields. Runs in the browser and in Node.
   Nothing is sent anywhere. Fields the reply does not give are left empty. */
(function(root){
'use strict';

/* The questionnaire, in order. `label` is the question text before the answer,
   `opts` is the list of choices printed after it, which learners often copy back. */
const QUESTIONS = [
  {k:'name',     label:'Full name',                                              opts:''},
  {k:'city',     label:'City and state',                                         opts:''},
  {k:'qual',     label:'Highest qualification, with %',                          opts:'(12th / graduation)'},
  {k:'work',     label:'Working right now? If yes, your role and years of experience', opts:''},
  {k:'prog',     label:'Programme you want',                                     opts:'(MBA / BBA / BCA / MCA / other)'},
  {k:'spec',     label:"Subjects or specialisation you're interested in",        opts:''},
  {k:'why',      label:'Why this degree?',                                       opts:'(job switch, promotion, skills, govt exam, higher studies)'},
  {k:'budget',   label:'Total budget for the full course (₹)',                   opts:''},
  {k:'pay',      label:"How you'd like to pay",                                  opts:'one-time / per semester / EMI'},
  {k:'unis',     label:'Any universities already in your mind?',                 opts:''},
  {k:'priority', label:'What matters most to you',                               opts:'fees, university brand, syllabus and skills, placement support, or flexibility'},
  {k:'device',   label:"What you'll study on",                                   opts:'Windows laptop / Mac / phone only'},
  {k:'start',    label:'When do you want to start?',                             opts:''}
];

const NAMES = {
  name:'Full name', city:'City and state', qual:'Qualification', work:'Work experience', prog:'Programme',
  spec:'Specialisation', interests:'Interests', why:'Why this degree / goal', budget:'Budget', pay:'Payment preference',
  unis:'Universities in mind', priority:'What matters most', device:'Device', start:'Start date', mode:'Mode',
  missing:'Missing info', watch:'Watch-outs'
};

/* Labels a learner or the AI prompt might write, matched after lower-casing and
   dropping punctuation. First match wins, so the longer, more specific ones come first. */
const LABELS = [
  ['missing',  /^missing( info(rmation)?)?$/],
  ['watch',    /^watch ?outs?$/],
  ['unis',     /^(any )?(universit(y|ies)|colleges?|unis?)( already)?( in (your |my )?mind)?$|^universities in mind$/],
  ['name',     /^((full|learners?|learner s|students?|student s|your|my|candidate) )?name$|^naam$|^pura naam$/],
  ['city',     /^(city( and| \/)? ?(state)?|state|location|place|address|shehar|city state)$/],
  ['qual',     /^(highest )?(qualification|education)( with)?$|^12th( marks| percentage| %)?$|^10th$|^graduation( marks)?$|^(marks|percentage)$|^highest qualification with 12th graduation$/],
  ['work',     /^(work( experience| ex)?|working( right now)?( if yes your role and years of experience)?|experience|exp|job|current (job|role)|role|occupation|profession)$/],
  ['prog',     /^(programme|program|course)( you want| wanted| interested in)?( mba bba bca mca other)?$/],
  ['spec',     /^(specialisation|specialization|spec|subjects?( or specialisation| or specialization)?( you re interested in)?)$/],
  ['interests',/^interests?( areas?)?$/],
  ['why',      /^(why( this degree)?|goal|career goal|reason|purpose|aim)$/],
  ['budget',   /^(total )?(budget|fees?)( total| for the full course)?$/],
  ['pay',      /^(payment( preference| mode| option)?|pay|how you d like to pay|how you would like to pay|emi)$/],
  ['priority', /^(priority|priorities|what matters most( to you)?|matters most|top priority)$/],
  ['device',   /^(device|laptop|system|study device|what you ll study on)$/],
  ['start',    /^(start( date)?|when( do you want to start)?|joining|batch|session)$/],
  ['mode',     /^mode$/]
];

const norm = s => String(s || '').toLowerCase().replace(/[’']/g, ' ').replace(/[^a-z0-9₹%]+/g, ' ').trim();
const fieldOf = label => { const n = norm(label); if(!n) return ''; const hit = LABELS.find(([, re]) => re.test(n)); return hit ? hit[0] : ''; };

/* "Not given", "na", "-" and the like mean the learner left it out. */
const EMPTY = /^(not given|not mentioned|not provided|not sure yet|n\s*\/?\s*a|na|nil|none given|-+|–+|—+|\.+|\?+|_+|x)$/i;
function clean(v){
  let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
  s = s.replace(/^[\s:：=\-–—?)*_]+/, '').replace(/[\s,;]+$/, '').trim();
  return EMPTY.test(s) ? '' : s;
}

/* Strip the start of `text` that repeats `phrase` word for word. Returns the rest,
   or null when the text does not start with enough of the phrase. */
function stripPhrase(text, phrase, needAll){
  const want = norm(phrase).split(' ').filter(Boolean);
  if(!want.length) return null;
  const re = /[a-z0-9₹%]+/gi;
  let m, i = 0, end = 0;
  const lower = text.replace(/[’']/g, ' ');
  while(i < want.length && (m = re.exec(lower))){
    if(m[0].toLowerCase() !== want[i]) break;
    i++; end = m.index + m[0].length;
  }
  const enough = needAll ? i === want.length : (i === want.length || (i >= 2 && i >= Math.ceil(want.length * 0.6)));
  if(!enough) return null;
  return text.slice(end);
}

/* A WhatsApp export line starts "[28/12/26, 12:30 pm] Herin: " or "28/12/2026, 12:30 - Herin: ". */
const WA_PREFIX = /^\s*\[?\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4},?\s+\d{1,2}[:.]\d{2}(?:[:.]\d{2})?\s*(?:[ap]\.?\s?m\.?)?\]?\s*(?:[-–]\s*)?[^:\n]{1,40}:\s+/i;
const SIGN_OFF = /\|\s*college\s*vidya\s*$/i;
const GREETING = /^(hi|hii+|hello|hey|namaste|good (morning|afternoon|evening)|sir|ma'?am|mam|ok(ay)?|thanks?( you)?|thank u|here (are|is)|my (answers|details)|answers?|details|done|sure|yes sir|sharing)\b/i;

function splitLines(text){
  const out = [];
  String(text || '').replace(/\r/g, '').split('\n').forEach(raw => {
    let line = raw.replace(WA_PREFIX, '').replace(/\uD83D\uDD1F/g, '10.').replace(/(\d)\uFE0F?\u20E3/g, '$1.').replace(/^\s*q\s*(\d{1,2})\b/i, '$1').replace(/^\s*[*_~]+|[*_~]+\s*$/g, '').trim();
    if(!line || SIGN_OFF.test(line)) return;
    // "1. Herin 2. Ahmedabad 3. 12th 78%" on one line: split where the next number follows in order
    const lead = line.match(/^(\d{1,2})\s*(?:[.):]|-(?=\s))\s*/);
    if(lead){
      let n = +lead[1], rest = line, parts = [];
      for(;;){
        const re = new RegExp('\\s(' + (n + 1) + ')\\s*[.)]\\s+');
        const at = rest.search(re);
        if(at < 0) break;
        parts.push(rest.slice(0, at)); rest = rest.slice(at + 1); n++;
      }
      parts.push(rest);
      parts.forEach(p => out.push(p.trim()));
    } else out.push(line);
  });
  return out;
}

/* Read one numbered answer: drop the copied question and its choices, then an own label. */
function readNumbered(n, rest){
  const q = QUESTIONS[n - 1];
  let field = q ? q.k : '', val = rest, fromLabel = false;
  if(q){
    const a = stripPhrase(val, q.label, false);
    if(a !== null){
      val = a.replace(/^[\s:：?=\-–—)]+/, '');
      if(q.opts){ const b = stripPhrase(val, q.opts, true); if(b !== null) val = b.replace(/^[\s:：?=\-–—)]+/, ''); }
      return {field, val, numbered:true};
    }
  }
  const m = val.match(/^([^:：=]{1,90}?)\s*[:：=]\s*(.*)$/);
  if(m){ const f = fieldOf(m[1]); if(f){ field = f; val = labelValue(f, m[1], m[2]); fromLabel = true; } }
  if(!fromLabel && q && q.opts){ const b = stripPhrase(val, q.opts, true); if(b !== null) val = b.replace(/^[\s:：?=\-–—)]+/, ''); }
  return {field, val, numbered:true};
}

/* "12th: 78%" should keep the "12th", since the label is part of the answer. */
function labelValue(f, label, v){
  if(f === 'qual'){ const n = norm(label); if(/12th|10th|graduation|marks|percentage/.test(n) && !/qualification|education/.test(n)) return label.trim() + ' ' + v; }
  return v;
}

function parse(text){
  const lines = splitLines(text);
  const raw = {};               // field -> list of pieces
  const order = [];
  let cur = '', structured = 0, loose = [];
  const put = (f, v) => { if(!f) return; if(!raw[f]){ raw[f] = []; order.push(f); } if(v !== '') raw[f].push(v); };

  lines.forEach(line => {
    const num = line.match(/^(\d{1,2})\s*(?:[.):]|-(?=\s))\s*(.*)$/);
    if(num && +num[1] >= 1 && +num[1] <= 13 && !/^\d{1,2}\s*[.]\d/.test(line)){
      const r = readNumbered(+num[1], num[2]);
      structured++; cur = r.field; put(cur, r.val.trim());
      return;
    }
    const lab = line.match(/^([A-Za-z][^:：=]{0,90}?)\s*(?:[:：=]|\s[-–]\s)\s*(.*)$/);
    if(lab){
      const f = fieldOf(lab[1]);
      if(f){ structured++; cur = f; put(f, labelValue(f, lab[1], lab[2]).trim()); return; }
    }
    // a bullet under MISSING INFO or WATCH-OUTS, or a second line of an answer
    if(cur){ put(cur, line.replace(/^[-•*·]\s*/, '').trim()); return; }
    loose.push(line);
  });

  const warn = [];
  let inOrder = false;
  if(!structured){
    // No numbers and no labels: read the lines in the questionnaire's order.
    const ans = loose.filter(l => !(GREETING.test(l) && l.split(/\s+/).length <= 6));
    if(ans.length){
      inOrder = true;
      ans.slice(0, QUESTIONS.length).forEach((l, i) => put(QUESTIONS[i].k, l));
      warn.push('The reply had no question numbers, so I read the lines in the questionnaire\'s order. Check each field.');
      if(ans.length > QUESTIONS.length) warn.push(`${ans.length - QUESTIONS.length} extra line(s) at the end were not used.`);
    }
  }

  const f = {};
  Object.keys(raw).forEach(k => {
    const parts = raw[k].map(clean).filter(Boolean);
    const v = (k === 'missing' || k === 'watch') ? parts.join('\n') : parts.join('; ');
    if(v) f[k] = v;
  });
  return {fields:f, warn, inOrder, found:order.filter(k => f[k])};
}

/* ---------- turning raw answers into the builders' fields ---------- */

const CODES = [
  [/\bbba\s*[-(]?\s*ba\b|\bbba\s+business analytics\b/i, 'BBA'], [/\bmba\b/i, 'MBA'], [/\bbba\b/i, 'BBA'], [/\bbca\b/i, 'BCA'], [/\bmca\b/i, 'MCA'],
  [/\bb\.?\s?com\b/i, 'B.Com'], [/\bm\.?\s?com\b/i, 'M.Com'], [/\bpgdm\b/i, 'PGDM'], [/\bm\.?\s?sc\b/i, 'M.Sc'], [/\bb\.?\s?sc\b/i, 'B.Sc'],
  [/\bbjmc\b/i, 'BJMC'], [/\bmjmc\b|\bmajmc\b/i, 'MA JMC'], [/\bm\.?a\.?\b/i, 'MA'], [/\bb\.?a\.?\b/i, 'BA']
];
function progCode(s){ const hit = CODES.find(([re]) => re.test(s)); return hit ? hit[1] : ''; }

function titleCase(s){
  if(s !== s.toLowerCase() && s !== s.toUpperCase()) return s;
  return s.toLowerCase().replace(/(^|[\s.'-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
function cleanName(s){
  s = String(s || '').replace(/^(hi|hello)[,!\s]+/i, '')
    .replace(/^(my name is|my name|mera naam|myself|i am|i'm|this is|name is)\s+/i, '')
    .replace(/\s+(hai|h|here|ji)\.?$/i, '').replace(/[.,!]+$/, '').trim();
  return titleCase(s);
}
const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/* Indian digit grouping: 150000 -> 1,50,000 */
function inr(n){ const s = String(Math.round(n)); if(s.length <= 3) return s; const last = s.slice(-3); return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; }
function budgetText(s){
  if(!s) return '';
  let t = s.replace(/\brs\.?\s*|inr\s*/ig, '₹').replace(/\s+/g, ' ').trim();
  const plain = t.replace(/[₹,\s/-]|only/gi, '');
  if(/^\d{4,8}$/.test(plain)) return '₹' + inr(+plain);
  t = t.replace(/\b(lakhs?|lacs?|lac|lakh|l)\b/ig, 'lakh').replace(/(\d)\s*(k)\b/ig, '$1,000').replace(/,000,000/g, ',000');
  if(/^\d/.test(t)) t = '₹' + t;
  return t.replace(/₹\s+/g, '₹').replace(/(\d)\s*-\s*(\d)/g, '$1 to $2');
}

/* Status for the handout's "Right now they are" list. Empty when the reply doesn't make it clear. */
function statusFrom(work, qual){
  const w = norm(work), q = norm(qual);
  if(!w && !q) return '';
  if(/\b(business|own shop|self employed|freelanc|my own firm|family business|dukaan|startup)\b/.test(w)) return 'Running a business';
  if(/\b(looking for (a )?job|searching( for)? job|job search|job dhundh|unemployed|left (my )?job|between jobs)\b/.test(w)) return 'Looking for a job';
  if(/\b(student|studying|pursuing|final year|college me|in college|12th (me|pass|passed)?|appearing)\b/.test(w)) return 'Student';
  if(/\b(fresher|no experience|not working|nahi|nhi|nahin|no job|not yet)\b|^no$/.test(w)){
    return /\b(pursuing|studying|final year|appearing)\b/.test(q) ? 'Student' : 'Fresher';
  }
  if(/\b(yes|yeah|haan|ha|han|working|job|employed|company|executive|manager|engineer|analyst|developer|teacher|officer|associate|sales|years?|yrs?|months?|exp)\b/.test(w)) return 'Working professional';
  return '';
}
function emiFrom(pay){
  const p = norm(pay);
  if(!p) return '';
  const emi = /\b(emi|installments?|instalments?|kisht|monthly|loan|no cost)\b/.test(p);
  const lump = /\b(one time|onetime|one shot|full payment|full|lump ?sum|ek baar|ek saath|at once|semester|sem|per semester|semester wise|yearly|annual)\b/.test(p);
  if(/\b(maybe|not sure|depends|confused|either|any)\b/.test(p) || (emi && lump)) return 'Maybe';
  if(emi) return 'Yes';
  if(lump) return 'No';
  return '';
}

/* Fields for the Learner handout builder. */
function toHandout(R){
  const F = R.fields;
  const prog = F.prog || '';
  const code = progCode(prog);
  let course = code ? 'Online ' + code : cap(prog);
  let spec = F.spec || '';
  if(!spec && code){
    const m = prog.match(/\b(?:in|with|for|specialisation|specialization)\s+(.{3,})$/i);
    if(m) spec = m[1];
  }
  if(!spec && F.interests) spec = F.interests;
  return {
    name: F.name ? cleanName(F.name) : '',
    course,
    spec: cap(spec),
    qual: cap(F.qual || ''),
    status: statusFrom(F.work, F.qual),
    budget: budgetText(F.budget || ''),
    emi: emiFrom(F.pay),
    goal: cap(F.why || '')
  };
}

/* A [LEARNER] block for the Detailed learner report. */
function toLearnerBlock(R){
  const F = R.fields, H = toHandout(R);
  const code = progCode(F.prog || '');
  const L = ['[LEARNER]'];
  const add = (k, v) => L.push(`${k}: ${v || ''}`);
  add('Name', H.name);
  add('Programme', code || F.prog || '');
  add('Specialisation', F.spec || (code ? H.spec : ''));
  add('Current status', H.status || '');
  add('Education', F.qual);
  add('Work experience', F.work);
  add('Location', F.city);
  add('Goal', H.goal);
  L.push('Priorities:');
  (F.priority ? F.priority.split(/\s*(?:,|;|·|\/|\band\b|\bthen\b|>)\s*/i).map(s => s.trim()).filter(Boolean) : ['']).forEach(p => L.push(`- ${cap(p)}`));
  L.push('Must-haves:');
  (F.interests ? F.interests.split(/\s*(?:·|,|;)\s*/).filter(Boolean) : ['']).forEach(p => L.push(`- ${cap(p)}`));
  add('Budget', H.budget);
  add('EMI', F.pay);
  add('Device and exam setup', F.device);
  add('Already considered', F.unis);
  add('Timeline', F.start);
  const notes = [F.missing && 'Missing: ' + F.missing.replace(/\n/g, '; '), F.watch && 'Watch-outs: ' + F.watch.replace(/\n/g, '; ')].filter(Boolean).join(' ');
  add('Notes for counsellor', notes);
  return L.join('\n');
}

const api = {QUESTIONS, NAMES, parse, toHandout, toLearnerBlock, budgetText, statusFrom, emiFrom, cleanName};
if(typeof module === 'object' && module.exports) module.exports = api;
else root.CVReply = api;
})(typeof window !== 'undefined' ? window : this);
