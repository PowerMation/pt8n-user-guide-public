# 4. Running tests with AI agents

> **Who does this:** an admin or QA lead starts the runners and sets up the agents (4.1, 4.2). Testers run tests and supervised sessions (4.3 to 4.5).

AI agents can perform your test cases in a real browser, step by step, like a tester would. You don't write a script: the agent reads the test case's steps and does them.

**How it fits together**
- An **agent** is the AI that performs the test. You set it up in **Custom agents**.
- A **runner** is where the agent works: a Docker container that your team hosts on its own machine. The agent's browser runs there, so it can reach apps that are only on your network.
- A **run** is one test case, performed by one agent, in one environment, on one runner.

## 4.1 Start a runner

> **Who does this:** someone who can run Docker on a machine that can reach the app you test.

**What you need**
- A machine with **Docker**: macOS, Linux or Windows.
- The machine can reach your app, and the Power Testmation services (see 1.5).

**Steps**
1. Open **Power Testmation** > **Runners**.
2. Choose **New runner**.
3. Under **Copy for**, pick **macOS / Linux** or **Windows (PowerShell)**, then copy the command.
4. Paste the command in a terminal on the machine, in PowerShell on Windows, and run it.
5. Back in the hub, choose **Refresh**. The new runner appears in the list.

![The Runners hub: two runners, one of them paused, and the licence line](img/s13-runners.png)

**Good to know**
- **The command holds a one-time enrollment code.** It's valid for a short time and only once. If it runs out, the dialog gives you a new one. Don't share the command.
- **Runner names:** each runner gets a star name, such as *Vega* or *Canis Major*. Nobody chooses it, and it never changes.
- **Several runners on one machine:** the **New runner** dialog has help for that. Each runner needs its own container name and port.
- **One run at a time:** a runner performs one test or one supervised session at a time. More runners means more tests in parallel.

**Managing runners**

Each runner's row has these actions:

| Action | What it does |
|---|---|
| **Pause** / **Resume** | Pausing stops the runner right away, even in the middle of a run. It takes no new runs until you resume it. |
| **Update** | Shows the command that updates the runner to the latest version. Run it on the runner's machine. Pause the runner first, and resume it once it's updated. |
| **Revoke** | Removes the runner for good, and frees its licence slot. |

The **licence line** at the top shows how many runner slots your organization has, for example `Licence: 1 of 10 runner slots used · 9 free`. Paused and inactive runners keep their slot until you revoke them.

## 4.2 Set up an agent

Open **Power Testmation** > **Custom agents**. The **Computer Use Agents** tab lists the agents that run tests in a browser.

**Create an agent**
1. Type a name and choose **Add agent**. It's created with a default setup, ready to use.
2. To change it, choose the pencil icon (**Edit**) next to its name. You can set:
   - **System instructions:** how the agent behaves in every test, for example "Close the cookie banner first".
   - **Instructions:** what the agent gets for each test. By default, the test case's description and steps, through `${testDescription}` and `${testSteps}`.
   - **Runtime Mode:**
     - **Adaptive Execution:** the agent works out each step as it goes. Stable on changing pages.
     - **Hybrid Replay:** the agent replays a recorded path when it has one, which is faster and cheaper, and adapts when the page changed.
   - **Tools:** the actions the agent may use: click an element, type text, wait for an element to disappear, and save the chat turns.
3. Choose **Save**.

![The Custom agents hub, with agent names blurred](img/s15-custom-agents.png)

![Editing an agent: name, system instructions, instructions and runtime mode](img/s15b-agent-edit.png)

> **Shortcut:** if the project has no agent yet, a test case's **⋯** menu offers **New computer use agent**. It creates one with the default setup.

## 4.3 Run a test case with an agent

Before you start:
- At least one runner is connected (4.1).
- The plan has environments (2.5, step 3).

**Steps**
1. In **Active work**, on the test case's row, open the **⋯** menu.
2. Choose the agent's name, then **Run in [Env: Staging]** (or another environment).
3. The run appears in the **live run dock**.

