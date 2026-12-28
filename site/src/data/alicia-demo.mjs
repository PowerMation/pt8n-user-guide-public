// The landing's simulated Alicia chat (src/components/landing/AliciaChat.astro): every turn a visitor can pick,
// and what Alicia "answers". Edit the copy here; the component only renders it.
//
// Sample data only, the same as the product captures on the page: project Contoso Shop, plan Sprint 24 Regression
// (1001) with the static suite Checkout (1002), plans Checkout Smoke and Mobile App Release. One story for every
// branch: the suite Checkout starts with six test cases, 1101 Checkout with saved card, 1102 Saved card is expired,
// 1103 Order total matches cart, 1104 Remove saved card, 1105 Checkout as guest with a new card and 1106 Guest
// checkout with a new card (an older duplicate of 1105), all for user story #1042 "Checkout with saved card". Branch 1
// writes test cases for a NEW story, #1048 "Pay with a gift card", and creates 1107–1109. The export counts what the
// suite then holds ({suiteCount}: 6, or 9 once branch 1 has created its three). Staging is the live run dock's.
//
// Every answer follows how Alicia answers in the guide and its examples (the fact check is in the v7 report):
// structure from examples 03, 04, 06 and 11, capabilities from guide sections 3, 5.7, 5.8 and 6. Status rows use
// the product's own strings (AliciaWebClient.ts tool messages; "Reading knowledge..." as shown in examples 03 and
// 04). No timestamps, no timers, no counts of seconds.
//
// Shapes
//   turn:    { id, ask, steps: [step…], next: [turnId…] }   ask = the chip text, sent as the visitor's message
//   step:    { tool: 'text' }                                 a status row (dotted card), shown before Alicia writes
//            { alicia: [block…] }                             one Alicia message, written word by word
//   block:   { h: 'text' } heading · { p: 'inline' } paragraph · { ol: [item…] } / { ul: [item…] } lists
//            (an item is 'inline' or ['inline', 'second line']) · { table: [[head…], [cell…]…] } · { pre: 'text' }
//            · { hr: true } · { link: 'text' } the download link (inert in the demo)
//   inline:  **bold**, *italic*, `code`; {suiteCount} = the test cases the suite holds at that point
// Chips after a turn: its `next` turns, then starters not asked yet, at most three.

export const welcome = '👋 Hi, I’m AlicIA — your smart Test Engineering Assistant!';

/** The four starters, in the order the chips show them. */
export const starters = ['write', 'regression', 'duplicates', 'export'];

