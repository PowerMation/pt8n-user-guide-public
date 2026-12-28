// Competitor comparison for /compare/. Gathered from each vendor's public website in December 2026.
// Cell = [state, text]. state: 'yes' (offered), 'part' (partly, or something close), 'none' (not listed on their site).
export const checked = 'December 2026';

export const products = [
  { name: 'PT8N', vendor: 'PowerMation Labs', ours: true },
  { name: 'Azure Test Plans', vendor: 'Microsoft' },
  { name: 'TestRail', vendor: 'Sembi (Idera)' },
  { name: 'Testmo', vendor: 'Sembi (Idera)' },
  { name: 'Zephyr', vendor: 'SmartBear' },
  { name: 'Xray', vendor: 'Sembi (Idera)' },
  { name: 'qTest', vendor: 'Tricentis' },
];

const NL = ['none', 'Not listed'];

export const features = [
  {
    label: 'Works inside Azure DevOps',
    cells: [
      ['yes', 'Yes'],
      ['yes', 'Yes'],
      ['part', 'Separate app that connects'],
      ['part', 'Separate app, links work items'],
      ['none', 'Jira only'],
      ['none', 'Jira only'],
      ['part', 'Separate app, syncs requirements and defects'],
    ],
  },
  {
    label: 'Test plans and suites',
    cells: [
      ['yes', 'Azure DevOps work items'],
      ['yes', 'Azure DevOps work items'],
      ['yes', 'In TestRail'],
      ['yes', 'In Testmo'],
      ['yes', 'In Jira'],
      ['yes', 'In Jira'],
      ['yes', 'In qTest'],
    ],
  },
  {
    label: 'AI writes test cases',
    cells: [
      ['yes', 'From a story, document or sentence'],
      NL,
      ['yes', 'Yes'],
      ['yes', 'Yes'],
      ['yes', 'From Jira work items'],
      ['yes', 'Yes'],
      ['yes', 'From requirements and images'],
    ],
  },
  {
    label: 'Finds duplicate test cases',
    cells: [
      ['yes', 'Yes'],
      NL,
      NL,
      ['part', 'Coming soon'],
      NL,
      NL,
      ['part', 'Finds tests that already cover a requirement'],
    ],
  },
  {
    label: 'Picks the regression tests for a change, across the project',
    cells: [
      ['yes', 'Yes, with Knowledge'],
      NL,
      ['part', 'Ranks tests by risk'],
      NL,
      ['part', 'Flags release risk'],
      ['part', 'Ranks tests by risk'],
      NL,
    ],
  },
  {
    label: 'Autonomous AI agents run your test cases in a browser',
    cells: [['yes', 'Yes, on your runners'], NL, NL, NL, NL, NL, NL],
  },
  {
    label: 'Supervised sessions: steer an agent live, save it as a test case',
    cells: [['yes', 'Yes'], NL, NL, NL, NL, NL, NL],
  },
  {
    label: 'Export to Playwright code',
    cells: [['yes', 'With coding agents'], NL, NL, NL, NL, ['part', 'AI script generation'], NL],
  },
];

export const pricing = [
  {
    label: 'Price',
    cells: [
      '$45 per user per month; testers need only Azure DevOps Basic ($6)',
      '$52 per user per month (Basic + Test Plans)',
      '$22 to $78 per user per month, billed yearly',
      '$59 a month for 5 users, up to $599 for 25',
      'From $10 a month for up to 10 Jira users, plus Jira',
      'From $10 a month for up to 10 Jira users, plus Jira',
      'On request',
    ],
  },
  {
    label: 'Free trial',
    cells: ['30 days', '30 days', 'Yes', 'Yes', '30 days', 'Yes', '14 days'],
  },
];

export const sources = [
  ['Azure DevOps pricing', 'https://azure.microsoft.com/en-us/pricing/details/devops/azure-devops-services/'],
  ['Azure Test Plans access levels', 'https://learn.microsoft.com/en-us/azure/devops/test/manual-test-permissions?view=azure-devops'],
  ['TestRail pricing', 'https://www.testrail.com/pricing/'],
  ['AI test prioritization for TestRail and Xray', 'https://www.businesswire.com/news/home/20260624547617/en/'],
  ['Testmo pricing', 'https://www.testmo.com/pricing/'],
  ['Testmo AI', 'https://www.testmo.com/ai/'],
  ['Testmo and Azure DevOps', 'https://support.testmo.com/hc/en-us/articles/37817022413069-Azure-DevOps'],
  ['Zephyr pricing', 'https://smartbear.com/product/tm4j/pricing/'],
  ['Zephyr and Xray compared, by SmartBear', 'https://smartbear.com/blog/whats-the-difference-between-zephyr-and-xray/'],
  ['Xray AI features', 'https://www.getxray.app/blog/accelerate-your-releases-with-ai-driven-test-prioritization/'],
  ['Tricentis qTest', 'https://www.tricentis.com/products/unified-test-management-qtest'],
  ['qTest AI features', 'https://docs.tricentis.com/qtest-saas/content/manager/ai_integration/ai_functions.htm'],
  ['qTest and Azure DevOps', 'https://www.tricentis.com/resources/qtest-ado-demo'],
  ['qTest free trial', 'https://www.tricentis.com/lp/mqat-qtest-trial-request'],
];
