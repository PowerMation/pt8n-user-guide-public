// Tall captures in the guide, the examples and the tour (critique S8).
//
// A capture whose rendered height would pass the limits below is shown in a compact frame
// (src/components/captures/MarkdownContent.astro, styles in src/styles/captures.css): a window onto the part of the
// capture the nearby text talks about, plus "Show full capture", which opens the whole capture at its real size.
// Short captures are left as they are. The rule is applied to the rendered page, so new captures get it automatically;
// scripts/check-captures.mjs checks the built pages with the same rule.
//
// The image files are never edited: the frame only crops what is shown on the page.

/** Width of Starlight's content column (45rem), used to predict the rendered height on desktop. */
export const COLUMN = 720;
/** A capture taller than this on desktop (fitted to the column) is framed. */
export const DESKTOP_LIMIT = 480;
/** Captures at least this wide are 2x captures. On phones they show at half their pixel width (their size on screen),
 *  in a frame that scrolls sideways (scripts/prepare-content.mjs wraps them in .pt-wide). */
export const WIDE = 840;
/** About 60% of a 390x844 phone: a wide capture taller than this at half its pixel width is framed too. */
export const PHONE_LIMIT = 506;

/** Should a capture of this pixel size be framed? */
export function isTall(width, height) {
  if (!(width > 0 && height > 0)) return false;
  const desktop = (height * Math.min(width, COLUMN)) / width;
  const phone = width >= WIDE ? height / 2 : 0;
  return desktop > DESKTOP_LIMIT || phone > PHONE_LIMIT;
}

/** The capture's name from its URL: "/_astro/s3-alicia-tab.DQXQ4sDW_2dQpef.webp" → "s3-alicia-tab". */
export function captureName(src) {
  const path = decodeURIComponent(src.replace(/^.*[?&]href=/, '')).split(/[?#&]/)[0];
  return path.split('/').pop().split('.')[0];
}

// Where each compact frame starts: `y` is the top of the part to show, in the capture's own pixels (a value past the
// end shows the bottom). `why` names that part, from the text around the capture. `pages` overrides it on one page
// (page ids as in Starlight: "guide/04-running-tests", "tour/supervised"). A tall capture missing here starts at the top.
export const captureStarts = {
  // ---- guide ----
  's1-hub-menu': { y: 860, why: 'the Power Testmation group and its six hubs, at the bottom of the left menu' },
  's2-active-work': { y: 0, why: 'Plan suites with Checkout selected, next to the Test Execution Report' },
  's3-alicia-tab': { y: 1888, why: 'the message box with Reasoning effort, Attach, Send and Start new chat, at the bottom' },
  's7-copy-from-suite': { y: 180, why: 'the Project and Test plan fields, with the Azure Test Plans tab open' },
  's12-alicia-duplicates': { y: 1430, why: 'the semantic duplicate analysis: the duplicate pair, the reason and the master' },
  's15b-agent-edit': { y: 0, why: 'the agent name and its system instructions' },
  's16-run-dock': { y: 40, why: 'the dock: test case 15586 running on Mars, its steps as they happen' },
  's16a-run-done': { y: 140, why: 'the verdict PASSED, the agent’s sentence and the last steps' },
  's16b-run-results': { y: 220, why: 'the outcome, the total and execution times, the agent’s sentence' },
  's16c-run-evidence': { y: 420, why: 'the end of the run evidence and the final screenshot' },
  's17a-session-turns': {
    y: 520,
    why: 'the agent’s answer in turn 1, then the tester’s precise question in turn 2 and the answer',
    pages: { 'tour/supervised': { y: 0, why: 'one whole turn: the message, the steps, what the agent says, its screenshot' } },
  },
  's17b-session-save': { y: 0, why: 'the Save the session dialog' },
  's20a-export-summary': { y: 30, why: 'Alicia’s scope line and the start of the download message' },
  's20b-export-download-message': { y: 1500, why: 'the end of the message: npm run agent and the download link' },

  // ---- examples ----
  '01e-add-variable-to-env': { y: 160, why: 'BaseUrl picked, and its values to tick' },
  '01i-create-knowledge-repo': { y: 60, why: 'the Create a repository panel: name field and Add a README' },
  '02a-new-plan-dialog': { y: 80, why: 'the New Power test plan dialog' },
  '02c-alicia-welcome': { y: 380, why: 'Alicia’s welcome dialog with its OK button' },
  '02d-alicia-proposes-suites': { y: 290, why: 'the proposed suites with their descriptions and the approval question' },
  '02e-suites-created': { y: 700, why: 'the last Creating suite step and the list of suites created' },
  '02f-website-suite-tree': { y: 0, why: 'the plan’s suite tree' },
  '03a-scope-analysis': { y: 430, why: 'the parameter table, one row per acceptance criterion' },
  '03b-drafts': { y: 485, why: 'draft 3, the Product page test case the next paragraph asks to leave out' },
  '03c-draft-updated': { y: 770, why: 'test 2 with each navigation link in its own step' },
  '03d-test-2-guessed-links': { y: 820, why: 'the generic steps: “the first”, “the second” main navigation link' },
  '03e-created-and-linked': { y: 1250, why: 'Completed: both test cases created and linked to 15546' },
  '03f-suite-with-test-cases': { y: 420, why: 'Home and navigation selected, and its two new test cases' },
  '04f-created-only-new-case': { y: 460, why: 'Completed: one new test case, the existing two kept' },
  '05a-overview': { y: 1545, why: 'Alicia’s list of suites and test case counts, at the end' },
  '07a-tags-and-priority-not-supported': { y: 546, why: 'Alicia’s answer: she can’t change tags or priority' },
  '07b-impact-analysis': { y: 546, why: 'the impact analysis: five test cases and the step she will add' },
  '07c-knowledge-check-on-edit': { y: 546, why: 'the Knowledge check naming #15501, #15503 and #15500' },
  '07d-updates-applied': { y: 546, why: 'Updates applied to the five test cases' },
  '08b-select-environment': { y: 1500, why: 'Azure DevOps ticked, and the Ok button' },
  '09c-running': { y: 40, why: 'the dock: running on Mars, the steps as the agent takes them' },
  '09d-passed': { y: 140, why: 'Verdict PASSED, Ran on Mars, and the agent’s sentence' },
  '09e-results': { y: 200, why: 'run 15608: the times, the agent’s sentence and the start of its steps' },
  '09f-evidence-screenshot': { y: 1350, why: 'the final screenshot: the Contact page' },
  '09g-alicia-runs-suite': { y: 1440, why: 'the agent run for 3 test cases and Execution started, suite Legal pages' },
  '09h-suite-run-passed': { y: 450, why: '#15590 PASSED: the agent’s sentence and its steps' },
  '10b-interrupted': { y: 230, why: 'turn 1: the steps, the agent’s answer about the price, then your turn' },
  '10c-turn2-answer': { y: 0, why: 'turn 2: the question and the agent’s answer' },
  '10d-saved': { y: 1092, why: 'Session saved as test case #15615, with its steps' },
  '11a-export-ready': { y: 520, why: 'the export message, from “ready to download” to the download link' },
};

/** Start of the compact frame for a capture on a page, in the capture's pixels. */
export function captureStart(name, pageId) {
  const entry = captureStarts[name];
  if (!entry) return { y: 0, known: false };
  const page = entry.pages?.[pageId];
  return { y: (page ?? entry).y, known: true };
}
