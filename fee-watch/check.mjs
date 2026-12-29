// Fee check: reads each official programme page in watch.json, pulls out the
// rupee amounts near fee words, and compares them with the amounts you last
// confirmed (baseline.json). It never edits the hub. It only writes
// status.json, which fee-watch/index.html shows.
//
//   node fee-watch/check.mjs                 run the check
//   node fee-watch/check.mjs --accept ID,ID  confirm the current amounts for
//                                            these universities ("all" for every one)
//   node fee-watch/check.mjs --only ID       check one university

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const FILES = {
  watch: path.join(DIR, 'watch.json'),
  baseline: path.join(DIR, 'baseline.json'),
  status: path.join(DIR, 'status.json'),
};

// ---------- reading amounts out of a page ----------

const ENTITIES = { nbsp: ' ', amp: '&', rupee: '₹', inr: '₹', quot: '"', apos: "'", lt: '<', gt: '>' };

export function pageText(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[^>]*>/gi, ' ')     // keep script text: some sites keep prices in page data
    .replace(/<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\\u20b9/gi, '₹')
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/\s+/g, ' ');
}

// Words that mean the number is not a fee (salaries, counts of learners, ...)
const NOT_FEE = /(package|salary|salaries|ctc|lpa|stipend|learners|students|alumni|hiring|recruit|placed|offers|members|graduates|reviews|ratings|followers|downloads|crore|cr\b|worth|turnover|revenue|loan amount|jobs)/i;
const FEE_WORD = /(\bfees?\b|\bemis?\b|semester|\bsem\b|per year|annual|yearly|\btotal\b|\bprice|\bpay\b|payable|discount|scholarship|\boff\b|\bsave\b|registration|one[- ]?time|per month|\/month|₹|\brs\b|\binr\b|course fee|programme fee|program fee)/i;

const MIN = 1000, MAX = 5000000;

function addAmount(out, value, text, at, len, keyed = false) {
  if (!Number.isFinite(value)) return;
  value = Math.round(value);
  if (value < MIN || value > MAX) return;
  const before = text.slice(Math.max(0, at - 70), at);
  const after = text.slice(at + len, at + len + 50);
  if (NOT_FEE.test(before.slice(-40)) || NOT_FEE.test(after.slice(0, 30))) return;
  if (!keyed && !FEE_WORD.test(text.slice(Math.max(0, at - 160), at + len + 160))) return;
  if (!out.has(value)) {
    out.set(value, (before + '[' + text.slice(at, at + len) + ']' + after).trim().slice(0, 180));
  }
}

const num = (s) => Number(String(s).replace(/,/g, ''));

// Returns Map(amount -> short context snippet)
export function findAmounts(html) {
  const text = pageText(html);
  const out = new Map();
  let m;
  // 1. Rs 1,58,000 / ₹ 158000 / INR 2,25,000.00
  const cur = /(₹|\brs\.?|\binr)\s*([0-9][0-9,]*(?:\.[0-9]+)?)(?!\s*(?:lakh|lac|lakhs|l\b|cr|crore|k\b))/gi;
  while ((m = cur.exec(text))) addAmount(out, num(m[2]), text, m.index, m[0].length);
  // 2. 2.25 lakh / ₹ 1.5 Lakhs / Rs 2.2 L (not LPA)
  const lakh = /(?:(₹|\brs\.?|\binr)\s*)?([0-9]+(?:\.[0-9]+)?)\s*(lakhs?|lacs?|l)(?![a-z])/gi;
  while ((m = lakh.exec(text))) {
    if (m[3].toLowerCase() === 'l' && !m[1]) continue;      // a bare "2 L" is too loose
    addAmount(out, Number(m[2]) * 100000, text, m.index, m[0].length);
  }
  // 3. Grouped numbers without a sign: 1,58,000 or 158,000
  const grouped = /(?<![\d,.])([0-9]{1,2}(?:,[0-9]{2})+,[0-9]{3}|[0-9]{1,3}(?:,[0-9]{3})+)(?![\d,])/g;
  while ((m = grouped.exec(text))) {
    if (num(m[1]) >= 10000) addAmount(out, num(m[1]), text, m.index, m[0].length);
  }
  // 4. Page data: "fee": 225000, "emiAmount":"8906"
  const data = /"[a-z_]*(fee|price|amount|cost|emi)[a-z_]*"\s*:\s*"?([0-9]{4,7})(?:\.0+)?"?/gi;
  while ((m = data.exec(text))) addAmount(out, num(m[2]), text, m.index, m[0].length, true);
  return out;
}

