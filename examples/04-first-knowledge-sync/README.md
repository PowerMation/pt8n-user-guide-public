# 04. First Knowledge sync, and Alicia using it

**Goal:** sync the project to Knowledge as soon as it has test cases, then see what changes: Alicia notices existing test cases before she saves new ones, and answers regression questions across every plan.

**Guide sections:** 5.6, 5.7, 5.8

**Before you start:** the empty `pt8n-alicia-knowledge` repository exists (example 01, step 6).

## Steps

### 1. Run the first sync

In **Active work**, select the plan row at the top of the suite tree. **Test Plan Details** opens, with **Sync knowledge** and its status line.

![Before the first sync: "Knowledge: not synced yet", and the trial days on the right](img/04a-not-synced-yet.jpg)

Choose **Sync knowledge**. The line counts the seconds while it runs:

![Syncing… 2 s](img/04b-syncing.jpg)

About 20 seconds later:

![Synced 2 cases, 23 suites, 0 runs. Commit ca3c150](img/04c-synced.jpg)

The sync covers the whole project: all 4 plans and 23 suites, not only the plan we had open. The commit link opens the commit in **Repos**.

### 2. Alicia checks Knowledge before she saves

In **PT8N website > Product page** we asked:

> Write test cases for user story 15456 in this suite. Use ${environment.BaseUrl} for the address.

Story 15456 covers the home page, the menu and the Product page. Alicia drafted three test cases, and the first two repeat what example 03 already created in **Home and navigation**:

![Drafts 1 and 2 repeat the home page and menu cases](img/04d-drafts-repeat-home-cases.jpg)

When we said "create all three", the chat showed **Reading knowledge**, and Alicia stopped before saving:

![Alicia finds #15496 in another suite and asks what to do](img/04e-knowledge-finds-existing-case.jpg)

She found #15496 in another suite and offered to reuse it. She didn't flag #15495 (the menu links), so we pointed it out, and asked her to create only the Product page case:

> Good catch. Test 2 is already covered by #15495 too. Keep both existing cases and create only test 3, the Product page case.

![Only the new case is created](img/04f-created-only-new-case.jpg)

Without Knowledge, this would have made two duplicates.

### 3. Add more test cases, then sync again

To give Alicia more to search, we had her write test cases in two more suites, in two plans:

| Suite | From | Created |
|---|---|---|
| PT8N website > Legal pages | story 15457 | 15498, 15499 |
| PT8N extension > Environments | story 15446 | 15500 to 15503 |

**Tip:** give Alicia the facts she can't know, in the same message. For the Environments cases we told her how the hub works ("variables and their values are added on the Variables tab…"), and the drafts were right the first time.

Knowledge only knows what was there at the last sync, and the status line says when that was:

![Knowledge: last synced 5 minutes ago, commit ca3c150](img/04g-last-synced.jpg)

So we synced again:

![Synced 9 cases, 23 suites, 0 runs. Commit f4e024f](img/04h-second-sync.jpg)

### 4. Ask which tests to run

From the **Knowledge** plan, which has no test cases of its own, we asked:

> We changed the website's page footer and the Environments hub in the extension. Which test cases should we run?

![Alicia searched 9 test cases in 4 plans and recommends the two footer cases, with plan, suite and reason](img/04i-regression-answer.jpg)

She searched all 4 plans, and gave each case its plan, suite and reason. For the Environments hub she found nothing, and said so instead of guessing.

The Environments cases were in that sync, though. We asked a follow-up that named the suite:

> The PT8N extension plan has an Environments suite with test cases for user story 15446. Should any of those run?

![The four Environments cases, each with its reason](img/04j-follow-up-answer.jpg)

**Tip:** if a regression answer looks short, name the suite, the feature or the user story in a follow-up.

## Result

- The project is synced (commit f4e024f): 9 test cases, 23 suites.
- One duplicate avoided, and #15497 created in **Product page**.
- A regression list for a change that touches two plans.

---

← Previous: [03. Alicia writes test cases from a user story](../03-test-cases-from-a-user-story/README.md) · [All examples](../README.md) · Next: [05. Organize the plan and link test cases to stories](../05-organize-and-link/README.md) →
