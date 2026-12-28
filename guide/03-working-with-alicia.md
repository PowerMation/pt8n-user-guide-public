# 3. Working with Alicia

> **Who does this:** testers and QA leads. Everything in section 2 can also be done by asking Alicia.

Alicia is your AI tester. You talk to her in plain words, in a chat next to your test plan. She reads your plan, suites and test cases, and works on them for you.

## 3.1 Open the chat

1. Open **Power Testmation** > **Active work** and pick your plan.
2. Select the suite you want to work on in the **Plan suites** tab.
3. Open the **Alicia** tab.

Alicia always knows which plan and suite you have selected. "This suite" in your message means the suite selected in the tree.

**The chat controls**

| Control | What it does |
|---|---|
| The message box | Type your request. Send it with **Ctrl+Enter** (**Cmd+Enter** on a Mac), or with **Send**. |
| **Send/Stop** | While Alicia is answering, the same button stops her. |
| **Attach** | Add files to your message: PDF, text files or images. You can attach several. |
| **Reasoning effort** | **Low** (the default), **High** or **Max**. Higher effort takes longer, and is worth it for large or tricky requests. |
| **Start new chat** | Clears the conversation and starts again. |

> **Tip:** to give the chat the whole page, double-click the **Alicia** tab. Double-click it again to restore the page.

![The bottom of the Alicia tab, next to the suite's test cases: the message box, then Start new chat, Reasoning effort (Low), Attach and Send](img/s3-alicia-tab.jpg)

## 3.2 Write test cases

Select a **static** suite, then tell Alicia what to test. You can give her:
- **Plain words:** "Write test cases for the checkout page: paying by card, by voucher, and with an empty cart."
- **A user story or requirement:** paste its text, or give its work item number: "Write test cases for user story 15390."
- **A document:** attach a specification, a PDF or a screenshot of the screen, and ask for test cases from it.

**What happens next**
1. **Scope and coverage:** Alicia reads the requirement and the suite, and checks for test cases that already cover it. She lists what to test: the inputs, the valid and invalid values, and the boundary values. Then she asks whether you approve this analysis.

   > **Recorded session** · Online Store - Release 2.0, 18 Dec 2026
   >
   > **Alicia** · 11:26:53 AM
   >
   > #### Phase 1: Test Analysis
   >
   > User story **#15400 — Add Products to Shopping Cart** fits the current suite:
   >
   > - **Test plan:** Online Store - Release 2.0 (#15401)
   > - **Suite:** Online Store - Release 2.0 (#15402)
   > - **Existing cases in this suite:** None reported
   >
   > <details><summary>…</summary>
   >
   > - Existing test cases could not be checked through knowledge consultation because the consult token was unavailable.
   >
   > </details>
   >
   > | parameter | features |
   > |---|---|
   > | Store access | **Online store accessible**, **store unavailable**, **invalid store URL** |
   > | Product selection | **First product selectable**, **second product selectable**, **unavailable product** |
   > | Cart quantity | **Two selected products**, **zero products**, **duplicate product selection** |
   > | Product details | **Correct product names**, **correct quantities**, **correct prices**, **incorrect or missing product details** |
   > | Cart item count | **Count equals two**, **count remains zero**, **count differs from selected items** |
   >
   > **EP/BVA coverage:** valid access and product selection, unavailable/invalid selections, empty-cart boundary (0), and required two-product boundary (2).
   >
   > Do you approve this parameter, feature, EP, and BVA gap analysis to proceed with drafting the new test cases?

2. **Drafts:** when you approve, she drafts the test cases, with a description, preconditions, steps and expected results. They're only drafts: nothing is created yet.

   > **Recorded session** · Online Store - Release 2.0, 18 Dec 2026
   >
   > **Alicia** · 11:28:02 AM
   >
   > <details><summary>…</summary>
   >
   > *Not captured: the start of the message, and the title and description of the first draft.*
   >
   > | |
   > |---|
   > | **Preconditions:** The online store is accessible and two products are available. |
   > | **Steps** |
   > | **1)** Access the online store. **ER:** The store is displayed. |
   > | **2)** Select and add the first product to the cart. |
   > | **3)** Select and add the second product to the cart. |
   > | **4)** Open the shopping cart. **ER:** Both products are displayed with the correct names, quantities, and prices; the cart item count is two. |
   >
   > ---
   >
   > | **Test (2): Prevent unavailable products from being added** |
   > |---|
   > | **Description:** Verify that an unavailable product cannot be added to the shopping cart. |
   > | **Preconditions:** The online store is accessible and at least one unavailable product exists. |
   > | **Steps** |
   > | **1)** Access the online store. |
   > | **2)** Select an unavailable product. |
   > | **3)** Attempt to add it to the cart. **ER:** The product is not added, and the shopper receives an appropriate availability message. |
   >
   > ---
   >
   > </details>
   >
   > | **Test (3): Handle empty and duplicate cart selections** |
   > |---|
   > | **Description:** Verify correct cart behavior when no products are selected and when the same product is selected more than once. |
   > | **Preconditions:** The online store is accessible. |
   > | **Steps** |
   > | **1)** Open the shopping cart without adding products. **ER:** The cart is empty and its count is zero. |
   > | **2)** Add the same product twice. **ER:** The cart applies the expected quantity rule without incorrectly counting it as two distinct products. |
   > | **3)** Verify the product name, quantity, price, and cart count. **ER:** All displayed values are accurate. |
   >
   > ---
   >
   > Please confirm whether you authorize creating these three test cases in suite **#15402**.

