# 10. Turn a supervised session into a test case

**Goal:** tell an agent in plain words what to check, steer it when it gets stuck, and save what it did as a new test case. We used it to fill the empty **Pricing** suite that example 05 pointed out.

**Guide sections:** 4.5

**Before you start:** a runner is connected (example 09). While the session is open, that runner runs nothing else.

## Steps

### 1. Start the session

Open **Power Testmation** > **Supervised session**, pick the **Website** environment, and type what the agent should do. Include the site's address.

> Open https://powert8n.com and find where the price of Power Testmation is shown. Tell me the price you see.

![Start a session: environment Website and the instruction](img/10a-start.jpg)

Choose **Start session**.

### 2. Steer the agent when it gets stuck

The agent opened the site, went to the **Product** page and found the **Starter** card, but then kept working without answering. After about two minutes we chose **Interrupt**. The turn stops, and the agent waits for your next message:

![Turn 1 interrupted after 5 steps; your turn](img/10b-interrupted.jpg)

We told it exactly where to look:

> You are on the Product page. Read the price shown in the Starter plan card and tell me the old price and the current price per user per month.

Its first attempts to read the price element timed out, so it read the page's structure instead. It answered: old price **$45**, current price **$0** per user per month. That matches the site.

![Turn 2: the agent's answer and the screenshot it ended on](img/10c-turn2-answer.jpg)

### 3. Save it as a test case

Choose **Save**. In **Save the session**, keep **A new test case**, pick the test plan **PT8N website** and the static suite **Pricing**, and choose **Save**. The replay is recorded under the session's environment.

The agent writes the session up as a test case. A minute later:

![Saved as test case #15518 "Verify Starter Plan Pricing on Product Page" in Pricing, with its steps](img/10d-saved.jpg)

Test case **#15518** has four steps, each with its expected result:

1. Navigate to the product page. *The product page should be displayed.*
2. Locate the "Starter" plan card. *The "Starter" plan card should be visible.*
3. Read the old price from the "Starter" plan card. *The old price should be "$45".*
4. Read the current price from the "Starter" plan card. *The current price should be "$0".*

## What you get

| Item | Result |
|---|---|
| New test case | #15518 Verify Starter Plan Pricing on Product Page |
| Suite | PT8N website > Pricing (#15474), no longer empty |
| Replay | Recorded under the Website environment (revision 1) |

## Tips

- Keep the first message short and concrete. When the agent works for a long time without answering, **Interrupt** and tell it exactly what to read or click.
- The saved steps describe what the agent did. Read them before you rely on the test case.
- The new test case is not linked to a user story. Ask Alicia to link it, for example "Link test case 15518 to user story 15457" (example 05).
- Step 1 says "Navigate to the product page" with no address. Before an agent runs it alone (example 09), add `Open ${environment.BaseUrl}` as the first step (example 07).

---

← Previous: [09. Run website tests with an AI agent](../09-agent-run-website/README.md) · [All examples](../README.md) · Next: [11. Export the website tests to Playwright](../11-playwright-export/README.md) →
