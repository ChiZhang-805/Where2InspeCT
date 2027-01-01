// Handwritten walkthroughs of the public examples. The image stacks and answers
// are shared with the task viewer. Local walkthroughs can supply their own series.
const cases = window.localCases || [
  {id:1, name:'Lung nodule', preview:'Checking adjacent slices', lines:[
    ['scan',0], ['volume'],
    ['patient','Could you check the spot on my chest CT?'],
    ['doctor','I see a small round opacity. Do you have the slices on either side of it?'],
    ['patient','Yes, they’re in the same series.'],
    ['detail',0,7],
    ['doctor','The spot remains visible across adjacent slices. I would report a nodule.']
  ]},
  {id:4, name:'Liver lesions', preview:'Searching beyond the mark', lines:[
    ['scan',0], ['volume'],
    ['doctor','There’s a circled finding. Is this the one that has already been recorded?'],
    ['patient','Yes. Could you check the rest of the liver?'],
    ['doctor','I’ll follow it through nearby slices first so I don’t count it twice.'],
    ['detail',0,4],
    ['doctor','There’s a separate focus at a different depth. I’ll mark its centre.']
  ]},
  {id:5, name:'Abdominal review', preview:'Checking the remaining organs', lines:[
    ['scan',0], ['volume'],
    ['doctor','I see the mark in the liver. Which other organs were you asked to have reviewed?'],
    ['patient','The kidneys and the pancreas.'],
    ['detail',0,5],
    ['doctor','I found a kidney lesion. I’ll check the pancreas separately.'],
    ['doctor','I don’t see a pancreatic lesion. I’ll report the kidneys first.']
  ]},
  {id:7, name:'Contrast phases', preview:'One finding in each phase', lines:[
    ['scan',0],
    ['doctor','I see a liver finding in the first phase. Was a second phase acquired?'],
    ['patient','Yes. This is the other series.'],
    ['scan',1],
    ['doctor','I’ll check it independently. A point in the first volume can land in a different place in the second.'],
    ['detail',1,6],
    ['doctor','I can mark a point in each phase. The first set of coordinates is for the first scan.']
  ]},
  {id:8, name:'Lesion follow-up', preview:'Matching the original lesion', lines:[
    ['scan',0],
    ['doctor','Which finding should I follow?'],
    ['patient','The one circled on the first scan. I have the follow-up here.'],
    ['scan',1],
    ['doctor','I’ll compare the surrounding anatomy before choosing among the nearby findings.'],
    ['detail',1,5],
    ['doctor','I found the corresponding lesion on the follow-up. Its centre has shifted slightly.']
  ]},
  {id:9, name:'Nodule history', preview:'New or previously visible?', lines:[
    ['scan',1],
    ['patient','Is this nodule new?'],
    ['doctor','I can see the marked nodule, but this scan alone can’t tell me when it appeared. Do you have an earlier CT?'],
    ['patient','Yes. This was my first screening scan.'],
    ['scan',0],
    ['doctor','The two scans cover slightly different areas. I’ll compare the same part of the lung.'],
    ['detail',0,6],
    ['doctor','The nodule was already visible on the earlier scan.']
  ]}
];

const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

