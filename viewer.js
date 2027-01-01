// The order of these tasks is also used by the leaderboard. Within each task,
// a stable scan key connects its question, images, reference and replay.
const tasks = [
  {
    title:'Find', cases:['nodule','chest','clear','trio'],
    question:'Review both lungs on the chest CT. Use up to two closer views to check possible nodules across adjacent slices. Mark the centre of each distinct nodule once, or report none.'
  },
  {
    title:'Survey', cases:['organs','pancreas','kidney','survey'],
    question:'The circle marks a known liver lesion. Review both kidneys, the liver and the pancreas for lesions. You have four closer views to divide among them. Report one decision for each organ, counting the kidneys together.'
  },
  {
    title:'Verify', cases:['six','trio','clear','chest'],
    question:'A detector has flagged six sites on a chest CT. Review the marked candidates from A through F and spend up to four closer views on the uncertain ones. Keep each candidate that matches a nodule and reject the rest.'
  },
  {
    title:'Map', cases:['renal','hepatic','pancreas','kidney'],
    question:'One kidney tumour is marked. Search both kidneys for separate foci, including those on distant slices. Give the two opposite corners of the smallest 3D box that contains all the tumour tissue.'
  },
  {
    title:'Handoff', cases:['hepatic','kidney','renal','pancreas'],
    question:'Select one image to show a colleague the extent of liver disease. Add the areas of all liver tumours on each axial slice. Report the depth of the slice with the largest combined area.'
  },
  {
    title:'Rebuild', cases:['pancreas','renal','kidney','hepatic'],
    question:'Choose up to four slices for tracing a pancreatic tumour. Use the area and extent of each returned contour to choose the next slice. The reconstruction is scored on slices held back from tracing.'
  },
  {
    title:'Compare', cases:['gland','renal','hepatic','caliper'],
    question:'Which of the two marked pancreatic lesions has the longest axial diameter? Check the slices around A and B. Report the winning label and mark both ends of the diameter on one slice.'
  },
  {
    title:'Phase', cases:['contrast','second','first','paired'],
    question:'Use the second contrast phase on the right for context. On the first phase, choose a point inside a liver lesion. Verify the location on the first scan itself. The two phases may show different lesions.'
  },
  {
    title:'Link', cases:['baseline','close','distant','follow'],
    question:'Match the four labelled lesions on the baseline CT to the follow-up scan. Use nearby anatomy to keep their identities distinct. Give one follow-up centre for each label in order, without reusing a lesion.'
  }
];

const letter = i => String.fromCharCode(65+i);
const pointText = p => '['+p.map(n=>n.toFixed(4)).join(', ')+']';
function nearest(view, depth) {
  return view.depth.reduce((best,z,i)=>Math.abs(z-depth)<Math.abs(view.depth[best]-depth)?i:best,0);
}

function example(task, key) {
  if(!task.cases.includes(key)) throw new Error('Case outside task');
  const {title,question}=task, source=scans[key];
  const views=source.views.map(v=>({...v}));
  const item={title,question,views,file:source.file,code:source.code,marks:[],result:[]};
  const mark=(point,label='',scan=0)=>({point,label,scan});
  const extent=source.extent;
  const anchor=(z,i=0)=>{views[i].start=nearest(views[i],z)};
  if(title==='Find'){
    const {points}=source.find;
    item.answer=points.map(pointText).join('\n')||'None';
    item.result=points.map(p=>mark(p));
    if(points.length)anchor(points[0][2]);
  }
  if(title==='Survey'){
    item.marks=[mark(source.survey.cue)];
    anchor(source.survey.cue[2]);
    item.answer=source.survey.decisions.replace(/^k/,'K');
  }
  if(title==='Verify'){
    const {marks,decisions}=source.verify;
    item.marks=marks.map((p,i)=>mark(p,letter(i)));
    item.answer=decisions.map((v,i)=>letter(i)+' '+v).join(' · ');
    anchor(marks[2][2]);
  }
  if(title==='Map'){
    item.marks=[mark(extent.point)];
    anchor(extent.point[2]);
    item.box=extent.box;
    item.answer=extent.box.map(pointText).join('\n');
  }
  if(title==='Handoff'){
    item.answer='z = '+extent.peak.depth.toFixed(4);
    item.contours=[extent.peak];
    anchor(extent.point[2]);
  }
  if(title==='Rebuild'){
    item.marks=[mark(extent.point)];
    anchor(extent.point[2]);
    item.contours=extent.traces;
    item.answer=extent.traces.map(t=>t.depth.toFixed(4)).join(' → ')+'\nHeld-out Dice '+extent.dice.toFixed(4);
    item.answerLabel='Example';
  }
  if(title==='Compare'){
    const {marks,measurement,winner,mm,width}=source.compare;
    const [x,y,u,v,z]=measurement;
    views[0].width=width;
    item.marks=marks.map((p,i)=>mark(p,letter(i)));
    item.measurement=measurement;
    anchor(marks[marks.length-1][2]);
    item.answer=winner+' · '+mm.toFixed(1)+' mm\n'+pointText([x,y,z])+'\n'+pointText([u,v,z]);
  }
  if(title==='Phase'){
    const {destination,point}=source.phase;
    item.labels=['Phase 1','Phase 2'];
    anchor(point[2],destination);
    item.result=[mark(point,'',destination)];
    item.answer=item.labels[destination]+' · '+pointText(point);
  }
  if(title==='Link'){
    const {marks,points}=source.link;
    item.labels=['Baseline','Follow-up'];
    item.marks=marks.map((p,i)=>mark(p,letter(i)));
    item.result=points.map((p,i)=>mark(p,letter(i),1));
    anchor(marks[0][2]);
    anchor(points[0][2],1);
    item.answer=points.map((p,i)=>letter(i)+'  '+pointText(p)).join('\n');
  }
  return item;
}

