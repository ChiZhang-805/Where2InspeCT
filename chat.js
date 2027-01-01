// Each conversation belongs to exactly one task. Only the CT and alias can be
// shared with a different task. The messages illustrate a review, not a model run.
const walkthroughs = {
  Find: {
    nodule:['Lung nodule','Checking adjacent slices',
      'Could you look at the spot on my chest scan?',
      'Do you have the slices on either side of it?',
      'Yes, I sent the whole series.',
      ['review',0,.707],
      'I can follow the spot across several slices. I’ll mark it once and finish checking the other lung.'],
    chest:['Two nearby levels','Separating adjacent findings',
      'There’s a mark on one slice. Does it extend to the next one?',
      'I’ll check how its centre moves through the stack.',
      ['review',0,.455],
      'There’s a second focus at a different depth. Its centre is also farther across the image.',
      ['review',0,.406],
      'I’ll report the two centres separately.'],
    clear:['Screening CT','A search without an initial mark',
      'No one marked a spot on the scan. Can you still check it?',
      'Yes. I’ll review both lungs before deciding whether to place a mark.',
      ['review',0,.46],
      'Would you mark anything in the upper part?',
      ['review',0,.73],
      'I don’t find a nodule that meets the criteria for a mark.'],
    trio:['Chest series','Following the search past one finding',
      'Could you look beyond the middle of the scan?',
      'I’ll start with the middle finding, then work towards each end.',
      ['review',0,.588],
      'Are the other spots part of the same one?',
      ['review',0,.44],
      'The other two have separate centres at different depths. I’ll include all three.']
  },
  Survey: {
    organs:['Abdominal review','Looking beyond a liver finding',
      'The spot in my liver is already marked.',
      'Which other organs were on the request?',
      'Both kidneys and the pancreas.',
      ['review',0,.62],
      'I found a kidney lesion as well. I’ll record one decision for the kidneys together and another for the pancreas.'],
    pancreas:['Pancreatic finding','Checking the other organs',
      'The pancreas was highlighted on this image.',
      'I’ll keep that finding on the list and check both kidneys before moving to the liver.',
      ['review',0,.4388],
      'Did you find anything in either of those?',
      'Only the pancreas has a finding to report in this series.'],
    kidney:['Kidney review','One decision for both sides',
      'Could you double-check the rest of this abdominal CT?',
      'I see the kidney finding. I’ll check the opposite side as well.',
      ['review',0,.4264],
      'What about the liver and pancreas?',
      'I checked each separately. I’ll mark just the kidney entry as positive.'],
    survey:['Three organs','Completing the referral list',
      'Here is the scan with the liver finding circled.',
      'I’ll check the kidneys next and keep the pancreas on the list.',
      ['review',0,.465],
      'Were there any other findings?',
      'Yes. I’ll record a finding for each of the three organs.']
  },
  Verify: {
    six:['Chest review','Six marks from a detector',
      'The software circled six spots. Are all of them nodules?',
      'I’ll check each mark against the adjacent slices. C and F are at similar depths.',
      ['review',0,.707],
      'Does that mean they’re the same spot?',
      'Their positions differ. C matches the nodule, while F misses it. I’ll reject the other four marks too.'],
    trio:['Overlapping levels','Two flags at a similar depth',
      'Could you check the two flags near the same slice?',
      'I’ll compare C and E first. They’re far apart across the image.',
      ['review',0,.71],
      'E matches a nodule. C does not. Let me check the marks closer to the middle.',
      ['review',0,.588],
      'B and D also match separate nodules. I’ll keep those two along with E.'],
    clear:['Six alerts','Testing every candidate',
      'Do the six alerts mean you have to pick one?',
      'No. I can reject all six if none matches a nodule.',
      ['review',0,.51],
      'Could you also check the one near the end?',
      ['review',0,.838],
      'I checked F and the other five. None of these candidates matches a reference nodule.'],
    chest:['Candidate list','Checking the detector’s coverage',
      'Is every finding on the scan in this list?',
      'The list contains six proposed sites. I’ll judge each one at its own location.',
      ['review',0,.458],
      'What about a nodule away from these marks?',
      'I would record it in a full search. Of these six candidates, only B matches.']
  },
  Map: {
    renal:['Both kidneys','Fitting one review volume',
      'Is the circle enough to show the whole area?',
      'It gives me one starting point. I’ll check the other kidney and the slices beyond the mark.',
      ['review',0,.574],
      'Would the smaller spots be left out?',
      'I’ll extend the box across both sides and through the full depth of the marked tissue.',
      ['result',0,.647]],
    hepatic:['Liver extent','Including separated foci',
      'Could one box include all the liver findings?',
      'I’ll start at the largest focus and look for smaller ones farther away.',
      ['review',0,.39],
      'There’s a separate focus near this end. I’ll also check the far boundary.',
      ['result',0,.88],
      'The box needs to span more than half the scan depth.'],
    pancreas:['Pancreatic extent','Checking both ends of a lesion',
      'Can you show how far the pancreatic finding extends?',
      'I’ll check both sides of the marked slice to find the first and last involved planes.',
      ['review',0,.3055],
      'Will the box be as wide as the entire pancreas?',
      'I’ll use the outermost tumour points along each axis.',
      ['result',0,.4277]],
    kidney:['Renal volume','Checking the edge of the box',
      'The marked slice shows a large area. Is that enough to set the edges?',
      'The widest point can be on a different slice. I’ll check the outline above and below.',
      ['review',0,.3382],
      'Does it continue much farther?',
      ['result',0,.5931],
      'It extends from about 17% to 63% of the scan depth. I’ll include that entire range.']
  },
  Handoff: {
    hepatic:['Liver review','Selecting a single image',
      'I can bring one image to my next visit. Which one should I use?',
      'I’ll look for the slice with the greatest combined area across the liver findings.',
      ['review',0,.5838],
      'Is it the slice through the marked point?',
      'The combined area peaks a few slices away. I’ll select that image.',
      ['result',0,.7064]],
    kidney:['Renal handoff','A broad central section',
      'Could you choose one slice for the kidney review?',
      'I’ll compare the area near the centre with the sections on either side.',
      ['review',0,.3382],
      'The section gets wider and then narrows. The peak is near 43% of the way through the scan.',
      ['result',0,.4264]],
    renal:['Kidney findings','Adding separate areas',
      'There are several spots. Which slice shows the most?',
      'I’ll add the tumour areas on each slice across both kidneys.',
      ['review',0,.7085],
      'Is this the one you would send?',
      'A slightly earlier slice has a larger combined area. I’ll send that one.',
      ['result',0,.6472]],
    pancreas:['Pancreas review','Comparing neighbouring sections',
      'Can you pick just one pancreatic image?',
      'I’ll check the planes on either side of the centre of the finding.',
      ['review',0,.3944],
      'These sections look close in size. How do you decide?',
      'I’ll choose the section with the greatest traced area, at a depth of 0.4277.',
      ['result',0,.4277]]
  },
  Rebuild: {
    pancreas:['Pancreas contours','Four traces across one lesion',
      'Can you estimate the full shape from just a few outlines?',
      'I’ll check one end first, then move towards the middle.',
      ['trace',0],['trace',1],
      'The area has tripled. I’ll trace the other side of the centre.',
      ['trace',2],
      'That section is almost as wide. I’ll save the last trace for the far edge.',
      ['trace',3]],
    renal:['Kidney contours','A sharp increase in area',
      'Which four slices would help you trace the kidney findings?',
      'I’ll start where several small regions are visible.',
      ['trace',0],
      'I’ll take the next outline closer to the large focus.',
      ['trace',1],['trace',2],
      'The area is still substantial. I’ll use the remaining trace near the other end.',
      ['trace',3]],
    kidney:['Renal outline','Following the change in shape',
      'How can you tell where the mass starts to widen?',
      'I’ll take a section near the edge and compare it with one farther in.',
      ['trace',0],['trace',1],
      'The area is increasing. Let’s follow it past the centre.',
      ['trace',2],['trace',3],
      'The fourth section narrows again. I’ll reconstruct between these planes.'],
    hepatic:['Liver contours','Sampling distant regions',
      'Will four slices cover the separate liver spots?',
      'I’ll spread them across the scan, starting at the smaller focus.',
      ['trace',0],['trace',1],
      'The next two should include the larger area and its far edge.',
      ['trace',2],['trace',3],
      'I’ll check how well that reconstruction fits the slices we left out.']
  },
  Compare: {
    gland:['Pancreatic lesions','Comparing two diameters',
      'Which of the two findings measures longer?',
      'I’ll measure A and B on their own widest slices.',
      ['review',0,.484],
      'A measures 24.4 mm. I’ll move through B to find its longest line.',
      ['result',0,.5088],
      'B spans 47.0 mm. I’ll return both endpoints on that slice.'],
    renal:['Renal measurements','Beyond the first measurement',
      'One measurement is already on the chart. Is it the largest?',
      'The marked measurement for B is 8.8 mm. I’ll compare it with the other four.',
      ['review',0,.5736],
      'What about E on the other side?',
      ['result',0,.6472],
      'E measures 112.0 mm across its longest axial section. That’s the largest.'],
    hepatic:['Six liver sites','Comparing distant slices',
      'Which liver spot has the longest diameter?',
      'A measures 42.4 mm. I also need to check F on a different slice.',
      ['review',0,.655],
      'Does the earlier measurement for D change that?',
      'D spans 21.6 mm. F spans 87.4 mm and exceeds the other five.',
      ['result',0,.7258]],
    caliper:['Close measurements','A difference of 1.1 mm',
      'These kidney findings look very similar in size.',
      'A measures 27.2 mm and B measures 31.9 mm. I’ll check C on the next few planes.',
      ['review',0,.6577],
      'Can you show where you put the endpoints?',
      ['result',0,.6868],
      'C measures 33.0 mm. It edges out B by 1.1 mm.']
  },
  Phase: {
    contrast:['First acquisition','Reviewing the first phase',
      'I have two sets of liver images.',
      'I’ll use this second set for context. Could you send the first phase as well?',
      ['scan',0],
      'Do you want me to point to the same spot?',
      'I’ll check the first image directly and place a point inside a visible liver lesion there.',
      ['result',0,.4793]],
    second:['Second acquisition','Checking a different phase',
      'This is the first series from the scan.',
      'Could I see the second acquisition? That’s the one I need to mark.',
      ['scan',1],
      'I’ll compare the outline of the liver before choosing a location.',
      ['result',1,.3308],
      'The point I’ve marked is about a third of the way through the second scan.'],
    first:['Paired liver CT','Returning to the first series',
      'Here’s the second phase. Should I also send the first?',
      'Yes. I need the first acquisition to place the mark.',
      ['scan',0],
      'Do the slice numbers line up?',
      'There are 84 slices in the first scan and 82 in the second. I’ll locate the finding on the first scan itself.',
      ['result',0,.5059]],
    paired:['Contrast review','Choosing the target series',
      'I sent the first liver series. Can you use that one?',
      'It helps me find the region. I still need to mark the second series.',
      ['scan',1],
      'What if a different spot is clearer here?',
      'I can mark a lesion visible in this phase. I’ll use this point near the middle of the scan.',
      ['result',1,.514]]
  },
  Link: {
    baseline:['Follow-up CT','Keeping four identities separate',
      'The earlier scan has four marks.',
      'Could I see the follow-up series to match them?',
      ['scan',1],
      'I can match A first. I’ll look for B at a different depth.',
      ['result',1,.385],
      'How will you tell the last two apart?',
      'I’ll compare their positions relative to nearby structures and assign each a different centre.',
      ['result',1,.475]],
    close:['Adjacent lesions','Three sites at a similar depth',
      'These three marks are close together.',
      'Please send the follow-up. I’ll check the spacing between A, B and C.',
      ['scan',1],
      'Can they all appear on one preview image?',
      'Yes. Their depths are close, so I’ll also compare their positions within the slice.',
      ['result',1,.694]],
    distant:['Distant finding','Looking away from the cluster',
      'Three marks seem to be near one end of the scan.',
      'Could I compare the full follow-up series?',
      ['scan',1],
      'I found the group around A, C and D. I still need to check the opposite end for B.',
      ['result',1,.0941],
      'B is separate. I’ll return the four centres in the original label order.'],
    follow:['Repeat examination','Separating A from D',
      'Here is the earlier study with the four sites.',
      'I’ll need the new scan as well. A and D start at similar depths.',
      ['scan',1],
      'Are they still close together?',
      'They share a follow-up slice but have different positions across it.',
      ['result',1,.4897],
      'I’ll keep both matches and check B and C at their own levels.']
  }
};

