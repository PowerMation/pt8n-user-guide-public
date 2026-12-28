# 11. Export the website tests to Playwright

**Goal:** turn the *PT8N website* plan into a Playwright project that you finish in your own editor, with any IDE with AI coding tools, like VS Code with Claude Code.

**Guide sections:** 6.1 to 6.4

**Before you start:** the plan has test cases (examples 02 to 10). Exporting doesn't need a runner.

## Steps

### 1. Ask Alicia for the export

Open the plan **PT8N website**, open the **Alicia** tab and ask:

> **Recorded session** · 18 Dec 2026
>
> **You** · 1:41:59 PM
>
> Export the whole PT8N website plan as a Playwright project called pt8n-website-tests.

Alicia resolves which test cases that means ("Resolving the test case scope…"), builds the project, and then posts **Your Playwright project is ready to download**. (In earlier releases she first said in one line what she would export, for example "I'll export 6 test cases from 1 plan in 5 folders"; this time she went straight to the result.)

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 1:42:04 PM · progress
>
> 🧭 Resolving the test case scope\.\.\.
>
> **Alicia** · 1:42:11 PM · progress
>
> 📦 Receiving test scaffolding project\.\.\.
>
> **Alicia** · 1:42:11 PM
>
> 📦 **Your Playwright project is ready to download**
>
> **pt8n-website-tests** holds 8 test skeletons, one per exported test case, from the test plan \"PT8N website\", 5 suites. They are placeholders, not automated tests yet: you or your coding agent write each one.
>
> Azure DevOps pipeline: `azure-pipelines.yml` is included.
>
> ---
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
> 👉 Click here to download pt8n-website-tests.zip
>
> The project includes a knowledge skill: to feed it, press \"Sync knowledge\" in the plan and then run `npm run knowledge -- pull` in the project.

The message says what's in the project and what to do next:

- **pt8n-website-tests** holds 8 test skeletons, one per test case, from the plan's 5 suites. They are placeholders, not automated tests yet: you or your coding agent write each one.
- An Azure DevOps pipeline, `azure-pipelines.yml`, is included.
- First steps, the `.env` settings (`BASE_URL`, your own personal access token as `AGENT_AZDO_PAT`), and `npm run agent` to start your coding agent.
- The project includes a Knowledge skill. Because this project is synced (example 04), run `npm run knowledge -- pull` in the project to feed it.

### 2. Download it

Choose **Click here to download pt8n-website-tests.zip**. In the dialog, leave **Include a 1-hour session token** cleared, and choose **Download**.

![The Download pt8n-website-tests.zip dialog, with Include a 1-hour session token cleared](img/11b-download-dialog.png)

Without the token, the zip holds no credentials, so it's safe to keep or share. You add your own personal access token in `.env` (guide 6.3).

(For this run we closed the dialog with **Cancel** and didn't download the zip, so step 3 describes the layout the export produces, guide 6.4, filled in with this plan's test cases.)

### 3. What's in the zip

The ones you work with in `pt8n-website-tests.zip`:

```
pt8n-website-tests/
├── tests/                 # One placeholder per test case
│   ├── TM-15585.spec.ts   # Verify the home page explains PT8N and displays the main navigation
│   ├── TM-15586.spec.ts   # Verify that the Home, Product, and Contact navigation links open successfully
│   ├── TM-15587.spec.ts   # Verify the Product page explains Alicia, AI agent runs, and Knowledge
│   ├── TM-15588.spec.ts   # Verify the pricing section displays the price per user per month
│   ├── TM-15589.spec.ts   # Footer shows the company name on every page
│   ├── TM-15590.spec.ts   # Verify Legal and Privacy links open the correct pages
│   ├── TM-15591.spec.ts   # Verify legal-page footer links are valid and navigable
│   └── TM-15615.spec.ts   # Verify Power Testmation Starter pricing (example 10)
├── test-plan/scope.json   # The exported plan, suites and steps
├── src/                   # Azure DevOps client, page objects, helpers, fixtures
├── tools/                 # Agent config generator, Knowledge reader, env-keys
├── .claude/               # Commands (/t8n-*) and skills for Claude Code
├── CLAUDE.md
├── .env  /  .env.example  # Organization and project filled in; no token
├── azure-pipelines.yml
├── playwright.config.ts
├── package.json
└── README.md
```

Each test file is tagged with its plan, suite and test case (for #15586: `@plan:15554`, `@suite:15565`, `@TM:15586`), so results can go back to the right test case. The body is a `test.fixme` with a TODO that tells you how to print the steps:

```ts
test.fixme('Verify that the Home, Product, and Contact navigation links open successfully', { tag: '@TM:15586' }, async ({ page }) => {
  // TODO: Implement test case TM:15586. Either command prints its steps and expected results:
  //   npm run knowledge -- case 15586     (offline, from the knowledge bundle in .knowledge/)
  //   npm run ado -- get-test-case 15586  (from Azure DevOps, with the credential in .env)
});
```

With the session token left cleared, `.env` ships with `AGENT_AZDO_PAT` and `AGENT_AZDO_TOKEN` empty. `BASE_URL` is there but commented out, so tests go to `http://localhost:3000` until you set it.

### 4. Set it up and write the tests

Unzip it, open the folder in your IDE, and follow guide 6.3 and 6.4:

```bash
npm ci
npx playwright install chromium
```

In `.env`, uncomment `BASE_URL` and set it to `https://powert8n.com`, and add your personal access token as `AGENT_AZDO_PAT`. Then run `npm run knowledge -- pull` to get the Knowledge bundle, and `npm run agent` to set up your coding agent. Ask it to turn each placeholder into a real test. Until a test is written, `npm test` reports it as **skipped**, never as passed.

This part runs on your own computer, so it isn't recorded here.

## What you get

| Item | Result |
|---|---|
| Project | `pt8n-website-tests.zip` |
| Tests | 8 placeholders (`tests/TM-<id>.spec.ts`), one per test case in *PT8N website*, from 5 suites |
| Pipeline | `azure-pipelines.yml` |
| Credentials | None (session token left cleared) |

## Tips

- Name the project in your request. Otherwise it's called `playwright-project`.
- The link expires when you start a new chat or export again with the same name. Ask Alicia again if it says "This download is no longer available".
- Sync Knowledge before you export, so the project's Knowledge skill has something to pull.

---

← Previous: [10. Turn a supervised session into a test case](../10-supervised-session/README.md) · [All examples](../README.md)
