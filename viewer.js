// Each preview uses twelve selected planes per scan. Depth is measured in the original volume.
const examples = [
  {
    title: "Detection",
    question: "Is a lung nodule visible on this CT? Answer yes or no.",
    answer: "Yes. A lung nodule is visible at the marked location.",
    marks: [[0,0.741,0.438,0.705]],
    views: [{"aspect":1,"start":7,"depth":[0.0594,0.1988,0.2766,0.3545,0.5102,0.666,0.6865,0.707,0.7234,0.7439,0.8422,0.9406],"height":0.761}]
  },
  {
    title: "Localization",
    question: "Find a kidney lesion. Give one point inside it as [x, y, z], using a scale of 0 to 999 along each axis.",
    answer: "[334, 321, 671]",
    marks: [[0,0.335,0.321,0.672]],
    views: [{"aspect":0.747,"start":7,"depth":[0.0644,0.1994,0.3344,0.4693,0.5491,0.6288,0.6472,0.6718,0.684,0.7025,0.819,0.9356],"height":0.896}]
  },
  {
    title: "Regional counting",
    question: "Divide the scan into three equal depth ranges. How many distinct rib fractures are in each range? Give the counts in slice order, using 3 for three or more.",
    answer: "[0, 2, 1]",
    marks: [[0,0.835,0.589,0.579],[0,0.827,0.577,0.653],[0,0.813,0.56,0.712]],
    views: [{"aspect":1,"start":6,"depth":[0.0609,0.1771,0.296,0.4122,0.5482,0.568,0.5793,0.6076,0.6275,0.653,0.7125,0.9391],"height":0.896}]
  },
  {
    title: "Additional lesion search",
    question: "The marked liver lesion is already known. Where is the centre of a different liver lesion? Give its [x, y, z] coordinates, or return [] if there is none.",
    answer: "[727, 535, 418]",
    given: [0,0.629,0.644,0.765],
    marks: [[0,0.728,0.536,0.418]],
    views: [{"aspect":0.7353,"start":8,"depth":[0.0714,0.1531,0.2347,0.3163,0.4184,0.5612,0.7245,0.7449,0.7653,0.7857,0.8061,0.9286],"height":0.635}]
  },
  {
    title: "Organ search",
    question: "Beyond the marked liver lesion, do the kidneys or pancreas contain a lesion? Answer for the kidneys first and the pancreas second, using 1 for yes and 0 for no.",
    answer: "[1, 0] — Kidneys only.",
    given: [0,0.761,0.498,0.884],
    marks: [[0,0.743,0.554,0.619]],
    views: [{"aspect":0.6289,"start":9,"depth":[0.0589,0.1968,0.3348,0.4698,0.5503,0.6193,0.7256,0.8434,0.8606,0.8836,0.9009,0.921],"height":0.896}]
  },
  {
    title: "Diameter measurement",
    question: "Which pancreatic lesion has the largest diameter on an axial slice? Report that diameter to the nearest millimetre.",
    answer: "47 mm",
    marks: [[0,0.585,0.597,0.511]],
    ends: [[0.647,0.544,0.509],[0.546,0.639,0.509]],
    views: [{"aspect":0.7051,"start":6,"depth":[0.0597,0.1578,0.2547,0.3528,0.471,0.49,0.5112,0.529,0.5491,0.6472,0.7453,0.9403],"height":0.896,"width":387}]
  },
  {
    title: "Dual-phase localization",
    question: "Find a liver lesion in each contrast phase. Give one [x, y, z] point inside a lesion in the first phase, followed by one in the second.",
    answer: "[723, 627, 479] and [702, 635, 493]",
    labels: ["Phase 1","Phase 2"],
    marks: [[0,0.724,0.628,0.479],[1,0.702,0.636,0.493]],
    views: [{"aspect":1,"start":5,"depth":[0.0619,0.2362,0.3326,0.4335,0.4518,0.4794,0.4885,0.5115,0.6078,0.7225,0.8234,0.9381]},{"aspect":1,"start":6,"depth":[0.0603,0.1585,0.2567,0.3549,0.4531,0.471,0.4933,0.5112,0.529,0.6272,0.7254,0.9397]}]
  },
  {
    title: "Lesion tracking",
    question: "Where is the marked lesion on the follow-up CT? Report its centre as [x, y, z].",
    answer: "[801, 430, 385]",
    labels: ["Baseline","Follow-up"],
    given: [0,0.78,0.466,0.391],
    marks: [[1,0.802,0.431,0.385]],
    views: [{"aspect":1,"start":5,"depth":[0.0597,0.1962,0.2747,0.3532,0.3737,0.3908,0.4113,0.4317,0.5478,0.6843,0.8038,0.9403]},{"aspect":1,"start":5,"depth":[0.0617,0.1983,0.275,0.355,0.3717,0.385,0.4117,0.4317,0.5483,0.685,0.8017,0.9383]}]
  },
  {
    title: "Nodule history",
    question: "The follow-up CT shows a marked lung nodule. Was it already visible on the earlier scan, or is it new?",
    answer: "Already visible on the earlier scan.",
    labels: ["Earlier","Follow-up"],
    given: [1,0.282,0.62,0.55],
    marks: [[0,0.272,0.581,0.592]],
    views: [{"aspect":1,"start":6,"depth":[0.0625,0.1756,0.2946,0.4137,0.5506,0.5685,0.5923,0.6101,0.628,0.7054,0.7827,0.9375]},{"aspect":1,"start":6,"depth":[0.059,0.1584,0.2764,0.3944,0.5124,0.5311,0.5497,0.5683,0.587,0.6677,0.7609,0.941]}]
  }
];

