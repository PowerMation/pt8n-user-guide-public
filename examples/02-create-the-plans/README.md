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
| PT8N website | 15554 | 15555 |
| PT8N extension | 15556 | 15557 |
| Alicia | 15558 | 15559 |
| Knowledge | 15560 | 15561 |

![The four new plans below the project's older ones](img/02b-four-plans.jpg)

Each plan gets a root suite with the same name.

### 2. Open a plan in Active work

When you open a plan in **Active work**, Alicia's welcome says what she can work from: a user story or requirement id, a PDF, or a plain-text scenario. Choose **OK** to close it.

![Alicia's welcome](img/02c-alicia-welcome.jpg)

### 3. Ask Alicia for the suites

For each plan, one message in the **Alicia** tab. For example, in **PT8N website**:

> This plan tests our public website, https://powert8n.com. Create four static suites directly under the plan: Home and navigation, Product page, Pricing, and Legal pages.

Alicia reads the plan first. If you ask her only to propose suites, she lists them with a description for each and waits for your approval (this screenshot is from a later chat in the **Alicia** plan, where we declined):

![Alicia reads the plan tree, proposes a description for each suite and asks for approval](img/02d-alicia-proposes-suites.jpg)

This time she created the four suites straight away, because the message named them exactly, and listed them:

![Suites created under PT8N website (#15554)](img/02e-suites-created.jpg)

She doesn't always go straight ahead. In **PT8N extension** and **Alicia** she first showed the structure she proposed, with a description for each suite, and asked for approval. We answered "Yes, create them." In **Knowledge** she created them straight away again.

The prompts for the other plans:

- **PT8N extension:** "This plan tests the Power Testmation extension for Azure DevOps. Create seven static suites directly under the plan: Test plans and suites, Test cases, Environments, Manual runs and bugs, Runners, Custom agents, and Supervised sessions."
- **Alicia:** "This plan tests you, Alicia, the AI tester in Power Testmation. Create seven static suites directly under the plan: Writing test cases, Changing test cases, Organizing suites and plans, Links and duplicates, Many test cases at once, Running tests from the chat, and Playwright export."
- **Knowledge:** "This plan tests the Knowledge add-on of Power Testmation. Create five static suites directly under the plan: Setup and permissions, Sync, Regression questions, Project-wide duplicates, and Licence and trial."

Tip: double-click the **Alicia** tab to give the chat the whole page, and again to restore it.

Tip: the chat starts over when you open another plan or reload the page. Answer her question before you leave, or ask again.

## Result

23 suites in four plans, each made with one request (and a "yes" where she asked). The **Plan suites** tab lists them in the order of their ids, under the plan's root suite:

![The PT8N website plan's suites](img/02f-website-suite-tree.jpg)

| Plan | Suites (id) |
|---|---|
| PT8N website | Product page 15562, Legal pages 15563, Pricing 15564, Home and navigation 15565 |
| PT8N extension | Test plans and suites 15571, Test cases 15572, Environments 15573, Manual runs and bugs 15574, Supervised sessions 15575, Custom agents 15576, Runners 15577 |
| Alicia | Writing test cases 15578, Running tests from the chat 15579, Links and duplicates 15580, Many test cases at once 15581, Playwright export 15582, Organizing suites and plans 15583, Changing test cases 15584 |
| Knowledge | Sync 15566, Setup and permissions 15567, Project-wide duplicates 15568, Licence and trial 15569, Regression questions 15570 |

> **Known issue (1.0.0.389):** in the "Suites created" summary, Alicia can pair the wrong id with a suite name when she creates several at once (for example, she listed Home and navigation as 15562; it is 15565). The suites themselves are right. The ids in the table above come from Azure DevOps.

---

← Previous: [01. Set up the project](../01-set-up-the-project/README.md) · [All examples](../README.md) · Next: [03. Alicia writes test cases from a user story](../03-test-cases-from-a-user-story/README.md) →
