// Each conversation belongs to exactly one task. Only the CT and alias can be
// shared with a different task. The messages illustrate a review, not a model run.
const walkthroughs = {
  Discover: {
    nodule:['Lung nodule','Autonomous search and stopping',
      'Could you check my chest CT for any pulmonary nodules?',
      'I’ll inspect the suspected spot across adjacent slices, then sweep the opposite lung before deciding when to stop.',
      'Yes, the whole series is available.',
      ['review',0,.707],
      'I confirmed one distinct nodule and found no additional foci elsewhere. I’ll mark it once and stop here.'],
    chest:['Two nearby levels','Searching past the first finding',
      'There’s a spot on one slice. Should you stop once you confirm it?',
      'No. I’ll track how its centre moves across slices and check nearby levels for any separate focus.',
      ['review',0,.455],
      'There’s a second distinct nodule at a different depth and lateral position.',
      ['review',0,.406],
      'I’ll report both centres separately instead of stopping after the first.'],
    clear:['Negative screening CT','Avoiding false positives',
      'No initial mark was given on this scan. Could there still be a nodule?',
      'I’ll review both lungs with targeted views before deciding whether to place any mark.',
      ['review',0,.46],
      'Anything suspicious in the upper lobes?',
      ['review',0,.73],
      'No finding meets the criteria for a nodule. I’ll return an empty set rather than over-calling.'],
    trio:['Multifocal chest CT','Continuing search past one finding',
      'Once you find the central nodule, do you keep searching?',
      'Yes. I’ll verify the central lesion first, then allocate remaining views toward both ends of the lungs.',
      ['review',0,.588],
      'Are the other densities part of the same lesion?',
      ['review',0,.44],
      'No, two additional nodules sit at separate depths. I’ll include all three centres.']
  },
  Prioritize: {
    organs:['Abdominal triage','Allocating four views beyond liver',
      'The liver lesion is already documented on the referral.',
      'With four views left, which other organs need assessment?',
      'Both kidneys and the pancreas.',
      ['review',0,.62],
      'Prioritizing the kidneys revealed an undocumented renal lesion, while the pancreas appears clear. I’ll report one decision per organ.'],
    pancreas:['Pancreatic focus','Budgeted multi-organ check',
      'The pancreas was flagged on this abdominal CT.',
      'I’ll keep that finding noted and spend my remaining views checking both kidneys and the liver.',
      ['review',0,.4388],
      'Did any other organ show an abnormality?',
      'No additional lesions appeared in the kidneys or liver. Only the pancreas is positive.'],
    kidney:['Renal review','Checking contralateral and distant organs',
      'Could you check the rest of the abdomen under the four-view budget?',
      'I see the renal lesion. I’ll inspect the opposite kidney, then allocate views to the liver and pancreas.',
      ['review',0,.4264],
      'What did the liver and pancreas show?',
      'Both appeared negative on targeted views. I’ll mark only the kidneys as positive.'],
    survey:['Multi-organ disease','Completing the referral list',
      'Here is the scan with the liver lesion already noted.',
      'I’ll prioritize the kidneys next and keep budget for the pancreas.',
      ['review',0,.465],
      'Were there additional undocumented findings?',
      'Yes, both kidneys and the pancreas also have lesions. I’ll record all three as positive.']
  },
  Adjudicate: {
    six:['Six detector marks','Initial call and selective revision',
      'The detector flagged six sites from A through F. Are all six real nodules?',
      'After recording my initial calls, I’ll spend closer views on the uncertain pairs, especially C and F at similar depth.',
      ['review',0,.707],
      'Should both C and F be kept?',
      'No. Closer inspection confirms C as a nodule and rules out F, while the other four marks remain rejected.'],
    trio:['Overlapping depths','Correcting uncertain proposals',
      'Could you re-check the two detector flags near the same slice?',
      'I’ll compare C and E first. Despite similar depth, they sit far apart across the lung.',
      ['review',0,.71],
      'E is a true nodule while C is a false positive. Next I’ll re-check the mid-lung candidates.',
      ['review',0,.588],
      'B and D also match real nodules. I’ll keep B, D and E without overturning any valid call.'],
    clear:['All-negative alerts','Rejecting false detector flags',
      'If six sites were proposed, must at least one be kept?',
      'No. I can revise or reject all six if closer views show no true nodule.',
      ['review',0,.51],
      'Could you double-check candidate F near the lung base?',
      ['review',0,.838],
      'I verified F alongside the other uncertain marks. None represents a true nodule, so all six are rejected.'],
    chest:['Detector audit','Judging only the proposed sites',
      'Are all six marks equally reliable?',
      'I’ll submit an initial read, then spend my four views verifying the most ambiguous candidates.',
      ['review',0,.458],
      'Which marks survive adjudication?',
      'Only candidate B matches a true nodule; the other five proposals are rejected.']
  },
  Delineate: {
    renal:['Both kidneys','Tight 3D extent across depth',
      'Is the marked slice enough to define the full 3D review box?',
      'No, that mark is only one focus. I’ll inspect distant slices and the contralateral kidney to find all boundaries.',
      ['review',0,.574],
      'Will smaller satellite foci be included without over-boxing?',
      'I’ll extend the box just far enough across both sides and depth to cover every tumour voxel tightly.',
      ['result',0,.647]],
    hepatic:['Multifocal liver','Bridging separated foci in 3D',
      'Can one bounding box capture all liver foci?',
      'I’ll start near the main mass and spend views checking distant slices for smaller foci.',
      ['review',0,.39],
      'A separate focus sits near the lower end, so I’ll also verify the far boundary.',
      ['result',0,.88],
      'The tightest enclosing box spans more than half the scan depth.'],
    pancreas:['Pancreatic extent','Locating superior and inferior poles',
      'How far does the pancreatic mass extend along depth?',
      'I’ll inspect both sides of the marked slice to locate the first and last involved planes.',
      ['review',0,.3055],
      'Should the box cover the entire organ?',
      'No. I’ll fit it strictly to the outermost tumour boundaries along x, y and z.',
      ['result',0,.4277]],
    kidney:['Renal mass bounds','Checking margins beyond the widest plane',
      'The marked slice looks large. Does it set all six box faces?',
      'Not necessarily. I’ll inspect slices above and below to confirm the true outer edges.',
      ['review',0,.3382],
      'How far along depth does it continue?',
      ['result',0,.5931],
      'It runs from roughly 17% to 63% of scan depth. I’ll enclose that exact 3D range.']
  },
  Investigate: {
    renal:['Renal handoff','Reconciling referral claim with chart',
      'The referral notes a renal mass and says I have no chronic kidney disease.',
      'I see a large left renal mass on CT. Have you ever been told you have chronic kidney disease?',
      'Yes, my doctor diagnosed chronic kidney disease two years ago.',
      'Let me retrieve the preoperative lab chart and re-check the mass on CT before completing the handoff.',
      ['review',0,.6472],
      'The chart confirms reduced preoperative eGFR, refuting the referral statement. I’ll cite CT, patient history and lab record together.',
      ['result',0,.6472]],
    kidney:['Missing pre-op lab','Distinguishing missing record from normal',
      'My surgeon asked for a handoff on the right kidney lesion and my latest kidney blood test.',
      'I’ve confirmed the right-sided renal mass on CT. Do you recall having blood work done before surgery?',
      'I had routine tests at an outside clinic, but I don’t remember the exact number.',
      'I’ll query the record service for preoperative eGFR and inspect the lesion slices closely.',
      ['review',0,.4264],
      'No preoperative eGFR is logged in the chart. I’ll report the right-sided finding and explicitly mark the lab claim as unresolved rather than guessing.',
      ['result',0,.4264]],
    hepatic:['Prior biopsy check','Verifying side and pathology source',
      'A prior note says my liver lesion was already biopsied. Does this scan match?',
      'I’ll check the dominant hepatic mass on CT first. Do you remember when and where the biopsy was taken?',
      'It was a liver biopsy about six months ago, though I’m not sure which lobe.',
      'I’ll retrieve the pathology record and compare the lesion distribution across slices.',
      ['review',0,.7064],
      'The pathology report aligns with the right-lobe hepatic mass seen on CT. I’ll cite both the imaging slices and chart record.',
      ['result',0,.7064]],
    pancreas:['Smoking and history audit','Avoiding ungrounded assumptions',
      'The intake note states I have never smoked and lists a pancreatic mass.',
      'I see the pancreatic lesion on CT. Could you confirm whether you have ever smoked in the past?',
      'I actually smoked for fifteen years before quitting in my forties.',
      'I’ll verify the lesion margins on CT and check the chart for any prior labs before finalizing the handoff.',
      ['review',0,.4277],
      'The patient history refutes the never smoked statement. I’ll record the confirmed CT site and separate documented facts from missing chart fields.',
      ['result',0,.4277]]
  },
  Reconstruct: {
    pancreas:['Pancreas contours','Feedback-driven four-slice sampling',
      'Can you recover the 3D lesion shape from just four traced slices?',
      'I’ll sample one edge first, then use the returned area to step toward the centre.',
      ['trace',0],['trace',1],
      'The contour area tripled. I’ll place the third trace on the opposite side of the centre.',
      ['trace',2],
      'That slice stays wide, so I’ll spend the fourth trace near the far boundary.',
      ['trace',3]],
    renal:['Kidney contours','Adapting to a sharp area jump',
      'Which four slices will best reconstruct these renal foci?',
      'I’ll start where smaller foci first appear and inspect the returned contour summary.',
      ['trace',0],
      'The area is small here, so I’ll move toward the larger mass next.',
      ['trace',1],['trace',2],
      'Area remains substantial, so I’ll place the final trace near the far pole.',
      ['trace',3]],
    kidney:['Renal outline','Tracking boundary expansion and taper',
      'How do you adapt slice choices as the tumour widens?',
      'I’ll trace near one margin and compare its area with a deeper plane.',
      ['trace',0],['trace',1],
      'The cross-section is still growing, so I’ll step past the centre.',
      ['trace',2],['trace',3],
      'The fourth plane narrows again, giving balanced coverage for held-out reconstruction.'],
    hepatic:['Liver contours','Sampling separated tumour regions',
      'Can four slices span distant liver foci?',
      'I’ll begin at the smaller focus and use the feedback to budget the remaining three traces.',
      ['trace',0],['trace',1],
      'The next two traces capture the larger mass peak and its far edge.',
      ['trace',2],['trace',3],
      'The fixed reconstructor now evaluates Dice on the interleaved unsampled slices.']
  },
  Quantify: {
    gland:['Pancreatic lesions','Cross-slice diameter search',
      'Which of the two marked pancreatic lesions has the longest axial diameter?',
      'I’ll inspect slices around both A and B because the widest diameter often sits off the initial mark.',
      ['review',0,.484],
      'A peaks at 24.4 mm. Let me scroll through B to locate its true maximum plane.',
      ['result',0,.5088],
      'B reaches 47.0 mm in physical scale. I’ll report B with both endpoints on that slice.'],
    renal:['Renal measurements','Looking past an initial measurement',
      'One lesion measurement is already noted. Is it the largest?',
      'B measures 8.8 mm, but I need to inspect the remaining marked foci across depth.',
      ['review',0,.5736],
      'What about lesion E on the opposite side?',
      ['result',0,.6472],
      'E spans 112.0 mm across its widest axial slice, clearly the largest.'],
    hepatic:['Six liver sites','Comparing across distant slices',
      'Which of the six liver sites has the longest axial diameter?',
      'A measures 42.4 mm, while F lies on a distant slice that needs closer inspection.',
      ['review',0,.655],
      'Does the earlier measurement at D beat them?',
      'No. D spans 21.6 mm, whereas F reaches 87.4 mm and wins across all six sites.',
      ['result',0,.7258]],
    caliper:['Close measurements','Resolving a 1.1 mm margin',
      'These renal lesions look almost tied in size.',
      'A is 27.2 mm and B is 31.9 mm. I’ll check adjacent slices around C to find its peak plane.',
      ['review',0,.6577],
      'Where do the winning endpoints sit?',
      ['result',0,.6868],
      'C measures 33.0 mm, edging out B by 1.1 mm on physical spacing.']
  },
  Corroborate: {
    contrast:['First acquisition','Verifying across contrast phases',
      'I have two contrast-enhanced liver CT phases.',
      'I’ll use the second phase on the right for context, then inspect the first phase directly.',
      ['scan',0],
      'Can you just copy the same normalized coordinates over?',
      'No. Breathing and enhancement shifts can move the lesion, so I’ll verify and mark it directly on Phase 1.',
      ['result',0,.4793]],
    second:['Second acquisition','Checking visibility on target phase',
      'This is the initial liver acquisition.',
      'Let me open the second contrast phase to verify whether the projected finding holds there.',
      ['scan',1],
      'I’ll compare surrounding hepatic landmarks before confirming or correcting the site.',
      ['result',1,.3308],
      'The lesion is clearly corroborated on Phase 2 about a third of the way through the scan.'],
    first:['Paired liver CT','Accounting for slice-count shift',
      'Here is the second phase. Do you need the first series as well?',
      'Yes. Phase 1 is the target acquisition to verify.',
      ['scan',0],
      'Do the slice numbers match one-to-one?',
      'Phase 1 has 84 slices versus 82 in Phase 2, so I’ll inspect Phase 1 directly before placing the verified point.',
      ['result',0,.5059]],
    paired:['Contrast verification','Confirming target-phase evidence',
      'I sent the first liver phase. Is that enough on its own?',
      'It guides where to look, but I must corroborate the lesion on the second acquisition itself.',
      ['scan',1],
      'What if enhancement makes the borders differ?',
      'I’ll verify the visible lesion directly in Phase 2 and place the point inside its target boundary.',
      ['result',1,.514]]
  },
  Associate: {
    baseline:['Follow-up CT','Tracking four lesion identities',
      'The baseline CT has four labelled lesions from A through D.',
      'Let me inspect the follow-up scan to match each identity without swapping.',
      ['scan',1],
      'I’ve anchored A first and will inspect the level of B next.',
      ['result',1,.385],
      'How will you keep the last two identities distinct?',
      'By checking nearby vascular and parenchymal landmarks before assigning each unique follow-up centre.',
      ['result',1,.475]],
    close:['Adjacent lesions','Disambiguating a tight cluster',
      'Lesions A, B and C sit very close together on baseline.',
      'I’ll open the follow-up series and check their relative spacing across slices.',
      ['scan',1],
      'Do they all appear on the same preview plane?',
      'Their depths are close, so I’ll use in-plane anatomical relations to keep all three identities separate.',
      ['result',1,.694]],
    distant:['Distant follow-up','Tracking beyond the main cluster',
      'Three lesions cluster near one end of the scan.',
      'Let me inspect the full follow-up series so I don’t overlook the distant lesion.',
      ['scan',1],
      'I matched A, C and D in the cluster; now I’ll inspect the opposite end for B.',
      ['result',1,.0941],
      'B is confirmed separately. I’ll return all four follow-up centres in label order.'],
    follow:['Repeat examination','Separating A from D over time',
      'Here is the baseline study with four marked lesions.',
      'I’ll examine the follow-up scan closely because A and D start at nearly the same depth.',
      ['scan',1],
      'Are they still easy to confuse on follow-up?',
      'They remain on a similar slice, but their lateral positions relative to surrounding anatomy separate them cleanly.',
      ['result',1,.4897],
      'I’ll lock A and D without swapping and match B and C at their own depths.']
  }
};

