// The /demo/ page (src/components/demo/LiveDemo.astro): the four tasks a visitor can pick, what the PT8N window shows
// before any of them, and how the test plan on the right reacts to each turn. The conversations themselves (every
// message the visitor sends and what Alicia answers) are in src/data/alicia-demo.mjs, shared with the landing's hero.
//
// Sample data only: project Contoso Shop, plan Sprint 24 Regression (1001), static suite Checkout (1002) with six test
// cases for user story #1042. Every outcome shown here is one the script (alicia-demo.mjs) or the guide supports:
// created test cases linked with 'Tests' relations (guide 3.2), the regression cases picked from synced plans and run
// in Staging, followed in the live run dock (guide 5.8, 4: "Waiting for the runner…", "Running on …", "Verdict:
// PASSED"), the duplicate renamed and linked with Duplicate Of, nothing deleted (guide 3.5), and the Playwright
// project's files (guide 6.4, examples/11). The runs' verdicts are sample data.
//
// Shapes
//   task:     { id, title, benefit, path: [turnId…], guide: [label, href], done }   path = the turns, in order
//   captions: { [turnId]: 'what just happened and where to look' }; `arrive` is the line before the first message
//   react:    { [turnId]: [change…] } applied when the turn's status rows are done, before Alicia's last answer
//   change:   { add: [row…] } · { select: [id…] } · { rename: [id, name] } · { link: [id, 'text'] }
//             · { run: [id…], env } · { tree: 'name', pipeline: true|false }

/** The plan, the suite and its six test cases before any task. */
export const project = { org: 'contoso', name: 'Contoso Shop', plan: 'Sprint 24 Regression', planId: 1001, suite: 'Checkout', suiteId: 1002 };

/** @type {{id:number,name:string,state:string,outcome?:string,env?:string,link?:string}[]} */
export const rows = [
  { id: 1101, name: 'Checkout with saved card', state: 'Design' },
  { id: 1102, name: 'Saved card is expired', state: 'Design' },
  { id: 1103, name: 'Order total matches cart', state: 'Design' },
  { id: 1104, name: 'Remove saved card', state: 'Design' },
  { id: 1105, name: 'Checkout as guest with a new card', state: 'Design' },
  { id: 1106, name: 'Guest checkout with a new card', state: 'Design' },
];

const marketplace = 'https://marketplace.visualstudio.com/items?itemName=hu-it.pt8n';
export const finalAction = { label: 'Get it on the Marketplace', href: marketplace };
export const note = 'Scripted demo with sample data';

