# 05. Organize the plan and link test cases to stories

**Goal:** use Alicia to look over a plan, move a test case into a better suite, rename it, and check which user story each test case covers. No clicking through the suite tree.

**Guide sections:** 3.3, 3.4, 3.5

**Before you start:** the plan **PT8N website** has the test cases from examples 03 and 04.

## Steps

### 1. Get an overview of the plan

Open **PT8N website** in **Active work**, choose the **Alicia** tab, and ask for an overview of the plan. Alicia reads each suite and answers with a table:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:49:56 PM
>
> Show me the plan\'s suites and how many test cases each has.
>
> **Alicia** · 12:50:13 PM
>
> #### Plan: **PT8N website** (#15554)
>
> | Suite | Test cases |
> |---|---|
> | PT8N website (#15555) | 0 |
> | Product page (#15562) | 1 |
> | Legal pages (#15563) | 4 |
> | Pricing (#15564) | 0 |
> | Home and navigation (#15565) | 2 |
>
> **Total:** 7 test cases.

### 2. Create a suite and move a test case into it

Test case #15589 checks the footer on every page, but example 04 saved it in **Legal pages**. We asked:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:50:44 PM
>
> The footer isn\'t only a legal topic. Create a suite called Footer directly under the plan, and move test case 15589 from Legal pages into it.
>
> **Alicia** · 12:50:47 PM · progress
>
> 📂 Creating suite \[Footer\] below \[15554\]\.\.\.
>
> **Alicia** · 12:50:50 PM · progress
>
> 🔀 Moving 1 test case(s)\.\.\.
>
> **Alicia** · 12:50:53 PM
>
> #### Completed
>
> - Created **Footer** suite directly under plan **#15554**.
> - Moved test case **#15589** from **Legal pages (#15563)** to **Footer (#15598)**.

This time Alicia didn't propose the change first: the message named the suite, its place and the test case, so she went straight ahead. She created **Footer** (#15598) and moved the test case.

In other runs she proposes such a change, with a description for the new suite, and waits for "Confirmed, go ahead." before she makes it.

### 3. Rename a test case

The old title, "Verify the footer displays the company name on the website", says "the website", but the test checks the footer on three pages. We asked:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:51:45 PM
>
> Rename 15589 to \"Footer shows the company name on every page\".
>
> **Alicia** · 12:51:49 PM · progress
>
> 📚 Reading knowledge\.\.\.
>
> **Alicia** · 12:51:54 PM
>
> Please confirm that I should rename test case **#15589** to:
>
> **“Footer shows the company name on every page”**

Alicia checks Knowledge for an existing test case with that title (the chat shows **Reading knowledge**) and asks you to confirm the new title.

### 4. Check which story each test case covers

In the same message we confirmed the rename and asked a second question:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:52:33 PM
>
> Yes, rename it. Then tell me which user story each test case in this plan is linked to.
>
> **Alicia** · 12:52:46 PM
>
> #### Rename completed
>
> Test case **#15589** is now **“Footer shows the company name on every page.”**
>
> #### User story links
>
> | Test cases | Linked user story |
> |---|---|
> | #15585, #15586, #15587 | **#15546 — Learn what PT8N does on the website** |
> | #15588, #15589, #15590, #15591 | **#15547 — See prices and legal terms on the website** |
>
> All 7 test cases in the plan are linked to a user story.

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