// Spoken messages and image requests have independent timing.
const speakers = {
  Discover:    {nodule:'pdpd',chest:'pddd',clear:'pdpd',trio:'pdpd'},
  Prioritize:  {organs:'pdpd',pancreas:'pdpd',kidney:'pdpd',survey:'pdpd'},
  Adjudicate:  {six:'pdpd',trio:'pddd',clear:'pdpd',chest:'pdpd'},
  Delineate:   {renal:'pdpd',hepatic:'pddd',pancreas:'pdpd',kidney:'pdpd'},
  Investigate: {renal:'pdpdd',kidney:'pdpdd',hepatic:'pdpdd',pancreas:'pdpdd'},
  Reconstruct: {pancreas:'pddd',renal:'pddd',kidney:'pddd',hepatic:'pddd'},
  Quantify:    {gland:'pddd',renal:'pdpd',hepatic:'pdpd',caliper:'pdpd'},
  Corroborate: {contrast:'pdpd',second:'pddd',first:'pdpd',paired:'pdpd'},
  Associate:   {baseline:'pddpd',close:'pdpd',distant:'pddd',follow:'pdpdd'}
};
const local=Array.isArray(window.localCases);
function taskIndex(){
  if(local)return null;
  const param=new URLSearchParams(location.search).get('task');
  const legacy=location.hash.match(/^#t([1-9])$/);
  // Older bookmarks used a task fragment without a case key.
  const n=param??legacy?.[1]??'1';
  if(!/^[1-9]$/.test(n)||!tasks[Number(n)-1]){
    location.replace('./#tasks');
    throw new Error('Unknown task');
  }
  return Number(n);
}
const taskId=taskIndex();
const group=local?null:tasks[taskId-1];

function replay(key,index){
  const task=group.title;
  const src=scans[key], study=example(group,key);
  const [name,preview,...script]=walkthroughs[task][key];
  const lines=[['scan',task==='Corroborate'?1-src.phase.destination:0]];
  if(study.views.length===1)lines.push(['volume']);
  let spoken=0;
  for(const entry of script){
    if(typeof entry==='string'){
      const who=speakers[task][key][spoken++];
      if(!who)throw new Error('Missing speaker for '+key);
      lines.push([who==='d'?'doctor':'patient',entry]);
    }else{
      const [kind,i,z]=entry;
      if(kind==='trace'){
        const trace=study.contours[i];
        lines.push(['trace',0,nearest(study.views[0],trace.depth),trace]);
      }else if(kind==='scan')lines.push(entry);
      else lines.push([kind==='result'?'result':'detail',i,nearest(study.views[i],z)]);
    }
  }
  const labels=study.labels;
  const field=task==='Discover'||task==='Adjudicate'?'Chest CT':task==='Associate'?'Follow-up CT':
    task==='Corroborate'?'Dual-phase liver CT':'Abdominal CT';
  const notes=[['Task','T'+taskId+' · '+task]];
  if(labels)notes.push(['Series',labels.join(' / ')]);
  if(task==='Corroborate')notes.push(['Requested series',labels[src.phase.destination]]);
  if(task==='Prioritize')notes.push(['Review','Kidneys, liver and pancreas']);
  if(task==='Adjudicate')notes.push(['Candidate sites','A through F']);
  if(['Delineate','Reconstruct'].includes(task))notes.push(['Target organ',src.extent.organ]);
  if(task==='Investigate'){
    notes.push(['Tools','ask 2, retrieve 1, inspect 5']);
    notes.push(['Focus','CT review, patient inquiry and records']);
  }
  if(task==='Quantify')notes.push(['Marked lesions',String(src.compare.marks.length)]);
  if(task==='Associate')notes.push(['Baseline sites',String(src.link.marks.length)]);
  const profile={study:field,purpose:preview,sections:[['Image review',notes]]};
  return {id:index+1,key,name,preview,lines,study,profile,code:src.code};
}
const cases=local?window.localCases:group.cases.map(replay);
const caseHash=c=>local?'t'+c.id:c.key;
const selectCase=id=>{
  const target=cases.find(c=>c.id===id);
  if(target)location.hash=caseHash(target);
};
if(!local){
  const scope=document.querySelector('#scope');
  scope.hidden=false;
  const label=document.querySelector('#taskTitle');
  label.textContent='T'+taskId+' · '+group.title;
  label.href='./#t'+taskId;
  const jump=(selector,id)=>{
    const link=document.querySelector(selector);
    link.href='chat.html?task='+id;
    link.title='T'+id+' · '+tasks[id-1].title;
    link.setAttribute('aria-label',link.title);
  };
  jump('#previousTask',taskId>1?taskId-1:tasks.length);
  jump('#nextTask',taskId<tasks.length?taskId+1:1);
}

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

// Compact, original portrait icons. Their appearance is illustrative.
function portrait(id) {
  const position=Math.max(0,cases.findIndex(c=>c.id===id));
  const idx=local?position:Number(cases[position].code.slice(1))-1;
  const n = idx%6;
  const doc = id === 0;
  const bg = doc ? '#7dc9ed' : ['#ffe2b1','#b8e6dd','#dcdbfc','#ffcfbf','#c9e0f5','#e1e9c4','#c7dcff','#ffe0eb','#bfe3f1','#f9e2c9','#caead0'][idx%11];
  const ink='#263348', hair=doc?'#fafbff':['#57433d','#443846','#8d6350','#352f3d','#804d3d','#d2d9e3'][n];
  const skin=doc?'#ffe2cb':['#ffdcc4','#f4c5a0','#ffe2ca','#af785c','#e7bb9a','#ffdfc2'][n];
  const long = !doc && (window.localCases?cases[idx].profile.sex?.startsWith('Female')||idx===8:n===1||n===4);
  const specs = doc||idx===2||idx===5||idx===7||idx===10;
  const coat = doc ?
    '<path fill="#fff" d="M10 80q1-21 22-23h16q20 2 22 23"/><path fill="#73b1dd" d="M30 58l10 22 10-22"/><path fill="#304569" d="M36 62h8l-2 6 2 10h-8l2-10Z"/><path fill="#fff" d="M30 57l-6 9 7 2-2 5 8 7m13-23 6 9-7 2 2 5-8 7"/><path fill="#4b8cbb" d="M52 67l16-2 1 15H53Z"/>' :
    '<path fill="#e6f7ff" d="M11 80q2-21 22-22h14q20 1 22 22"/><path stroke="#77b3da" stroke-width="3" d="M19 72v8m7-14v14m7-10v10m14-10v10m7-14v14m7-8v8"/><path fill="#a3d2ec" d="M32 57q8 10 16 0l5 4-13 11-13-11Z"/>';
  const fringe=doc?
    'M17 37C5 8 35 7 40 5l-2 5Q64 2 65 29l-3 11-6-17Q36 30 26 17L20 35Z':
    long?'M16 41Q7 8 39 7 68 5 64 42L58 35 53 23Q44 30 27 28l7-8-13 13-1 9Z':
    n===3?'M17 35Q8 28 15 21Q10 12 22 12Q24 2 36 8Q44 0 52 9Q66 6 63 20Q71 24 62 38L56 27Q50 30 44 23Q33 29 27 24L21 35Z':
    'M17 39Q5 23 21 13L16 8Q29 10 38 5l-1 5Q62 2 64 28L61 39 56 24Q47 28 33 23L22 29 20 39Z';
  return `<svg class="portrait" viewBox="0 0 80 80" role="img" aria-label="${doc?'Doctor':'Patient'}">
    <rect width="80" height="80" fill="${bg}"/>
    <g stroke="${ink}" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round">
    ${long?'<path fill="'+hair+'" d="M16 26L9 60q32 9 62 0l-8-33Z"/>':''}
    ${coat}
    <path fill="${skin}" d="M33 54v6q7 10 14 0v-7"/>
    <path fill="${skin}" d="M18 34Q10 31 14 42q1 4 6 4 4 15 20 15t20-15q9-1 7-10-1-4-5-2V23Q39-1 18 24Z"/>
    <path fill="${hair}" d="${fringe}"/>
    ${doc?'<path fill="none" stroke="#96a3b9" d="M30 13q8 9 22 6m-9-5q6-3 12 1M20 17l-2 6"/>':''}
    <path fill="none" d="M25 32q4-3 8-1m14 0q4-2 8 1"/>
    <path fill="none" stroke-width="2.7" d="${doc?'M26 41q4-7 8 0m12 0q4-7 8 0':'M30 38v3m20-3v3'}"/>
    <path d="M36 50q4 4 8 0" fill="none"/>
    <path stroke="#e88f7a" stroke-width="2.7" opacity=".61" d="M23 46h5m24 0h5"/>
    ${specs?'<g fill="none" stroke-width="2.6"><rect x="20" y="34" width="18" height="11" rx="4"/><rect x="42" y="34" width="18" height="11" rx="4"/><path d="M38 38h4M20 37l-4-2m44 2 4-2"/></g>':''}
    ${doc?'<path fill="white" stroke-width="1.5" d="M40 47Q32 45 30 52q6 0 10-2 4 2 10 2-2-7-10-5Z"/>':''}
    </g></svg>`;
}
const rail=$('#list'), feed=$('#feed'), modal=$('dialog');
let active, item, photo, step, timer, motion, paused, remaining=0, due=0, album, rotation=0, stamp=0;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tick = () => performance.now();
const localTime = () => new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hourCycle:'h23',numberingSystem:'latn'}).format(new Date());
const drafts=new Map();
let openedAt;

