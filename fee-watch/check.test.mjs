// node fee-watch/check.test.mjs
import assert from 'node:assert/strict';
import { findAmounts, compare, pageText } from './check.mjs';

const t = (name, fn) => { try { fn(); console.log('ok  ', name); } catch (e) { console.log('FAIL', name); throw e; } };
const keys = (html) => [...findAmounts(html).keys()].sort((a, b) => a - b);

t('rupee sign, Rs and INR', () => {
  assert.deepEqual(keys('<p>Total fee: ₹2,25,000</p><p>Per semester Rs. 56,300</p><p>INR 1,58,000.00 one-time</p>'), [56300, 158000, 225000]);
});

t('html entities and nbsp', () => {
  assert.deepEqual(keys('<td>Fee &#8377;&nbsp;1,46,000</td><td>EMI &#x20B9; 6,083/month</td>'), [6083, 146000]);
});

t('lakh amounts', () => {
  assert.deepEqual(keys('<li>Programme fee ₹ 2.25 Lakh</li><li>Pay 1.5 lakhs in full</li>'), [150000, 225000]);
});

t('salaries and counts are skipped', () => {
  assert.deepEqual(keys('<p>Highest package ₹18,00,000</p><p>1,00,000+ learners</p><p>Average CTC Rs 6,50,000</p><p>18 LPA</p>'), []);
});

t('grouped numbers need a fee word nearby', () => {
  assert.deepEqual(keys('<p>Semester fee 39,500</p>'), [39500]);
  assert.deepEqual(keys('<p>Founded with 25,000 square feet of space and a library holding many books and papers and journals from all over the world.</p>'), []);
});

t('prices in page data', () => {
  assert.deepEqual(keys('<script>{"courseFee":"225000","emiAmount":8906}</script>'), [8906, 225000]);
});

t('script text kept, style dropped', () => {
  assert.ok(pageText('<style>.fee{content:"₹99,999"}</style><script>var x="Fee ₹1,10,000"</script>').includes('1,10,000'));
  assert.deepEqual(keys('<style>.fee{content:"Fee ₹99,999"}</style>'), []);
});

t('compare finds new and gone amounts', () => {
  assert.deepEqual(compare([158000, 39500], [165000, 39500, 41250]), { added: [41250, 165000], removed: [158000] });
  assert.deepEqual(compare([1, 2], [2, 1]), { added: [], removed: [] });
});

console.log('all passed');
