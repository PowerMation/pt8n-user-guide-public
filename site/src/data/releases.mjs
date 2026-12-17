// Release history for the changelog page (/whats-new/) and its RSS feed (/changelog.xml).
// Newest first. date is 'YYYY-MM-DD', or 'YYYY-MM' when only the month is known.
// Each item: a bold title, one or two sentences, and an optional link into the site.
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
  {
    version: '1.0.0.385',
    date: '2026-11',
    summary: 'Knowledge: sync your test knowledge to your own Git repository, and Alicia checks it before she creates a test case.',
    items: [
      {
        title: 'Sync knowledge',
        text: 'In Test Plan Details, press Sync knowledge. Power Testmation writes your test plans, suites, test cases with steps, recent test runs, environments and custom agents as Markdown files into the pt8n-alicia-knowledge repository of your own Azure DevOps project. The Sync line links to the commit, and a sync with nothing new says the plan is already up to date.',
        link: '/tour/knowledge/',
      },
      {
        title: 'Alicia checks first',
        text: 'Ask Alicia for a test case and she checks the knowledge you synced before she creates it. If one already exists, even in another suite of the plan, she tells you, and you decide whether to reuse it or create it anyway.',
        link: '/guide/05-knowledge/',
      },
      {
        title: 'Turning it on',
        text: 'An organization administrator authorizes the update, which adds the Code (read and write) permission and removes Work items (read) and Team dashboards (manage). A project administrator then creates an empty Git repository named pt8n-alicia-knowledge, and people who sync need Contribute on it.',
        link: '/guide/05-knowledge/',
      },
      {
        title: 'Knowledge has a 30-day trial',
        text: 'Knowledge is an add-on to Alicia with its own licence. Every organization starts with an automatic 30-day trial.',
        link: '/guide/05-knowledge/',
      },
      {
        title: "Alicia's chat is clearer",
        text: 'Numbered lists keep their numbering, an image in a message shows its description while it loads, and a message that could not be sent says "Not sent. Try again." instead of being lost.',
      },
      {
        title: 'Plans open from the hub',
        text: 'A plan opened from the Test plans hub now opens that plan.',
      },
    ],
  },
  {
    version: '1.0.0.384',
    date: '2026-11',
    summary: 'Supervised sessions, and export any test scope as a Playwright project.',
    items: [
      {
        title: 'Supervised sessions',
        text: 'In the new Supervised session hub, type a prompt and watch the agent work in the browser, live. Steer it turn by turn, then save the session as a new test case in your plan. Needs the updated runner.',
        link: '/tour/supervised/',
      },
      {
        title: 'Export any test scope as a Playwright project',
        text: 'Ask Alicia to export a whole plan, a suite, a query or a list of test case IDs. You get a ready-to-run Playwright project as a zip: one test stub per test case, your organization and project already set, and an Azure Pipelines file. Tick Include a 1-hour session token when downloading to start without setup, or add your own Personal Access Token as the README explains.',
        link: '/tour/playwright/',
      },
      {
        title: 'Live run view opens on Steps',
        text: "When you watch a run live, the inspector now opens on the agent's Steps. Network and Console are one click away. Needs the updated runner.",
        link: '/tour/agents/',
      },
      {
        title: "Alicia's tools are more reliable",
        text: 'Some Alicia actions received incomplete instructions in earlier versions. They now get exactly what you asked for.',
      },
      {
        title: 'Updating',
        text: 'The extension updates itself from the Visual Studio Marketplace. To update a runner, use New runner in the Runners hub and paste the command on the runner\'s machine.',
        link: '/guide/04-running-tests/',
      },
    ],
  },
  {
    version: '1.0.0.381',
    date: '2026-10',
    summary: 'Your runners, now with names: easier to recognize, simpler to set up, and one paste to bring up to date.',
    items: [
      {
        title: 'Every runner has a name',
        text: "A star, planet, moon or galaxy, such as Mars, Vega or Orion, chosen from the runner's own key. The name stays the same across restarts and updates, and the runner shows it when it starts.",
        link: '/guide/04-running-tests/',
      },
      {
        title: 'Know who ran your test',
        text: 'The Live runs dock says Running on Mars for the whole run and Ran on Mars next to the verdict. The name comes from the control plane, not from the runner, so it cannot be faked.',
      },
      {
        title: 'Update in one paste',
        text: 'Click Update on a runner and paste the usual command on its machine. No new code is needed: the runner keeps its name, registration and settings. If it is running a test, pause it first.',
      },
      {
        title: 'Your licence at a glance',
        text: 'The Runners hub shows how many runner slots your organization is using across all its projects, so you know how many more you can add.',
      },
      {
        title: 'A cleaner Runners hub',
        text: 'Update, Pause and Revoke sit as icons in one line, with tooltips and full keyboard support. Dialogs are shorter, and New runner shows the whole command, ready to copy.',
      },
      {
        title: 'Several runners, one machine',
        text: 'Need more capacity? Open New runner again for each extra runner and follow the short guide in the dialog: a new name, volume and port for each one.',
      },
      {
        title: 'Under the hood',
        text: 'An idle runner now stops in under a second, down from about ten. Runners clean up after themselves, with no leftover processes on long-running machines, and stopping a runner while it registers no longer interrupts it halfway.',
      },
    ],
  },
];
