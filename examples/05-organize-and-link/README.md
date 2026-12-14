# 05. Organize the plan and link test cases to stories

**Goal:** use Alicia to look over a plan, move a test case into a better suite, rename it, and check which user story each test case covers. No clicking through the suite tree.

**Guide sections:** 3.3, 3.4, 3.5

**Before you start:** the plan **PT8N website** has the test cases from examples 03 and 04.

## Steps

### 1. Get an overview of the plan

Open **PT8N website** in **Active work**, choose the **Alicia** tab, and ask for an overview of the plan. Alicia reads each suite and answers with a table:

![PT8N website: Legal pages 2, Home and navigation 2, Pricing 0, Product page 1](img/05a-overview.jpg)

### 2. Create a suite and move a test case into it

Test case #15499 checks the footer on every page, but example 04 saved it in **Legal pages**. We asked:

> The footer isn't only a legal topic. Create a suite called Footer directly under the plan, and move test case 15499 from Legal pages into it.

Alicia doesn't change anything yet. She proposes the change, with a description for the new suite, and asks you to confirm:

![Proposed suite change: new suite Footer, move #15499 from Legal pages](img/05b-proposed-move.jpg)

We answered "Confirmed, go ahead." She created **Footer** (#15504) and moved the test case:

![Created Footer (#15504) and moved #15499](img/05c-moved.jpg)

### 3. Rename a test case

The old title, "Verify the footer content is displayed on every page", doesn't say what "content" means. We asked:

> Rename 15499 to "Footer shows all its links and the company name on every page".

Alicia checks Knowledge for an existing test case with that title (the chat shows **Reading knowledge**) and asks you to confirm the new title:

![Alicia asks to confirm the new title](img/05d-rename-confirm.jpg)

### 4. Check which story each test case covers

In the same message we confirmed the rename and asked a second question:

> Yes, rename it. Then tell me which user story each test case in this plan is linked to.

![Renamed #15499, and a table of test cases and their linked user stories](img/05e-renamed-and-story-links.jpg)

Every test case is linked to a story: #15495, #15496 and #15497 to story 15456 (home page and Product page), #15498 and #15499 to story 15457 (prices and legal terms). Alicia also points out the suites with no test cases yet: the plan's root suite and **Pricing**. Pricing is the next gap to fill.

## What you get

| Item | Result |
|---|---|
| New suite | Footer (#15504), directly under the plan |
| Moved | #15499 from Legal pages to Footer |
| Renamed | #15499 "Footer shows all its links and the company name on every page" |
| Links checked | 5 test cases, 2 user stories, no test case without a story |

## Tips

- Alicia always proposes a structural change (new suite, move) before she makes it. Read the ids in the proposal before you confirm.
- You can confirm and ask the next question in one message.
- Ask for the story links before a release: a test case with no story is easy to miss in a regression run.

---

← Previous: [04. First Knowledge sync, and Alicia using it](../04-first-knowledge-sync/README.md) · [All examples](../README.md) · Next: [06. Find duplicates](../06-find-duplicates/README.md) →
