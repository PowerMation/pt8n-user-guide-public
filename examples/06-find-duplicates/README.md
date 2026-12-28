# 06. Find duplicates

**Goal:** see the two ways Alicia keeps duplicates out of a project: the Knowledge check before she saves a new test case, and the duplicate review you ask for on a suite.

**Guide sections:** 3.5, 5.7

**Before you start:** the **Environments** suite in **PT8N extension** has the six test cases from example 04 (15592 to 15597), and the project is synced to Knowledge.

## Steps

### 1. Ask for a test case that already exists

To show the review in step 2 we need a duplicate pair, so we asked for a test case that example 04 already covers, in different words:

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:54:31 PM
>
> Write one test case in the Environments suite for user story 15536: a tester adds a new variable called Browser (guide) with the values Chrome and Edge, and checks that both values are listed under it.

(Our project already had a variable called Browser, so the examples use **Browser (guide)**.)

Alicia's scope analysis came first. At that moment her Knowledge check couldn't run ("the knowledge consultation token was unavailable"), so she found nothing. We approved the analysis ("Yes, I approve. Draft the test case."). Before drafting, she read Knowledge again, and this time she found #15593:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:55:37 PM · progress
>
> 📚 Reading knowledge\.\.\.
>
> **Alicia** · 12:55:43 PM
>
> 🚨 A potentially overlapping test case exists:
>
> - **#15593 Create a variable with multiple values** — covers creating a variable and verifying multiple values.
>
> Would you like me to **adapt #15593** for `Browser (guide)`, or **draft a separate test case anyway**?

In a real project you would choose **adapt #15593** here. We answered "Yes, create it.", and she drafted a separate test case:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:56:23 PM
>
> | **Test (-1): Add Browser (guide) variable with Chrome and Edge values** |
> |---|
> | **Description:** Verify that a tester can create the `Browser (guide)` variable with the values `Chrome` and `Edge`, and that both values are listed under the variable. |
> | **Preconditions:** The tester can access the Environments hub and Variables tab. |
> | **Steps** |
> | **1)** Open the Environments hub and select the **Variables** tab. |
> | **2)** Add a new variable named `Browser (guide)` with the values `Chrome` and `Edge`. **ER:** The variable is created successfully. |
> | **3)** View the values listed under `Browser (guide)`. **ER:** Both `Chrome` and `Edge` are listed under the variable. |
>
> This is a separate test case from **#15593**, which uses different variable values.
>
> Please provide final authorization to create this test case in the **Environments** suite and link it to **#15536**.

We said "Yes, create it." Her last check before saving stopped once more and named #15593 and #15594, so we answered "Create the new test case anyway." She created **#15599** in **Environments** and linked it to story 15536:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:58:26 PM
>
> #### Test case created
>
> - **#15599 Add Browser (guide) variable with Chrome and Edge values**
> - Created in the **Environments** suite.
> - Linked to **#15536**.

### 2. Check the suite for duplicates

> **Recorded session** · 18 Dec 2026
>
> **You** · 12:59:09 PM
>
> Check the Environments suite for duplicate test cases.
>
> **Alicia** · 12:59:11 PM
>
> #### Duplicate analysis setup
>
> Before I analyze the **Environments** suite, please confirm:
>
> - **Match type:** exact or semantic
> - **Analysis depth:** summary, standard, or full
> - **Master selection:** most complete, oldest, most recent, or another criterion

Alicia asks her three questions. We answered "Semantic, full, keep the most complete one." She read all 7 test cases and found one pair:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 12:59:51 PM
>
> #### Semantic duplicate analysis
>
> Analyzed **7 test cases** in the **Environments** suite using full details.
>
> | Cluster Num | Duplicate ids | Reason |
> |---|---|---|
> | 1 | **#15593**, **#15599** | Both create a variable with multiple values and verify that the values are listed. **#15599** is more complete because it includes the specific `Browser (guide)`, `Chrome`, and `Edge` scenario plus preconditions. |
>
> Recommended master: **#15599** (most complete).
>
> Shall I mark the duplicate by renaming **#15593** to `[15599 duplicate] Create a variable with multiple values` and the master to `[15599 base] Add Browser (guide) variable with Chrome and Edge values`?

She keeps **#15599** because it names the exact values. With "keep the oldest" she would keep #15593.

### 3. Mark the duplicate

We answered "Yes, mark it. Do you also add a Duplicate link between the two test cases?" Alicia works in two stages. First she renames the duplicate so it stands out in any list (she had proposed to mark the master too, so it got the prefix `[15599 base]`):

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 1:00:53 PM
>
> #### Duplicates marked
>
> - **#15593** renamed to `[15599 duplicate] Create a variable with multiple values`
> - **#15599** renamed to `[15599 base] Add Browser (guide) variable with Chrome and Edge values`
>
> Yes, I can also add a **Duplicate Of** link from **#15593** to **#15599**. Shall I proceed?

After "Yes, proceed." she adds the **Duplicate Of** link:

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 1:01:42 PM
>
> #### Duplicate link created
>
> **#15593** is now linked as **Duplicate Of #15599**.

Nothing is deleted. #15593 keeps its suite and its link to story 15536; you decide later whether to close it.

![Test case 15593's Links tab: Duplicate Of 15599 "[15599 base] Add Browser (guide) variable with Chrome an...", the Related links, and Tests 15536](img/06g-links-tab.jpg)

## What you get

| Item | Result |
|---|---|
| New test case | #15599 Add Browser (guide) variable with Chrome and Edge values (Environments, story 15536), renamed with the prefix `[15599 base]` |
| Duplicate found | #15593 and #15599, semantic match |
| Master | #15599 |
| Duplicate | #15593, renamed with the prefix `[15599 duplicate]`, **Duplicate** link to #15599 |

## Tips

- When Alicia finds an existing test case before she writes, updating it is usually the right answer. One clear test case is easier to keep up to date than two similar ones.
- Pick the master rule on purpose: "most complete" keeps the detailed case, "oldest" keeps the one with the run history.
- The renamed title makes duplicates easy to filter in a query: search for titles that contain "duplicate]".

---

← Previous: [05. Organize the plan and link test cases to stories](../05-organize-and-link/README.md) · [All examples](../README.md) · Next: [07. Change many test cases at once](../07-change-many-test-cases/README.md) →
