# 02. Create the plans, then let Alicia build the suites

**Goal:** create the four test plans, and have Alicia create every suite.

**Guide sections:** 2.1, 2.2, 3.1, 3.4

## Steps

### 1. Create the plans

In **Test plans**, **New Test plan** asks only for a name.

![The New Power test plan dialog](img/02a-new-plan-dialog.jpg)

We created four plans:

| Plan | Id | Root suite |
|---|---|---|
| PT8N website | 15464 | 15465 |
| PT8N extension | 15466 | 15467 |
| Alicia | 15468 | 15469 |
| Knowledge | 15470 | 15471 |

![The four plans](img/02b-four-plans.jpg)

Each plan gets a root suite with the same name.

### 2. Open a plan in Active work

The first time you open Alicia in a plan, she says what she can work from: a user story or requirement id, a PDF, or a plain-text scenario.

![Alicia's welcome](img/02c-alicia-welcome.jpg)

### 3. Ask Alicia for the suites

For each plan, one message in the **Alicia** tab. For example, in **PT8N website**:

> This plan tests our public website, https://powert8n.com. Create four static suites directly under the plan: Home and navigation, Product page, Pricing, and Legal pages.

Alicia reads the plan, shows the structure she proposes, and asks before she creates anything:

![Alicia proposes the four suites and asks for approval](img/02d-alicia-proposes-suites.jpg)

We answered "Yes, create them." She creates the suites and lists them:

![Suites created](img/02e-suites-created.jpg)

The prompts for the other plans:

- **PT8N extension:** "This plan tests the Power Testmation extension for Azure DevOps. Create seven static suites directly under the plan: Test plans and suites, Test cases, Environments, Manual runs and bugs, Runners, Custom agents, and Supervised sessions."
- **Alicia:** "This plan tests you, Alicia, the AI tester in Power Testmation. Create seven static suites directly under the plan: Writing test cases, Changing test cases, Organizing suites and plans, Links and duplicates, Many test cases at once, Running tests from the chat, and Playwright export."
- **Knowledge:** "This plan tests the Knowledge add-on of Power Testmation. Create five static suites directly under the plan: Setup and permissions, Sync, Regression questions, Project-wide duplicates, and Licence and trial."

Tip: double-click the **Alicia** tab to give the chat the whole page, and again to restore it.

## Result

23 suites in four plans, each made with one request and one "yes". The **Plan suites** tab lists them alphabetically:

![The PT8N website plan's suites](img/02f-website-suite-tree.jpg)

| Plan | Suites (id) |
|---|---|
| PT8N website | Legal pages 15472, Home and navigation 15473, Pricing 15474, Product page 15475 |
| PT8N extension | Environments 15476, Test cases 15477, Test plans and suites 15478, Manual runs and bugs 15479, Supervised sessions 15480, Custom agents 15481, Runners 15482 |
| Alicia | Writing test cases 15483 to Playwright export 15489, in the order asked |
| Knowledge | Setup and permissions 15490, Sync 15491, Regression questions 15492, Project-wide duplicates 15493, Licence and trial 15494 |

> **Known issue (1.0.0.388):** in the "Suites created" summary, Alicia can pair the wrong id with a suite name when she creates several at once (for example, she listed Home and navigation as 15472; it is 15473). The suites themselves are right. The ids in the table above come from Azure DevOps.

---

← Previous: [01. Set up the project](../01-set-up-the-project/README.md) · [All examples](../README.md) · Next: [03. Alicia writes test cases from a user story](../03-test-cases-from-a-user-story/README.md) →