const desk=$('#desk'), record=$('#record'), notes=$('#notes'), menu=$('#context');
const narrow=matchMedia('(max-width:1030px)');
const reading=()=>desk.classList.contains('reading');
const code=c=>c.code||'P'+String(c.id).padStart(3,'0');
let origin, pendingRecord, previousFocus;
$('.me').innerHTML=portrait(0);
$('#send').onclick=()=>$('textarea').focus();
function note(parent,tag,text){
  const el=document.createElement(tag);
  el.textContent=text;
  parent.append(el);
  return el;
}
function fields(parent,rows){
  const list=note(parent,'dl','');
  for(const [label,value] of rows){
    note(list,'dt',label);
    note(list,'dd',value);
  }
}
function drawRecord(){
  const info=active.profile;
  notes.replaceChildren();
  const identity=note(notes,'div','');
  identity.className='identity';
  const details=[['Patient ID',code(active)],['Study',info.study]];
  if(info.age)details.push(['Age',String(info.age).replace(/^(\d+) at .+$/,'$1')]);
  if(info.sex)details.push(['Sex',info.sex.replace(/\.$/,'')]);
  fields(identity,details);
  identity.insertAdjacentHTML('beforeend',portrait(active.id));
  fields(notes,[['Indication',info.purpose]]);
  for(const [heading,rows] of info.sections){
    if(!rows.length)continue;
    note(notes,'h3',heading);
    fields(notes,rows);
  }
  note(notes,'h3','Imaging');
  note(notes,'div','').id='series';
  drawSeries();
  notes.scrollTop=0;
}
function drawSeries(){
  const series=$('#series');
  if(!series||!photo?.naturalWidth||!photo.complete)return;
  series.replaceChildren();
  item.views.forEach((v,i)=>{
    const label=item.labels?.[i]||'CT';
    const row=note(series,'div','');
    row.className='strip';
    row.setAttribute('role','group');
    row.setAttribute('aria-label',label);
    v.depth.forEach((_,slice)=>{
      const button=note(row,'button','');
      button.setAttribute('aria-label',label+' slice '+(slice+1));
      const tile=note(button,'canvas','');
      tile.width=tile.height=240;
      layer(tile,i,slice);
      button.onclick=()=>openStack(i,slice,true);
    });
    // Native swipes and horizontal trackpads already scroll in the right direction.
    row.addEventListener('wheel',e=>{
      if(e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;
      const distance=e.deltaMode===1?e.deltaY*18:e.deltaMode===2?e.deltaY*row.clientWidth:e.deltaY;
      const end=row.scrollWidth-row.clientWidth;
      if((distance<0&&row.scrollLeft<=1)||(distance>0&&row.scrollLeft>=end-1))return;
      e.preventDefault();
      // A single coarse wheel event advances at most one frame.
      const stride=row.children[1].offsetLeft-row.children[0].offsetLeft;
      row.scrollLeft+=Math.sign(distance)*Math.min(Math.abs(distance),stride);
    },{passive:false});
  });
}
function sheetMode(){
  $('main').inert=reading()&&narrow.matches;
  if($('main').inert)record.setAttribute('role','dialog');
  else record.removeAttribute('role');
}
narrow.onchange=sheetMode;
function showRecord(){
  desk.classList.add('reading');
  record.inert=false;
  $('#openRecord').setAttribute('aria-expanded','true');
  drawRecord();
  sheetMode();
  $('#dismiss').focus({preventScroll:true});
}
function closeRecord(){
  desk.classList.remove('reading');
  record.inert=true;
  $('#openRecord').setAttribute('aria-expanded','false');
  sheetMode();
  const back=previousFocus?.getClientRects().length?previousFocus:$('#openRecord');
  back.focus({preventScroll:true});
  previousFocus=null;
}
$('#dismiss').onclick=$('#shade').onclick=closeRecord;
$('#openRecord').onclick=()=>{
  if(reading())closeRecord();
  else{previousFocus=$('#openRecord');showRecord()}
};
function hideMenu(restore=false){
  if(menu.hidden)return;
  menu.hidden=true;
  origin.removeAttribute('aria-expanded');
  if(restore)origin.focus({preventScroll:true});
}
function openMenu(button,x,y){
  hideMenu();
  origin=button;
  origin.setAttribute('aria-expanded','true');
  menu.hidden=false;
  menu.style.left=Math.max(6,Math.min(x,innerWidth-menu.offsetWidth-6))+'px';
  menu.style.top=Math.max(6,Math.min(y,innerHeight-menu.offsetHeight-6))+'px';
  menu.firstElementChild.focus({preventScroll:true});
}
menu.firstElementChild.onclick=()=>{
  const id=+origin.dataset.id;
  previousFocus=origin;
  hideMenu();
  $('main').classList.remove('show');
  if(active.id===id)showRecord();
  else{pendingRecord=id;selectCase(id)}
};
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))hideMenu()});
document.addEventListener('focusin',e=>{if(!menu.contains(e.target))hideMenu()});
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='Escape'){
    if(!menu.hidden)hideMenu(true);
    else if(reading())closeRecord();
  }
  if(e.key==='Tab'&&$('main').inert){
    const controls=record.querySelectorAll('button');
    if(e.shiftKey&&document.activeElement===controls[0]){e.preventDefault();controls[controls.length-1].focus()}
    else if(!e.shiftKey&&document.activeElement===controls[controls.length-1]){e.preventDefault();controls[0].focus()}
  }
});
window.addEventListener('resize',()=>hideMenu());
$('aside').addEventListener('scroll',()=>hideMenu());


