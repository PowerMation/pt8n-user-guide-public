# 05. Organize the plan and link test cases to stories

**Goal:** use Alicia to look over a plan, move a test case into a better suite, rename it, and check which user story each test case covers. No clicking through the suite tree.

**Guide sections:** 3.3, 3.4, 3.5

**Before you start:** the plan **PT8N website** has the test cases from examples 03 and 04.

## Steps

### 1. Get an overview of the plan

Open **PT8N website** in **Active work**, choose the **Alicia** tab, and ask for an overview of the plan ("Show me the plan's suites and how many test cases each has."). Alicia reads each suite and answers with a list:

![Plan suites and test case counts: PT8N website 0, Product page 1, Legal pages 2, Pricing 1, Home and navigation 2, Footer 1](img/05a-overview.jpg)

(This screenshot was taken after examples 05 to 10, so it already shows **Footer**, and **Pricing** with one test case. In step 1, Legal pages had 4 test cases and Pricing none. Her counts here add up to 7, but the plan has 8 test cases: count the suite yourself when the number matters.)

### 2. Create a suite and move a test case into it

Test case #15589 checks the footer on every page, but example 04 saved it in **Legal pages**. We asked:

> The footer isn't only a legal topic. Create a suite called Footer directly under the plan, and move test case 15589 from Legal pages into it.

This time Alicia didn't propose the change first: the message named the suite, its place and the test case, so she went straight ahead:

![Creating suite Footer, moving 1 test case](img/05b-proposed-move.jpg)

She created **Footer** (#15598) and moved the test case:

![Created Footer (#15598) and moved #15589](img/05c-moved.jpg)

In other runs she proposes such a change, with a description for the new suite, and waits for "Confirmed, go ahead." before she makes it.

### 3. Rename a test case

The old title, "Verify the footer displays the company name on the website", says "the website", but the test checks the footer on three pages. We asked:

> Rename 15589 to "Footer shows the company name on every page".

Alicia checks Knowledge for an existing test case with that title (the chat shows **Reading knowledge**) and asks you to confirm the new title:

![Alicia asks to confirm the new title](img/05d-rename-confirm.jpg)

### 4. Check which story each test case covers

In the same message we confirmed the rename and asked a second question:

> Yes, rename it. Then tell me which user story each test case in this plan is linked to.

![Renamed #15589, and a table of test cases and their linked user stories](img/05e-renamed-and-story-links.jpg)

Every test case is linked to a story: #15585, #15586 and #15587 to story 15546 (home page and Product page), #15588 to #15591 to story 15547 (prices and legal terms). The overview in step 1 also showed the suites with no test cases yet: the plan's root suite and **Pricing**. Pricing is the next gap to fill.

## What you get

| Item | Result |
|---|---|
| New suite | Footer (#15598), directly under the plan |
| Moved | #15589 from Legal pages to Footer |
| Renamed | #15589 "Footer shows the company name on every page" |
| Links checked | 7 test cases, 2 user stories, no test case without a story |

## Tips

- Alicia may make a structural change (new suite, move) straight away when your message spells it out, as here. Name the ids you mean, and read her summary afterwards.
- You can confirm and ask the next question in one message.
- Ask for the story links before a release: a test case with no story is easy to miss in a regression run.

---

← Previous: [04. First Knowledge sync, and Alicia using it](../04-first-knowledge-sync/README.md) · [All examples](../README.md) · Next: [06. Find duplicates](../06-find-duplicates/README.md) →
