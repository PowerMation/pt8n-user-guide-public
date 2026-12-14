# 2. Your first test plan

> **Who does this:** QA leads set up plans, suites, environments and the automation pipeline (2.1, 2.2, 2.4, 2.5, 2.7). Testers write test cases, run them and report bugs (2.3, 2.6, 2.7, 2.8).

This section shows how to do everything by hand. Section 3 shows how Alicia can do most of it for you.

**How it fits together**
- A **test plan** holds **suites**.
- A suite holds **test cases**.
- Each time you run a test case, Power Testmation records a **run** with its outcome and the **environment** you ran it in.

All of these are Azure DevOps work items tagged **PowerT8n**.

> **Licence:** without a valid licence, the suite menus are empty and each suite shows only its first 10 test cases (see 1.4).

## 2.1 Create a test plan

1. Open **Power Testmation** > **Test plans**. The page is called **Power test plans**.
2. Choose **New Test plan**.
3. In **New Power test plan**, type a **Name** and choose **Create**.

   ![The New Power test plan dialog](img/s5-new-plan-dialog.png)

4. Choose the plan's name in the list. It opens in **Active work**.

![The Power test plans list](img/s4-test-plans.png)

**Tips**
- **Your first plan:** if the project has no Power Testmation plan yet, **Active work** asks you to create one when you open it.
- **Favourites:** choose the star next to a plan's name to mark it as a favourite.
- **Other actions:** the **⋯** menu on a plan's row has **Edit** (opens the plan's work item) and **Remove**.

## 2.2 Add suites

In **Active work**, the **Plan suites** tab shows the plan as a tree. The top row is the plan itself: **Power Test plan [id]**.

1. Point at the plan row, or at a suite, and open its **⋯** menu.
2. Choose the kind of suite:
   - **New suite static:** type a name. You choose which test cases go in.
   - **New suite by query:** pick a saved Azure DevOps query and type a name. The suite always shows the test cases the query returns.
3. The new suite appears in the tree under the row you picked.

