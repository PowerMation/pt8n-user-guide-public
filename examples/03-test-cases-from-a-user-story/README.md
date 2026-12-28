# 03. Alicia writes test cases from a user story

**Goal:** turn user story 15546, "Learn what PT8N does on the website", into reviewed test cases in the **Home and navigation** suite.

**Guide sections:** 3.2, 3.3, 3.5

## Steps

### 1. Select the suite and ask

In **Plan suites**, select **Home and navigation**. Then, in the **Alicia** tab:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:27:36 PM
>
> Write test cases for user story 15546 in this suite. The site is https://powert8n.com. Use ${environment.BaseUrl} for the address in the steps.

### 2. Approve the scope

Alicia reads the user story and the suite, and lists what to test, one row per acceptance criterion. Then she asks for approval.

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:27:48 PM
>
> #### Phase 1: Scope and coverage analysis
>
> <details><summary>…</summary>
>
> - **Target suite:** Home and navigation (#15565)
> - **Test plan:** PT8N website (#15554)
> - **Requirement:** **#15546** — Learn what PT8N does on the website
> - **Existing suite coverage:** No test cases are currently reported in this suite.
>
> </details>
>
> - **Knowledge check:** Existing cases could not be checked because the project knowledge is stale. Use **Sync knowledge** before continuing.
>
> | parameter | features |
> |---|---|
> | Home page content | **Product purpose explained**, **main navigation displayed** |
> | Navigation links | **Each link opens successfully**, **no navigation errors** |
> | Product page content | **Alicia explained**, **AI agent runs explained**, **Knowledge explained** |
> | URL | **`${environment.BaseUrl}` is used as the application address** |
> | Page availability | **Home page loads**, **linked pages load** |
>
> <details><summary>…</summary>
>
> No numerical or length-constrained parameters were identified, so BVA is not applicable. Equivalence partitions are represented by valid navigation/content states and invalid states such as missing content, broken links, or page errors.
>
> </details>
>
> Do you approve this parameter, feature, EP, and BVA gap analysis to proceed with drafting the new test cases?

She also says she couldn't check the rest of the project for existing test cases, because the project's Knowledge is stale: the last sync was before these plans existed (example 04 syncs it).

We answered: "Yes, I approve. Draft the test cases."

### 3. Review the drafts

She drafted three test cases. Nothing was created yet.

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:28:32 PM
>
> #### Draft test cases
>
> <details><summary>…</summary>
>
> *Not captured: what Alicia wrote between this heading and the description of Test (-1), and the title of Test (-1).*
>
> | |
> |---|
> | **Description:** Verify that visitors can understand what Power Testmation does and see the main navigation. |
> | **Preconditions:** The website is available. |
> | **Steps** |
> | **1)** Navigate to `${environment.BaseUrl}`. |
> | **2)** Review the home page content. **ER:** The page explains what Power Testmation does and displays the main navigation. |
> | **3) Expected Result:** The home page loads without errors and provides sufficient information for a visitor to decide whether to try the product. |
>
> ---
>
> </details>
>
> | **Test (-2): Verify that the main navigation links open successfully** |
> |---|
> | **Description:** Verify that each main navigation link opens its intended page without errors. |
> | **Preconditions:** The website is available and the home page is accessible. |
> | **Steps** |
> | **1)** Navigate to `${environment.BaseUrl}`. |
> | **2)** Select each link in the main navigation, one at a time. **ER:** Each link opens the corresponding page. |
> | **3) Expected Result:** Every destination page loads successfully without broken-link or application errors. |
>
> ---
>
> | **Test (-3): Verify the Product page explains Alicia, AI agent runs, and Knowledge** |
> |---|
> | **Description:** Verify that the Product page provides information about Alicia, AI agent runs, and Knowledge. |
> | **Preconditions:** The website is available. |
> | **Steps** |
> | **1)** Navigate to `${environment.BaseUrl}`. |
> | **2)** Open the Product page from the main navigation. |
> | **3)** Review the Product page content. **ER:** The page explains Alicia, AI agent runs, and Knowledge. |
> | **4) Expected Result:** The Product page loads without errors and contains all required product information. |
>
> These cases cover **#15546**. Shall I proceed with the final authorization to create them in the **Home and navigation** suite?

