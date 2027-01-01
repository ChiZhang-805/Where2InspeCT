// Shared by the project page, download, leaderboard and case replay.
const counts = { train:2783, dev:702, test:10577, patients:4207, scans:4824 };

// The order of these tasks is also used by the leaderboard. Within each task,
// a stable scan key connects its question, images, reference and replay.
const tasks = [
  {
    title:'Find', metric:'Unmarked lesion micro F1',
    cases:['nodule','chest','clear','trio'],
    question:'Review both lungs on the chest CT. Use up to two closer views to check possible nodules across adjacent slices. Mark the centre of each distinct nodule once, or report none.'
  },
  {
    title:'Survey', metric:'Unmarked organ micro F1',
    cases:['organs','pancreas','kidney','survey'],
    question:'The circle marks a known liver lesion. Review both kidneys, the liver and the pancreas for lesions. You have four closer views to divide among them. Report one decision for each organ, counting the kidneys together.'
  },
  {
    title:'Verify', metric:'Candidate MCC',
    cases:['six','trio','clear','chest'],
    question:'A detector has flagged six sites on a chest CT. Review the marked candidates from A through F and spend up to four closer views on the uncertain ones. Keep each candidate that matches a nodule and reject the rest.'
  },
  {
    title:'Map', metric:'3D box IoU',
    cases:['renal','hepatic','pancreas','kidney'],
    question:'One kidney tumour is marked. Search both kidneys for separate foci, including those on distant slices. Give the two opposite corners of the smallest 3D box that contains all the tumour tissue.'
  },
  {
    title:'Handoff', metric:'Relative key image area',
    cases:['hepatic','kidney','renal','pancreas'],
    question:'Select one image to show a colleague the extent of liver disease. Add the areas of all liver tumours on each axial slice. Report the depth of the slice with the largest combined area.'
  },
  {
    title:'Rebuild', metric:'Held-out contour Dice',
    cases:['pancreas','renal','kidney','hepatic'],
    question:'Choose up to four slices for tracing a pancreatic tumour. Use the area and extent of each returned contour to choose the next slice. The reconstruction is scored on slices held back from tracing.'
  },
  {
    title:'Compare', metric:'Largest site and diameter accuracy',
    cases:['gland','renal','hepatic','caliper'],
    question:'Which of the two marked pancreatic lesions has the longest axial diameter? Check the slices around A and B. Report the winning label and mark both ends of the diameter on one slice.'
  },
  {
    title:'Phase', metric:'Target acquisition hit',
    cases:['contrast','second','first','paired'],
    question:'Use the second contrast phase on the right for context. On the first phase, choose a point inside a liver lesion. Verify the location on the first scan itself. The two phases may show different lesions.'
  },
  {
    title:'Link', metric:'Unlinked identity SR10',
    cases:['baseline','close','distant','follow'],
    question:'Match the four labelled lesions on the baseline CT to the follow-up scan. Use nearby anatomy to keep their identities distinct. Give one follow-up centre for each label in order, without reusing a lesion.'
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