for (const c of cases) {
  const button = document.createElement('button');
  button.dataset.id = c.id;
  button.dataset.search = [code(c), local?c.code:group.title, c.name, c.preview].join(' ').toLowerCase();
  button.innerHTML = portrait(c.id)+`<div class="contact"><strong>${c.name}</strong><small>${c.preview}</small></div>`;
  button.setAttribute('aria-haspopup','menu');
  button.setAttribute('aria-controls','context');
  button.oncontextmenu=e=>{
    e.preventDefault();
    const rect=button.getBoundingClientRect();
    openMenu(button,e.clientX||rect.left+44,e.clientY||rect.top+32);
  };
  button.onkeydown=e=>{
    if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){
      e.preventDefault();
      const rect=button.getBoundingClientRect();
      openMenu(button,rect.left+44,rect.top+32);
    }
  };
  button.onclick = () => {
    $('main').classList.remove('show');
    if(reading())previousFocus=button;
    if(active===c){
      if($('#restart').disabled)return;
      if(paused)toggle();
      else if(step>=sequence().length)start();
      return;
    }
    selectCase(c.id);
  };
  rail.append(button);
}

const search=$('input');
search.oninput=()=>{
  const s=search.value.trim().toLowerCase();
  for(const b of rail.children) b.hidden=!b.dataset.search.includes(s);
  $('#empty').hidden=!!rail.querySelector('button:not([hidden])');
};
$('.chats').onclick=()=>search.focus();
$('#mobile').onclick=()=>{
  $('main').classList.add('show');
  if (!paused && step<sequence().length) toggle();
  search.value='';search.oninput();
};
const sequence=()=>[...active.lines,['answer',item.answer]];
function updateControl() {
  const ended=step>=sequence().length;
  const button=$('#toggle');
  button.hidden=ended;
  button.innerHTML=icon(paused?'play':'pause');
  button.title=paused?'Resume':'Pause';
  button.setAttribute('aria-label',button.title);
}