// Web previews use selected planes. All values refer to the original scan grid.
// The answer overlays are projected onto the nearest displayed slice.
const scans = {
  chest: {
    file: "chest.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.140625,0.234375,0.359375,0.390625,0.421875,0.453125,0.578125,0.640625,0.734375,0.828125,0.921875],"height":0.6458}],
    code: "P001",
    find: {"points":[[0.7568,0.3779,0.4056],[0.6826,0.4794,0.4547]]},
    verify: {"marks":[[0.3955,0.3056,0.4018],[0.6826,0.4814,0.4584],[0.6669,0.3837,0.3452],[0.415,0.456,0.6547],[0.4423,0.2919,0.4245],[0.4033,0.2236,0.5792]],"decisions":["reject","keep","reject","reject","reject","reject"]}
  },
  clear: {
    file: "clear.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.140625,0.203125,0.296875,0.390625,0.484375,0.515625,0.578125,0.640625,0.734375,0.828125,0.921875],"height":0.7083}],
    code: "P002",
    find: {"points":[]},
    verify: {"marks":[[0.3779,0.4794,0.4924],[0.2646,0.4677,0.6278],[0.5517,0.3173,0.1466],[0.5361,0.6083,0.733],[0.3349,0.3662,0.5075],[0.5556,0.3818,0.8383]],"decisions":["reject","reject","reject","reject","reject","reject"]}
  },
  trio: {
    file: "trio.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.140625,0.234375,0.296875,0.359375,0.453125,0.515625,0.578125,0.640625,0.703125,0.828125,0.921875],"height":0.6771}],
    code: "P003",
    find: {"points":[[0.247,0.3701,0.7128],[0.4248,0.2333,0.5883],[0.2275,0.3232,0.4397]]},
    verify: {"marks":[[0.583,0.3876,0.8373],[0.2236,0.3232,0.4397],[0.6357,0.6064,0.7088],[0.4248,0.2333,0.5883],[0.247,0.3701,0.7128],[0.7939,0.5322,0.3514]],"decisions":["reject","keep","reject","keep","keep","reject"]}
  },
  six: {
    file: "six.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.203125,0.265625,0.328125,0.453125,0.484375,0.515625,0.578125,0.703125,0.859375,0.953125],"height":0.7604}],
    code: "P017",
    verify: {"marks":[[0.5849,0.581,0.5676],[0.624,0.6044,0.5225],[0.7392,0.4423,0.7069],[0.6865,0.3623,0.4692],[0.5693,0.4755,0.4569],[0.6826,0.5712,0.7151]],"decisions":["reject","reject","keep","reject","reject","reject"]}
  },
  renal: {
    file: "renal.webp",
    views: [{"tile":96,"aspect":0.832,"start":5,"depth":[0.078125,0.140625,0.234375,0.359375,0.515625,0.578125,0.640625,0.671875,0.703125,0.765625,0.796875,0.921875],"height":0.8958}],
    code: "P005",
    extent: {"organ":"kidney","point":[0.7236,0.4049,0.6779],"box":[[0.2744,0.2453,0.5061],[0.8583,0.5833,0.8006]],"peak":{"depth":0.6472,"area":8517.06,"outline":[[[0.7537,0.2585],[0.717,0.2561],[0.6932,0.2702],[0.6545,0.2796],[0.6311,0.296],[0.633,0.3026],[0.6271,0.3054],[0.6135,0.3312],[0.6037,0.4035],[0.592,0.4462],[0.592,0.4833],[0.6037,0.5068],[0.6271,0.5261],[0.6428,0.5678],[0.6564,0.5796],[0.6721,0.5843],[0.7303,0.5843],[0.7576,0.5749],[0.7908,0.5514],[0.8205,0.5162],[0.8279,0.5138],[0.8377,0.488],[0.8396,0.4674],[0.8455,0.4622],[0.8455,0.3758],[0.8416,0.373],[0.8396,0.3594],[0.8221,0.3284],[0.8221,0.3218],[0.8123,0.3101],[0.8049,0.3101],[0.7811,0.2749],[0.7537,0.2585]]]},"traces":[{"depth":0.5736,"area":1815.8,"outline":[[[0.2814,0.4627],[0.2795,0.4763],[0.2834,0.481],[0.2908,0.4786],[0.2947,0.465],[0.2814,0.4627]],[[0.2873,0.3899],[0.2854,0.4082],[0.2893,0.4129],[0.3084,0.4082],[0.3084,0.3946],[0.3045,0.3899],[0.2873,0.3899]],[[0.7346,0.343],[0.7264,0.3523],[0.7189,0.3523],[0.7111,0.3594],[0.7014,0.3782],[0.6994,0.4317],[0.7131,0.4599],[0.7443,0.4786],[0.7791,0.4786],[0.7947,0.4716],[0.8064,0.4575],[0.8123,0.4387],[0.8123,0.404],[0.8006,0.3641],[0.7869,0.3453],[0.7713,0.3359],[0.7541,0.3359],[0.7346,0.343]]]},{"depth":0.6472,"area":8517.06,"outline":[[[0.7537,0.2585],[0.717,0.2561],[0.6932,0.2702],[0.6545,0.2796],[0.6311,0.296],[0.633,0.3026],[0.6271,0.3054],[0.6135,0.3312],[0.6037,0.4035],[0.592,0.4462],[0.592,0.4833],[0.6037,0.5068],[0.6271,0.5261],[0.6428,0.5678],[0.6564,0.5796],[0.6721,0.5843],[0.7303,0.5843],[0.7576,0.5749],[0.7908,0.5514],[0.8205,0.5162],[0.8279,0.5138],[0.8377,0.488],[0.8396,0.4674],[0.8455,0.4622],[0.8455,0.3758],[0.8416,0.373],[0.8396,0.3594],[0.8221,0.3284],[0.8221,0.3218],[0.8123,0.3101],[0.8049,0.3101],[0.7811,0.2749],[0.7537,0.2585]]]},{"depth":0.7085,"area":7728.08,"outline":[[[0.6252,0.2725],[0.5939,0.3242],[0.5861,0.3495],[0.6096,0.4345],[0.6115,0.4599],[0.6271,0.4998],[0.6506,0.5162],[0.6658,0.5162],[0.6818,0.5256],[0.7322,0.5303],[0.7967,0.5092],[0.8143,0.4951],[0.8361,0.4646],[0.8455,0.4599],[0.8455,0.4533],[0.8572,0.434],[0.8572,0.4134],[0.8494,0.3988],[0.8494,0.3899],[0.8416,0.38],[0.8377,0.35],[0.8279,0.3378],[0.8221,0.3148],[0.8064,0.2908],[0.8025,0.2749],[0.7869,0.2585],[0.7615,0.2467],[0.7209,0.2467],[0.7029,0.2514],[0.6838,0.2467],[0.6795,0.2514],[0.6525,0.2538],[0.6443,0.2631],[0.6291,0.2702],[0.6307,0.2749],[0.6252,0.2725]]]},{"depth":0.7699,"area":3184.69,"outline":[[[0.6584,0.2913],[0.6408,0.3312],[0.635,0.3683],[0.6408,0.3782],[0.6389,0.3988],[0.6428,0.4153],[0.6584,0.4505],[0.6682,0.4556],[0.676,0.4763],[0.6932,0.4833],[0.7053,0.4951],[0.7596,0.4927],[0.7889,0.4716],[0.7947,0.4528],[0.7967,0.4157],[0.7947,0.4087],[0.7811,0.3965],[0.7654,0.3477],[0.7537,0.3401],[0.7381,0.3124],[0.7248,0.3077],[0.7146,0.296],[0.7033,0.296],[0.6854,0.2866],[0.6584,0.2913]]]}],"dice":0.875},
    compare: {"organ":"kidney","marks":[[0.288,0.4706,0.5736],[0.6748,0.5152,0.5122],[0.2822,0.3579,0.6288],[0.2978,0.4002,0.5736],[0.7236,0.4049,0.6779]],"measurement":[0.6572,0.5786,0.7685,0.2664,0.6472],"winner":"E","mm":112,"width":396.29}
  },
  hepatic: {
    file: "hepatic.webp",
    views: [{"tile":96,"aspect":0.6792,"start":5,"depth":[0.046875,0.140625,0.359375,0.390625,0.578125,0.640625,0.671875,0.703125,0.734375,0.796875,0.890625,0.921875],"height":0.4688}],
    code: "P006",
    extent: {"organ":"liver","point":[0.5118,0.6865,0.7387],"box":[[0.4188,0.3775,0.358],[0.791,0.8236,0.9129]],"peak":{"depth":0.7064,"area":6337.34,"outline":[[[0.4972,0.5484],[0.4636,0.5659],[0.4398,0.598],[0.418,0.6767],[0.418,0.7169],[0.4279,0.7577],[0.4497,0.7956],[0.4834,0.8219],[0.5206,0.8248],[0.5523,0.8102],[0.5879,0.7606],[0.6018,0.7169],[0.6018,0.6534],[0.5939,0.6125],[0.5642,0.5659],[0.5364,0.5484],[0.4972,0.5484]],[[0.7523,0.5426],[0.7329,0.5426],[0.725,0.5484],[0.7091,0.5746],[0.7091,0.6207],[0.7131,0.6324],[0.725,0.644],[0.7424,0.644],[0.7503,0.6382],[0.7681,0.5915],[0.7681,0.5659],[0.7642,0.5542],[0.7523,0.5426]],[[0.7705,0.423],[0.7646,0.4318],[0.7646,0.4574],[0.7725,0.4691],[0.7859,0.4691],[0.7919,0.4603],[0.7919,0.4376],[0.784,0.423],[0.7705,0.423]]]},"traces":[{"depth":0.3903,"area":223.3,"outline":[[[0.7467,0.3822],[0.7408,0.391],[0.7408,0.4108],[0.7566,0.4341],[0.7721,0.4341],[0.778,0.4254],[0.778,0.3939],[0.7701,0.3822],[0.7467,0.3822]]]},{"depth":0.5838,"area":2358.03,"outline":[[[0.4952,0.6067],[0.4794,0.6184],[0.4556,0.6563],[0.4517,0.6708],[0.4517,0.7082],[0.4596,0.7315],[0.4853,0.7665],[0.4952,0.7723],[0.5206,0.7723],[0.5364,0.7606],[0.5602,0.7227],[0.5642,0.7082],[0.5642,0.6708],[0.5562,0.6475],[0.5305,0.6125],[0.5206,0.6067],[0.4952,0.6067]],[[0.719,0.5746],[0.719,0.5974],[0.7349,0.6178],[0.7582,0.6207],[0.7721,0.6032],[0.7721,0.5688],[0.7642,0.5571],[0.7309,0.5571],[0.719,0.5746]]]},{"depth":0.7129,"area":6158.86,"outline":[[[0.7329,0.5484],[0.725,0.5542],[0.717,0.5717],[0.717,0.5828],[0.7111,0.595],[0.7111,0.6149],[0.719,0.6324],[0.7269,0.6382],[0.7424,0.6382],[0.7582,0.6207],[0.7642,0.6032],[0.7642,0.5717],[0.7562,0.5542],[0.7483,0.5484],[0.7329,0.5484]],[[0.4972,0.5455],[0.4636,0.563],[0.4378,0.598],[0.418,0.6679],[0.418,0.7169],[0.4279,0.7577],[0.4517,0.7985],[0.4715,0.816],[0.4913,0.8248],[0.5246,0.8248],[0.5444,0.816],[0.5642,0.7985],[0.5899,0.7577],[0.6038,0.714],[0.6038,0.6534],[0.5958,0.6125],[0.5661,0.5659],[0.5325,0.5455],[0.4972,0.5455]]]},{"depth":0.8806,"area":2566.39,"outline":[[[0.5012,0.595],[0.4873,0.6067],[0.4556,0.6563],[0.4517,0.6708],[0.4517,0.7082],[0.4596,0.7315],[0.4933,0.7781],[0.5345,0.781],[0.5483,0.7694],[0.58,0.7198],[0.584,0.7052],[0.584,0.6679],[0.576,0.6446],[0.5424,0.598],[0.5012,0.595]]]}],"dice":0.8191},
    compare: {"organ":"liver","marks":[[0.7396,0.5932,0.6548],[0.698,0.6924,0.8032],[0.7594,0.4037,0.3838],[0.7732,0.4387,0.6806],[0.7237,0.6982,0.5645],[0.5118,0.6865,0.7387]],"measurement":[0.597,0.6107,0.4287,0.7565,0.7258],"winner":"F","mm":87.4,"width":447.79}
  },
  pancreas: {
    file: "pancreas.webp",
    views: [{"tile":96,"aspect":0.6358,"start":5,"depth":[0.046875,0.109375,0.203125,0.296875,0.390625,0.421875,0.453125,0.484375,0.578125,0.671875,0.796875,0.921875],"height":0.5625}],
    code: "P007",
    extent: {"organ":"pancreas","point":[0.341,0.568,0.4388],"box":[[0.2464,0.3939,0.2944],[0.4275,0.7041,0.5833]],"peak":{"depth":0.4277,"area":3273.74,"outline":[[[0.3861,0.3991],[0.3483,0.3991],[0.3318,0.437],[0.3101,0.4497],[0.2936,0.4782],[0.2819,0.4845],[0.2658,0.5161],[0.2577,0.5446],[0.2557,0.5946],[0.2658,0.6421],[0.2859,0.6801],[0.3181,0.7022],[0.3559,0.7022],[0.3604,0.6959],[0.372,0.6991],[0.3962,0.6864],[0.4143,0.6611],[0.4223,0.6294],[0.4223,0.5003],[0.4143,0.4712],[0.4103,0.4307],[0.3861,0.3991]]]},"traces":[{"depth":0.3055,"area":1013.36,"outline":[[[0.3378,0.4972],[0.3262,0.4972],[0.3,0.513],[0.2718,0.5604],[0.2718,0.6041],[0.3,0.6484],[0.3101,0.6547],[0.3318,0.6547],[0.3419,0.6484],[0.3761,0.5946],[0.3801,0.5788],[0.3761,0.5478],[0.3479,0.5035],[0.3378,0.4972]]]},{"depth":0.3944,"area":3137.22,"outline":[[[0.3942,0.3959],[0.3724,0.3927],[0.3543,0.4022],[0.3463,0.4149],[0.3443,0.4301],[0.2996,0.494],[0.2879,0.5003],[0.2678,0.5383],[0.2618,0.5668],[0.2638,0.6104],[0.2718,0.6453],[0.292,0.6832],[0.3141,0.6991],[0.3539,0.6991],[0.3664,0.6864],[0.3744,0.6927],[0.3962,0.6927],[0.4062,0.6864],[0.4203,0.6642],[0.4284,0.6326],[0.4284,0.5953],[0.4183,0.5598],[0.4203,0.4592],[0.4103,0.4149],[0.3942,0.3959]]]},{"depth":0.4833,"area":3095.74,"outline":[[[0.3761,0.4212],[0.3423,0.418],[0.3097,0.4465],[0.294,0.4528],[0.2738,0.4782],[0.2557,0.5161],[0.2477,0.5446],[0.2457,0.5851],[0.2678,0.6547],[0.2879,0.6896],[0.308,0.7022],[0.362,0.6991],[0.3801,0.6896],[0.4062,0.6453],[0.4123,0.6136],[0.4123,0.5003],[0.4022,0.456],[0.3761,0.4212]]]},{"depth":0.5722,"area":449.97,"outline":[[[0.3402,0.4908],[0.3201,0.5193],[0.3201,0.525],[0.3181,0.5256],[0.3181,0.5503],[0.3241,0.5604],[0.3241,0.5661],[0.3402,0.5915],[0.3439,0.5915],[0.3443,0.5946],[0.364,0.5946],[0.3841,0.5661],[0.3841,0.5604],[0.3861,0.5598],[0.3861,0.5288],[0.366,0.494],[0.3624,0.494],[0.362,0.4908],[0.3402,0.4908]]]}],"dice":0.8894},
    survey: {"cue":[0.341,0.568,0.4388],"decisions":"kidney no, liver no, pancreas yes"}
  },
  kidney: {
    file: "kidney.webp",
    views: [{"tile":96,"aspect":0.7458,"start":5,"depth":[0.046875,0.109375,0.171875,0.203125,0.328125,0.421875,0.453125,0.578125,0.640625,0.734375,0.828125,0.921875],"height":0.6146}],
    code: "P008",
    extent: {"organ":"kidney","point":[0.251,0.4758,0.4264],"box":[[0.1175,0.2457,0.1715],[0.3802,0.7372,0.6323]],"peak":{"depth":0.4264,"area":10630.59,"outline":[[[0.2439,0.2446],[0.2036,0.2645],[0.1926,0.2872],[0.1697,0.2872],[0.1544,0.3156],[0.14,0.3185],[0.1273,0.3355],[0.1189,0.3895],[0.1189,0.4628],[0.1337,0.5651],[0.1485,0.6168],[0.1506,0.6446],[0.1633,0.6787],[0.1888,0.7099],[0.1989,0.7128],[0.2121,0.727],[0.2417,0.7355],[0.271,0.7355],[0.3006,0.727],[0.3176,0.7014],[0.3282,0.6707],[0.3456,0.6474],[0.3578,0.6446],[0.3727,0.6162],[0.3748,0.5656],[0.3642,0.5259],[0.3811,0.4884],[0.3811,0.3895],[0.36,0.327],[0.3155,0.2645],[0.2794,0.2474],[0.2439,0.2446]],[[0.1735,0.5202],[0.1739,0.5196],[0.1756,0.5196],[0.1761,0.5202],[0.1761,0.5224],[0.1756,0.523],[0.1739,0.523],[0.1735,0.5224],[0.1735,0.5202]]]},"traces":[{"depth":0.2009,"area":2129.36,"outline":[[[0.2481,0.3327],[0.229,0.3412],[0.1845,0.4009],[0.1824,0.4571],[0.229,0.5253],[0.2689,0.5338],[0.2837,0.5224],[0.3282,0.4628],[0.3303,0.4264],[0.3282,0.4179],[0.2646,0.3355],[0.2481,0.3327]]]},{"depth":0.3382,"area":7449.01,"outline":[[[0.2858,0.2616],[0.2078,0.2759],[0.2011,0.2872],[0.1761,0.3043],[0.1591,0.327],[0.1443,0.3753],[0.1443,0.4685],[0.1612,0.5679],[0.1718,0.5935],[0.2015,0.6389],[0.2222,0.6418],[0.2311,0.6503],[0.2477,0.6503],[0.2714,0.6389],[0.2964,0.6446],[0.3133,0.6304],[0.3282,0.6105],[0.3324,0.5798],[0.3706,0.494],[0.3748,0.4065],[0.3706,0.3582],[0.3642,0.3355],[0.3367,0.2901],[0.3176,0.2787],[0.2989,0.2759],[0.2858,0.2616]]]},{"depth":0.4558,"area":10314.3,"outline":[[[0.2667,0.2474],[0.2417,0.2474],[0.1951,0.2702],[0.1867,0.2815],[0.1862,0.2901],[0.1697,0.2901],[0.1464,0.3213],[0.1422,0.3406],[0.1337,0.3497],[0.1231,0.4003],[0.1167,0.4122],[0.1189,0.4855],[0.1464,0.5259],[0.1316,0.5486],[0.1316,0.5679],[0.1443,0.6111],[0.1443,0.6361],[0.157,0.673],[0.1867,0.7128],[0.1968,0.7156],[0.21,0.7298],[0.2396,0.7384],[0.2964,0.7185],[0.3155,0.7043],[0.3261,0.6736],[0.3451,0.6503],[0.3515,0.6196],[0.3727,0.5793],[0.3684,0.5429],[0.379,0.5054],[0.379,0.3923],[0.3621,0.3384],[0.3324,0.2901],[0.3138,0.2872],[0.2964,0.2673],[0.2667,0.2474]]]},{"depth":0.5931,"area":5391.26,"outline":[[[0.193,0.3156],[0.1739,0.3355],[0.1697,0.3497],[0.1676,0.4429],[0.1718,0.4628],[0.2015,0.4997],[0.2244,0.5054],[0.2269,0.5139],[0.1464,0.6168],[0.1443,0.6645],[0.1485,0.6787],[0.1718,0.7043],[0.2201,0.7156],[0.235,0.7071],[0.2604,0.6759],[0.3006,0.6077],[0.3133,0.5741],[0.3367,0.548],[0.3621,0.4855],[0.3642,0.4605],[0.3494,0.4349],[0.3392,0.4321],[0.3155,0.398],[0.2883,0.381],[0.2604,0.344],[0.2117,0.3156],[0.193,0.3156]]]}],"dice":0.8933},
    survey: {"cue":[0.251,0.4758,0.4264],"decisions":"kidney yes, liver no, pancreas no"}
  },
  survey: {
    file: "survey.webp",
    views: [{"tile":96,"aspect":0.8931,"start":5,"depth":[0.078125,0.140625,0.203125,0.265625,0.328125,0.390625,0.453125,0.515625,0.578125,0.640625,0.734375,0.890625],"height":0.8958}],
    code: "P009",
    survey: {"cue":[0.7792,0.3239,0.465],"decisions":"kidney yes, liver yes, pancreas yes"}
  },
  caliper: {
    file: "caliper.webp",
    views: [{"tile":96,"aspect":0.5944,"start":5,"depth":[0.046875,0.109375,0.203125,0.296875,0.359375,0.453125,0.546875,0.640625,0.671875,0.765625,0.859375,0.953125],"height":0.8958}],
    code: "P010",
    compare: {"organ":"kidney","marks":[[0.3111,0.5334,0.6529],[0.7067,0.2725,0.6577],[0.2992,0.3628,0.682]],"measurement":[0.321,0.2993,0.2693,0.4197,0.6868],"winner":"C","mm":33,"width":373.32}
  },
  first: {
    file: "first.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.234375,0.296875,0.359375,0.421875,0.515625,0.578125,0.640625,0.703125,0.765625,0.890625]},{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.234375,0.296875,0.359375,0.421875,0.515625,0.578125,0.640625,0.703125,0.765625,0.890625]}],
    code: "P011",
    phase: {"destination":0,"point":[0.6826,0.4306,0.5059]}
  },
  second: {
    file: "second.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.234375,0.296875,0.359375,0.421875,0.515625,0.578125,0.640625,0.703125,0.765625,0.890625]},{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.078125,0.140625,0.234375,0.328125,0.390625,0.484375,0.578125,0.671875,0.765625,0.859375,0.953125]}],
    code: "P012",
    phase: {"destination":1,"point":[0.538,0.6689,0.3308]}
  },
  paired: {
    file: "paired.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.234375,0.296875,0.359375,0.421875,0.515625,0.578125,0.640625,0.703125,0.765625,0.890625]},{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.234375,0.296875,0.359375,0.421875,0.515625,0.578125,0.640625,0.703125,0.765625,0.890625]}],
    code: "P013",
    phase: {"destination":1,"point":[0.624,0.581,0.514]}
  },
  close: {
    file: "close.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.140625,0.234375,0.328125,0.421875,0.515625,0.609375,0.703125,0.734375,0.796875,0.890625,0.953125]},{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.078125,0.140625,0.234375,0.328125,0.421875,0.515625,0.609375,0.703125,0.765625,0.859375,0.953125]}],
    code: "P014",
    link: {"marks":[[0.374,0.6103,0.714],[0.3916,0.5654,0.714],[0.3779,0.5361,0.722]],"points":[[0.4169,0.5927,0.6939],[0.4326,0.5478,0.6901],[0.4169,0.5205,0.6977]]}
  },
  distant: {
    file: "distant.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.109375,0.171875,0.234375,0.296875,0.390625,0.453125,0.546875,0.609375,0.703125,0.734375,0.890625]},{"tile":96,"aspect":1,"start":5,"depth":[0.046875,0.109375,0.171875,0.234375,0.296875,0.390625,0.453125,0.546875,0.703125,0.734375,0.765625,0.890625]}],
    code: "P015",
    link: {"marks":[[0.5029,0.4443,0.7425],[0.5439,0.5654,0.1013],[0.6455,0.5068,0.7126],[0.8134,0.5283,0.7093]],"points":[[0.4599,0.415,0.7585],[0.5498,0.5439,0.0941],[0.6455,0.4697,0.7208],[0.8408,0.497,0.7174]]}
  },
  follow: {
    file: "follow.webp",
    views: [{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.203125,0.265625,0.328125,0.390625,0.453125,0.515625,0.609375,0.703125,0.859375,0.953125]},{"tile":96,"aspect":1,"start":5,"depth":[0.078125,0.140625,0.203125,0.265625,0.328125,0.453125,0.484375,0.578125,0.671875,0.765625,0.859375,0.953125]}],
    code: "P016",
    link: {"marks":[[0.5537,0.6337,0.5035],[0.7763,0.4716,0.7029],[0.3037,0.4111,0.4616],[0.4501,0.458,0.5127]],"points":[[0.54,0.7099,0.4897],[0.7451,0.5478,0.6867],[0.2548,0.497,0.4462],[0.333,0.5283,0.4897]]}
  },
  nodule: {
    file: "1.jpg",
    views: [{"aspect":1,"start":7,"depth":[0.0594,0.1988,0.2766,0.3545,0.5102,0.666,0.6865,0.707,0.7234,0.7439,0.8422,0.9406],"height":0.761}],
    code: "P017",
    find: {"points":[[0.7412,0.4384,0.7069]]}
  },
  organs: {
    file: "5.jpg",
    views: [{"aspect":0.6289,"start":9,"depth":[0.0589,0.1968,0.3348,0.4698,0.5503,0.6193,0.7256,0.8434,0.8606,0.8836,0.9009,0.921],"height":0.896}],
    code: "P018",
    survey: {"cue":[0.7607,0.4984,0.8836],"decisions":"kidney yes, liver yes, pancreas no"}
  },
  gland: {
    file: "6.jpg",
    views: [{"aspect":0.7051,"start":6,"depth":[0.0597,0.1578,0.2547,0.3528,0.471,0.49,0.5112,0.529,0.5491,0.6472,0.7453,0.9403],"height":0.896,"width":387}],
    code: "P019",
    compare: {"organ":"pancreatic","marks":[[0.6513,0.5886,0.484],[0.5849,0.5969,0.5112]],"measurement":[0.6474,0.5443,0.5458,0.6385,0.5088],"winner":"B","mm":47,"width":387.07}
  },
  contrast: {
    file: "7.jpg",
    views: [{"aspect":1,"start":5,"depth":[0.0619,0.2362,0.3326,0.4335,0.4518,0.4794,0.4885,0.5115,0.6078,0.7225,0.8234,0.9381]},{"aspect":1,"start":6,"depth":[0.0603,0.1585,0.2567,0.3549,0.4531,0.471,0.4933,0.5112,0.529,0.6272,0.7254,0.9397]}],
    code: "P020",
    phase: {"destination":0,"point":[0.7236,0.6279,0.4793]}
  },
  baseline: {
    file: "8.jpg",
    views: [{"aspect":1,"start":5,"depth":[0.0597,0.1962,0.2747,0.3532,0.3737,0.3908,0.4113,0.4317,0.5478,0.6843,0.8038,0.9403]},{"aspect":1,"start":5,"depth":[0.0617,0.1983,0.275,0.355,0.3717,0.385,0.4117,0.4317,0.5483,0.685,0.8017,0.9383]}],
    code: "P021",
    link: {"marks":[[0.458,0.6689,0.5034],[0.7802,0.4658,0.3907],[0.6142,0.7119,0.4726],[0.5615,0.6572,0.4658]],"points":[[0.4833,0.6669,0.505],[0.8017,0.4306,0.385],[0.6494,0.7158,0.475],[0.5869,0.663,0.4616]]}
  }
};