/** @type {Record<string, {id: string, ask: string, steps: object[], next: string[]}>} */
export const turns = {
  // ---- 1. a user story becomes test cases (guide 3.2; example 03) ----------------------------------------------
  write: {
    ask: 'Write test cases for user story #1048',
    steps: [
      { tool: '📚 Reading knowledge...' },
      { tool: '👓 Reading test cases (--full) in suite [1002]...' },
      {
        alicia: [
          { h: 'Phase 1 — Scope and coverage analysis' },
          { p: 'User story **#1048 Pay with a gift card** fits the **Checkout** suite. Its acceptance criteria cover:' },
          {
            table: [
              ['parameter', 'features'],
              ['Gift card', 'A shopper pays the whole order with a gift card'],
              ['Split payment', 'A gift card that doesn’t cover the total is topped up with a card'],
              ['Balance', 'The gift card’s balance goes down by the amount paid'],
              ['Invalid code', 'A wrong or used gift card code is refused, with a message'],
              ['EP/BVA', 'Balance above, equal to and below the order total'],
            ],
          },
          { p: 'The suite has 6 test cases; none of them covers gift cards yet.' },
          { p: 'Do you approve this analysis to proceed with drafting the test cases?' },
        ],
      },
    ],
    next: ['write-drafts'],
  },
  'write-drafts': {
    ask: 'Yes, draft them',
    steps: [
      {
        alicia: [
          { h: 'Phase 2 — Draft test cases' },
          { p: 'I drafted 4 test cases for the *Checkout* suite:' },
          {
            ol: [
              ['**Pay the whole order with a gift card**', 'Enter the gift card code and pay. The order is confirmed.'],
              ['**Gift card covers part of the order**', 'Pay the rest with a card. The order is confirmed.'],
              ['**Gift card balance after payment**', 'Check the balance. It went down by the amount paid.'],
              ['**Invalid gift card code is refused**', 'Enter a used code. It is refused with a message.'],
            ],
          },
          { p: 'These are drafts only; nothing has been created.' },
          { p: 'Want me to add them to the suite?' },
        ],
      },
    ],
    next: ['write-update'],
  },
  'write-update': {
    ask: 'Leave test 3 out',
    steps: [
      {
        alicia: [
          { h: 'Draft updated' },
          {
            ul: ['**Test 3 removed**: *Gift card balance after payment*.', '**Tests 1, 2 and 4 remain unchanged.**'],
          },
          { p: 'These are drafts only; nothing has been created.' },
          { p: 'Please provide final authorization to create the three test cases in the **Checkout** suite.' },
        ],
      },
    ],
    next: ['write-create'],
  },
  'write-create': {
    ask: 'Create them and link them to the story',
    steps: [
      { tool: '📚 Reading knowledge...' },
      { tool: '📄 Creating 3 test cases...' },
      { tool: "🔗 Creating 3 'Tests' relations..." },
      {
        alicia: [
          { h: 'Completed' },
          { p: 'Created 3 test cases in **Checkout** and linked them to **#1048**:' },
          {
            ul: ['**#1107** Pay the whole order with a gift card', '**#1108** Gift card covers part of the order', '**#1109** Invalid gift card code is refused'],
          },
          { p: 'Nothing was created before your approval. They are in the **Plan suites** tab.' },
        ],
      },
    ],
    next: [],
  },

  // ---- 2. a regression plan from Knowledge (guide 5.8; example 04) ---------------------------------------------
  regression: {
    ask: 'Which tests should we run for the checkout change?',
    steps: [
      { tool: '📚 Reading knowledge...' },
      {
        alicia: [
          { h: 'Recommended regression tests' },
          { p: 'I searched **3 synced plans**: Sprint 24 Regression, Checkout Smoke and Mobile App Release.' },
          {
            ul: [
              ['**#1101 — Checkout with saved card**', '*Sprint 24 Regression → Checkout.* Pays with a saved card at checkout.'],
              ['**#1103 — Order total matches cart**', '*Sprint 24 Regression → Checkout.* Checks the amount charged at the end of checkout.'],
              ['**#1105 — Checkout as guest with a new card**', '*Sprint 24 Regression → Checkout.* Same payment step, without a saved card.'],
            ],
          },
          { p: 'No test case in Checkout Smoke or Mobile App Release covers this change.' },
        ],
      },
    ],
    next: ['regression-expired'],
  },
  'regression-expired': {
    ask: 'Is the expired card case covered anywhere?',
    steps: [
      { tool: '📚 Reading knowledge...' },
      {
        alicia: [
          { p: 'Yes. **#1102 — Saved card is expired** covers it, in *Sprint 24 Regression → Checkout*. It pays with an expired saved card and expects the payment to be refused with a message.' },
          { p: 'I found no other test case for an expired card in the 3 synced plans. Add #1102 to the regression?' },
        ],
      },
    ],
    next: ['regression-run'],
  },
  'regression-run': {
    ask: 'Yes, and run all four in Staging',
    steps: [
      { tool: '👓 Reading test environments...' },
      { tool: '🏃‍♂️ Running 4 test cases...' },
      {
        alicia: [
          { p: 'Queued **4 runs** in **Staging** on your team’s runners: #1101, #1102, #1103 and #1105.' },
          { p: 'Follow them in the live run dock. Each run keeps its verdict, the steps and a screenshot.' },
        ],
      },
    ],
    next: [],
  },

  // ---- 3. a duplicate review of one suite (guide 3.5; example 06) ----------------------------------------------
  duplicates: {
    ask: 'Are there duplicates in this suite?',
    steps: [
      {
        alicia: [
          { h: 'Duplicate review setup' },
          { p: 'Before I review the **Checkout** suite, three choices:' },
          {
            ul: [
              '**Match type:** exact, or semantic (same meaning, different words)?',
              '**Analysis depth:** summary, standard, or full?',
              '**Master selection:** most complete, oldest, most recent, or another criterion?',
            ],
          },
        ],
      },
    ],
    next: ['duplicates-review'],
  },
  'duplicates-review': {
    ask: 'Semantic, full, keep the most complete one',
    steps: [
      { tool: '👓 Reading test cases (--full) in suite [1002]...' },
      {
        alicia: [
          { h: 'Semantic duplicate analysis' },
          { p: 'I reviewed the test cases in the **Checkout** suite using full details.' },
          {
            table: [
              ['Cluster', 'Duplicate ids', 'Reason'],
              ['1', '#1105, #1106', 'Both check out as a guest and pay with a new card, with the same steps and expected result. #1105 also checks the order confirmation; keep **#1105** as the most complete case.'],
            ],
          },
          { p: 'No other semantic duplicates were identified.' },
          { p: 'Would you like me to mark **#1106** as a duplicate of **#1105** by renaming it to `[1105 duplicate] Guest checkout with a new card`?' },
        ],
      },
    ],
    next: ['duplicates-mark'],
  },
  'duplicates-mark': {
    ask: 'Yes, mark it',
    steps: [
      { tool: '✏️ Editing 1 test cases...' },
      {
        alicia: [
          { p: 'Renamed **#1106** to `[1105 duplicate] Guest checkout with a new card`, so it stands out in any list.' },
          { p: 'Shall I create the **Duplicate Of** link from #1106 to #1105?' },
        ],
      },
    ],
    next: ['duplicates-link'],
  },
  'duplicates-link': {
    ask: 'Yes, proceed',
    steps: [
      { tool: "🔗 Creating 1 'Duplicate Of' relations..." },
      {
        alicia: [
          { h: 'Duplicate relation created' },
          {
            ul: [
              '**Master:** #1105 Checkout as guest with a new card',
              '**Duplicate:** #1106, renamed to `[1105 duplicate] Guest checkout with a new card`',
            ],
          },
          { p: 'Nothing was deleted. #1106 keeps its suite and its links; you decide later whether to close it.' },
        ],
      },
    ],
    next: [],
  },

  // ---- 4. a Playwright export (guide 6.1–6.4; example 11) ------------------------------------------------------
  export: {
    ask: 'Export this suite to Playwright',
    steps: [
      { alicia: [{ p: 'I’ll export {suiteCount} test cases from 1 plan in 1 folder.' }] },
      { tool: '📦 Receiving test scaffolding project...' },
      {
        alicia: [
          { p: '📦 **Your Playwright project is ready to download**' },
          { p: '**playwright-project** holds {suiteCount} test skeletons, one per exported test case, from the test plan "Sprint 24 Regression", 1 suite. They are placeholders, not automated tests yet: you or your coding agent write each one.' },
          { p: 'Azure DevOps pipeline: `azure-pipelines.yml` is included.' },
          { hr: true },
          { p: '**First steps** (Node.js 20.19 or later): extract the .zip, open a terminal in its folder and run:' },
          { pre: 'npm ci\nnpx playwright install chromium' },
          { p: 'In `.env`, set `BASE_URL` and add your own **PAT** as `AGENT_AZDO_PAT`. Then set up your coding agent; it plans, writes and checks each test from its test case:' },
          { pre: 'npm run agent' },
          { link: 'Click here to download playwright-project.zip' },
        ],
      },
    ],
    next: ['export-name'],
  },
  'export-name': {
    ask: 'Export it as checkout-tests, without the pipeline file',
    steps: [
      { alicia: [{ p: 'I’ll export {suiteCount} test cases from 1 plan in 1 folder, as **checkout-tests**, without `azure-pipelines.yml`.' }] },
      { tool: '📦 Receiving test scaffolding project...' },
      {
        alicia: [
          { p: '📦 **Your Playwright project is ready to download**' },
          { p: '**checkout-tests** holds {suiteCount} test skeletons, one per exported test case. Until a test is written, `npm test` reports it as skipped, never as passed.' },
          { link: 'Click here to download checkout-tests.zip' },
        ],
      },
    ],
    next: [],
  },
};
for (const [id, t] of Object.entries(turns)) t.id = id;

/** The chips to show after a turn (or at the start, with `afterId` null): its next turns, then starters not asked yet. */
export function chipsAfter(afterId, asked) {
  const next = afterId ? turns[afterId].next : [];
  const rest = starters.filter((s) => !asked.includes(s) && !next.includes(s));
  return afterId ? [...next, ...rest].slice(0, 3) : starters.slice();
}