export const tasks = [
  {
    id: 'write',
    title: 'Write test cases for a story',
    benefit: 'A user story becomes test cases you review, linked to it.',
    path: ['write', 'write-drafts', 'write-update', 'write-create'],
    guide: ['Guide 3.2: Write test cases', '/guide/03-working-with-alicia/#32-write-test-cases'],
    arrive: 'Alicia sits next to your test plan. A tester asks her for test cases.',
    captions: {
      write: 'She read the suite and lists what to cover. Nothing is drafted until you approve.',
      'write-drafts': 'Four drafts, in the chat only. The Checkout suite still has 6 test cases.',
      'write-update': 'You changed the drafts in plain words. Still nothing is created.',
      'write-create': 'Look at the table: #1107, #1108 and #1109 are in Checkout, linked to user story #1048.',
    },
    result: 'Three new test cases in Checkout, #1107, #1108 and #1109, each linked to user story #1048.',
  },
  {
    id: 'regression',
    title: 'Choose a regression',
    benefit: 'Alicia searches every synced plan for what to run.',
    path: ['regression', 'regression-expired', 'regression-run'],
    guide: ['Guide 5.8: Plan a regression', '/guide/05-knowledge/#58-plan-a-regression-with-alicia'],
    arrive: 'A change to checkout is coming. A QA lead asks Alicia what to run.',
    captions: {
      regression: 'She searched all 3 synced plans. Her three picks are selected in the table.',
      'regression-expired': '#1102 joins the selection: four test cases for the regression.',
      'regression-run': 'The four runs are in the live run dock. Each verdict lands in the table.',
    },
    done: 'All four ran in Staging. The Outcome column shows each verdict (sample results).',
    result: 'Four test cases, #1101, #1102, #1103 and #1105, run in Staging; each shows its verdict, Passed (sample results).',
  },
  {
    id: 'duplicates',
    title: 'Find duplicates',
    benefit: 'Spot test cases that check the same thing.',
    path: ['duplicates', 'duplicates-review', 'duplicates-mark', 'duplicates-link'],
    guide: ['Guide 3.5: Find duplicates', '/guide/03-working-with-alicia/#35-link-requirements-and-find-duplicates'],
    arrive: 'Six test cases in Checkout. A tester asks Alicia to look for duplicates.',
    captions: {
      duplicates: 'Before she reviews anything, she asks how.',
      'duplicates-review': '#1105 and #1106 are the same test, highlighted in the table. #1105 is the more complete one.',
      'duplicates-mark': '#1106 has its new name in the table, so the duplicate stands out.',
      'duplicates-link': '#1106 is linked to #1105 as Duplicate Of. Nothing was deleted.',
    },
    result: '#1106 renamed to "[1105 duplicate] Guest checkout with a new card" and linked to #1105 with Duplicate Of; nothing deleted.',
  },
  {
    id: 'export',
    title: 'Export to Playwright',
    benefit: 'The suite becomes a project for your coding agent.',
    path: ['export', 'export-name'],
    guide: ['Guide 6.4: What’s in the project', '/guide/06-playwright-export/#64-whats-in-the-project'],
    arrive: 'Take the Checkout suite to code. A developer asks Alicia for the export.',
    captions: {
      export: 'The project is ready. Its files are on the right: one test skeleton per test case.',
      'export-name': 'The same project, named checkout-tests, without azure-pipelines.yml.',
    },
    result: 'A Playwright project, checkout-tests, with one test skeleton per test case (tests/TM-1101.spec.ts and the rest).',
  },
];

/** How the test plan reacts to each turn. */
export const react = {
  'write-create': [
    {
      add: [
        { id: 1107, name: 'Pay the whole order with a gift card', state: 'Design', link: 'Tests #1048' },
        { id: 1108, name: 'Gift card covers part of the order', state: 'Design', link: 'Tests #1048' },
        { id: 1109, name: 'Invalid gift card code is refused', state: 'Design', link: 'Tests #1048' },
      ],
    },
  ],
  regression: [{ select: [1101, 1103, 1105] }],
  'regression-expired': [{ select: [1101, 1102, 1103, 1105] }],
  'regression-run': [{ run: [1101, 1102, 1103, 1105], env: 'Staging' }],
  'duplicates-review': [{ select: [1105, 1106] }],
  'duplicates-mark': [{ select: [1105, 1106] }, { rename: [1106, '[1105 duplicate] Guest checkout with a new card'] }],
  'duplicates-link': [{ select: [1106] }, { link: [1106, 'Duplicate Of #1105'] }],
  export: [{ tree: 'playwright-project', pipeline: true }],
  'export-name': [{ tree: 'checkout-tests', pipeline: false }],
};

/** The Playwright project's files (guide 6.4; examples/11, step 3), with this suite's test cases under tests/. */
export function projectTree(name, ids, pipeline) {
  return [
    [`${name}/`, 'dir', 0],
    ['tests/', 'dir', 1, 'One placeholder per test case'],
    ...ids.map((id) => [`TM-${id}.spec.ts`, 'file', 2]),
    ['test-plan/scope.json', 'file', 1, 'The exported plan, suites and steps'],
    ['src/', 'dir', 1, 'Azure DevOps client, page objects, helpers'],
    ['tools/', 'dir', 1, 'Agent config, Knowledge reader, env-keys'],
    ['.claude/', 'dir', 1, 'Commands and skills for Claude Code'],
    ['CLAUDE.md', 'file', 1],
    ['.env.example', 'file', 1, 'No token: add your own PAT'],
    ...(pipeline ? [['azure-pipelines.yml', 'file', 1]] : []),
    ['playwright.config.ts', 'file', 1],
    ['package.json', 'file', 1],
    ['README.md', 'file', 1],
  ];
}