function layer(canvas, scan, slice, overlay){
  const size=canvas.width;
  const view=item.views[scan];
  // Keep the actual CT field of view; reuse the given marks from the task viewer.
  const shown=overlay?.outline?{...item,contours:[overlay]}:item;
  drawSlice(canvas,photo,shown,scan,slice,Math.min(size,size*view.aspect),!!overlay);
  canvas.removeAttribute('aria-valuenow');
}
function openStack(scan,slice,fromRecord=false,overlay=null) {
  modal.classList.toggle('from-record',fromRecord);
  album={scan,slice,resume:!paused,fromRecord,overlay};
  if(album.resume) toggle();
  modal.showModal();changeSlice(0);
}
function changeSlice(delta) {
  const v=item.views[album.scan];
  album.slice=album.fromRecord
    ? Math.min(v.depth.length-1,Math.max(0,album.slice+delta))
    : (album.slice+v.depth.length+delta)%v.depth.length;
  const label=item.labels?.[album.scan]||'CT';
  $('#count').textContent=label+'  ·  '+(album.slice+1)+' / '+v.depth.length;
  layer($('dialog canvas'),album.scan,album.slice,album.overlay);
  if(album.fromRecord){
    const row=$('#series').children[album.scan];
    row.children[album.slice].scrollIntoView({block:'nearest',inline:'nearest'});
  }
}
$('#back').onclick=()=>changeSlice(-1);
$('#forward').onclick=()=>changeSlice(1);
modal.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();changeSlice(e.key==='ArrowRight'?1:-1);
  }
};
let lastWheel=0;
modal.addEventListener('wheel',e=>{
  if(!album?.fromRecord||e.ctrlKey)return;
  e.preventDefault();
  const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(!delta||tick()-lastWheel<95)return;
  lastWheel=tick();
  changeSlice(Math.sign(delta));
},{passive:false});
let startX;
$('dialog canvas').onpointerdown=e=>{startX=e.clientX;e.target.setPointerCapture(e.pointerId)};
$('dialog canvas').onpointerup=e=>{
  const dx=e.clientX-startX;
  if(Math.abs(dx)>22)changeSlice(dx<0?1:-1);
};
modal.onclose=()=>{if(album?.resume && paused) toggle();album=null;};

