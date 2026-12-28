// The docs image system (T17, S16), on every guide, example, tour and start page.
//
// What the best documentation sites do (Playwright, GitHub, Supabase, Vercel…), and these pages do:
// - Conversations are text, never pictures: a blockquote that starts with "**Recorded session**" is shown as the real
//   chat (src/components/conversation/), its words checked against src/data/conversations/.
// - Screens ("window") are a whole window, or a whole landscape region of it, at the column's width (SHOT_WIDTH), from a
//   file at least twice as wide and about 2280 px wide at most, with one soft shadow; a click opens them large in the
//   page's viewer (src/components/captures/). No frame, no fade, no "Show full capture".
// - Small actions ("action") are a tight crop of the control with an amber outline drawn in the image (`mark`), inside
//   the step they belong to, at their size on screen (the file holds 2 px per CSS px and shows at half its pixels).
// Every image file is a crop of a window capture: `from` (live/ = pt8n-ui-captures/live, 3x; guide-shots/ =
// guide-shots, 2x), `scale` (its px per CSS px), `crop` (x, y, width, height in the window's CSS px), `pad`
// (CSS px of empty window repeated below it, to reach a landscape ratio), `mark` (the amber outline, window CSS px) and
// `size` (the file's px), so it can be redone. `same`: another entry with the very same file (the build serves one
// copy, under either name). A window file is the crop scaled to at most SHOT_MAX_PX wide, never
// upscaled; an action file is the crop at exactly 2x. scripts/check-captures.mjs holds every page to these rules.

