# Where2InspeCT: Benchmarking Active Visual Search of Medical Agents in 3D CT

[Explore the nine tasks](https://chizhang-805.github.io/Where2InspeCT/#tasks) · [Leaderboard](https://chizhang-805.github.io/Where2InspeCT/leaderboard.html) · [Download page](https://chizhang-805.github.io/Where2InspeCT/download.html)

Where2InspeCT evaluates how medical agents choose where to look when searching for and tracking lesions in 3D CT scans. Each example pairs a question with selected views from the training split. Drag a slice horizontally to browse the scan. On a 3D projection, drag horizontally to rotate or drag the horizontal line up and down to select a slice. With the projection focused, use the left and right arrow keys to rotate and the up and down arrow keys to change slices. A blue circle marks a finding supplied in the question.

Click an Answer ribbon to reveal the reference. The robot icon opens a [case replay](https://chizhang-805.github.io/Where2InspeCT/chat.html#t1). Right-click a conversation or select the chart icon to view its imaging record. The dialogue is scripted, and patient numbers are display aliases. The public examples use the training previews and omit personal histories. Message drafts stay on the page.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` in this directory and open [localhost](http://127.0.0.1:8000/). The site uses static HTML, CSS and JavaScript.

## Image credits

The [MIT license](LICENSE) covers the original website code. The images retain their respective licenses. The CT previews in `ct/` use selected, downsampled grayscale slices with adjusted display windows. The first six also include projections rendered from the scans. The viewer draws the annotations separately.

| Example | Source | Image license |
| --- | --- | --- |
| T1 | B. van Ginneken and C. Jacobs, [LUNA16](https://doi.org/10.5281/zenodo.3723295), derived from S. G. Armato III et al., [LIDC-IDRI](https://doi.org/10.7937/K9/TCIA.2015.LO9QL9SX), The Cancer Imaging Archive | [CC BY 4.0][by] and [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) for the underlying LIDC-IDRI images |
| T2, T4–T6 | P. R. A. S. Bassi et al., [AbdomenAtlas 3.0 Mini](https://huggingface.co/datasets/AbdomenAtlas/AbdomenAtlas3.0Mini) | [CC BY-NC-SA 4.0][sa], including these adaptations |
| T3 | L. Jin et al., RibFrac training set, [part 1](https://doi.org/10.5281/zenodo.3893508) and [part 2](https://doi.org/10.5281/zenodo.3893498) | [CC BY-NC 4.0][nc] |
| T7 | Luo et al., [multiphase liver CT](https://doi.org/10.57760/sciencedb.12207), [data paper](https://doi.org/10.1038/s41597-025-05125-2) | [CC BY 4.0][by] |
| T8 | Gatidis et al., [Longitudinal-CT](https://fdat.uni-tuebingen.de/records/75kj1-64747), [data paper](https://doi.org/10.1038/s41597-026-07466-y) | [CC BY-NC 4.0][nc] |
| T9 | National Lung Screening Trial Research Team. (2013). Data from the National Lung Screening Trial (NLST) [Data set]. The Cancer Imaging Archive. [https://doi.org/10.7937/TCIA.HMQ8-J677](https://doi.org/10.7937/TCIA.HMQ8-J677). Nodule links from B. Farina et al., [Longitudinal Dataset of Indeterminate Lung Nodules from CT Scans](https://doi.org/10.5281/zenodo.16792855). | [CC BY 4.0][by] |

The T7 and T8 previews use the [Universal Lesion Segmentation collection](https://huggingface.co/datasets/nielsRocholl/universal-lesion-segmentation). The three cover photographs show a [CT scanner](https://www.pexels.com/photo/computed-tomography-in-hospital-13176357/), a [radiologist reviewing scans](https://www.pexels.com/photo/doctor-holding-an-x-ray-8460380/) and a [scan room](https://www.pexels.com/photo/device-in-hospital-room-13176448/). All three are available under the [Pexels license](https://www.pexels.com/license/).

[by]: https://creativecommons.org/licenses/by/4.0/
[nc]: https://creativecommons.org/licenses/by-nc/4.0/
[sa]: https://creativecommons.org/licenses/by-nc-sa/4.0/