// Keep the physical proportions of each scan. A projection has black margins
// above and below the volume, so its vertical extent is stored separately.
function drawSlice(canvas, image, item, scan, plane, height, reveal=false) {
  const ctx = canvas.getContext('2d');
  const view = item.views[scan];
  const width = height / view.aspect;
  const left = (canvas.width - width) / 2, top = (canvas.height - height) / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const tile=view.tile||288;
  ctx.drawImage(image, plane%4*tile,(scan*3+Math.floor(plane/4))*tile,
    tile,tile,left,top,width,height);
  ctx.save();

  if (view.width) {
    const length = width * 50 / view.width;
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 4;
    ctx.fillRect(20, canvas.height - 19, length, 3);
    ctx.font = '22px system-ui';
    ctx.fillText('50 mm', 20, canvas.height - 28);
  }
  ctx.restore();
  ctx.save();
  const unit=canvas.height/560;
  const X=x=>left+width*x, Y=y=>top+height*y;
  ctx.lineWidth=3*unit;
  ctx.shadowColor='#000';
  ctx.shadowBlur=3*unit;
  ctx.font='bold '+Math.round(25*unit)+'px system-ui';
  const onPlane=z=>nearest(view,z)===plane;
  for(const m of [...(item.marks||[]),...(reveal?item.result||[]:[])]){
    const [x,y,z]=m.point;
    if(scan!==m.scan||!onPlane(z))continue;
    ctx.strokeStyle=ctx.fillStyle=item.marks.includes(m)?'#58e5f2':'#ffe184';
    ctx.beginPath();
    ctx.arc(X(x),Y(y),16*unit,0,2*Math.PI);
    ctx.stroke();
    if(m.label)ctx.fillText(m.label,X(x)+18*unit,Y(y)-12*unit);
  }
  if(reveal){
    ctx.strokeStyle='#ffe184';
    if(item.box){
      const [a,b]=item.box;
      if(plane>=nearest(view,a[2])&&plane<=nearest(view,b[2]))
        ctx.strokeRect(X(a[0]),Y(a[1]),(b[0]-a[0])*width,(b[1]-a[1])*height);
    }
    if(item.measurement){
      const [x,y,u,v,z]=item.measurement;
      if(onPlane(z)){
        ctx.beginPath();ctx.moveTo(X(x),Y(y));ctx.lineTo(X(u),Y(v));ctx.stroke();
      }
    }
    for(const trace of item.contours||[]){
      if(!onPlane(trace.depth))continue;
      for(const line of trace.outline){
        ctx.beginPath();
        line.forEach(([x,y])=>ctx.lineTo(X(x),Y(y)));
        ctx.closePath();ctx.stroke();
      }
    }
  }
  ctx.restore();
  canvas.setAttribute('aria-valuenow', plane + 1);
}

