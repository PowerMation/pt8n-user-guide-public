# 07. Change many test cases at once

**Goal:** make the same change to a set of test cases with one request, picking the set by what the test cases are linked to instead of selecting them one by one.

**Guide sections:** 3.3, 3.6

**Before you start:** the Environments test cases from examples 04 and 06 (15500 to 15503, and 15505) are linked to user story 15446. Their steps start inside the Environments hub but never say how to get there, so an agent wouldn't know which page to open first.

## Steps

### 1. What Alicia can't change

We first tried the change the plan had in mind:

> **Recorded session** · 13 Dec 2026
>
> **You** · 1:14:38 PM
>
> Add the tag smoke and set priority 1 on every test case in the PT8N website plan, and on test case 15505.
>
> **Alicia** · 1:14:40 PM
>
> I can\'t perform this update with the available tools: test case editing currently supports only **title, description, steps, and assignee**, not tags or priority.
>
> Please update the **`smoke` tag** and **priority 1** manually in PowerTestmation for the PT8N website plan and **#15505**.

Alicia said no, and explained why: she can edit a test case's **title, description, steps and assignee**, not its tags or priority.

For tags and priority, use the **Bulk edit** in Azure DevOps Boards (select the work items in a query, then **Edit**).

### 2. Pick the set by its link, and change the steps

> In every test case linked to user story 15446 whose first step doesn't open a page, add a new first step "Open ${environment.BaseUrl}/_apps/hub/hu-it.pt8n.testEnvs" so an agent knows where to start.

Alicia searched every synced plan, found the five test cases linked to 15446, checked each first step, and listed what she would change before changing anything:

> **Recorded session** · 13 Dec 2026
>
> **Alicia** · 1:15:35 PM
>
> #### Impact analysis
>
> I searched **9 synced test cases across 4 plans**. In the **Environments** suite, the linked cases whose first step does not open a page are:
>
> - **#15500** Resolve an environment variable in a test step
> - **#15501** Assign a variable value to an environment
> - **#15502** `[15505 duplicate] Create a variable with one or more values`
> - **#15503** Prevent assignment without a selected variable value
> - **#15505** Create Browser variable with Chrome and Edge values
>
> I propose prepending this step to each:
>
> `Open ${environment.BaseUrl}/_apps/hub/hu-it.pt8n.testEnvs`
>
> The search covered the synced cases in 4 plans; other cases added since the last knowledge sync may not be included. Shall I apply these edits?

Note the last line: her search covers what was synced to Knowledge. Test cases added after the last sync may be missing, so sync first when it matters. (#15505, added in example 06 after the last sync, was still found here because it is linked to the story.)

### 3. Confirm

We answered "Yes, apply them." Because the edits touch existing test cases, the Knowledge check runs again and names related cases. They are the same ones we asked her to change, so we confirmed:

> **Recorded session** · 13 Dec 2026
>
> **Alicia** · 1:16:08 PM
>
> The knowledge check found related existing cases:
>
> - **#15501 Assign a variable value to an environment** — similar environment navigation steps.
> - **#15503 Prevent assignment without a selected variable value** — same environment-entry flow.
> - **#15500 Resolve an environment variable in a test step** — uses `${environment.BaseUrl}`.
>
> These are the existing cases you asked to update, not new cases. Please confirm: **update the existing cases anyway**?

> Yes, update the existing cases anyway.

She edits them one at a time and sums up:

> **Recorded session** · 13 Dec 2026
>
> **Alicia** · 1:16:26 PM · progress
>
> ✏️ Editing 1 test cases\.\.\.
>
> **Alicia** · 1:16:30 PM · progress
>
> ✏️ Editing 1 test cases\.\.\.
>
> **Alicia** · 1:16:33 PM · progress
>
> ✏️ Editing 1 test cases\.\.\.
>
> **Alicia** · 1:16:37 PM · progress
>
> ✏️ Editing 1 test cases\.\.\.
>
> **Alicia** · 1:16:40 PM · progress
>
> ✏️ Editing 1 test cases\.\.\.
>
> **Alicia** · 1:16:42 PM
>
> #### Updates applied
>
> Added the new first step to all five existing test cases:
>
> `Open ${environment.BaseUrl}/_apps/hub/hu-it.pt8n.testEnvs`
>
> Updated: **#15500, #15501, #15502, #15503, and #15505**.

## What you get

Five test cases with a new first step, `Open ${environment.BaseUrl}/_apps/hub/hu-it.pt8n.testEnvs`. With the **Azure DevOps** environment, `BaseUrl` is the project address, so the step opens the Environments hub of **PT8N Test**.

## Tips

- Describe the set in words: a plan, a suite, a linked story, a filter. Alicia tells you which test cases she found before she changes them.
- Add a condition ("whose first step doesn't open a page") so test cases that are already right are left alone.
- Steps that use `${environment.BaseUrl}` work in every environment that defines `BaseUrl`, so the same test case runs on any project or site.

---

← Previous: [06. Find duplicates](../06-find-duplicates/README.md) · [All examples](../README.md) · Next: [08. Run a test case by hand, and how to report a bug](../08-run-by-hand/README.md) →