Draft 3 checks the Product page, which has its own suite, and draft 2 opens "each link" in one step, so we asked for two changes:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:29:13 PM
>
> Two changes: leave test 3 out, because it belongs in the Product page suite. In test 2, open each main navigation link in its own step, with its own expected result.
>
> **Alicia** · 12:29:16 PM
>
> #### Draft updates
>
> - **Test (-3)** removed; it belongs in the **Product page** suite.
> - **Test (-2)** updated so each navigation link has its own step and expected result:
>
> | **Test (-2): Verify that the main navigation links open successfully** |
> |---|
> | **Description:** Verify that each main navigation link opens its intended page without errors. |
> | **Preconditions:** The website is available and the home page is accessible. |
> | **Steps** |
> | **1)** Navigate to `${environment.BaseUrl}`. |
> | **2)** Open the first main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **3)** Return to the home page and open the second main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **4)** Return to the home page and open the third main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **5)** Repeat the same process for each remaining main navigation link. **ER:** Each corresponding page opens successfully without errors. |
> | **6) Expected Result:** All main navigation links open their intended pages without broken-link or application errors. |
>
> Test 1 remains unchanged.

### 4. Check the details

We asked "Show me test 2 as it is now." Alicia didn't name the links: the steps say "the first", "the second" and "the third main navigation link", and then "repeat for each remaining link".

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:29:50 PM
>
> Show me test 2 as it is now.
>
> **Alicia** · 12:29:51 PM
>
> | **Test (-2): Verify that the main navigation links open successfully** |
> |---|
> | **Description:** Verify that each main navigation link opens its intended page without errors. |
> | **Preconditions:** The website is available and the home page is accessible. |
> | **Steps** |
> | **1)** Navigate to `${environment.BaseUrl}`. |
> | **2)** Open the first main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **3)** Return to the home page and open the second main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **4)** Return to the home page and open the third main navigation link. **ER:** Its corresponding page opens successfully without errors. |
> | **5)** Repeat the same process for each remaining main navigation link. **ER:** Each corresponding page opens successfully without errors. |
> | **6) Expected Result:** All main navigation links open their intended pages without broken-link or application errors. |

The real menu has **Home**, **Product** and **Contact**. Alicia hasn't seen the site, so she can only go by the user story: this time she left the names open instead of guessing them. In another run she may guess, and get them wrong. This is why you review drafts. We gave her the links and approved in one message:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:30:36 PM
>
> The main navigation has three links: Home, Product and Contact. Fix test 2 to use those three links, then create both test cases in this suite and link them to user story 15546.

### 5. Created and linked

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:30:39 PM · progress
>
> 📚 Reading knowledge\.\.\.
>
> **Alicia** · 12:30:46 PM · progress
>
> 📄 Creating 2 test cases\.\.\.
>
> **Alicia** · 12:30:55 PM · progress
>
> 🔗 Creating 2 \'Tests\' relations\.\.\.
>
> **Alicia** · 12:30:57 PM
>
> #### Completed
>
> - Created both test cases in **Home and navigation**.
> - Updated Test 2 to cover **Home**, **Product**, and **Contact**.
> - Linked both test cases to **#15546**.
> - Existing-case verification was unavailable because project knowledge is stale; use **Sync knowledge** to refresh it.

In **Plan suites**, the suite now holds both test cases:

![Plan suites with Home and navigation selected: the Test Execution Report shows 2 total tests, and the Test Cases list shows 15585 and 15586, both in Design](img/03g-suite-new-test-cases.jpg)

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
