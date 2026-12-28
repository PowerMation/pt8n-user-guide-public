// The examples index (/examples/, from examples/README.md) on the site: its table becomes a list of cards (T12, fix 21;
// src/components/captures/examples-index.ts). The Markdown keeps its table, readable in the repository and in the page's
// Markdown copy. T17: every card shows a small landscape picture of its example, all the same size and style: a file
// examples/<dir>/img/<NN>-thumb.jpg, THUMB px (2 px per CSS px of the card), made from a region of a window capture
// (`from`, `scale`, `crop` in the window's CSS px, as in src/data/captures.mjs) fitted inside and the rest filled with the
// region's edge colour. No word is cut at a region's edge. scripts/check-captures.mjs checks the eleven cards.

/** Width and height of every thumbnail file, in px. */
export const THUMB = [480, 272];

export const exampleThumbs = {
  '01-set-up-the-project': { img: '01-thumb.jpg', from: 'live/ex-01/01e-add-variable-to-env.png', scale: 3, crop: [628, 24, 472, 267], why: 'the Add variable panel: BaseUrl and its values' },
  '02-create-the-plans': { img: '02-thumb.jpg', from: 'live/guide-02/s4-test-plans.png', scale: 3, crop: [60, 55, 460, 261], why: 'Power test plans and New Test plan' },
  '03-test-cases-from-a-user-story': { img: '03-thumb.jpg', from: 'guide-shots/examples-run/raw/03/03f-suite-with-test-cases.png', scale: 2, crop: [514, 95, 480, 272], why: 'the suite report: 2 total tests, before any run' },
  '04-first-knowledge-sync': { img: '04-thumb.jpg', from: 'live/ex-02/02f-website-suite-tree.png', scale: 3, crop: [350, 60, 510, 238], why: 'Sync knowledge and its status line' },
  '05-organize-and-link': { img: '05-thumb.jpg', from: 'live/guide-02/s5-plan-menu.png', scale: 3, crop: [48, 96, 292, 286], why: "the plan row’s ⋯ menu: New suite static, New suite by query" },
  '06-find-duplicates': { img: '06-thumb.jpg', from: 'live/ex-06/06g-duplicate-of-link.png', scale: 3, crop: [70, 296, 550, 292], why: "15593’s Links tab: Duplicate Of 15599" },
  '07-change-many-test-cases': { img: '07-thumb.jpg', from: 'live/guide-02/s6-test-case.png', scale: 3, crop: [70, 300, 542, 316], why: 'a test case and its steps' },
  '08-run-by-hand': { img: '08-thumb.jpg', from: 'live/ex-08/08d-passed.png', scale: 3, crop: [820, 140, 455, 280], why: 'Total by run type: two manual runs' },
  '09-agent-run-website': { img: '09-thumb.jpg', from: 'guide-shots/examples-run/raw/09/09d-passed.png', scale: 2, crop: [1284, 648, 380, 230], why: 'the live run dock: Verdict PASSED' },
  '10-supervised-session': { img: '10-thumb.jpg', from: 'guide-shots/examples-run/raw/10/10a-start.png', scale: 2, crop: [270, 58, 740, 382], why: 'Start a session: environment and instruction' },
  '11-playwright-export': { img: '11-thumb.jpg', from: 'guide-shots/examples-run/raw/11/11b-download-dialog.png', scale: 2, crop: [730, 471, 480, 254], why: 'the download dialog' },
};