// Spoken messages and image requests have independent timing.
const speakers = {
  Find:     {nodule:'pdpd',chest:'pddd',clear:'pdpd',trio:'pdpd'},
  Survey:   {organs:'pdpd',pancreas:'pdpd',kidney:'pdpd',survey:'pdpd'},
  Verify:   {six:'pdpd',trio:'pddd',clear:'pdpd',chest:'pdpd'},
  Map:      {renal:'pdpd',hepatic:'pddd',pancreas:'pdpd',kidney:'pdpd'},
  Handoff:  {hepatic:'pdpd',kidney:'pdd',renal:'pdpd',pancreas:'pdpd'},
  Rebuild:  {pancreas:'pddd',renal:'pddd',kidney:'pddd',hepatic:'pddd'},
  Compare:  {gland:'pddd',renal:'pdpd',hepatic:'pdpd',caliper:'pdpd'},
  Phase:    {contrast:'pdpd',second:'pddd',first:'pdpd',paired:'pdpd'},
  Link:     {baseline:'pddpd',close:'pdpd',distant:'pddd',follow:'pdpdd'}
};
const local=Array.isArray(window.localCases);
function taskIndex(){
  if(local)return null;
  const param=new URLSearchParams(location.search).get('task');
  const legacy=location.hash.match(/^#t([1-9])$/);
  // Older bookmarks used a task fragment without a case key.
  const n=param??legacy?.[1]??'9';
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
  const lines=[['scan',task==='Phase'?1-src.phase.destination:0]];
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
  const field=task==='Find'||task==='Verify'?'Chest CT':task==='Link'?'Follow-up CT':
    task==='Phase'?'Dual-phase liver CT':'Abdominal CT';
  const notes=[['Task','T'+taskId+' · '+task]];
  if(labels)notes.push(['Series',labels.join(' / ')]);
  if(task==='Phase')notes.push(['Requested series',labels[src.phase.destination]]);
  if(task==='Survey')notes.push(['Review','Kidneys, liver and pancreas']);
  if(task==='Verify')notes.push(['Candidate sites','A through F']);
  if(['Handoff','Map','Rebuild'].includes(task))notes.push(['Target organ',src.extent.organ]);
  if(task==='Compare')notes.push(['Marked lesions',String(src.compare.marks.length)]);
  if(task==='Link')notes.push(['Baseline sites',String(src.link.marks.length)]);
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