// ---------- comparing with what you confirmed ----------

export function compare(baseAmounts, nowAmounts) {
  const base = new Set(baseAmounts), now = new Set(nowAmounts);
  return {
    added: [...now].filter((a) => !base.has(a)).sort((a, b) => a - b),
    removed: [...base].filter((a) => !now.has(a)).sort((a, b) => a - b),
  };
}

const diffKey = (d) => 'a' + d.added.join('.') + 'r' + d.removed.join('.');

// ---------- fetching ----------

const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

async function fetchPage(url) {
  let lastErr;
  for (let tryNo = 0; tryNo < 2; tryNo++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml', 'accept-language': 'en-IN,en;q=0.9' },
        redirect: 'follow',
        signal: AbortSignal.timeout(30000),
      });
      const body = await res.text();
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return { html: body, finalUrl: res.url };
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
  throw lastErr;
}

// ---------- main ----------

async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; }
}

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > -1 ? (process.argv[i + 1] || '') : '';
}

export async function run() {
  const watch = await readJson(FILES.watch, null);
  if (!watch) throw new Error('watch.json missing');
  const baseline = await readJson(FILES.baseline, { pages: {} });
  const prev = await readJson(FILES.status, { universities: [] });
  const prevPages = {};
  for (const u of prev.universities || []) for (const p of u.pages || []) prevPages[p.url] = p;

  const acceptArg = arg('--accept').trim();
  const accept = new Set(acceptArg.split(',').map((s) => s.trim()).filter(Boolean));
  const only = arg('--only').trim();
  const now = new Date().toISOString();
  const result = { checked_at: now, universities: [] };

  for (const u of watch.universities) {
    if (only && u.id !== only) {
      const old = (prev.universities || []).find((x) => x.id === u.id);
      if (old) result.universities.push(old);
      continue;
    }
    const acceptThis = accept.has('all') || accept.has(u.id);
    const uni = { id: u.id, name: u.name, checked_at: now, pages: [], hub_not_seen: [] };
    const seenAll = new Set();
    for (const p of u.pages) {
      const page = { label: p.label, url: p.url };
      const base = baseline.pages[p.url];
      try {
        const { html } = await fetchPage(p.url);
        const found = findAmounts(html);
        const amounts = [...found.keys()].sort((a, b) => a - b);
        amounts.forEach((a) => seenAll.add(a));
        page.amounts = amounts;
        page.context = Object.fromEntries([...found].map(([a, c]) => [a, c]));
        if (!base || acceptThis) {
          baseline.pages[p.url] = { amounts, confirmed_at: now, how: base ? 'confirmed by you' : 'first check' };
          page.state = amounts.length ? (base ? 'confirmed' : 'baseline') : 'no_fees_found';
        } else {
          const d = compare(base.amounts, amounts);
          if (!amounts.length && base.amounts.length) {
            page.state = 'no_fees_found';
          } else if (d.added.length || d.removed.length) {
            page.added = d.added;
            page.removed = d.removed;
            const old = prevPages[p.url];
            const key = diffKey(d);
            page.first_seen = old && old.diff_key === key && old.first_seen ? old.first_seen : now;
            page.diff_key = key;
            // Flag only when the same difference shows on two checks in a row,
            // so a one-off glitch on the site doesn't reach you.
            page.state = page.first_seen !== now ? 'changed' : 'maybe_changed';
            // Remember that this difference was emailed, so it goes out once.
            if (old && old.diff_key === key && old.alerted_at) page.alerted_at = old.alerted_at;
          } else {
            page.state = amounts.length ? 'same' : 'no_fees_found';
          }
        }
        page.baseline_confirmed_at = baseline.pages[p.url]?.confirmed_at || null;
        page.last_read_at = now;
      } catch (e) {
        page.state = 'not_read';
        page.error = String(e && e.message || e).slice(0, 160);
        const old = prevPages[p.url];
        page.last_read_at = old ? old.last_read_at || null : null;
        if (old && old.amounts) page.amounts = old.amounts;
      }
      uni.pages.push(page);
    }
    // Hub figures that none of the pages showed today (only useful when the
    // pages were read; a programme may simply have no page in the list).
    if (uni.pages.some((p) => p.state !== 'not_read')) {
      for (const [amt, labels] of Object.entries(u.hub_fees || {})) {
        if (!seenAll.has(Number(amt))) uni.hub_not_seen.push({ amount: Number(amt), labels });
      }
    }
    const states = uni.pages.map((p) => p.state);
    uni.state = states.includes('changed') ? 'changed'
      : states.includes('maybe_changed') ? 'maybe_changed'
      : states.includes('no_fees_found') || states.includes('not_read') ? 'check_by_hand'
      : 'same';
    uni.hub_fees = u.hub_fees;
    result.universities.push(uni);
  }

  // Changes that turned red today and haven't been emailed yet
  result.new_alerts = [];
  for (const u of result.universities) {
    if (u.checked_at !== now) continue;
    for (const p of u.pages) {
      if (p.state === 'changed' && !p.alerted_at) {
        p.alerted_at = now;
        result.new_alerts.push({ uni: u, page: p });
      }
    }
  }
  result.open_changes = result.universities.reduce((n, u) => n + u.pages.filter((p) => p.state === 'changed').length, 0);
  const alerts = result.new_alerts;
  delete result.new_alerts;

  await writeFile(FILES.baseline, JSON.stringify(baseline, null, 1) + '\n');
  await writeFile(FILES.status, JSON.stringify(result, null, 1) + '\n');
  result.new_alerts = alerts;
  return result;
}