![A test case's ⋯ menu: the agents, each with Run in [Env: ...]](img/s16-agent-menu.jpg)

> **No agents in the menu?** If the plan has no environment yet, the menu shows **Select test environment** instead. Choose it, tick the environments the plan uses, and choose **Ok**.

You can also ask Alicia: "Run test case 15412 in Staging." or "Run this suite in Staging." (section 3.7).

**The live run dock**

The dock lists your runs, newest first, and follows each one live:
- **Waiting and queued:** "Waiting for the runner…", or the run's place in the queue, until a runner takes it. **Cancel** stops it.
- **Running:** which runner took it ("Running on Rana"), with the test case, environment and agent, and each step as the agent takes it.
- **Done:** the verdict (**PASSED** or **FAILED**), the agent's own sentence about what happened, and its steps. The row is tinted by the outcome. **View results** opens the full result (4.4), and **Dismiss** removes the row.

![The live run dock while an agent runs test case 15431 on the runner Rana](img/s16-run-dock.jpg)

![The same run, done: the verdict, the agent's sentence and its steps](img/s16a-run-done.jpg)

You can collapse a row, collapse the dock, and drag it out of the way. It remembers where you put it, and it comes back after a page reload.

**The dock warns you when:**
- **No runner is connected:** start or resume a runner (4.1).
- **A run went back to the queue:** its runner stopped before finishing. Another runner will take it.
- **A runner went quiet:** it stopped reporting during a run. Check the runner's machine.

## 4.4 Read the results

When a run ends, choose **View results** on its row in the dock. You see:
- the **outcome**, with the agent's own sentence about what happened;
- **every step** the agent took;
- the **total time** (from submit to verdict) next to the **execution time** reported by the runner, so you can tell queue time from test time;
- the **run evidence**: the run's ids, its outcome and the last phase it reached, for support;
- a **screenshot** of the page as the run ended.

![Test execution results: the outcome, the times, the agent's sentence and the steps](img/s16b-run-results.jpg)

![Further down: the run evidence and the final screenshot](img/s16c-run-evidence.jpg)

The result is saved with the test case, like any other run. **View runs history** on the test case lists it (2.6), and you can report a bug from it.

## 4.5 Supervised sessions

In a supervised session, you tell an agent in plain words what to do, watch it work, and steer it turn by turn. When it got it right, you save the session as a test case, with its replay.

**Steps**
1. Open **Power Testmation** > **Supervised session**.
2. Pick an environment, or **No environment**, and type what the agent should do. Include the address of the app. For example: "Open https://shop.example.com, add two products to the cart and check the total."
3. Choose **Start session**. The session waits until a runner takes it.
4. Watch the feed. Each turn shows your message, the agent's steps, what it says, and the screenshot it ended on.
5. When the agent waits for you, type what to do next and choose **Send**. **Interrupt** stops the turn in progress.
6. When you're done, choose **Save** to keep it as a test case, or **End** to close it without saving. **End** asks you to confirm, because it can't be undone.

![Starting a supervised session: environment and the instruction for the agent](img/s17-session-start.jpg)

![A session with two turns: the first attempt, then the tester steers the agent to the right address and it completes the task](img/s17a-session-turns.jpg)

**Saving**

| Save as | What happens |
|---|---|
| **A new test case** | Pick a plan and a static suite. The test case is created with the steps the agent wrote, and its replay. |
| **An existing test case** | Pick the test case. Its replay is added. Its steps are kept, unless you choose to replace them. |

![The Save the session dialog](img/s17b-session-save.jpg)

**Good to know**
- **Don't type passwords** or other secrets in the prompt. What you type can end up in the saved steps.
- **A session holds a runner.** While it's open, that runner takes no other runs. End or save the session when you're done.
- **Time limits:** a session closes after **60 minutes** in all, or after **10 minutes** with no message from you. On a trial licence, it closes after **5 minutes**.
- **"No runner could take this session":** no runner is available. Start or resume a runner (4.1), then start a new session.
- **After a reload,** the session comes back with its turns. Your first message and the steps of earlier turns aren't kept, and the replay you save no longer knows which environment the session used.

---

---

<small>© 2026 PowerMation Labs. All rights reserved.<br>
Power Testmation, PT8N and Alicia are trademarks of PowerMation Labs. Azure DevOps, Azure Pipelines, Azure Test Plans and Visual Studio Marketplace are trademarks of Microsoft Corporation. Other names are trademarks of their owners.<br>
No part of this guide may be copied or published without written permission from PowerMation Labs. This guide is for information only. Features, prices and licence terms may change without notice.</small>
