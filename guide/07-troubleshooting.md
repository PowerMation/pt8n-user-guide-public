# 7. Troubleshooting

> **Who does this:** anyone who hits a problem. Each fix says who can do it when it needs an admin.

Find the message you see, or the symptom, and follow its fix. If nothing here helps, write to support (7.7).

## 7.1 Alicia and the connection

| You see | What it means | What to do |
|---|---|---|
| A message asking you to **"grant access to https://www.powert8n.ai/"** | Your browser can't reach Alicia. Usually a company proxy or firewall blocks it. | Ask your IT team to allow the three Power Testmation addresses in 1.5. Then reload the page. |
| Alicia, Knowledge or the Runners hub don't load, but Azure DevOps works | One of the three addresses is blocked. | Same as above: check all three addresses in 1.5, not only `www.powert8n.ai`. |

## 7.2 Licence

| You see | What it means | What to do |
|---|---|---|
| A red banner in **Active work**: "A valid license is essential for full access…" | The trial ended, the organization has no licence, or the licence check failed. | Email **sales@powert8n.com** for a licence. Until then you can work with up to 10 test cases per suite (1.4). |
| A suite shows only **10 test cases** | No valid licence: each suite shows its first 10 test cases. | Same as above. Nothing is deleted: the rest come back with a licence. |
| A menu action is missing | Actions that need a licence are hidden without one. | Same as above. |

## 7.3 Knowledge

The line next to **Sync knowledge**, under **Test Plan Details**, says what's wrong. After you fix it, choose **Check again** next to the line. You don't need to reload, unless the fix says so.

| The line starts with | What to do | Who |
|---|---|---|
| "This organization's knowledge trial has ended, or it has no knowledge licence, or you are not in its list of knowledge users" | Email **sales@powert8n.com** for a Knowledge licence, or to be added to its users. Check the Power Testmation licence is valid too. | Org admin |
| "The knowledge licence of this organization could not be checked just now" | Nothing is wrong on your side. Choose **Check again** in a moment. Write to support if it keeps happening. | Anyone |
| "The extension's Azure DevOps token lacks a scope knowledge needs" | Authorize the extension's **Code (read and write)** permission (5.3), then reload the page. | Org admin |
| "This project has no pt8n-alicia-knowledge repository" | Create the empty repository (5.4), or give the person **Read** on it (5.5). | Project admin |
| "Sync refused: you need the Git Contribute permission" | Give the person **Contribute** on the repository (5.5). | Project admin |
| "Sync refused: the first sync needs the Git Create branch permission" | Give the person **Create branch** on the repository (5.5). | Project admin |
| "The sync did not finish. Try again once this is fixed. Azure DevOps said: …" | Usually a branch policy on `main`. Remove it for this repository (5.5), then sync again. | Project admin |
| "This sync did not start: another sync of this project is already running" | Wait for that sync to end, then sync again if you need to. | Anyone |
| "The knowledge service could not be reached" | Check your network, and that `knowledge.powert8n.ai` is allowed (1.5). | Anyone, or IT |

**Alicia says "existing test cases could not be checked".** She couldn't read Knowledge, for one of the reasons above. She carries on with your request without the check. Fix the line next to **Sync knowledge**, and sync if she suggests it.

## 7.4 Runners and agent runs

| You see | What it means | What to do |
|---|---|---|
| The dock says **no runner is available** or "Queued — waiting for a runner" for a long time | No runner of this project is connected, or all of them are busy or paused. | In **Runners**, choose **Refresh**. Start a runner's container, or **Resume** a paused runner (4.1). |
| "It is back in the queue" | The runner stopped before the run finished. | Nothing: another runner takes it. If it keeps happening, check that runner's machine. |
| "No news from the runner… the run may have lost its connection" | The runner stopped reporting during the run. | Check the runner's machine: is the container running, and is the machine online? |
| A run ends with "outcome unknown" | The runner stopped reporting, and the run was closed. | Check the runner's machine, then run the test case again. |
| A run **fails** at once, with no steps, and an error such as "The API deployment for this resource does not exist" or "Access Denied" | The runner can't use its AI model: the model address, deployment name or key on the runner's machine is wrong. | Fix the model settings on the runner's machine, restart the runner, and run the test case again. |
| A run **fails** right away and the agent's sentence says the page isn't the one the test expects | The environment points the agent at the wrong address. | Check the test case's steps and the environment's variables (2.5), then run it again. |
| **New runner** says: "Your organisation has no free runner slot, so no code was issued." | All the licence's runner slots are taken. | **Revoke** a runner you no longer use (paused and inactive runners keep their slot), or email **sales@powert8n.com** for more slots. |
| **New runner** says the code couldn't be issued because the licence expired | No valid licence. | See 7.2. |
| The agents don't appear in a test case's **⋯** menu; it shows **Select test environment** instead | The plan has no environment yet. | Choose **Select test environment** and tick the environments (4.3). |

## 7.5 Supervised sessions

| You see | What it means | What to do |
|---|---|---|
| "Queued — waiting for a runner that can run supervised sessions" | No connected runner can take a session, or the ones that can are busy. | Wait, or start or resume a runner (4.1). |
| "No runner could take this session" | No runner is available to take the session. | Start or resume a runner (4.1), then start a new session. |
| "The session reached its time limit and was closed." | A session closes after 60 minutes in all, after 10 minutes with no message from you, or after 5 minutes on a trial licence. | Start a new session. Save a session as soon as the agent gets it right. |
| The agent opens the wrong site or searches the web for it | It doesn't know the app's address. | Steer it: send the address in your next message. Next time, put the address in your first message (4.5). |
| "Only the person who started this session can send it messages or read them." | Someone else started this session. | Start your own session. |

## 7.6 Playwright export

| You see | What it means | What to do |
|---|---|---|
| Alicia says the scope exceeds the **500** test case maximum | The export is too big. | Narrow it: one plan at a time, or by area path, tags, priority or state (6.1). |
| Alicia says no test cases match | The scope is empty. | Check the plan, suite or filter names, and try again. |
| "This download is no longer available. Ask Alicia to generate the project again." | You started a new chat, or Alicia built a newer project with the same name. | Ask Alicia to generate the project again. |
| "Could not get a session token from Azure DevOps. Nothing was saved." | The 1-hour token option couldn't get a token. | Try again, or download without the token and use a personal access token (6.3). |
| In the project, a command can't reach Azure DevOps after a while | The 1-hour session token expired. | Add a personal access token as `AGENT_AZDO_PAT` in `.env` (6.3). |
| `npm test` shows every test as **skipped** | The test files are still placeholders. | Automate them with your AI coding tool (6.4). |

## 7.7 Contacts

| For | Write to |
|---|---|
| Problems, questions and bugs | **support@powert8n.com** |
| Licences, trials, runner slots and Knowledge users | **sales@powert8n.com** |

When you write to support, include what you were doing, the exact message you see, and the date and time. For an agent run, add the **run evidence** from its results (4.4).

---

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
