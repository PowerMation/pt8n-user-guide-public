# 09. Run website tests with an AI agent

**Goal:** let an AI agent run test cases against the live website on a runner, follow the run live, and read the result. First one test case from its menu, then a whole suite by asking Alicia.

**Guide sections:** 3.7, 4.1, 4.3, 4.4

**Before you start:**
- A runner is connected to **PT8N Test**. Ours is called **Inquill**.
- The agent **Website tester** exists (example 01).
- The test cases use `${environment.BaseUrl}` (examples 03 and 04), and the **Website** environment sets it to `https://powert8n.com`.

## Steps

### 1. Check the runner

**Power Testmation** > **Runners** shows Inquill as **Connected**. The licence line counts the runner slots the organisation uses across all its projects.

![Runners: Inquill, Connected](img/09a-runner-connected.jpg)

### 2. Pick the plan's environment

As in example 08, a plan needs an environment before you can run anything. On any test case's **⋯** menu in **PT8N website**, choose **Select test environment**, tick **Website**, and choose **Ok**.

### 3. Run one test case

In **Home and navigation**, open **⋯** on #15495 *Verify main navigation links open successfully*. The agent's name is now on the menu: **Website tester** > **Run in [Env: Website]**.

![The test case menu: Website tester > Run in [Env: Website]](img/09b-agent-menu.jpg)

The **Live runs** dock opens. Inquill takes the run, and each step appears as the agent takes it. Step 1 opens `${environment.BaseUrl}`; the dock shows the variable's name, not its value.

![Running on Inquill: goto BaseUrl, read the page, click](img/09c-running.jpg)

About a minute later the verdict is in: **PASSED**, with the agent's own sentence, "Successfully navigated to the Home, Product, and Contact pages using the main navigation links." The suite's report counts it as an **Autonomous** run.

![Verdict PASSED, Ran on Inquill](img/09d-passed.jpg)

### 4. Read the result

**View results** opens the full result: run 15515, the total time (58.9 s, from submit to verdict) next to the time on the runner (38.8 s), the agent's sentence and its 9 steps.

![Test execution results: run 15515, times, the agent's sentence and steps](img/09e-results.jpg)

Further down: the run evidence for support, and a screenshot of the page where the run ended (the Contact page, the last link in the menu).

![Run evidence and the final screenshot](img/09f-evidence-screenshot.jpg)

The run is saved with the test case. **View runs history** lists it, and you can report a bug from it (example 08).

### 5. Run a whole suite by asking Alicia

> Run the Legal pages suite in the Website environment with the Website tester agent.

Alicia reads the suite, the environments and the agents, and starts the run. **Legal pages** has one test case since example 05 moved the footer case out.

![Alicia: Execution started, suite Legal pages, environment Website; the dock follows the run](img/09g-alicia-runs-suite.jpg)

The agent opened the site, clicked **Legal**, went back, and clicked **Privacy Policy**:

![#15498 PASSED: the Legal and Privacy links in the footer go to their pages](img/09h-suite-run-passed.jpg)

## What you get

| Test case | How it was started | Verdict |
|---|---|---|
| #15495 Verify main navigation links open successfully | Test case menu | PASSED (run 15515) |
| #15498 Verify Legal and Privacy footer links open the correct pages | Alicia, whole suite | PASSED |

## Tips

- Write steps that name what the user sees ("the Legal link in the footer"), not how the page is built. The agent finds the element itself.
- Use `${environment.BaseUrl}` in the first step, so the same test case runs against any environment.
- If a run fails before the first step with an error from the model service, the runner can't reach its AI model. Check the model settings on the runner's machine (guide 7.4).

---

← Previous: [08. Run a test case by hand, and how to report a bug](../08-run-by-hand/README.md) · [All examples](../README.md) · Next: [10. Turn a supervised session into a test case](../10-supervised-session/README.md) →