3. **Your review:** ask for changes if you want ("add a case for an expired card", "merge cases 2 and 3").
4. **Create:** when you say yes, she creates them in the selected suite. They appear in the **Plan suites** tab.

**Good to know**
- **Static suites only:** Alicia adds new test cases to static suites. A query-based suite shows whatever its query returns.
- **Existing test cases:** you can also ask her to add test cases that already exist in the project: "Add test cases 15412 and 15416 to this suite."
- **Variables:** ask her to use your environment variables in the steps, for example `${environment.BaseUrl}` (see 2.5).

## 3.3 Change test cases

Ask in plain words, and name the test cases by number or by title:
- "Rename test case 15412 to *Sign in with a valid email and password*."
- "In 15412, add a step that checks the welcome message."
- "Assign the test cases in this suite to me."

Alicia tells you what she's going to change and waits for your OK. She's your assistant: you review and approve every change she makes. If something looks off, she asks first.

**What she won't do:** Alicia doesn't delete test cases. She can **remove** a test case from a suite when you ask, and the test case itself stays in the project.

## 3.4 Organize suites and plans

Alicia can reorganize the plan for you:
- **Suites:** create a suite, rename it, move it under another suite, or take it out of the plan.
- **Test cases:** move test cases from one static suite to another.
- **The plan:** rename the plan, or change its description.
- **An overview:** "Show me the plan's suites and how many test cases each has."

For example: "Create a suite called *Payments* under *Checkout*, and move the card and voucher test cases into it."

## 3.5 Link requirements and find duplicates

**Link test cases to requirements**
- "Link the test cases in this suite to user story 15390."
- Alicia adds the **Tests / Tested By** link in Azure DevOps, so the user story shows which test cases cover it.

**Find duplicates**
1. Ask: "Check this suite for duplicate test cases."
2. Alicia asks three questions:
   - **Match type:** **exact**, or **semantic** (same meaning, different words).
   - **Analysis depth:** **summary**, **standard** or **full**.
   - **Master selection:** which test case to keep: the most complete, the oldest, the most recent, or another rule.
3. She lists the duplicates she found, with the reason, and recommends which one to keep.
4. When you agree, she links each duplicate to the one you keep with a **Duplicate Of** link. Nothing is deleted.

Alicia's duplicate check in the Environments suite: her three questions, then one pair of semantic duplicates and her recommendation:

> **Recorded session** · Environments suite, 18 Dec 2026
>
> **You** · 2:35:26 PM
>
> Check the Environments suite for duplicate test cases.
>
> **Alicia** · 2:35:28 PM
>
> #### Duplicate analysis setup
>
> Please confirm:
>
> - **Match type:** exact or semantic duplicates?
> - **Analysis depth:** summary, standard, or full?
> - **Master selection:** most complete, oldest, most recent, or another criterion?
>
> **You** · 2:36:57 PM
>
> Semantic, standard depth, keep the most complete one as master. Only report; do not link, rename or change anything.
>
> **Alicia** · 2:37:03 PM
>
> #### Semantic duplicate analysis
>
> Analyzed **7 test cases** in the **Environments** suite at standard depth.
>
> | Cluster Num | Duplicate ids | Reason |
> |---|---|---|
> | 1 | #15593, #15599 | Both cover creating a variable with multiple values and verifying selectable values.<br>**Master:** #15599, the most complete and specific case for Browser, Chrome, and Edge. |
>
> No other semantic duplicates were identified. No test cases were linked, renamed, or changed.

> **With Knowledge** (section 5), Alicia can look for duplicates across the whole project, not only in one suite.

## 3.6 Work on many test cases at once

You don't have to select every suite first. Tell Alicia which test cases you mean, and she finds them:
- **By plan or suite:** "all the test cases in the *Online Store - Release 2.0* plan", "the *Checkout* and *Login* suites".
- **By filter:** area, iteration, tags, priority or state, for example "all priority 1 test cases tagged *payments*".
- **By saved query:** "the test cases returned by my query *Regression candidates*".

Alicia tells you in one line which test cases she found. When the set is large, or she had to guess what you meant, she asks you to confirm first. One request can cover up to **500** test cases.

You can use this to review, update, run or export a whole set (export: section 6).

## 3.7 Set up and run tests from the chat

Alicia can also prepare and run tests:
- **Environments:** "Create a QA environment and link it to this plan." She creates it and links it to the plan (see 2.5). You add the variable values in the **Environments** hub.
- **Record results:** "Mark test case 15412 as passed in Staging." She records a manual run, as in 2.6.
- **Run with AI agents:** "Run this suite in Staging." She queues the runs on your team's runners, and you follow them in the live run dock (section 4).

## 3.8 Tips for good requests

- **Select the right suite first.** Alicia works on the selected suite unless you name another one.
- **Be specific.** Name the feature, the rules and the edge cases you care about. Give work item numbers when you have them.
- **Give her the source.** A user story, a spec or a screenshot gives better test cases than a one-line request.
- **Work in steps.** Ask for a draft, review it, then ask her to create it.
- **Raise the effort** to **High** or **Max** for long documents, big suites or many changes at once.
- **Start a new chat** when you move on to a different task. A fresh conversation keeps her focused.

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
