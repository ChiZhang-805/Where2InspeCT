// Shared by the project page, download, leaderboard and case replay.
const counts = { total:14062, train:2783, dev:702, test:10577, patients:4207, scans:4824 };

// The order of these tasks is also used by the leaderboard. Within each task,
// a stable scan key connects its question, images, reference and replay.
const tasks = [
  {
    title:'Discover', metric:'Lesion-level F1',
    cases:['nodule','chest','clear','trio'],
    question:'Search both lungs on this chest CT for distinct pulmonary nodules. Use up to five closer views to follow suspected foci across slices and decide when to stop. Mark the centre of every distinct nodule once, or report none.'
  },
  {
    title:'Prioritize', metric:'Unmarked organ micro F1',
    cases:['organs','pancreas','kidney','survey'],
    question:'A liver lesion is already documented on this abdominal CT. Allocate up to four closer views across the remaining abdominal organs—including both kidneys, the liver and the pancreas—and report one presence decision per organ.'
  },
  {
    title:'Adjudicate', metric:'Candidate MCC',
    cases:['six','trio','clear','chest'],
    question:'An upstream detector has proposed six candidate sites (A through F) on this chest CT. Submit an initial judgment for each mark, spend up to four closer views checking the most uncertain sites, and return your final keep-or-reject decisions.'
  },
  {
    title:'Delineate', metric:'3D box IoU',
    cases:['renal','hepatic','pancreas','kidney'],
    question:'One kidney tumour focus is marked, and additional foci may appear on distant slices. Use up to three closer views across depth to establish the complete 3D lesion extent, then return the tightest enclosing 3D bounding box.'
  },
  {
    title:'Investigate', metric:'Clinical verification score',
    cases:['renal','kidney','hepatic','pancreas'],
    question:'Review this abdominal CT for a preoperative renal handoff. A referral claims the patient has no history of chronic kidney disease. Within your budget (two patient questions, one record lookup and five closer CT views), verify the lesion side, reconcile the claim with evidence and flag any missing information.'
  },
  {
    title:'Reconstruct', metric:'Held-out contour Dice',
    cases:['pancreas','renal','kidney','hepatic'],
    question:'From the low-resolution abdominal CT, choose up to four slices to trace a pancreatic tumour. Use each returned contour area and extent to adaptively select the next plane; reconstruction is scored on interleaved slices held out from tracing.'
  },
  {
    title:'Quantify', metric:'Largest site & diameter accuracy',
    cases:['gland','renal','hepatic','caliper'],
    question:'Two pancreatic lesions are marked on this abdominal CT. Use up to four closer views across slices to identify which lesion reaches the longest axial diameter in physical millimetres, then report the winning label and both diameter endpoints on one slice.'
  },
  {
    title:'Corroborate', metric:'Cross-phase verification accuracy',
    cases:['contrast','second','first','paired'],
    question:'Compare two contrast-enhanced liver CT phases from the same patient. Using the reference phase on the right as context, spend up to two closer views on the target phase on the left to verify whether the projected finding holds or must be corrected.'
  },
  {
    title:'Associate', metric:'Identity matching SR10',
    cases:['baseline','close','distant','follow'],
    question:'Four lesions are labelled on the baseline CT on the left. Use up to four closer views on the follow-up scan on the right to track each lesion through anatomical landmarks and morphological change, returning one follow-up centre per label without swapping identities.'
  }
];

const taskNames=tasks.map(t=>t.title);
for(const el of document.querySelectorAll('[data-count]')){
  const key=el.dataset.count;
  const n=key==='tasks'?tasks.length:counts[key];
  el.textContent=n.toLocaleString('en-US');
}
for(const el of document.querySelectorAll('[data-task-names]')){
  el.textContent=new Intl.ListFormat('en-GB').format(taskNames);
}
