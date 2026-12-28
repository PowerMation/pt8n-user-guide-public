# 04. First Knowledge sync, and Alicia using it

**Goal:** sync the project to Knowledge as soon as it has test cases, then see what changes: Alicia notices existing test cases before she saves new ones, and answers regression questions across every plan.

**Guide sections:** 5.6, 5.7, 5.8

**Before you start:** the project's Knowledge repository exists (example 01, step 6). In our project, Knowledge had already been set up and synced before these examples, so this first sync of the examples is a re-sync.

## Steps

### 1. Run the first sync

In **Active work**, select the plan row at the top of the suite tree. **Test Plan Details** opens, with **Sync knowledge** and its status line.

![Test Plan Details of the plan PT8N website: Sync knowledge, and its status line on a later day, "Knowledge: last synced 10 days ago, commit a4525f1"](img/04a-test-plan-details.jpg)

Before our sync, the line said "Knowledge: last synced 8 days ago, commit 39f44e4". In a project that was never synced, the line says "Knowledge: not synced yet".

Choose **Sync knowledge**. The line counts the seconds while it runs: "Syncing… 2 s".

When it's done: "Synced 15 cases, 25 suites, 12 runs. Commit 7707b9b".

The sync covers the whole project, including its older plans and their runs, not only the plan we had open. The commit link opens the commit in **Repos**.

### 2. Alicia checks Knowledge before she saves

In **PT8N website > Product page** we asked:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:36:26 PM
>
> Write test cases for user story 15546 in this suite. Use ${environment.BaseUrl} for the address.

Story 15546 covers the home page, the menu and the Product page. After her scope analysis (we approved it, as in example 03), Alicia drafted two test cases, and they repeat what example 03 already created in **Home and navigation**: test 1 is the home page case, and test 2 opens the menu links before it checks the Product page:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:37:23 PM
>
> #### Drafted test cases
>
> <details><summary>…</summary>
>
> | **Test (1): Verify the home page explains PT8N and displays main navigation** |
> |---|
> | **Description:** Validate that visitors can understand the product purpose and access the main navigation from the home page. |
> | **Preconditions:** The application is available at `${environment.BaseUrl}`. |
> | **Steps** |
> | **1)** Open `${environment.BaseUrl}`. |
> | **2)** Verify that the home page explains what Power Testmation does. **ER:** The product purpose is clearly stated. |
> | **3)** Verify that the main navigation is visible. **ER:** The main navigation is displayed and usable. |
>
> ---
>
> </details>
>
> | **Test (2): Verify navigation links and Product page information** |
> |---|
> | **Description:** Validate that the main navigation links open successfully and that the Product page explains Alicia, AI agent runs, and Knowledge. |
> | **Preconditions:** The application is available at `${environment.BaseUrl}`. |
> | **Steps** |
> | **1)** Open `${environment.BaseUrl}`. |
> | **2)** Select each main navigation link one at a time. **ER:** Each link opens its intended page without errors. |
> | **3)** Open the Product page. |
> | **4)** Verify that the Product page explains Alicia, AI agent runs, and Knowledge. **ER:** Information about all three features is present and understandable. |
>
> These drafts cover **#15546** without duplicating the suite’s existing coverage. Shall I create these two test cases in the **Product page** suite?

When we said "Create both.", the chat showed **Reading knowledge**, and Alicia stopped before saving:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:38:05 PM
>
> Create both.
>
> **Alicia** · 12:38:08 PM · progress
>
> 📚 Reading knowledge\.\.\.
>
> **Alicia** · 12:38:13 PM
>
> #### Possible duplicates found
>
> - **#15585 Verify the home page explains PT8N and displays the main navigation** — strong match; it covers the same requirement and steps in another suite.
> - **#15586 Verify that the Home, Product, and Contact navigation links open successfully** — possible overlap with navigation validation.
>
> Would you like me to **update the existing cases** or **create both new cases anyway** in the **Product page** suite?

She found #15585 (a strong match) and #15586 (a possible overlap) in another suite, and asked whether to update them or create the new cases anyway. We kept both and asked her to create only the Product page case:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:38:53 PM
>
> Good catch. Keep both existing cases, and create only one new test case: the Product page part of test 2, which opens the Product page and checks that it explains Alicia, AI agent runs, and Knowledge.
>
> **Alicia** · 12:39:10 PM
>
> #### Completed
>
> - Created one new test case in **Product page**: **#15587**
> - Linked it to user story **#15546**
> - Kept existing cases **#15585** and **#15586** unchanged.

Without Knowledge, this would have made two duplicates.

### 3. Add more test cases, then sync again

To give Alicia more to search, we had her write test cases in two more suites, in two plans:

| Suite | From | Created |
|---|---|---|
| PT8N website > Legal pages | story 15547 | 15588 to 15591 |
| PT8N extension > Environments | story 15536 | 15592 to 15597 |

**Tip:** give Alicia the facts she can't know, in the same message. For the Environments cases we told her how the hub works ("variables and their values are added on the Variables tab…"), and we approved her drafts as they were.

Knowledge only knows what was there at the last sync, and the status line says when that was: "Knowledge: last synced 10 minutes ago, commit 7707b9b".

So we synced again: "Synced 26 cases, 25 suites, 12 runs. Commit a4525f1".

### 4. Ask which tests to run

From the **Knowledge** plan, which has no test cases of its own, we asked:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:46:56 PM
>
> We changed the website\'s page footer and the Environments hub in the extension. Which test cases should we run?
>
> **Alicia** · 12:47:03 PM
>
> #### Recommended test cases
>
> I searched **26 synced test cases across 8 plans**. The most relevant cases are:
>
> - **#15591 — Verify legal-page footer links are valid and navigable**\
>   Covers footer presence and link navigation on Legal and Privacy pages.
> - **#15589 — Verify the footer displays the company name on the website**\
>   Covers the footer across the home, Legal, and Privacy pages.
>
> The search also returned broader website cases, but they are not directly related to the footer or Environments hub changes. No matching Environments hub test case was found in the searched knowledge. Consider **Sync knowledge** if additional cases were recently added.

She searched all 8 plans of the project, and gave each case its reason. For the Environments hub she found nothing, and said so instead of guessing.

The Environments cases were in that sync, though. We asked a follow-up that named the suite:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:47:46 PM
>
> The PT8N extension plan has an Environments suite with test cases for user story 15536. Should any of those run?
>
> **Alicia** · 12:47:54 PM
>
> #### Yes—run these Environments cases
>
> I searched **26 synced test cases across 8 plans**. For the Environments hub change, run all seven cases in the **PT8N extension → Environments** suite:
>
> - **#15592** — Link environments to a test plan
> - **#15593** — Create a variable with multiple values
> - **#15594** — Create an environment and assign variable values
> - **#15595** — Resolve an environment variable in a test address
> - **#15596** — Validate required names and duplicate prevention
> - **#15597** — Handle an undefined or unassigned environment variable
>
> These cases are associated with user story **#15536**. They cover the hub’s core workflows, validation, variable resolution, and error handling.

She says "run all seven cases", but she lists six, and the suite has six. Count the list, not the number in the sentence.

**Tip:** if a regression answer looks short, name the suite, the feature or the user story in a follow-up.

## Result

- The project is synced (commit a4525f1): 26 test cases, 25 suites.
- Two duplicates avoided, and #15587 created in **Product page**.
- A regression list for a change that touches two plans.

---

← Previous: [03. Alicia writes test cases from a user story](../03-test-cases-from-a-user-story/README.md) · [All examples](../README.md) · Next: [05. Organize the plan and link test cases to stories](../05-organize-and-link/README.md) →