function media(kind,scan,plane,trace) {
  const is3D=kind==='volume',detail=kind==='detail'||kind==='result'||kind==='trace';
  const frame=document.createElement(is3D?'div':'button');
  frame.className=is3D?'volume':'film';
  const c=document.createElement('canvas');
  c.width=c.height=is3D?384:288;
  const badge=document.createElement('span');badge.className='badge';
  frame.append(c,badge);
  if(is3D){
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label','Rotating CT projection');
    const side=item.views[0].tile||192, offset=(item.views[0].tile||288)*3;
    const render=()=>c.getContext('2d').drawImage(photo,rotation%4*side,offset+Math.floor(rotation/4)*side,side,side,0,0,384,384);
    render();
    clearInterval(motion);
    if(!reduced.matches)motion=setInterval(()=>{
      if(paused||document.hidden||modal.open||!c.isConnected)return;
      rotation=(rotation+1)%12;render();
    },350);
    badge.innerHTML=icon('box')+'3D';
  } else {
    const index=plane??item.views[scan].start;
    const label=item.labels?.[scan]||'CT';
    frame.setAttribute('aria-label','Open '+label+' slices');
    const overlay=trace||kind==='result';
    layer(c,scan,index,overlay);
    badge.innerHTML=icon('stack')+(detail?'Review':(item.labels?label+' · ':'')+item.views[scan].depth.length);
    if(trace)badge.textContent='z '+trace.depth.toFixed(4)+' · '+trace.area.toFixed(1)+' mm²';
    frame.onclick=()=>openStack(scan,index,false,overlay);
  }
  return frame;
}
function deliver(){
  const lines=sequence();
  if(step>=lines.length || paused)return;
  const [kind,body,plane,trace]=lines[step++];
  const doctor=['detail','doctor','answer','result','trace'].includes(kind);
  const row=document.createElement('div');
  row.className='msg'+(doctor?' doctor':'');
  row.innerHTML=portrait(doctor?0:active.id);
  if(['volume','scan','detail','result','trace'].includes(kind))row.append(media(kind,body,plane,trace));
  else{
    const text=document.createElement('div');text.className='bubble';
    text.textContent=kind==='answer'?(item.answerLabel||'Answer')+' · '+body:body;row.append(text);
  }
  const follow=feed.scrollHeight-feed.scrollTop-feed.clientHeight<72;
  feed.append(row);
  if(follow)feed.scrollTo({top:feed.scrollHeight,behavior:reduced.matches?'instant':'smooth'});
  updateControl();
  if(step<lines.length)plan(readTime(kind,body,lines[step][0]));
}

