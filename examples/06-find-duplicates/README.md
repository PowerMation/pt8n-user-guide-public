# 06. Find duplicates

**Goal:** see the two ways Alicia keeps duplicates out of a project: the Knowledge check before she saves a new test case, and the duplicate review you ask for on a suite.

**Guide sections:** 3.5, 5.7

**Before you start:** the **Environments** suite in **PT8N extension** has the six test cases from example 04 (15592 to 15597), and the project is synced to Knowledge.

## Steps

### 1. Ask for a test case that already exists

To show the review in step 2 we need a duplicate pair, so we asked for a test case that example 04 already covers, in different words:

> Write one test case in the Environments suite for user story 15536: a tester adds a new variable called Browser (guide) with the values Chrome and Edge, and checks that both values are listed under it.

(Our project already had a variable called Browser, so the examples use **Browser (guide)**.)

Alicia's scope analysis came first. At that moment her Knowledge check couldn't run ("the knowledge consultation token was unavailable"), so she found nothing. We approved the analysis ("Yes, I approve. Draft the test case."). Before drafting, she read Knowledge again, and this time she found #15593:

![A potentially overlapping test case exists: #15593 Create a variable with multiple values. Adapt it, or draft a separate test case anyway?](img/06a-knowledge-finds-15502.jpg)

In a real project you would choose **adapt #15593** here. We answered "Yes, create it.", and she drafted a separate test case:

![The draft: Add Browser variable with Chrome and Edge values](img/06b-draft-created-anyway.jpg)

We said "Yes, create it." Her last check before saving stopped once more and named #15593 and #15594, so we answered "Create the new test case anyway." She created **#15599** in **Environments** and linked it to story 15536:

![Test case created: #15599, linked to #15536](img/06c-created-15505.jpg)

### 2. Check the suite for duplicates

> Check the Environments suite for duplicate test cases.

Alicia asks her three questions:

![Duplicate review setup: match type, analysis depth, master selection](img/06d-three-questions.jpg)

We answered "Semantic, full, keep the most complete one." She read all 7 test cases and found one pair:

![Cluster 1: #15593 and #15599. Keep #15599 as the most complete case](img/06e-duplicate-pair.jpg)

She keeps **#15599** because it names the exact values. With "keep the oldest" she would keep #15593.

### 3. Mark the duplicate

We answered "Yes, mark it. Do you also add a Duplicate link between the two test cases?" Alicia works in two stages. First she renames the duplicate so it stands out in any list (she had proposed to mark the master too, so it got the prefix `[15599 base]`):

![#15593 renamed to "[15599 duplicate] Create a variable with multiple values", #15599 to "[15599 base] …". Shall I create the Duplicate Of link?](img/06f-renamed-asks-link.jpg)

After "Yes, proceed." she adds the **Duplicate Of** link:

![Duplicate link created: #15593 is Duplicate Of #15599](img/06g-duplicate-of-link.jpg)

Nothing is deleted. #15593 keeps its suite and its link to story 15536; you decide later whether to close it.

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
