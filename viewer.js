// Each preview uses twelve selected planes per scan. Depth is measured in the original volume.
const examples = [
  {
    title: "Detection",
    answer: "Yes",
    replay: true,
    question: "Review both lungs on this chest CT. Choose where to take up to two closer views, then check whether a suspected nodule is also visible on neighbouring slices. Does either lung contain a nodule? Answer yes or no.",
    views: [{"aspect":1,"start":7,"depth":[0.0594,0.1988,0.2766,0.3545,0.5102,0.666,0.6865,0.707,0.7234,0.7439,0.8422,0.9406],"height":0.761}]
  },
  {
    title: "Localization",
    answer: "[334, 321, 671]",
    question: "Inspect both kidneys for a lesion. If you find more than one, choose one and mark a point inside it, as close to its centre as possible. Report [x, y, z] on a scale of 0 to 999 along each axis of the full scan.",
    views: [{"aspect":0.747,"start":7,"depth":[0.0644,0.1994,0.3344,0.4693,0.5491,0.6288,0.6472,0.6718,0.684,0.7025,0.819,0.9356],"height":0.896}]
  },
  {
    title: "Regional counting",
    answer: "[0, 2, 1]",
    question: "Divide the scan into three equal parts along the slice axis. Count each rib fracture once, in the part that contains its centre. Give the three counts in slice order, using 3 for any count of three or more.",
    views: [{"aspect":1,"start":6,"depth":[0.0609,0.1771,0.296,0.4122,0.5482,0.568,0.5793,0.6076,0.6275,0.653,0.7125,0.9391],"height":0.896}]
  },
  {
    title: "Additional lesion search",
    answer: "[727, 535, 418]",
    replay: true,
    question: "The blue circle marks a known liver lesion. Search the rest of the liver for a separate lesion, taking care not to count the marked one again on a nearby slice. Return its centre as [x, y, z], using the 0–999 scale, or [] if you find no other lesion.",
    given: [0,0.629,0.644,0.765],
    views: [{"aspect":0.7353,"start":8,"depth":[0.0714,0.1531,0.2347,0.3163,0.4184,0.5612,0.7245,0.7449,0.7653,0.7857,0.8061,0.9286],"height":0.635}]
  },
  {
    title: "Organ search",
    answer: "[1, 0]",
    replay: true,
    question: "The marked liver lesion has already been recorded. Check both kidneys and the pancreas for other lesions. Return two values, one for the kidneys together and one for the pancreas, in that order. Use 1 for a lesion and 0 for none.",
    given: [0,0.761,0.498,0.884],
    views: [{"aspect":0.6289,"start":9,"depth":[0.0589,0.1968,0.3348,0.4698,0.5503,0.6193,0.7256,0.8434,0.8606,0.8836,0.9009,0.921],"height":0.896}]
  },
  {
    title: "Diameter measurement",
    answer: "47 mm",
    question: "Inspect the pancreas across slices. For each lesion, find the slice on which it has the longest diameter. Use the scale bar to measure the largest of these diameters and report the length to the nearest millimetre.",
    views: [{"aspect":0.7051,"start":6,"depth":[0.0597,0.1578,0.2547,0.3528,0.471,0.49,0.5112,0.529,0.5491,0.6472,0.7453,0.9403],"height":0.896,"width":387}]
  },
  {
    title: "Dual-phase localization",
    answer: "[723, 627, 479]   [702, 635, 493]",
    replay: true,
    question: "The left and right scans show two contrast phases from the same patient. Search each phase independently for a liver lesion. Report one point inside a lesion in each scan as [x, y, z], using the 0–999 scale, left scan first.",
    labels: ["Phase 1","Phase 2"],
    views: [{"aspect":1,"start":5,"depth":[0.0619,0.2362,0.3326,0.4335,0.4518,0.4794,0.4885,0.5115,0.6078,0.7225,0.8234,0.9381]},{"aspect":1,"start":6,"depth":[0.0603,0.1585,0.2567,0.3549,0.4531,0.471,0.4933,0.5112,0.529,0.6272,0.7254,0.9397]}]
  },
  {
    title: "Lesion tracking",
    answer: "[801, 430, 385]",
    replay: true,
    question: "The blue circle in the baseline scan on the left marks the lesion to track. Use nearby anatomy to find the same lesion in the follow-up scan on the right. Report its centre [x, y, z] in the follow-up scan on the 0–999 scale.",
    labels: ["Baseline","Follow-up"],
    given: [0,0.78,0.466,0.391],
    views: [{"aspect":1,"start":5,"depth":[0.0597,0.1962,0.2747,0.3532,0.3737,0.3908,0.4113,0.4317,0.5478,0.6843,0.8038,0.9403]},{"aspect":1,"start":5,"depth":[0.0617,0.1983,0.275,0.355,0.3717,0.385,0.4117,0.4317,0.5483,0.685,0.8017,0.9383]}]
  },
  {
    title: "Nodule history",
    answer: "0",
    replay: true,
    question: "The right scan shows a lung nodule marked at follow-up. Find the corresponding region in the earlier scan on the left. Was this particular nodule already visible, or is it new? Answer 0 for previously visible or 1 for new.",
    labels: ["Earlier","Follow-up"],
    given: [1,0.282,0.62,0.55],
    views: [{"aspect":1,"start":6,"depth":[0.0625,0.1756,0.2946,0.4137,0.5506,0.5685,0.5923,0.6101,0.628,0.7054,0.7827,0.9375]},{"aspect":1,"start":6,"depth":[0.059,0.1584,0.2764,0.3944,0.5124,0.5311,0.5497,0.5683,0.587,0.6677,0.7609,0.941]}]
  }
];

