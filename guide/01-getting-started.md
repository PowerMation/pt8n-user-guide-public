# 1. Getting started

> **Who does this:** the Azure DevOps admin installs and licenses Power Testmation (steps 1.3 to 1.5). Everyone reads the tour (1.6) and their own quick path (1.7).

## 1.1 What Power Testmation is

Power Testmation (PT8N) is a test management app that lives inside Azure DevOps.

- You manage **test plans, suites, test cases and runs** in Azure DevOps, under a new **Power Testmation** group in the project's left menu.
- They are stored as ordinary Azure DevOps work items tagged **PowerT8n**, so your boards, queries and permissions work with them.
- **Alicia**, your AI tester, works in a chat next to your test plan. She writes and edits test cases, organizes suites, links requirements, finds duplicates and runs tests with AI agents.
- AI agents run tests on **runners**: Docker containers that you host.

## 1.2 What you need

| You need | Details |
|---|---|
| **Azure DevOps Services** | An organization on `dev.azure.com`. |
| **Basic access level** for each user | That's all. Users **don't** need the Azure Test Plans licence (Basic + Test Plans). |
| **A Power Testmation licence** | Power Testmation with Alicia is $45 per user per month. A 30-day trial starts when the extension is installed. See 1.4. |
| **Browser access to the Power Testmation services** | See 1.5. |
| **Optional: the Knowledge add-on** | It has its own free 30-day trial. See section 5. |
| **Optional: a machine with Docker** | Only if you want AI agents to run tests. See section 4. |

## 1.3 Install the extension

> **Who does this:** an Azure DevOps organization admin (a Project Collection Administrator), or someone who can install extensions in the organization.

1. Open the Visual Studio Marketplace and find the extension by the publisher **hu-it**. Its Marketplace listing is called **AI Test Case Copilot**; in Azure DevOps it shows as **Power Testmation**.
2. Choose **Get it**, pick your Azure DevOps organization and confirm.
3. Azure DevOps asks you to accept the permissions the extension needs. It needs them to read and write work items, test results and builds, and to write the Knowledge repository. See the list below.
4. Open any project in the organization. The left menu now has a **Power Testmation** group.

**The permissions the extension asks for**

| Permission | Used for |
|---|---|
| Work items (read and write) | Plans, suites, test cases and runs are work items. |
| Test management (read and write) | Copying suites from Azure Test Plans, test results. |
| Build (read and execute) | Running tests through Azure Pipelines. |
| Variable groups (read, create and manage) | Environments and their variables. |
| Code (read and write) | Knowledge: the sync writes to the `pt8n-alicia-knowledge` repository, and Alicia reads it. |
| Project and team, Graph, User profile | Reading the project, people and your own profile. |

> **Updating from an older version?** Version 1.0.0.387 added the **Code (read and write)** permission. An organization admin must authorize it once: **Organization settings** > **Extensions**, then under **Action required**, select Power Testmation and authorize the updated permissions. Until then, Knowledge doesn't work (section 5).

## 1.4 Licences

**Power Testmation with Alicia**
- **Price:** $45 per user per month.
- **Trial:** 30 days. It starts when the extension is installed, once the first person in the organization signs in and opens Power Testmation.
- **To buy a licence:** email **sales@powert8n.com**.
- **The licence check:** Power Testmation checks the organization's licence when Alicia connects.

**Without a valid licence** (after the trial, or when the check fails), **Active work** shows a red banner:

> A valid license is essential for full access. Please email sales@powert8n.com to get started. In the meantime, go ahead and experiment with up to 10 test cases per suite.

Until you get a licence:
- Each suite shows only its first **10 test cases**.
- Actions that need a licence are hidden from the menus.

**Knowledge add-on**
- Knowledge has **its own licence**, separate from Power Testmation.
- A free **30-day trial** starts automatically with your organization's first **Sync knowledge**. You don't need to request anything.
- The price isn't set yet. To keep using Knowledge after the trial, email sales@powert8n.com.
- Details are in section 5.

