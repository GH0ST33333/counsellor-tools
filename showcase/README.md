# Learner showcase

The page to screen-share on Google Meet. Pick the programme and budget, type the learner's first name (kept in this tab only), untick or reorder universities, then press Present full screen. Arrow keys or space move between slides; Esc stops.

- Fees, EMI and approvals come live from `hub/data/universities.json`, so updating the hub updates this page.
- The learner-facing words for each university (tagline, highlights, how you study, exams) are in `content.js`. Edit them there.
- Which universities show for each budget comes from the manager dashboard's rules (saved in the browser as `cvRules`). With no rules saved, it shows the priority universities that fit the budget, in hub order.
- The ranking code is `shared/rank.js` (tests: `node shared/rank.test.js`).
- Nothing about the learner is saved or sent.
