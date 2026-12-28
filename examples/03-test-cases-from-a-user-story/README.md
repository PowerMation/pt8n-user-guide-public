# 03. Alicia writes test cases from a user story

**Goal:** turn user story 15546, "Learn what PT8N does on the website", into reviewed test cases in the **Home and navigation** suite.

**Guide sections:** 3.2, 3.3, 3.5

## Steps

### 1. Select the suite and ask

In **Plan suites**, select **Home and navigation**. Then, in the **Alicia** tab:

> Write test cases for user story 15546 in this suite. The site is https://powert8n.com. Use ${environment.BaseUrl} for the address in the steps.

### 2. Approve the scope

Alicia reads the user story and the suite, and lists what to test, one row per acceptance criterion. Then she asks for approval.

![The end of Alicia's scope analysis: the parameter table and her approval question](img/03a-scope-analysis.jpg)

She also says she couldn't check the rest of the project for existing test cases, because the project's Knowledge is stale: the last sync was before these plans existed (example 04 syncs it).

We answered: "Yes, I approve. Draft the test cases."

### 3. Review the drafts

She drafted three test cases. Nothing was created yet.

![The drafts](img/03b-drafts.jpg)

Draft 3 checks the Product page, which has its own suite, and draft 2 opens "each link" in one step, so we asked for two changes:

> Two changes: leave test 3 out, because it belongs in the Product page suite. In test 2, open each main navigation link in its own step, with its own expected result.

![Draft updated](img/03c-draft-updated.jpg)

### 4. Check the details

We asked "Show me test 2 as it is now." Alicia didn't name the links: the steps say "the first", "the second" and "the third main navigation link", and then "repeat for each remaining link".

![Test 2 with generic link steps](img/03d-test-2-guessed-links.jpg)

The real menu has **Home**, **Product** and **Contact**. Alicia hasn't seen the site, so she can only go by the user story: this time she left the names open instead of guessing them. In another run she may guess, and get them wrong. This is why you review drafts. We gave her the links and approved in one message:

> The main navigation has three links: Home, Product and Contact. Fix test 2 to use those three links, then create both test cases in this suite and link them to user story 15546.

### 5. Created and linked

![Completed: both test cases created and linked to 15546](img/03e-created-and-linked.jpg)

![The suite with its two new test cases](img/03f-suite-with-test-cases.jpg)

## Result

| Id | Test case | Steps |
|---|---|---|
| 15586 | Verify that the Home, Product, and Contact navigation links open successfully | Open `${environment.BaseUrl}`, then Home, Product and Contact, each with its expected result |
| 15585 | Verify the home page explains PT8N and displays the main navigation | Open `${environment.BaseUrl}` and check the page says what the product does and shows the menu |

Both have a **Tests** link to user story 15546, so the story shows which test cases cover it.

## What this shows

- Alicia asks twice before she writes anything: once for the scope, once for the drafts.
- You can change drafts in plain words.
- Give her the facts she can't know, such as what's on the page. She uses them straight away.

---

← Previous: [02. Create the plans, then let Alicia build the suites](../02-create-the-plans/README.md) · [All examples](../README.md) · Next: [04. First Knowledge sync, and Alicia using it](../04-first-knowledge-sync/README.md) →
