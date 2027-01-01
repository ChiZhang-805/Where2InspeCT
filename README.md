# Where2InspeCT: Benchmarking How Medical Agents Seek Evidence Through Multi-Turn Vision–Language Interaction in 3D CT

[Explore the nine tasks](https://chizhang-805.github.io/Where2InspeCT/#tasks) · [Leaderboard](https://chizhang-805.github.io/Where2InspeCT/leaderboard.html) · [Download page](https://chizhang-805.github.io/Where2InspeCT/download.html)

Where2InspeCT studies how medical agents decide what to examine next while reading a 3D CT scan. The nine tasks use 2,783 training questions, 702 development questions and 10,577 test questions. The test set covers 4,824 scans from 4,207 patients.

## Explore a task

Drag across a CT to browse slices. On a projection, drag horizontally to rotate or move the horizontal line vertically to change slices. Arrow keys also work. Open the ribbon to reveal the reference. Cyan marks show the information available at the start of a review. Gold marks show examples of the resulting annotations.

The robot beside each task opens its own four conversations. Choose a case on the left or use the arrows beside the task name to switch tasks. Right-click a case or use the chart icon to open its record. Drafts stay on the page.

| Task | What the agent decides |
| --- | --- |
| [Find](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=1) | Where to mark each distinct finding in a scan |
| [Survey](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=2) | Which organs to inspect for additional disease |
| [Verify](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=3) | Which detector proposals to retain after review |
| [Map](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=4) | How far a box must extend to include separate tumour sites |
| [Handoff](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=5) | Which slice shows the greatest combined tumour area |
| [Rebuild](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=6) | Where to request a contour after seeing the previous one |
| [Compare](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=7) | Which lesion has the longest diameter and where to place its endpoints |
| [Phase](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=8) | Where to mark disease on a specified contrast acquisition |
| [Link](https://chizhang-805.github.io/Where2InspeCT/chat.html?task=9) | Which follow-up location corresponds to each baseline lesion |

The conversations are scripted teaching examples. They use display aliases and selected training images. Map, Handoff and Rebuild demonstrate their protocols with four AbdomenAtlas scans outside their scored pools. Their references come from the tumour masks. Rebuild illustrates one possible sequence of four requests. Its Dice value measures the reconstruction on held-out slices. Coordinates and contours refer to the original scan and are drawn on the nearest preview plane. The scaled previews illustrate the interaction. Formal scoring uses the original geometry.

## Local preview

`benchmark.js` holds the split counts, task names, example prompts, metrics and replay assignments. `viewer.js` renders the examples. `chat.js` contains the scripted exchanges. Keep the static counts in `index.html` and `download.html` in sync for readers without JavaScript.

Run `python -m http.server 8000 --bind 127.0.0.1` in this directory and open [localhost](http://127.0.0.1:8000/). The site uses static HTML, CSS and JavaScript.

## Image credits

The [MIT license](LICENSE) covers the original website code. The images retain their respective licenses. The CT previews in `ct/` use selected, downsampled grayscale slices with adjusted display windows. Single-scan replays include projections rendered from each volume. The viewer draws the annotations separately.

| Example | Source | Image license |
| --- | --- | --- |
| Find, Verify | B. van Ginneken and C. Jacobs, [LUNA16](https://doi.org/10.5281/zenodo.3723295), derived from S. G. Armato III et al., [LIDC-IDRI](https://doi.org/10.7937/K9/TCIA.2015.LO9QL9SX), The Cancer Imaging Archive | [CC BY 4.0][by] and [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) for the underlying LIDC-IDRI images |
| Survey, Map, Handoff, Rebuild, Compare | P. R. A. S. Bassi et al., [AbdomenAtlas 3.0 Mini](https://huggingface.co/datasets/AbdomenAtlas/AbdomenAtlas3.0Mini) | [CC BY-NC-SA 4.0][sa], including these adaptations |
| Rib fracture preview (3.jpg) | L. Jin et al., RibFrac training set, [part 1](https://doi.org/10.5281/zenodo.3893508) and [part 2](https://doi.org/10.5281/zenodo.3893498) | [CC BY-NC 4.0][nc] |
| Phase | Luo et al., [multiphase liver CT](https://doi.org/10.57760/sciencedb.12207), [data paper](https://doi.org/10.1038/s41597-025-05125-2) | [CC BY 4.0][by] |
| Link | Gatidis et al., [Longitudinal-CT](https://fdat.uni-tuebingen.de/records/75kj1-64747), [data paper](https://doi.org/10.1038/s41597-026-07466-y) | [CC BY-NC 4.0][nc] |
| Screening preview (9.jpg) | National Lung Screening Trial Research Team. (2013). Data from the National Lung Screening Trial (NLST) [Data set]. The Cancer Imaging Archive. [https://doi.org/10.7937/TCIA.HMQ8-J677](https://doi.org/10.7937/TCIA.HMQ8-J677). Nodule links from B. Farina et al., [Longitudinal Dataset of Indeterminate Lung Nodules from CT Scans](https://doi.org/10.5281/zenodo.16792855). | [CC BY 4.0][by] |

The Phase and Link previews use the [Universal Lesion Segmentation collection](https://huggingface.co/datasets/nielsRocholl/universal-lesion-segmentation). The three cover photographs show a [CT scanner](https://www.pexels.com/photo/computed-tomography-in-hospital-13176357/), a [radiologist reviewing scans](https://www.pexels.com/photo/doctor-holding-an-x-ray-8460380/) and a [scan room](https://www.pexels.com/photo/device-in-hospital-room-13176448/). All three are available under the [Pexels license](https://www.pexels.com/license/).

[by]: https://creativecommons.org/licenses/by/4.0/
[nc]: https://creativecommons.org/licenses/by-nc/4.0/
[sa]: https://creativecommons.org/licenses/by-nc-sa/4.0/
