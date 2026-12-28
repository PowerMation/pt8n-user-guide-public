# 08. Run a test case by hand, and how to report a bug

**Goal:** record the result of a test you performed yourself, see it in the run history, and know where to report a bug when a step fails.

**Guide sections:** 2.5 (step 3), 2.6

**Before you start:** test case #15599 *[15599 base] Add Browser (guide) variable with Chrome and Edge values* (examples 06 and 07) is in **PT8N extension > Environments**.

## Steps

### 1. Do the test

Follow the test case's steps yourself. For #15599 we opened the Environments hub of MyFirstProject, went to **Variables**, added a variable **Browser (guide)**, and added the values **Chrome** and **Edge**. Both values are listed under it, so the test passes:

![Browser (guide) with Chrome and Edge, at the end of the Variables list](img/08a-browser-variable-done.jpg)

### 2. Pick the plan's environment (once per plan)

The first time, **Manual run** on a test case row showed no environments: the plan had none selected yet. On the same **⋯** menu, choose **Select test environment**, tick the environment the plan's tests run in, and choose **Ok**. We ticked **Azure DevOps**, because these test cases test the extension in this project.

![The end of the list in Select test environments: Staging, QA and Website cleared, Azure DevOps ticked](img/08b-select-environment.png)

### 3. Report the result

On the row of #15599, open **⋯** > **Manual run** > **Env: Azure DevOps**, and pick the outcome:

![Manual run > Env: Azure DevOps > Report as Passed, Failed, Paused, Blocked or NA, on #15599](img/08c-manual-run-menu.png)

We chose **Report as Passed**. The row shows **Passed** and **Azure DevOps**, and the suite's report counts the manual run:

![Outcome Passed and Environment Azure DevOps on #15599 and on #15593; Total by run type counts two manual runs](img/08d-passed.jpg)

(The report counts two passed runs: we had first reported #15593 by mistake, the row above. Check the row before you pick the outcome.)

With several environments, **Env: For all below** reports one outcome for all of them.

### 4. See the history

**⋯** > **View runs history** lists every run of the test case:

![Test runs history of #15599: run 15606, Passed: Manual, Azure DevOps](img/08f-runs-history.jpg)

The **Bugs** tab lists the bugs reported from those runs.

## When a step fails: report a bug

Our run passed, so we didn't file a bug. When a run fails:

1. Report the run as **Failed** (step 3).
2. On the same row, open **⋯** > **Bugs** > **Report bug for run [id]**. The menu names the run, so the bug is linked to it.

   ![Bugs > View associated bugs, Report bug for run [15606]](img/08e-bugs-menu.png)

3. A new Azure DevOps bug opens. Its system info already says which environment the test ran in. Add what you expected, what happened, and a screenshot, then save.
4. **Bugs** > **View associated bugs**, or the **Bugs** tab of the runs history, shows it from then on.

The **Bugs** menu appears once the test case has at least one run.

## What you get

| Item | Result |
|---|---|
| Plan environment | Azure DevOps, selected for PT8N extension |
| Run | 15606, #15599, Passed (manual), Azure DevOps |
| Project change from the test | Variable **Browser (guide)** with **Chrome** and **Edge** |

## Tips

- Report the result right after you test, while you still know which environment you used.
- Use **Blocked** when you couldn't run the test (for example, the environment was down) and **NA** when it doesn't apply to that environment. They keep the report honest.

---

← Previous: [07. Change many test cases at once](../07-change-many-test-cases/README.md) · [All examples](../README.md) · Next: [09. Run website tests with an AI agent](../09-agent-run-website/README.md) →
