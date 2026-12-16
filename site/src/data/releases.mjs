// Release history for the changelog page (/whats-new/) and its RSS feed (/changelog.xml).
// Newest first. Each item: a bold title, one or two sentences, and an optional link into the site.
export const releases = [
  {
    version: '1.0.0.388',
    date: '2026-12-12',
    summary: 'Alicia answers in your language, and regression questions cover every synced test plan.',
    items: [
      {
        title: 'Alicia answers in your language',
        text: 'Write to Alicia in any language and she replies in the same one, even when the chat switches language halfway.',
      },
      {
        title: 'Regression questions cover the whole project',
        text: 'When you ask Alicia which tests to run for a change, she searches every synced test plan in the project, not only the plan you have open. Her answer says which plan each test case is in. If she did not read something, she does not claim she covered it.',
        link: '/guide/05-knowledge/',
      },
      {
        title: '"Reading knowledge" indicator',
        text: 'The extension shows Reading knowledge while Alicia searches your synced knowledge, so you know the answer is based on it.',
        link: '/tour/knowledge/',
      },
      {
        title: 'More reliable loading',
        text: "Azure DevOps sometimes loads extensions from a different Microsoft host. Power Testmation's services now accept both, so the hubs load either way.",
      },
    ],
  },
];
