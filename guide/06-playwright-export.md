# 6. Playwright export

> **Who does this:** a QA lead or an automation engineer asks Alicia for the export (6.1, 6.2). Whoever automates the tests sets up the project (6.3 to 6.5).

When your test cases are ready to automate, Alicia can turn them into a **Playwright project**: a .zip with one test file per test case, coding agents that plan, write and check each test from your test case, and an Azure Pipelines file to run them. You download it from the chat and open it in any IDE with AI coding tools, such as VS Code with Claude Code.

The test files start **empty**. The project gives you, or your AI coding agent, a head start that follows your test cases. It doesn't write the tests by itself.

## 6.1 Ask Alicia for the export

Open the **Alicia** tab in **Active work** and say what to export, in plain words. You don't need to select anything first. For example:
- "Export this suite as a Playwright project."
- "Export the whole plan to Playwright."
- "Export the Checkout and Login suites."
- "Export the priority 1 test cases tagged regression, in all plans."
- "Export the test cases of my saved query *Release 2.0 smoke*."

You can name plans or suites, an area or iteration path, tags, priority, state, words in the title, a saved query, or ask for the whole project. Alicia works out which test cases that means.

**What happens next**
1. Alicia says in one line what she'll export, for example: "I'll export 137 test cases from 3 plans in 12 folders (9 without steps)."
2. If you named the scope and it has **100 test cases or fewer**, she builds the project right away. If it has more than 100, or she had to guess part of the scope, she asks you to confirm first. Reply "yes".
3. She posts **Your Playwright project is ready to download**: what the zip holds, a quick start, and the **download link**.

**Good to know**
- **Up to 500 test cases** per export. Above that, Alicia asks you to narrow it, for example by plan, area path, tags, priority or state.
- **The project is called** `playwright-project` unless you give it a name: "Export this plan as *checkout-tests*."
- **The Azure Pipelines file is included** unless you ask her to leave it out.
- **Test cases with no steps** are exported too, and Alicia counts them in her summary. The coding agents then work from the test case's description.

The end of the download message: the quick start and the download link.

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 11:52:22 AM
>
> <details><summary>…</summary>
>
> 📦 **Your Playwright project is ready to download**
>
> **playwright-project** holds 2 test skeletons, one per exported test case, from the test plan \"flights\", suite \"flights\". They are placeholders, not automated tests yet: you or your coding agent write each one.
>
> Azure DevOps pipeline: `azure-pipelines.yml` is included.
>
> ---
>
> </details>
>
> **First steps** (Node.js 20 or later):
>
> Extract the .zip, open a terminal in its folder and run:
>
> `npm install`\
> `npx playwright install chromium`
>
> In `.env`, set `BASE_URL` and the credentials of the application under test. `AGENT_AZDO_ORG` and `AGENT_AZDO_PROJECT` are preset from your session; add your own **PAT** as `AGENT_AZDO_PAT` (Azure DevOps → User settings → Personal access tokens). The README\'s \"Azure DevOps access\" section lists the scopes it needs.
>
> Then choose your coding agent (Claude, Cursor, Codex, etc.):
>
> `npm run agent`
>
> 👉 Click here to download playwright-project.zip
>
> The project includes a knowledge skill: to feed it, press \"Sync knowledge\" in the plan and then run `npm run knowledge -- pull` in the project.

## 6.2 Download the project

1. Choose the **download link** in Alicia's message. The **Download playwright-project.zip** dialog opens.
2. Leave **Include a 1-hour session token** cleared, unless you want to try the project right away without a personal access token (see below).

   ![The Download playwright-project.zip dialog, with Include a 1-hour session token cleared](img/s20c-download-dialog.png)

3. Choose **Download**.

**The 1-hour session token**

If you tick **Include a 1-hour session token**, the project's `.env` file gets a token that lets the project read and update your test cases in Azure DevOps, with your own permissions. It's handy for a first try.
- It **stops working after about an hour**. After that, the project needs a personal access token (6.3).
- It's written only in `.env`, and it's never stored by PT8N.
- **Don't share** the zip or its `.env` file while the token is valid.

> **The link says "This download is no longer available"?** Links expire when you start a new chat or Alicia builds a newer project with the same name. Ask Alicia to generate the project again.

## 6.3 Set up the project

Unzip the project and open its folder in a terminal. You need **Node.js 20.19 or later**, and **git** if you want to use Knowledge (6.5).

1. Install it:
   ```bash
   npm ci
   npx playwright install chromium
   ```
2. Open `.env`. Your Azure DevOps organization and project are already filled in.
3. Set `BASE_URL` to the address of the app you test.
4. If your tests sign in, fill `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. Keep test accounts in `.env`, never in a test.
5. Add a **personal access token** as `AGENT_AZDO_PAT`, unless you're using the 1-hour token for now. The project's README, section **Azure DevOps access**, lists the exact permissions it needs: **Work Items (Read & write)**, **Project and Team (Read)** and, for Knowledge only, **Code (Read)**.

`.env` is git-ignored. Never commit it with a token.

## 6.4 What's in the project

| Part | What it is |
|---|---|
| `tests/TM-<id>.spec.ts` | One test file per test case, named after its ID. Each one starts as a placeholder, so `npm test` reports it as **skipped**, never as passed, until it's written. |
| `test-plan/scope.json` | What was exported: the plan, suite and folder of each test case, and whether it has steps. |
| The coding agents | Commands you type to the AI coding tool in your IDE, for example VS Code with Claude Code. They read each test case from Azure DevOps, **plan** the test and ask for your approval, **write** it, and **check** it against the plan's acceptance criteria. |
| `azure-pipelines.yml` | Runs the tests in Azure Pipelines and publishes the results to the run's **Tests** tab, even when tests fail. It uses the pipeline's own access token, so it needs no PAT. |
| `README.md` | Everything in this section, in more detail, plus the list of exported test cases. |

**Automate your first test**
1. Open the project in an IDE with an AI coding tool, for example VS Code with Claude Code.
2. Type `/t8n-pipeline TM-<id>` with the ID of one exported test case.
3. The agent plans the test and shows you the plan. Approve it, or say what to change.
4. The agent writes `tests/TM-<id>.spec.ts` and checks it against the plan.

The README lists the other commands, for example to plan or check several test cases at once, or to explore the app's pages first.

**Run the tests**
```bash
npm test             # every test; placeholders show as skipped
npm run test:headed  # with the browser visible
npm run report       # the last run's report
```

## 6.5 Use Knowledge in the project

If your project uses Knowledge (section 5), the exported project can read it **offline**, so the coding agents see which test cases, runs and defects already exist before they write a test.

1. In PT8N, press **Sync knowledge** (5.6).
2. In the exported project, run:
   ```bash
   npm run knowledge -- pull
   ```
   It downloads a read-only copy of Knowledge into the project's `.knowledge/` folder. It needs git, and the **Code (Read)** permission on your token.
3. Run it again after each sync to refresh the copy.

---

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