function nearest(view, z) {
  return view.depth.reduce((best, depth, i) =>
    Math.abs(depth - z) < Math.abs(view.depth[best] - z) ? i : best, 0);
}

function drawSlice(canvas, image, item, scan, plane, revealed) {
  const ctx = canvas.getContext('2d');
  const view = item.views[scan];
  const size = canvas.width, height = size * view.aspect, top = (size - height) / 2;
  const y = value => top + value * height;
  ctx.clearRect(0, 0, size, size);
  ctx.drawImage(image, plane % 4 * 288, scan * 864 + Math.floor(plane / 4) * 288,
    288, 288, 0, top, size, height);
  ctx.lineWidth = 3;
  ctx.shadowColor = 'black';
  ctx.shadowBlur = 4;
  if (view.width) {
    const length = size * 50 / view.width;
    ctx.fillStyle = '#fff';
    ctx.fillRect(24, size - 36, length, 3);
    ctx.font = '23px system-ui';
    ctx.fillText('50 mm', 24, size - 48);
  }
  function ring([id, x, v, z], color) {
    if (id !== scan || nearest(view, z) !== plane) return;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(size * x, y(v), 20, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (item.given) ring(item.given, '#58e5f2');
  if (!revealed) return;
  if (item.ends) {
    const [a, b] = item.ends;
    if (nearest(view, a[2]) !== plane) return;
    ctx.strokeStyle = '#ffd36a';
    ctx.beginPath();
    ctx.moveTo(size * a[0], y(a[1]));
    ctx.lineTo(size * b[0], y(b[1]));
    ctx.stroke();
  } else {
    item.marks.forEach(point => ring(point, '#ffd36a'));
  }
}

function drawLocator(canvas, image, view, plane, angle) {
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  ctx.drawImage(image, angle % 4 * 192, 864 + Math.floor(angle / 4) * 192,
    192, 192, 0, 0, size, size);
  ctx.fillStyle = '#65e4f3';
  ctx.fillRect(size * .045, size * (.5 + (.5 - view.depth[plane]) * view.height), size * .91, 2);
  canvas.setAttribute('aria-valuenow', angle * 30);
}

function drag(canvas, change) {
  let start;
  canvas.onpointerdown = event => {
    start = event.clientX;
    canvas.setPointerCapture(event.pointerId);
  };
  canvas.onpointermove = event => {
    if (!canvas.hasPointerCapture(event.pointerId)) return;
    const distance = event.clientX - start;
    const steps = Math.trunc(distance / Math.max(10, canvas.clientWidth / 16));
    if (!steps) return;
    start = event.clientX;
    change(steps);
  };
}

function mount(item, index) {
  const id = index + 1;
  const article = document.createElement('article');
  article.id = 't' + id;
  article.className = 'example';
  article.setAttribute('aria-labelledby', 'heading' + id);
  const labels = item.labels || ['Axial'];
  const views = labels.map((label, i) => `
    <div class="scan">
      <canvas width="576" height="576" aria-label="T${id} ${label} CT"></canvas>
      <div class="controls">
        <div class="labels">
          <label for="slice${id}-${i}">${label}</label>
          <output for="slice${id}-${i}"></output>
        </div>
        <input type="range" min="1" max="12" value="${item.views[i].start + 1}"
          id="slice${id}-${i}" aria-label="T${id} ${label} slice">
      </div>
    </div>`).join('');
  const locator = `
    <div class="scan">
      <canvas class="rotate" role="slider" tabindex="0" aria-label="T${id} volume rotation"
        aria-valuemin="0" aria-valuemax="330" aria-valuenow="30" width="384" height="384"></canvas>
      <div class="rotator">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 9 5 5 1 9M5 5v5c0 3 4 5 9 5s9-2 9-5-4-5-9-5m1 10 4 4 4-4"/></svg>
        Drag to rotate
      </div>
    </div>`;
  article.innerHTML = `
    <figure class="scans${item.labels ? ' pair' : ''}" aria-label="${item.title} example">
      ${views}${item.labels ? '' : locator}
    </figure>
    <div>
      <h3 id="heading${id}"><span>T${id}</span>${item.title}</h3>
      <p>${item.question.replaceAll('[x, y, z]', '[x,\u00a0y,\u00a0z]')}</p>
      <button type="button" class="toggle" aria-expanded="false" aria-controls="result${id}">Show reference</button>
      <p class="answer" id="result${id}" hidden>${item.answer}</p>
    </div>`;
  document.getElementById('examples').append(article);

  const image = new Image();
  const planes = [...article.querySelectorAll('input')];
  const canvases = article.querySelectorAll('canvas');
  const outputs = article.querySelectorAll('output');
  const volume = article.querySelector('.rotate');
  const button = article.querySelector('button');
  const result = article.querySelector('.answer');
  let angle = 1;
  function paint() {
    planes.forEach((input, i) => {
      const plane = input.valueAsNumber - 1;
      const band = id === 3 ? ['First', 'Middle', 'Last'][Math.floor(item.views[i].depth[plane] * 3)] : '';
      if (band) article.querySelector('label').textContent = band + ' third';
      outputs[i].value = input.value + ' / 12';
      input.setAttribute('aria-valuetext', 'Slice ' + input.value + ' of 12');
      if (!image.naturalWidth) return;
      drawSlice(canvases[i], image, item, i, plane, !result.hidden);
      if (volume) drawLocator(volume, image, item.views[i], plane, angle);
    });
  }
  planes.forEach((input, i) => {
    input.oninput = paint;
    drag(canvases[i], steps => {
      input.value = input.valueAsNumber + steps;
      paint();
    });
  });
  if (volume) {
    const rotate = steps => { angle = ((angle + steps) % 12 + 12) % 12; paint(); };
    drag(volume, rotate);
    volume.onkeydown = event => {
      const moves = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -angle, End: 11-angle};
      if (!Object.hasOwn(moves, event.key)) return;
      event.preventDefault();
      rotate(moves[event.key]);
    };
  }
  button.onclick = () => {
    result.hidden = !result.hidden;
    button.setAttribute('aria-expanded', String(!result.hidden));
    button.textContent = result.hidden ? 'Show reference' : 'Hide reference';
    planes.forEach((input, i) => {
      const target = item.marks.find(point => point[0] === i);
      input.value = 1 + (!result.hidden && target ? nearest(item.views[i], target[3]) : item.views[i].start);
    });
    paint();
  };
  image.onload = paint;
  image.src = 'ct/' + id + '.jpg';
  paint();
}

examples.forEach(mount);
