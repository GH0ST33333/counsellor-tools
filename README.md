# Counsellor tools

Small browser tools for making personalised learner documents. No server and no build step: GitHub Pages serves the files as they are.

## Folders

- `index.html` – the home page that lists every tool.
- `handout/` – the learner handout builder (7-page guide, saved as a PDF). Paste a learner's WhatsApp reply at the top and Fill from reply fills the Learner fields.
- `report/` – the detailed learner report. Paste an intake ([LEARNER], [UNIVERSITY], [OTHERS], [WHY] blocks) and it builds a Herin-style report. `engine.js` reads the intake and makes the pages, `prompts.js` holds the call questions and AI prompts, `samples.js` the blank template and two made-up test profiles.
- `hub/` – the University hub. `hub/data/universities.json` holds one record per university (course-list fields plus the full research for researched ones), and `hub/pdfs/` a counsellor brief PDF for each researched university. The page reads only that file, so updating a university means replacing its record and its PDF.
- `roadmap/` – the roadmap prompt builder. Fill a learner's details, or paste their WhatsApp reply (read by `shared/reply.js`), add universities from the University hub or by hand, and copy a full AI prompt for a personalised university recommendation and career roadmap PDF. `template.js` holds the prompt and the specialisation packs (career pathways, month-by-month plan and portfolio projects for HR, marketing, finance, analytics, operations, technology and general management); edit the wording there. The counsellor's name is shared through `cvAdvisor`; learner details stay in the tab. Test it with `node roadmap/template.test.js`.
- `cadences/` – follow-up cadences. `cadences.js` holds the 13 learner situations and their day-by-day WhatsApp, email and call steps, with {placeholders}; edit messages there. The page remembers the advisor's name and number (in `cvAdvisor`, shared with the handout) and profile and form links (in `cvCadence`). Test it with `node cadences/cadences.test.js`.
- `fee-watch/` – the daily fee check. Every morning at 9:00 India time `.github/workflows/fee-watch.yml` runs `check.mjs`, which reads the official fee pages listed in `watch.json` (9 priority universities) and compares the rupee amounts with the confirmed ones in `baseline.json`. New or missing amounts are flagged in `status.json` and shown on `fee-watch/index.html`; a difference turns red only when it shows on two checks in a row. It never edits the hub. To confirm a change, run the Fee check workflow by hand from the Actions tab with the university id (or `all`). Add a page or a university in `watch.json`. Test it with `node fee-watch/check.test.mjs`.
- `shared/reply.js` – reads a learner's reply to the 13-question WhatsApp questionnaire (numbered, unnumbered in order, or the AI prompt's labelled output) and turns it into fields. Used by `handout/` and `report/`. Runs only in the browser. Test it with `node shared/reply.test.js`.
- `data/pathways.txt` – the career pathway library used by the report. Paste each PATHWAY PACK from Gemini Deep Research here. The two blocks in it now are sample text.
- `data/universities.json` – the university guide, shared by every tool. One record per programme:
  `n` university, `p` programme, `t` total fee, `s` per semester, `a` approvals, `e` EMI from, `f` why it fits, `o` fee offer, `x` extra details (not printed), `c` course, `v` 1 = fee needs checking.

## Adding a tool

1. Make a folder, for example `scholarship/`, with its own `index.html`.
2. Add one line to the `TOOLS` list in the home page's `index.html`, with `ready:true`.
3. Reuse what is already here:
   - Load the university guide with `fetch('../data/universities.json')`.
   - Read the advisor's details from `localStorage` key `cvAdvisor` (adv, role, phone, help).
   - Read saved universities, notes, document lists and WhatsApp messages from `localStorage` key `cvLib`.
   - Build PDFs the same way as `handout/`: html2canvas and jsPDF from cdnjs.

## Updating the university guide

Replace `data/universities.json` with a new export in the same format. Fees in the current file are historical and should be checked before they go to a learner.

## Privacy

GitHub Pages sites are public: anyone with the link can open every file here. Keep internal figures and anything about learners out of this repository. Saved items stay in each person's own browser.