function drawVolume(canvas, image, view, plane, angle, height, line) {
  const ctx = canvas.getContext('2d');
  const side = height / view.height;
  const left = (canvas.width - side) / 2, top = (canvas.height - side) / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const tile=view.tile||192;
  ctx.drawImage(image,angle%4*tile,3*(view.tile||288)+Math.floor(angle/4)*tile,
    tile,tile,left,top,side,side);
  line.style.top = (50 + (.5 - view.depth[plane]) * height / canvas.height * 100) + '%';
  canvas.setAttribute('aria-valuenow', angle * 30);
  canvas.setAttribute('aria-valuetext', angle * 30 + ' degrees, slice ' + (plane + 1) + ' of 12');
}

function browse(canvas, initial, paint, volume) {
  let position = initial, drag;
  function show(value) {
    const next = volume ? (value % 12 + 12) % 12 : Math.min(11, Math.max(0, value));
    if (position === next) return;
    position = next;
    paint(position);
  }
  function begin(event) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    const nearLine = event.target === volume?.line;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, axis: nearLine ? null : 'x'};
    if (nearLine) drag.depth = volume.view.depth[volume.plane()];
    canvas.setPointerCapture(event.pointerId);
  }
  canvas.onpointerdown = begin;
  if (volume) volume.line.onpointerdown = begin;
  canvas.onpointermove = event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.axis) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 3) return;
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
      if (drag.axis === 'y') canvas.parentElement.classList.add('sliding');
    }
    if (drag.axis === 'y') {
      // The twelve sampled slices are not equally spaced in the scan.
      const span = canvas.getBoundingClientRect().height * volume.height / canvas.height;
      const depth = drag.depth - dy / span;
      const levels = volume.view.depth;
      volume.select(levels.reduce((best, z, i) =>
        Math.abs(z - depth) < Math.abs(levels[best] - depth) ? i : best, 0));
      return;
    }
    const step = Math.max(9, canvas.clientWidth / 16);
    const offset = Math.trunc(dx / step);
    if (offset) {
      drag.x += offset * step;
      show(position + offset);
    }
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    if (volume) canvas.parentElement.classList.remove('sliding');
  };
  canvas.onkeydown = event => {
    const keys = {ArrowRight: position+1, ArrowUp: position+1, ArrowLeft: position-1,
      ArrowDown: position-1, Home: 0, End: 11};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    if (volume && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
      volume.select(volume.plane() + (event.key === 'ArrowUp' ? 1 : -1));
    } else show(keys[event.key]);
  };
  return show;
}