// A reader needs time to open the stack, review a projection and compose a reply.
function readTime(kind, body, next) {
  const reading = next==='doctor' || next==='detail';
  if (kind==='scan') return reading ? 7800 : 5500;
  if (kind==='volume') return 6800;
  if (['detail','trace','result'].includes(kind)) return 7200;
  const count=body.trim().split(/\s+/).length;
  const pauses=(body.match(/[,.;?!]/g)||[]).length;
  const text=1850+count*305+pauses*240;
  return Math.max(3300,Math.min(10800,text)) + (next==='detail'?1600:0);
}
function freeze() {
  if(timer)remaining=Math.max(0,due-tick());
  clearTimeout(timer);timer=null;
}
function resume() {
  if(!timer&&!paused&&!document.hidden&&photo?.naturalWidth&&step<sequence().length)
    plan(Math.max(remaining,1400));
}
function plan(delay) {
  remaining=delay;due=tick()+delay;
  clearTimeout(timer);timer=null;
  if(!paused&&!document.hidden)
    timer=setTimeout(()=>{timer=null;deliver()},delay);
}
function toggle(){
  paused=!paused;
  if(paused)freeze();
  else resume();
  updateControl();
}
function start(){
  freeze();clearInterval(motion);
  paused=false;step=0;rotation=0;
  feed.replaceChildren();
  const p=document.createElement('div');
  p.className='stamp';p.textContent=openedAt;
  feed.append(p);feed.scrollTop=0;
  deliver();
}
async function loadCase(){
  const requested=location.hash.slice(1);
  const turn=++stamp;
  const box=$('textarea');
  if(active)drafts.set(active.id,box.value);
  active=cases.find(c=>caseHash(c)===requested)||cases[0];
  if(!local && (requested!==active.key||!location.search))
    history.replaceState(null,'','?task='+taskId+'#'+active.key);
  openedAt=localTime();
  box.value=drafts.get(active.id)||'';
  freeze();clearInterval(motion);
  if(modal.open){album=null;modal.close()}
  hideMenu();
  item=active.study;
  $('main').classList.remove('show');
  $('h1').textContent=(local?'':'T'+taskId+' · ')+active.name;
  document.title=active.name+(local?'':' · '+group.title)+' · Where2InspeCT';
  if(!local)$('#leave').href='./#t'+taskId;
  else $('#leave').href=$('nav a').href;
  for(const b of rail.children)b.setAttribute('aria-current',String(+b.dataset.id===active.id));
  step=0;paused=false;
  feed.replaceChildren();
  $('#toggle').disabled=$('#restart').disabled=true;
  photo=new Image();photo.src='ct/'+(local?active.id+'.jpg':item.file);
  if(pendingRecord===active.id)showRecord();
  else if(reading())drawRecord();
  pendingRecord=null;
  try{await photo.decode()}catch{
    if(turn===stamp)feed.textContent='Unable to display this CT. Please reload the page.';
    return;
  }
  if(turn!==stamp)return;
  if(reading())drawSeries();
  $('#toggle').disabled=$('#restart').disabled=false;
  start();
}
$('#toggle').onclick=toggle;
$('#restart').onclick=start;
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze();else resume()});
window.addEventListener('hashchange',loadCase);
window.addEventListener('pagehide',()=>{drafts.clear();$('textarea').value='';});
loadCase();
