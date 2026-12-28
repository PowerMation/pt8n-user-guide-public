// What each product loop shows, for its alt text (read by scripts/sync-media.mjs, which overrides the manifest's
// entry with these). v2 loops (T20, recut from real product recordings): 
// "What a visitor understands without the text". Durations are measured from the files (ffprobe), not declared.
export const notes = {
  'hero-loop': {
    alt: 'PT8N in Azure DevOps: a tester asks Alicia for test cases for a user story, her draft appears with its steps, an AI agent runs the test case, and the verdict is PASSED.',
    shows: 'The request, the draft and its steps, the Live runs panel with the steps arriving, Verdict: PASSED (held).',
  },
  'step-plan': {
    alt: 'PT8N in Azure DevOps: a new test plan is created in the plans list; then a plan opens on its suites and test case grid, and a test case is reported as Passed from its row menu.',
    shows: 'Create a plan; a plan with its suite tree and test case grid; a manual run reported as Passed.',
  },
  'step-write': {
    alt: 'Alicia, the AI tester, is asked for test cases for a user story: she reads the project, analyses the scope, drafts the test cases with their steps, and after the tester’s go-ahead creates and links them.',
    shows: 'The request, the status rows, the scope analysis, the drafts, the go-ahead, and Completed.',
  },
  'step-run': {
    alt: 'A test case runs with an AI agent picked from its row menu: the Live runs panel shows its steps as they happen and Verdict: PASSED, then the page the agent saw and the results report.',
    shows: 'Row menu, the live dock with its steps, Verdict: PASSED, the screenshot and the results.',
  },
  'step-steer': {
    alt: 'A supervised session: the tester talks to an agent turn by turn while it works in a browser, then saves the session as a test case.',
    shows: 'Turn 1, the tester’s next message, turn 2, Save the session, Session saved.',
  },
  'step-export': {
    alt: 'Alicia is asked to export a plan and hands back a ready-to-download Playwright project with its first steps and the command to start your own coding agent.',
    shows: 'The request, the status rows, the export message and its first steps.',
  },
  'step-live': {
    alt: "The PT8N runner's live view: an AI agent shops a demo store through sign in and payment to an order confirmation, and the run is marked PASSED.",
  },
  'still-test-cases-grid': {
    alt: 'A PT8N test case grid in Azure DevOps with five test cases, their state and assignee.',
  },
};