// The text of the alert, posted as a GitHub issue or comment so GitHub emails
// it. Only our own words and the hub's labels go in: nothing copied from the
// university pages except the amounts.
export function alertText(result, repo = '', owner = '') {
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const [o, r] = String(repo).split('/');
  const site = o && r ? `https://${o.toLowerCase()}.github.io/${r}/fee-watch/` : 'fee-watch/index.html';
  const actions = o && r ? `https://github.com/${o}/${r}/actions/workflows/fee-watch.yml` : 'the Actions tab';
  const lines = [];
  if (owner) lines.push('@' + owner, '');
  lines.push(`The fee check found ${result.new_alerts.length} official page(s) whose amounts changed on two checks in a row (${result.checked_at.slice(0, 10)}).`, '');
  const hubLabel = (u, a) => (u.hub_fees && u.hub_fees[String(a)]) ? ' (hub: ' + u.hub_fees[String(a)].join('; ') + ')' : '';
  for (const { uni, page } of result.new_alerts) {
    lines.push(`**${uni.name}**, [${page.label}](${page.url}) (id: \`${uni.id}\`)`);
    if (page.added.length) lines.push('- New on the page: ' + page.added.map((a) => inr(a) + hubLabel(uni, a)).join(', '));
    if (page.removed.length) lines.push('- No longer on the page: ' + page.removed.map((a) => inr(a) + hubLabel(uni, a)).join(', '));
    lines.push('');
  }
  lines.push(`What to do: open the page, check the fee, and update the University hub if it really changed. Then confirm it: [Run the Fee check workflow](${actions}) with the university id, or \`all\`. Every page and the text around each amount: ${site}`);
  return lines.join('\n');
}

export function summary(result) {
  const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const lines = ['## Fee check ' + result.checked_at.slice(0, 16).replace('T', ' ') + ' UTC', ''];
  for (const u of result.universities) {
    const flagged = u.pages.filter((p) => p.state === 'changed' || p.state === 'maybe_changed');
    const odd = u.pages.filter((p) => p.state === 'not_read' || p.state === 'no_fees_found');
    lines.push(`- **${u.name}**: ${flagged.length ? flagged.length + ' page(s) with new or missing amounts' : 'no change'}${odd.length ? `, ${odd.length} page(s) to check by hand` : ''}`);
    for (const p of flagged) {
      lines.push(`  - ${p.label}${p.state === 'maybe_changed' ? ' (seen once)' : ''}: new ${p.added.map(inr).join(', ') || 'none'}; gone ${p.removed.map(inr).join(', ') || 'none'}`);
    }
    for (const p of odd) lines.push(`  - ${p.label}: ${p.state === 'not_read' ? 'could not read (' + p.error + ')' : 'no fee amounts found on the page'}`);
  }
  return lines.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await run();
  const text = summary(result);
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) await writeFile(process.env.GITHUB_STEP_SUMMARY, text + '\n', { flag: 'a' });
  if (process.env.ALERT_FILE && result.new_alerts.length) {
    await writeFile(process.env.ALERT_FILE, alertText(result, process.env.GITHUB_REPOSITORY, process.env.ALERT_OWNER) + '\n');
  }
  if (process.env.GITHUB_OUTPUT) {
    await writeFile(process.env.GITHUB_OUTPUT, `new_alerts=${result.new_alerts.length}\nopen_changes=${result.open_changes}\n`, { flag: 'a' });
  }
}