// Compact, original portrait icons. Their appearance is illustrative.
function portrait(id) {
  const idx = Math.max(0,cases.findIndex(c=>c.id===id));
  const n = idx%6;
  const doc = id === 0;
  const bg = doc ? '#7dc9ed' : ['#ffe2b1','#b8e6dd','#dcdbfc','#ffcfbf','#c9e0f5','#e1e9c4','#c7dcff','#ffe0eb','#bfe3f1','#f9e2c9','#caead0'][idx];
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

// These records use only the information supplied with the public task.
const imaging = {
  1: {study:'Chest CT',purpose:'Review both lungs for a possible nodule.',
    sections:[['Image review',[['Coverage','Both lungs'],['Comparison','Adjacent slices in the same series']]]]},
  4: {study:'Liver CT',purpose:'Check for another focus separate from the known liver lesion.',
    sections:[['Prior finding',[['Site','Liver'],['Annotation','One lesion circled on the reference slice']]]]},
  5: {study:'Abdominal CT',purpose:'Review the kidneys and pancreas after a liver finding was recorded.',
    sections:[['Referral',[['On file','Marked liver lesion'],['Renal review','Left and right kidneys together'],['Other site','Pancreas']]]]},
  7: {study:'Dual-phase liver CT',purpose:'Review the liver independently in each contrast phase.',
    sections:[['Acquisition',[['Series','Two contrast phases from one patient'],['Target','One liver finding per phase']]]]},
  8: {study:'Follow-up CT',purpose:'Locate the original lesion on the follow-up examination.',
    sections:[['Comparison',[['Baseline','Single marked target'],['Follow-up','Use nearby anatomy to match the same lesion.']]]]},
  9: {study:'Chest CT screening',purpose:'Check whether the marked lung nodule was visible on the earlier study.',
    sections:[['Imaging history',[['Prior study','Earlier screening CT'],['Current study','Follow-up chest CT with the nodule marked']]]]}
};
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
  const info=active.profile||imaging[active.id];
  notes.replaceChildren();
  const identity=note(notes,'div','');
  identity.className='identity';
  fields(identity,[['Patient ID',code(active)],['Study',info.study]]);
  identity.insertAdjacentHTML('beforeend',portrait(active.id));
  const details=[];
  if(info.age)details.push(['Age',info.age.replace(/\.$/,'')]);
  if(info.sex)details.push(['Sex',info.sex.replace(/\.$/,'')]);
  details.push(['Indication',info.purpose]);
  fields(notes,details);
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
  else{pendingRecord=id;location.hash='t'+id}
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
  button.dataset.search = [code(c), c.code||'T'+c.id, c.name, c.preview].join(' ').toLowerCase();
  button.innerHTML = portrait(c.id)+`<div class="contact"><i>${c.code||'T'+c.id}</i><strong>${c.name}</strong><small>${c.preview}</small></div>`;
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
    location.hash='t'+c.id;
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

function layer(canvas, scan, slice){
  const size=canvas.width;
  const view=item.views[scan];
  // Keep the actual CT field of view; reuse the given marks from the task viewer.
  drawSlice(canvas,photo,item,scan,slice,Math.min(size,size*view.aspect));
  canvas.removeAttribute('aria-valuenow');
}
function openStack(scan,slice,fromRecord=false) {
  modal.classList.toggle('from-record',fromRecord);
  album={scan,slice,resume:!paused,fromRecord};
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
  layer($('dialog canvas'),album.scan,album.slice);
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

function media(kind,scan,plane) {
  const is3D=kind==='volume',detail=kind==='detail';
  const frame=document.createElement(is3D?'div':'button');
  frame.className=is3D?'volume':'film';
  const c=document.createElement('canvas');
  c.width=c.height=is3D?384:288;
  const badge=document.createElement('span');badge.className='badge';
  frame.append(c,badge);
  if(is3D){
    frame.setAttribute('role','img');
    frame.setAttribute('aria-label','Rotating CT projection');
    const render=()=>c.getContext('2d').drawImage(photo,rotation%4*192,864+Math.floor(rotation/4)*192,192,192,0,0,384,384);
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
    layer(c,scan,index);
    badge.innerHTML=icon('stack')+(detail?'Review':(item.labels?label+' · ':'')+item.views[scan].depth.length);
    frame.onclick=()=>openStack(scan,index);
  }
  return frame;
}
function deliver(){
  const lines=sequence();
  if(step>=lines.length || paused)return;
  const [kind,body,plane]=lines[step++];
  const doctor=['detail','doctor','answer'].includes(kind);
  const row=document.createElement('div');
  row.className='msg'+(doctor?' doctor':'');
  row.innerHTML=portrait(doctor?0:active.id);
  if(['volume','scan','detail'].includes(kind))row.append(media(kind,body,plane));
  else{
    const text=document.createElement('div');text.className='bubble';
    text.textContent=kind==='answer'?'Answer · '+body:body;row.append(text);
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
  if (kind==='detail') return 7200;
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
  const id=Number(location.hash.slice(2));
  const turn=++stamp;
  const box=$('textarea');
  if(active)drafts.set(active.id,box.value);
  active=cases.find(c=>c.id===id)||cases[0];
  openedAt=localTime();
  box.value=drafts.get(active.id)||'';
  freeze();clearInterval(motion);
  if(modal.open){album=null;modal.close()}
  hideMenu();
  item=active.study||examples[active.id-1];
  $('main').classList.remove('show');
  $('h1').textContent=active.name;
  document.title=active.name+' · Where2InspeCT';
  if(!active.study)$('#leave').href='./#t'+active.id;
  else $('#leave').href=$('nav a').href;
  for(const b of rail.children)b.setAttribute('aria-current',String(+b.dataset.id===active.id));
  step=0;paused=false;
  feed.replaceChildren();
  $('#toggle').disabled=$('#restart').disabled=true;
  photo=new Image();photo.src='ct/'+active.id+'.jpg';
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