![The plan row's menu: Select test environments, Edit, Select Pipeline for Automation, Copy from other suite..., New suite static, New suite by query](img/s5-plan-menu.png)

To rename or remove a suite later, use **Edit** or **Delete** in the same **⋯** menu.

## 2.3 Write test cases

Select a suite in the tree. Its test cases are listed on the right, with their **Id**, **Test case name**, **State**, **Outcome**, **Environment** and **Assigned To**.

**In a static suite**
- **New test case** opens the standard Azure DevOps test case form. Type the title and steps, then save. The test case is added to the suite.
- **Add existing test case** opens **Select the workitems to add**. Pick test cases that already exist in the project, and they are added to the suite.

**In a query-based suite**
- Instead of these two buttons, you have **Change the query**.

![A test case in the standard Azure DevOps form, with its steps and expected results](img/s6-test-case.png)

**On each test case row**, the **⋯** menu has:
- **Edit**, to open the test case. You can also double-click the row.
- **Remove from suite** (static suites only). The test case itself isn't deleted.
- **Manual run**, **Bugs** and **View runs history** (see 2.6).
- **Automated run** (see 2.7), and runs with AI agents (section 4).

> **Faster:** ask Alicia to write the test cases for you from a user story or a document (section 3).

## 2.4 Bring in suites from Azure Test Plans

You can bring the test cases of an existing suite into a Power Testmation suite. The source can be an Azure Test Plans suite or another Power Testmation suite, in this project or another one.

1. Create or select the static suite that should receive the test cases.
2. Open its **⋯** menu and choose **Copy from other suite...**
3. In **Copy from another suite**, choose:
   - **Project:** the team project the source suite is in.
   - **Test plan:** the plan list has two tabs, **Power Test Plans** and **Azure Test Plans**. Pick the tab, then the plan.
   - **Test suite to copy from:** the source suite.
4. Choose **Copy**. When it's done, you see "We have merged *N* test cases from suite [...]".

![Copy from another suite, with the Azure Test Plans tab open](img/s7-copy-from-suite.png)

**Good to know**
- **No duplicates are made:** the copy adds the **same test case work items** to your suite. If you edit a test case, the change shows in both places.
- **Query-based suites:** if the receiving suite is query-based, **Copy from other suite...** copies the query of another Power Testmation query-based suite instead.

## 2.5 Set up environments

Environments are the places you test in, such as *Staging* or *Production*. Variables hold the values that change between them, such as a URL or a test user's name. Every run records the environment it ran in.

**1. Create the variables** (**Power Testmation** > **Environments**, **Variables** tab):
1. Type a variable name, for example `BaseUrl`.
2. Choose **Add var**.
3. On the new variable, type each value it can take, for example the Staging and QA addresses, and choose **Add** after each one. Environments can only use values you add here.

**2. Create the environments** (**Environments** tab):
1. Type an environment name, for example `Staging`.
2. Choose **Add env**.
3. On the environment, choose **+** (**Add variable**). Pick a variable, tick its value, and choose **Ok**.
4. To change a value later, choose the edit icon on the variable (**Edit values**).

**Use a variable in a test case:** write `${environment.VariableName}` in a step. For example, `Open ${environment.BaseUrl}/checkout` opens the Staging address when the test runs in Staging, and the QA address when it runs in QA.

![The Environments hub: a Staging environment with a Browser variable and its values, and a QA environment](img/s8-environments.png)

**3. Use the environments in your plan:**
1. Go back to **Active work**.
2. Open the **⋯** menu of the plan row (the top row of the tree).
3. Choose **Select test environments** and pick the environments this plan is tested in.

## 2.6 Run a test case by hand and report a bug

A manual run records the result of a test you performed yourself.

1. Perform the test case's steps in your app.
2. On the test case row, open the **⋯** menu and choose **Manual run**.
3. Pick the environment you tested in (**Env: Staging**, for example), then the outcome: **Report as Passed**, **Failed**, **Paused**, **Blocked** or **NA**.
   - **One outcome for all environments:** choose **Env: For all below** > **Report them all as ...**
4. The row's **Outcome** and **Environment** columns update.

![The test case menu: Manual run > Env: Staging > Report as Passed, Failed, Paused, Blocked or NA](img/s9-manual-run.png)

> If **Manual run** shows no environments, the plan has none selected yet. See 2.5, step 3.

**Report a bug**
1. On the test case row, choose **Bugs** > **Report bug for run [id]**.
2. A new Azure DevOps bug opens. Its system info already says which environment the test ran in.
3. Fill it in and save. The bug is linked to the run.

**See the history**
- **View runs history** lists every run of the test case: **Run name**, **Date**, **Environment**, **Duration** and **Run by**. A second tab lists the **Bugs**.

  ![Test runs history for one test case](img/s9b-runs-history.png)

- **Bugs** > **View associated bugs** shows the bugs found in the test case's runs.

## 2.7 Run automated tests through a pipeline

If your team has an Azure Pipelines pipeline that runs your automated tests (for example the Playwright project from section 6), Power Testmation can start it for a test case or a whole suite.

**1. Link the pipeline to the plan** (once per plan):
1. In **Active work**, open the **⋯** menu of the plan row.
2. Choose **Select Pipeline for Automation** and pick the pipeline from the project's pipelines.

**2. Start a run:**
- **One test case:** on its row, choose **⋯** > **Automated run** > **Run in [Env: Staging]** (or another of the plan's environments).
- **A whole suite:** on the suite, choose **⋯** > **Run automated test suite**. It runs the suite's test cases in the plan's first environment.

Power Testmation queues the pipeline with the test cases and the environment. Follow the run in **Pipelines**.

**Good to know**
- **Environments first:** the plan needs at least one environment (2.5, step 3), or you see **No Environments**.
- **"Automated run not queued":** Power Testmation found that the pipeline is missing a setting it needs. The message says what to fix. The pipeline's owner can fix it, or choose **Queue anyway** if they know the pipeline doesn't need it.

## 2.8 Follow progress

Next to the suite tree, **Active work** shows a summary of what you selected:
- **Select the plan row** to see **Test Plan Details** for the whole plan: **Total Suites**, **Total Tests**, **Passed**, **Failed**, **Skipped**, **Not Run** and **Pass Percentage**. The **Sync knowledge** button is here too (section 5).
- **Select a suite** to see its **Test Execution Report**, with the same counts for that suite and its test cases listed below.

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