**Runners**
- Your licence sets how many runners the organization can enrol, across all its projects.
- The **Runners** hub shows the count on one line, for example `Licence: 1 of 10 runner slots used · 9 free`.
- Paused and inactive runners keep their slot until you remove them.

## 1.5 Let browsers reach Power Testmation

Power Testmation runs inside Azure DevOps, but Alicia, Knowledge and agent runs talk to Power Testmation services. If your company filters web traffic, allow these three addresses for everyone who uses Power Testmation. Nothing else is needed:

| Address | Used by |
|---|---|
| `www.powert8n.ai` (HTTPS and secure WebSocket, `wss://`) | Alicia's chat and the licence check |
| `knowledge.powert8n.ai` | Sync knowledge, and Alicia reading Knowledge |
| `agent-control.powert8n.ai` | The Runners hub, agent runs and supervised sessions |

If the browser can't reach Alicia, you see a message that asks you to "grant access to https://www.powert8n.ai/". Check your network or proxy settings, and email support@powert8n.com if the message keeps coming back.

## 1.6 A tour of the hubs

Open your project. All of Power Testmation is under **Power Testmation** in the left menu.

![The Power Testmation group in the left menu, with its six hubs](img/s1-hub-menu.png)

| Hub | What you do there |
|---|---|
| **Active work** | Your day-to-day page for one test plan. It has two tabs: **Plan suites**, the suite tree and the test cases of the selected suite (**New test case**, **Add existing test case**), and **Alicia**, the chat with your AI tester. Next to them, **Test Plan Details** shows the plan's charts and the **Sync knowledge** button, and **Test Execution Report** shows results. |
| **Test plans** | The list of your Power Testmation plans. Create one with **New Test plan**, mark favourites, and open a plan in **Active work**. |
| **Environments** | The environments you test in (for example Staging or Production) and their variables, such as URLs and test users. |
| **Custom agents** | The AI agents that run your test cases. |
| **Runners** | The Docker containers that run the agents, on machines you host. You can start new ones, pause, update and remove them. |
| **Supervised session** | Watch an agent test your app, steer it turn by turn, and save the session as a test case. |

**Tips**
- To maximize the Alicia chat, double-click the **Alicia** tab. Double-click it again to restore it.
- **Active work** opens the plan you picked in **Test plans**. With no plan picked, it opens one of your plans.

![Active work: the Plan suites tab with the Checkout suite selected, and its Test Execution Report](img/s2-active-work.png)

![Active work: the Alicia tab, with the chat box, effort level, attach and send buttons](img/s3-alicia-tab.png)

## 1.7 Your first hour, by role

**Azure DevOps admin**
1. Install the extension (1.3). If you're updating, authorize the new permissions.
2. Make sure each user has the **Basic** access level.
3. Allow the Power Testmation addresses (1.5).
4. To use Knowledge, create the empty `pt8n-alicia-knowledge` repository in each project and set its permissions (section 5).
5. To use AI test runs, start a runner on a machine with Docker (section 4).

**QA lead**
1. In **Test plans**, create your first plan with **New Test plan** (section 2).
2. Add suites. You can copy existing suites from Azure Test Plans (section 2).
3. In **Environments**, add the environments you test in and their variables.
4. Press **Sync knowledge** under **Test Plan Details** once your admin has set it up. This starts the Knowledge trial (section 5).

**QA tester**
1. Open **Active work** and pick your plan and suite.
2. Open the **Alicia** tab and ask her, in plain words, to write test cases for a user story (section 3).
3. Review what she proposes, and confirm.
4. Run a test case by hand, or with an AI agent if your team has a runner (section 4).

## 1.8 Help

- **Product questions and problems:** support@powert8n.com
- **Licences and pricing:** sales@powert8n.com
- **Common problems:** section 7, Troubleshooting.

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