function mount(task, index) {
  const item=example(task,task.cases[0]);
  const id = index + 1;
  const article = document.createElement('article');
  article.id = 't' + id;
  article.className = 'example';
  article.setAttribute('aria-labelledby', 'heading' + id);
  article.innerHTML = `
    <figure class="scans" aria-label="${item.title} example"></figure>
    <div>
      <h3 id="heading${id}"><span>T${id}</span>${item.title}
        <a class="demo" href="chat.html?task=${id}" aria-label="Open T${id} ${item.title} replays" title="${item.title} replays"><svg aria-hidden="true"><use href="#i-bot"/></svg></a>
      </h3>
      <p>${item.question.replaceAll('[x, y, z]', '[x,\u00a0y,\u00a0z]')}</p>
      <div class="answer">${item.answerLabel||'Answer'}
        <button type="button" class="reveal" aria-expanded="false" aria-label="Reveal answer for T${id}" aria-controls="truth${id}">
          <span class="truth" id="truth${id}" aria-hidden="true">${item.answer}</span>
          <span class="gift" aria-hidden="true"><svg><use href="#i-bow"/></svg></span>
        </button>
      </div>
    </div>`;
  const reveal = article.querySelector('.reveal');
  reveal.addEventListener('click', () => {
    const show = reveal.getAttribute('aria-expanded') !== 'true';
    reveal.setAttribute('aria-expanded', String(show));
    if(single && item.contours) selectSlice(show?nearest(first,item.contours[0].depth):first.start);
    paint();
    reveal.querySelector('.truth').setAttribute('aria-hidden', String(!show));
    reveal.setAttribute('aria-label', show ? 'Answer: ' + item.answer + '. Hide answer' : 'Reveal answer for T' + id);
  });
  const figure = article.querySelector('figure');
  const first = item.views[0];
  const single = item.views.length === 1;
  const labels = item.labels || ['CT slice', 'Volume rotation'];
  const ratios = [1 / first.aspect, single ? .9 / first.height : 1 / item.views[1].aspect];
  const total = ratios[0] + ratios[1];
  const height = Math.min(560, 1320 / total);
  const planes = item.views.map(view => view.start);
  let angle = 0, line, selectSlice;
  const image = new Image();
  const canvases = labels.map((label, i) => {
    const canvas = document.createElement('canvas');
    const volume = single && i === 1;
    canvas.width = Math.round(1320 * ratios[i] / total);
    canvas.height = 560;
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'slider');
    canvas.setAttribute('aria-label', item.title + ' — ' + label);
    canvas.setAttribute('aria-valuemin', volume ? 0 : 1);
    canvas.setAttribute('aria-valuemax', volume ? 330 : 12);
    canvas.setAttribute('aria-valuenow', volume ? 0 : planes[i] + 1);
    if (volume) {
      const projection = document.createElement('div');
      projection.className = 'projection';
      projection.style.flexBasis = canvas.width + 'px';
      line = document.createElement('span');
      line.className = 'plane';
      line.setAttribute('aria-hidden', 'true');
      projection.append(canvas, line);
      figure.append(projection);
      browse(canvas, angle, value => { angle = value; paint(); },
        {line, height, view: first, plane: () => planes[0], select: selectSlice});
    } else {
      figure.append(canvas);
      selectSlice = browse(canvas, planes[i], value => { planes[i] = value; paint(); });
    }
    return canvas;
  });
  function paint() {
    if (!image.naturalWidth) return;
    planes.forEach((plane, i) => drawSlice(canvases[i], image, item, i, plane, height,
      reveal.getAttribute('aria-expanded')==='true'));
    if (single) drawVolume(canvases[1], image, first, planes[0], angle, height, line);
  }
  document.getElementById('examples').append(article);
  image.onload = paint;
  image.src = 'ct/' + item.file;
}

if (document.getElementById('examples')) tasks.forEach(mount);
