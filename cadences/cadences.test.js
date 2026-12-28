// node cadences/cadences.test.js
const assert = require('assert');
const {FIELDS, CADENCES} = require('./cadences.js');

let n = 0;
const ids = new Set();
for (const c of CADENCES) {
  assert(c.id && !ids.has(c.id), 'unique id: ' + c.id); ids.add(c.id);
  assert(c.title && c.when && c.aim, 'title, when and aim: ' + c.id);
  assert(c.steps.length > 0, 'has steps: ' + c.id);
  for (const s of c.steps) {
    const where = c.id + ' / ' + s.day;
    assert(['wa', 'email', 'call'].includes(s.ch), 'channel: ' + where);
    assert(s.day && s.goal && s.text, 'day, goal and text: ' + where);
    if (s.ch === 'email') assert(s.subject, 'email has a subject: ' + where);
    for (const m of (s.text + ' ' + (s.subject || '')).matchAll(/\{(\w+)\}/g))
      assert(FIELDS[m[1]], 'known placeholder {' + m[1] + '}: ' + where);
    if (s.ch === 'wa') assert(s.text.length < 900, 'WhatsApp message stays short: ' + where);
    assert(!/[—–]/.test(s.text), 'no dashes: ' + where);
    n++;
  }
}
console.log('ok:', CADENCES.length, 'situations,', n, 'steps');
