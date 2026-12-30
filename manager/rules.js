/* Starting ranking rules for the manager dashboard. They are a first reading of
   Kshitij's words on Dec 28, 2026 (priority universities only; Uttaranchal for
   low budgets, Parul around Rs 1.5 lakh, Amity as the priority pick). Change them
   on the dashboard: your edits are saved in this browser (localStorage cvRules)
   and the learner showcase page on the same site uses them. */
window.CV_RULES_DEFAULT = {
  version: 1,
  stretch: 0.1,        // up to 10% over the budget shows as "Just above your budget"
  showMax: 4,          // universities shown to a learner
  hideOver: true,      // hide universities far over budget (pinned ones still show)
  pin: ['amity-university'],
  bands: [
    { id: 'u1', label: 'Under Rs 1 lakh', max: 100000, order: ['uttaranchal-university', 'sikkim-manipal-university', 'parul-university'] },
    { id: '1', label: 'Around Rs 1 lakh', max: 115000, order: ['uttaranchal-university', 'sikkim-manipal-university', 'shoolini-university', 'parul-university'] },
    { id: '1.5', label: 'Up to Rs 1.5 lakh', max: 150000, order: ['parul-university', 'uttaranchal-university', 'shoolini-university', 'lovely-professional-university', 'sikkim-manipal-university'] },
    { id: '2', label: 'Up to Rs 2 lakh', max: 200000, order: ['amity-university', 'lovely-professional-university', 'chandigarh-university', 'manipal-university-jaipur', 'dy-patil-university-pune', 'alliance-university'] },
    { id: '2.5', label: 'Up to Rs 2.5 lakh', max: 250000, order: ['amity-university', 'chandigarh-university', 'lovely-professional-university', 'dy-patil-university-pune'] },
    { id: '3', label: 'Up to Rs 3 lakh', max: 300000, order: ['amity-university', 'chandigarh-university', 'manipal-university-jaipur', 'lovely-professional-university'] },
    { id: '4', label: 'Up to Rs 4 lakh', max: 400000, order: ['amity-university', 'chandigarh-university', 'manipal-university-jaipur'] },
    { id: 'emi', label: 'Wants EMI', max: null, emi: true, order: ['amity-university', 'lovely-professional-university', 'chandigarh-university', 'sikkim-manipal-university'] }
  ]
};