/** The capture's name from its URL: "/_astro/s3-alicia-tab.DQXQ4sDW_2dQpef.webp" → "s3-alicia-tab". */
export function captureName(src) {
  const path = decodeURIComponent(src.replace(/^.*[?&]href=/, '')).split(/[?#&]/)[0];
  return path.split('/').pop().split('.')[0];
}

/** Width of a screen on the desktop page: the text column (45rem) plus Starlight's content padding on each side. */
export const SHOT_WIDTH = 760;
/** Landscape only: width / height between these. */
export const SHOT_RATIO = [1.4, 1.8];
/** A window file is at most this wide (about 3x the width it is shown at). */
export const SHOT_MAX_PX = 2400;
/** No image file of a page is larger than this (the source in the repository and the file the build serves). */
export const SHOT_MAX_BYTES = 350_000;

export const shots = {
  // ---- guide ----
  's1-hub-menu': { kind: 'window', from: 'live/guide-01/s1-hub-menu.png', scale: 3, crop: [0, 0, 1280, 820], size: [2280, 1461], why: "the Power Testmation group and its six hubs, next to Active work" },
  's4-test-plans': { kind: 'window', from: 'live/guide-02/s4-test-plans.png', scale: 3, crop: [0, 0, 1040, 585], size: [2280, 1282], why: "the Power test plans list" },
  's5-new-plan-dialog': { kind: 'action', from: 'live/guide-02/s5-new-plan-dialog.png', scale: 3, crop: [279, 180, 482, 300], mark: [299, 417, 73, 32], size: [964, 600], why: "the New Power test plan dialog, Create outlined" },
  's5-plan-menu': { kind: 'action', from: 'live/guide-02/s5-plan-menu.png', scale: 3, crop: [64, 96, 284, 283], mark: [295, 98, 34, 34], size: [568, 566], why: "the plan row's ⋯ menu, the ⋯ outlined" },
  's6-test-case': { kind: 'window', from: 'live/guide-02/s6-test-case.png', scale: 3, crop: [0, 0, 1280, 820], size: [2280, 1461], why: "a test case in the standard Azure DevOps form" },
  's8-environments': { kind: 'window', from: 'live/guide-02/s8-environments.png', scale: 3, crop: [0, 386, 540, 320], size: [1620, 960], why: "the end of the Environments list: Staging, QA, Website, Azure DevOps" },
  's9-manual-run': { kind: 'action', from: 'live/guide-02/s9-manual-run.png', scale: 3, crop: [230, 368, 712, 342], mark: [480, 511, 243, 30], size: [1424, 684], why: "Manual run > Env: Staging > Report as…, Env: Staging outlined" },
  's9b-runs-history': { kind: 'window', from: 'live/guide-02/s9b-runs-history.png', scale: 3, crop: [624, 16, 640, 356], size: [1920, 1068], why: "Test runs history of 15405" },
  's3-alicia-tab': { kind: 'window', from: 'guide-shots/live2/full/s3-alicia-tab.png', scale: 2, crop: [250, 560, 760, 440], size: [1520, 880], why: "the bottom of the Alicia tab: message box, new chat, effort, attach, send" },
  's20c-download-dialog': { kind: 'action', from: 'guide-shots/live2/full/s20c-download-dialog.png', scale: 2, crop: [730, 521, 480, 254], mark: [750, 580, 234, 24], size: [960, 508], why: "the download dialog, the session token option outlined" },
  'g04-runners': { kind: 'window', from: 'guide-shots/live/full/s13-runners.png', scale: 2, crop: [262, 48, 798, 444], size: [1596, 888], why: "the Runners hub: licence line and the three runners" },
  'g04-agent-edit': { same: '01g-agent', kind: 'window', from: 'live/guide-04/g04-agent-edit.png', scale: 3, crop: [0, 0, 1120, 720], size: [2280, 1466], why: "the agent edit panel of Website tester over Custom agents" },
  'g04-run-menu': { kind: 'action', from: 'live/guide-04/g04-run-menu.png', scale: 3, crop: [231, 366, 468, 342], mark: [481, 670, 216, 30], size: [936, 684], why: "the ⋯ menu: Website tester › Run in [Env: Website] outlined" },
  'g04-run-dock': { kind: 'window', from: 'guide-shots/examples-run/raw/09/09d-passed.png', scale: 2, crop: [920, 630, 760, 507], size: [1520, 1014], why: 'the live run dock, run done: verdict, sentence, steps' },
  'g04-run-results': { kind: 'window', from: 'guide-shots/examples-run/raw/09/09e-results.png', scale: 2, crop: [900, 0, 780, 520], size: [1560, 1040], why: 'Test execution results: outcome, times, sentence' },
  'g04-session-start': { kind: 'window', from: 'guide-shots/examples-run/raw/10/10a-start.png', scale: 2, crop: [260, 50, 860, 484], size: [1720, 968], why: 'Start a session: environment and instruction' },
  'g04-session-save': { kind: 'window', from: 'guide-shots/examples-run/raw/10/k01-save-dialog.png', scale: 2, crop: [580, 340, 780, 520], size: [1560, 1040], why: 'the Save the session dialog' },
  '03g-suite-new-test-cases': { kind: 'window', from: 'guide-shots/examples-run/raw/03/03f-suite-with-test-cases.png', scale: 2, crop: [260, 49, 1000, 696], size: [2000, 1392], why: 'Plan suites: Home and navigation and its two new test cases, before the run of example 09' },
  // ---- examples ----
  '01c-variables': { same: '08a-browser-variable-done', kind: 'window', from: 'live/ex-01/01c-variables.png', scale: 3, crop: [0, 324, 590, 344], size: [1770, 1032], why: "the end of the Variables list, BaseUrl and its two values" },
  '01e-add-variable-to-env': { kind: 'window', from: 'live/ex-01/01e-add-variable-to-env.png', scale: 3, crop: [600, 0, 520, 330], size: [1560, 990], why: "the Add variable panel on QA: BaseUrl and its two values" },
  '01g-agent': { same: 'g04-agent-edit', kind: 'window', from: 'live/ex-01/01g-agent.png', scale: 3, crop: [0, 0, 1120, 720], size: [2280, 1466], why: "the Website tester agent, default setup" },
  '01h-new-repository-menu': { kind: 'window', from: 'live/ex-01/01h-new-repository-menu.png', scale: 3, crop: [0, 0, 1120, 672], size: [2280, 1368], why: "the repository list with New repository" },
  '01i-create-knowledge-repo': { kind: 'window', from: 'live/ex-01/01i-create-knowledge-repo.png', scale: 3, crop: [0, 0, 1120, 672], size: [2280, 1368], why: "the Create a repository panel" },
  '02a-new-plan-dialog': { kind: 'window', from: 'live/ex-02/02a-new-plan-dialog.png', scale: 3, crop: [0, 0, 1040, 585], size: [2280, 1282], why: "the New Power test plan dialog over the plans" },
  '02f-website-suite-tree': { kind: 'window', from: 'live/ex-02/02f-website-suite-tree.png', scale: 3, crop: [0, 0, 1120, 620], pad: 3, size: [2280, 1268], why: "the PT8N website plan's suites and Test Plan Details" },
  '04a-test-plan-details': { kind: 'window', from: 'live/ex-02/02f-website-suite-tree.png', scale: 3, crop: [344, 50, 776, 510], size: [2280, 1498], why: "Test Plan Details: Sync knowledge and its status line (a later day)" },
  '06g-links-tab': { kind: 'window', from: 'live/ex-06/06g-duplicate-of-link.png', scale: 3, crop: [62, 38, 1156, 662], size: [2280, 1306], why: "15593's Links tab: Duplicate Of 15599" },
  '08a-browser-variable-done': { same: '01c-variables', kind: 'window', from: 'live/ex-08/08a-browser-variable-done.png', scale: 3, crop: [0, 324, 590, 344], size: [1770, 1032], why: "the end of the Variables list, Browser (guide)" },
  '08b-select-environment': { kind: 'action', from: 'live/ex-08/08b-select-environment.png', scale: 3, crop: [626, 642, 332, 148], mark: [658, 757, 150, 27], size: [664, 296], why: "the end of Select test environments, Azure DevOps ticked and outlined" },
  '08c-manual-run-menu': { kind: 'action', from: 'live/ex-08/08c-manual-run-menu.png', scale: 3, crop: [231, 396, 676, 366], mark: [480, 564, 243, 30], size: [1352, 732], why: "Manual run > Env: Azure DevOps > Report as…, Env: Azure DevOps outlined" },
  '08d-passed': { kind: 'window', from: 'live/ex-08/08d-passed.png', scale: 3, crop: [344, 140, 936, 666], size: [2280, 1622], why: "#15599 and #15593 Passed in Azure DevOps, two manual runs" },
  '08e-bugs-menu': { kind: 'action', from: 'live/ex-08/08e-bugs-menu.png', scale: 3, crop: [231, 396, 589, 329], mark: [481, 518, 222, 30], size: [1178, 658], why: "Bugs > Report bug for run [15606] outlined" },
  '08f-runs-history': { kind: 'window', from: 'live/ex-08/08f-runs-history.png', scale: 3, crop: [624, 16, 640, 356], size: [1920, 1068], why: "Test runs history of #15599" },
  '09b-agent-menu': { kind: 'window', from: 'guide-shots/examples-run/raw/09/09b-agent-menu.png', scale: 2, crop: [410, 636, 760, 440], size: [1520, 880], why: "the ⋯ menu of 15586 before the run (2x raw: that state is gone)" },
  '09d-passed': { kind: 'window', from: 'guide-shots/examples-run/raw/09/09d-passed.png', scale: 2, crop: [920, 630, 760, 507], size: [1520, 1014], why: "the live run dock, run done" },
  '09e-results': { kind: 'window', from: 'guide-shots/examples-run/raw/09/09e-results.png', scale: 2, crop: [900, 0, 780, 520], size: [1560, 1040], why: "Test execution results of run 15608" },
  '10a-start': { kind: 'window', from: 'guide-shots/examples-run/raw/10/10a-start.png', scale: 2, crop: [260, 50, 860, 484], size: [1720, 968], why: "Start a session: environment and instruction" },
  '10d-saved': { kind: 'window', from: 'live/ex-10/10d-saved.png', scale: 3, crop: [62, 38, 1156, 742], size: [2280, 1463], why: "test case 15615 and its four steps" },
  '11b-download-dialog': { kind: 'action', from: 'guide-shots/examples-run/raw/11/11b-download-dialog.png', scale: 2, crop: [730, 471, 480, 254], mark: [750, 530, 234, 24], size: [960, 508], why: "the download dialog, the session token option outlined" },
};

/** The kind of an image of the system ("window" or "action"), or undefined for any other image. */
export function shotKind(name) {
  return shots[name]?.kind;
}

/** The pages whose recorded conversations are text, held word for word to their transcript (src/data/conversations/).
 *  `retired`: the chat captures the text replaced; they must not come back on the page. Every other rule of
 *  scripts/check-captures.mjs applies to every page. */
export const CONVERSATION_PAGES = {
  'examples/02-create-the-plans': { transcript: '02.json', retired: ['02d-alicia-proposes-suites', '02e-suites-created'] },
  'examples/03-test-cases-from-a-user-story': {
    transcript: '03.json',
    retired: ['03a-scope-analysis', '03b-drafts', '03c-draft-updated', '03d-test-2-guessed-links', '03e-created-and-linked', '03f-suite-with-test-cases'],
  },
  'examples/04-first-knowledge-sync': {
    transcript: '04.json',
    retired: [
      '04d-drafts-repeat-home-cases',
      '04e-knowledge-finds-existing-case',
      '04f-created-only-new-case',
      '04i-regression-answer',
      '04j-follow-up-answer',
    ],
  },
  'examples/05-organize-and-link': {
    transcript: '05.json',
    retired: ['05a-overview', '05b-proposed-move', '05c-moved', '05d-rename-confirm', '05e-renamed-and-story-links'],
  },
  'examples/06-find-duplicates': {
    transcript: '06.json',
    retired: [
      '06a-knowledge-finds-15502',
      '06b-draft-created-anyway',
      '06c-created-15505',
      '06d-three-questions',
      '06e-duplicate-pair',
      '06f-renamed-asks-link',
      '06g-duplicate-of-link',
    ],
  },
  'examples/07-change-many-test-cases': {
    transcript: '07.json',
    retired: ['07a-tags-and-priority-not-supported', '07b-impact-analysis', '07c-knowledge-check-on-edit', '07d-updates-applied'],
  },
  'examples/09-agent-run-website': { transcript: '09.json', retired: ['09g-alicia-runs-suite', '09h-suite-run-passed'] },
  'examples/10-supervised-session': { transcript: 'session-10.json', retired: ['10b-interrupted', '10c-turn2-answer'] },
  'examples/11-playwright-export': { transcript: '11.json', retired: ['11a-export-ready'] },
  'guide/03-working-with-alicia': {
    transcript: 'guide-03.json',
    retired: ['s10a-alicia-analysis', 's10b-alicia-drafts', 's11-alicia-edit', 's12-alicia-duplicates'],
  },
  'guide/04-running-tests': { transcript: 'session-10.json', retired: ['s17a-session-turns'] },
  'guide/06-playwright-export': { transcript: 'guide-06.json', retired: ['s20a-export-summary', 's20b-export-download-message'] },
  'tour/supervised': { transcript: 'session-10.json', retired: ['s17a-session-turns'] },
};

/** Chat captures that must not come back on any page (a conversation is text, or not shown). */
export const RETIRED_EVERYWHERE = ['s10a-alicia-analysis', 's11-alicia-edit', 's12-alicia-duplicates', 's17a-session-turns', 's20a-export-summary', '04i-regression-answer'];
