# 09. Run website tests with an AI agent

**Goal:** let an AI agent run test cases against the live website on a runner, follow the run live, and read the result. First one test case from its menu, then a whole suite by asking Alicia.

**Guide sections:** 3.7, 4.1, 4.3, 4.4

**Before you start:**
- A runner is connected to **MyFirstProject**. Ours is called **Mars**.
- The agent **Website tester** exists (example 01).
- The test cases use `${environment.BaseUrl}` (examples 03 and 04), and the **Website** environment sets it to `https://powert8n.com`.

## Steps

### 1. Check the runner

**Power Testmation** > **Runners** shows Mars as **Connected**. The licence line counts the runner slots the organisation uses across all its projects.

### 2. Pick the plan's environment

As in example 08, a plan needs an environment before you can run anything. On any test case's **⋯** menu in **PT8N website**, choose **Select test environment**, tick **Website**, and choose **Ok**.

### 3. Run one test case

In **Home and navigation**, open **⋯** on #15586 *Verify that the Home, Product, and Contact navigation links open successfully*. The agent's name is now on the menu: **Website tester** > **Run in [Env: Website]**.

![The ⋯ menu of #15586, before the run: Website tester > Run in [Env: Website]](img/09b-agent-menu.jpg)

The **Live runs** dock opens. Mars takes the run, and each step appears as the agent takes it. When a step opens `${environment.BaseUrl}`, the dock shows the variable's name (`«BaseUrl»`), not its value.

When it ends, the verdict is in: **PASSED**, with the agent's own sentence, "Home, Product, and Contact main navigation links were opened successfully. The Contact destination rendered its intended page…". The suite's report counts it as an **Autonomous** run. A step can show a cross (here a "wait for element to disappear" that timed out) in a run that still passes: the verdict is the agent's judgement of the whole test.

![The Live runs dock: Verdict PASSED, Ran on Mars, the agent's sentence and its last steps; the row of #15586 shows Passed](img/09d-passed.jpg)

### 4. Read the result

**View results** opens the full result: run 15608, the total time (from submit to verdict) next to the time on the runner, the agent's sentence and its 12 steps.

![Test execution results: run 15608, PASSED, the total and execution times, the environment and the agent's sentence, then Steps (12)](img/09e-results.jpg)

Further down: the run evidence for support, and a screenshot of the page where the run ended (the Contact page, the last link in the menu).

The run is saved with the test case. **View runs history** lists it, and you can report a bug from it (example 08).

### 5. Run a whole suite by asking Alicia

> **Recorded session** · 18 Dec 2026
>
> **You** · 1:20:03 PM
>
> Run the Legal pages suite in the Website environment with the Website tester agent.

Alicia reads the suite, the environments and the agents, and starts the runs. **Legal pages** has three test cases since example 05 moved the footer case out, so she launches three runs; the runner takes them one at a time, and the others wait.

> **Recorded session** · 18 Dec 2026
>
> **Alicia** · 1:20:09 PM · progress
>
> 👓 Reading plan tree [15554] (\-\-standard)\.\.\.
>
> **Alicia** · 1:20:09 PM · progress
>
> 👓 Reading test environments\.\.\.
>
> **Alicia** · 1:20:09 PM · progress
>
> 👓 Reading custom computer use agents\.\.\.
>
> **Alicia** · 1:20:13 PM · progress
>
> 👓 Reading test cases (\-\-summary) in suite [15563]\.\.\.
>
> **Alicia** · 1:20:16 PM · progress
>
> 🤖 Running custom computer use agent for 3 test case(s)\.\.\.

Her answer starts with **Execution started** and **Suite:** Legal pages; the rest of it was not captured.

For #15590 the agent clicked **Legal**, went back, and clicked **Privacy Policy**.

The other two, #15591 (footer links on the Legal and Privacy pages) and #15588 (the price), passed too.

## What you get

| Test case | How it was started | Verdict |
|---|---|---|
| #15586 Verify that the Home, Product, and Contact navigation links open successfully | Test case menu | PASSED (run 15608) |
| #15590 Verify Legal and Privacy links open the correct pages | Alicia, whole suite | PASSED |
| #15591 Verify legal-page footer links are valid and navigable | Alicia, whole suite | PASSED |
| #15588 Verify the pricing section displays the price per user per month | Alicia, whole suite | PASSED |

## Tips

- Write steps that name what the user sees ("the Legal link in the footer"), not how the page is built. The agent finds the element itself.
- Use `${environment.BaseUrl}` in the first step, so the same test case runs against any environment.
- If a run fails before the first step with an error from the model service, the runner can't reach its AI model. Check the model settings on the runner's machine (guide 7.4).

---

← Previous: [08. Run a test case by hand, and how to report a bug](../08-run-by-hand/README.md) · [All examples](../README.md) · Next: [10. Turn a supervised session into a test case](../10-supervised-session/README.md) →