// Keep the physical proportions of each scan. A projection has black margins
// above and below the volume, so its vertical extent is stored separately.
function drawSlice(canvas, image, item, scan, plane, height) {
  const ctx = canvas.getContext('2d');
  const view = item.views[scan];
  const width = height / view.aspect;
  const left = (canvas.width - width) / 2, top = (canvas.height - height) / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, plane % 4 * 288, scan * 864 + Math.floor(plane / 4) * 288,
    288, 288, left, top, width, height);

  if (view.width) {
    const length = width * 50 / view.width;
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 4;
    ctx.fillRect(20, canvas.height - 19, length, 3);
    ctx.font = '22px system-ui';
    ctx.fillText('50 mm', 20, canvas.height - 28);
  }
  if (item.given && item.given[0] === scan && plane === view.start) {
    const [, x, y] = item.given;
    ctx.strokeStyle = '#58e5f2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(left + width * x, top + height * y, 19, 0, Math.PI * 2);
    ctx.stroke();
  }
  canvas.setAttribute('aria-valuenow', plane + 1);
}

function drawVolume(canvas, image, view, plane, angle, height, line) {
  const ctx = canvas.getContext('2d');
  const side = height / view.height;
  const left = (canvas.width - side) / 2, top = (canvas.height - side) / 2;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, angle % 4 * 192, 864 + Math.floor(angle / 4) * 192,
    192, 192, left, top, side, side);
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

function mount(item, index) {
  const id = index + 1;
  const article = document.createElement('article');
  article.id = 't' + id;
  article.className = 'example';
  article.setAttribute('aria-labelledby', 'heading' + id);
  article.innerHTML = `
    <figure class="scans" aria-label="${item.title} example"></figure>
    <div>
      <h3 id="heading${id}"><span>T${id}</span>${item.title}
        ${item.replay ? `<a class="demo" href="chat.html#t${id}" aria-label="Play ${item.title} example" title="Play example"><svg aria-hidden="true"><use href="#i-bot"/></svg></a>` : ''}
      </h3>
      <p>${item.question.replaceAll('[x, y, z]', '[x,\u00a0y,\u00a0z]')}</p>
      <div class="answer">Answer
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
    planes.forEach((plane, i) => drawSlice(canvases[i], image, item, i, plane, height));
    if (single) drawVolume(canvases[1], image, first, planes[0], angle, height, line);
  }
  document.getElementById('examples').append(article);
  image.onload = paint;
  image.src = 'ct/' + id + '.jpg';
}

if (document.getElementById('examples')) examples.forEach(mount);
