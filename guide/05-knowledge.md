# 5. Knowledge: setup and sync

> **Who does this:** an organization admin authorizes the permission (5.3, once per organization). A project admin creates the repository and sets its permissions (5.4 and 5.5, once per project). A QA lead, or anyone the lead picks, presses **Sync knowledge** (5.6).

## 5.1 What Knowledge is

Knowledge gives Alicia a view of **all the test cases in your project**, not only the suite you have open. Before she writes, saves or changes a test case, she checks it against the test cases the project already has, and tells you when one may already cover it.

- **Sync knowledge** reads the project's **test plans, suites, test cases**, the **requirements** linked to them, their **runs** and **defects**, and writes them as files into a Git repository of the project, named `pt8n-alicia-knowledge`.
- **Alicia only reads** that repository. She never changes it.
- **Your data stays in your Azure DevOps organization.** Knowledge is an ordinary Git repository of your project, with its history. You can open it in **Repos** and read it.
- **The sync uses your own sign-in.** It reads and writes only what the person who pressed the button is allowed to.
- **Knowledge is as fresh as the last sync.** Sync again after your test plans change.
- **It goes with your automation too.** The Playwright project you export from Alicia can carry a copy of Knowledge, so its coding agents work from your test cases (section 6).

Knowledge works on Azure DevOps Services (`dev.azure.com`) only.

## 5.2 Licence

Knowledge is an **add-on** to Alicia, with **its own licence**. The Power Testmation licence doesn't include it, and it must be valid too (1.4).

- **Free 30-day trial.** It starts by itself with your organization's first **Sync knowledge**. You don't need to request anything.
- **Days left:** while the trial runs, the **Sync knowledge** row shows `Knowledge trial: 12 days left`.
- **After the trial,** you need a Knowledge licence. Email **sales@powert8n.com**. Without one, **Sync knowledge** is locked, and pointing at it shows `Knowledge licence expired or not assigned to you. Contact sales@powert8n.com.`
- **Knowledge users:** a Knowledge licence has its own list of users. During the trial, everyone who uses Knowledge is added to it. On a paid licence, only the people on the list can sync. To add or remove someone, email **sales@powert8n.com**.

## 5.3 Authorize the Code permission

> **Who does this:** an Azure DevOps organization admin, once per organization. Skip this if you installed version 1.0.0.387 or later and accepted its permissions (1.3).

Knowledge needs the **Code (read and write)** permission, so the sync can write the repository and Alicia can read it.

1. Open **Organization settings** > **Extensions**.
2. Under **Action required**, select **Power Testmation** and authorize its updated permissions.
3. Reload the Power Testmation page.

## 5.4 Create the Knowledge repository

> **Who does this:** a project admin, once in each project that uses Alicia.

Power Testmation doesn't create this repository for you. On purpose, it has no permission to create repositories.

1. Open the project, then **Repos**.
2. Open the repository list at the top of the page and choose **New repository**.
3. **Repository type:** Git. **Name:** `pt8n-alicia-knowledge`, exactly.
4. Clear **Add a README**, and leave **Add a .gitignore** at *None*. The repository must be **empty**.
5. Choose **Create**.

> **Keep this repository for Knowledge alone.** Each sync rewrites it: a file you add by hand is deleted, and a file you edit is overwritten, at the next sync.

## 5.5 Set the repository's permissions

> **Who does this:** a project admin.

Open **Project settings** > **Repositories** > `pt8n-alicia-knowledge` > **Security**.

| Who | Set to *Allow* | Why |
|---|---|---|
| The people who press **Sync knowledge** | **Read**, **Contribute** and **Create branch** | A sync pushes a commit. The first sync also creates the `main` branch. |
| Everyone else who uses Alicia | **Read** (the default for project members) | Alicia reads Knowledge with the sign-in of the person she's working for. |

**Check two more things**
- **No branch policy** on this repository's `main` branch, and no project-wide policy that applies to all repositories (such as a required reviewer or a required build). The sync pushes straight to `main`, and a policy that asks for a pull request stops it.
- **To limit who can sync:** turn off inheritance on the repository, leave the project's Contributors at **Read**, and give **Contribute** and **Create branch** to a group of the people who sync.

## 5.6 Run your first sync

> **Who does this:** someone with **Contribute** and **Create branch** on the repository (5.5).

1. Open **Power Testmation** > **Active work** (or **Test plans**) and select a plan.
2. Select the plan row to open **Test Plan Details**.
3. Choose **Sync knowledge**. The line next to it counts the seconds: `Syncing… 12 s`.
4. When it's done, the line reads, for example, `Synced 48 cases, 6 suites, 120 runs. Commit 3f2c1ab`. Choose the commit to open it in **Repos**.

The sync covers the **whole project**, not only the plan you selected.

**The line next to the button**

| The line says | What it means |
|---|---|
| `Knowledge: not synced yet` | Nobody has synced this project yet. |
| `Knowledge: last synced 5 minutes ago, commit 3f2c1ab` | When the last sync ran. Sync again if your test plans changed since. |
| `Already up to date, at commit 3f2c1ab` | Nothing changed since the last sync, so no commit was made. |
| `Knowledge trial: 12 days left` | The trial's days left (5.2). |

If something is missing, the line says what, and how to fix it (section 7). After you fix it, choose **Check again** next to the line. You don't need to reload the page.

## 5.7 What Alicia does with Knowledge

Once a project is synced, you don't have to ask for anything. Alicia checks Knowledge by herself, and the chat shows **Reading knowledge** while she does:
- **before she drafts** new test cases;
- **before she saves** a test case whose title or steps changed;
- **before she changes** an existing test case.

If she finds test cases that may already cover it, she writes a short note: up to three cases, as **#id Title**, each with the reason in a few words. Then she asks whether to **update the existing case** or **create the new one anyway**, and does what you choose. If she finds nothing, she doesn't mention the check.

**If Alicia can't read Knowledge** (the project isn't synced, the repository is missing, or the licence ended), she says once that existing test cases couldn't be checked, tells you what to do, and carries on with your request.

> **Tip:** to look for duplicates in one suite, ask Alicia directly (3.5). Knowledge adds the project-wide check on top, every time she writes.

## 5.8 Plan a regression with Alicia

> **Who does this:** a QA lead or tester, once the project is synced.

With Knowledge, Alicia can tell you which test cases to run after a change, and why. Just ask her in the chat. For example:
- "Which test cases should I run for user story 15390?"
- "We changed the checkout page. Which test cases should we run?"
- "Is the expired card case covered anywhere?"

While she searches, the chat shows **Reading knowledge**. She searches the titles and steps of the test cases in **every synced plan** of the project, not only the plan you have open. She answers with the test cases to run, each with the **reason** it's in the regression and the **plan it's in**. For example:

> I searched 3 plans. Run #15412 Checkout with a saved credit card and #15418 Checkout refuses an expired card, in Online Store - Release 2.0.

If she could only read part of the project, she tells you, instead of claiming she covered it all. You can then ask her to put the test cases in a suite, or to run them (3.7).

> **Tip:** sync first (5.6). Alicia only knows the test cases and runs that were there at the last sync.

---

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
