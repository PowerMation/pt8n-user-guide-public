# 04. First Knowledge sync, and Alicia using it

**Goal:** sync the project to Knowledge as soon as it has test cases, then see what changes: Alicia notices existing test cases before she saves new ones, and answers regression questions across every plan.

**Guide sections:** 5.6, 5.7, 5.8

**Before you start:** the project's Knowledge repository exists (example 01, step 6). In our project, Knowledge had already been set up and synced before these examples, so this first sync of the examples is a re-sync.

## Steps

### 1. Run the first sync

In **Active work**, select the plan row at the top of the suite tree. **Test Plan Details** opens, with **Sync knowledge** and its status line.

![Before the sync: "Knowledge: last synced 8 days ago, commit 39f44e4"](img/04a-not-synced-yet.jpg)

In a project that was never synced, the line says "Knowledge: not synced yet".

Choose **Sync knowledge**. The line counts the seconds while it runs:

![Syncing… 2 s](img/04b-syncing.jpg)

When it's done:

![Synced 15 cases, 25 suites, 12 runs. Commit 7707b9b](img/04c-synced.jpg)

The sync covers the whole project, including its older plans and their runs, not only the plan we had open. The commit link opens the commit in **Repos**.

### 2. Alicia checks Knowledge before she saves

In **PT8N website > Product page** we asked:

> Write test cases for user story 15546 in this suite. Use ${environment.BaseUrl} for the address.

Story 15546 covers the home page, the menu and the Product page. After her scope analysis (we approved it, as in example 03), Alicia drafted two test cases, and they repeat what example 03 already created in **Home and navigation**: test 1 is the home page case, and test 2 opens the menu links before it checks the Product page:

![Drafts 1 and 2 repeat the home page and menu cases](img/04d-drafts-repeat-home-cases.jpg)

When we said "Create both.", the chat showed **Reading knowledge**, and Alicia stopped before saving:

![Reading knowledge, then #15585 (a semantic match) and #15586 (a partial match)](img/04e-knowledge-finds-existing-case.jpg)

(This screenshot is from a later chat, where we asked her to check Knowledge before creating anything, and then declined.)

She found #15585 (a strong match) and #15586 (a possible overlap) in another suite, and asked whether to update them or create the new cases anyway. We kept both and asked her to create only the Product page case:

> Good catch. Keep both existing cases, and create only one new test case: the Product page part of test 2, which opens the Product page and checks that it explains Alicia, AI agent runs, and Knowledge.

![Only the new case is created](img/04f-created-only-new-case.jpg)

Without Knowledge, this would have made two duplicates.

### 3. Add more test cases, then sync again

To give Alicia more to search, we had her write test cases in two more suites, in two plans:

| Suite | From | Created |
|---|---|---|
| PT8N website > Legal pages | story 15547 | 15588 to 15591 |
| PT8N extension > Environments | story 15536 | 15592 to 15597 |

**Tip:** give Alicia the facts she can't know, in the same message. For the Environments cases we told her how the hub works ("variables and their values are added on the Variables tab…"), and we approved her drafts as they were.

Knowledge only knows what was there at the last sync, and the status line says when that was:

![Knowledge: last synced 10 minutes ago, commit 7707b9b](img/04g-last-synced.jpg)

So we synced again:

![Synced 26 cases, 25 suites, 12 runs. Commit a4525f1](img/04h-second-sync.jpg)

### 4. Ask which tests to run

From the **Knowledge** plan, which has no test cases of its own, we asked:

> We changed the website's page footer and the Environments hub in the extension. Which test cases should we run?

![Alicia searched 26 test cases in 8 plans and recommends the two footer cases, each with its reason](img/04i-regression-answer.jpg)

She searched all 8 plans of the project, and gave each case its reason. For the Environments hub she found nothing, and said so instead of guessing.

The Environments cases were in that sync, though. We asked a follow-up that named the suite:

> The PT8N extension plan has an Environments suite with test cases for user story 15536. Should any of those run?

![The six Environments cases, with the reason they should run](img/04j-follow-up-answer.jpg)

Her heading says "run all seven cases", but she lists six, and the suite has six. Count the list, not the heading.

**Tip:** if a regression answer looks short, name the suite, the feature or the user story in a follow-up.

## Result

- The project is synced (commit a4525f1): 26 test cases, 25 suites.
- Two duplicates avoided, and #15587 created in **Product page**.
- A regression list for a change that touches two plans.

---

← Previous: [03. Alicia writes test cases from a user story](../03-test-cases-from-a-user-story/README.md) · [All examples](../README.md) · Next: [05. Organize the plan and link test cases to stories](../05-organize-and-link/README.md) →
