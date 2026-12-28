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

This time the agent didn't get stuck. It opened the site, clicked **Product** (one wait timed out, and it carried on), found the "Simple, Transparent Pricing" section, and answered by itself: the **Starter** plan shows **$45** crossed out and a special-offer price of **$0** per user per month. The turn ends, and the agent waits for your next message:

> **Recorded session** · supervised session on the runner Mars, 18 Dec 2026
>
> **Turn 1** · Turn completed
>
> **Agent:** Opened powert8n.com and inspected the page content. Located the “Simple, Transparent Pricing” section for Power Testmation, where the Starter plan shows $45 crossed out and a special-offer price of $0 per user/month. The requested price was successfully identified.

When an agent keeps working without answering, choose **Interrupt**: the turn stops and it waits for you. Then tell it exactly where to look. We sent the precise question anyway, so the saved test case reads both prices:

> **Recorded session** · supervised session on the runner Mars, 18 Dec 2026
>
> **Turn 2** · Turn completed
>
> **You:** You are on the Product page. Read the price shown in the Starter plan card and tell me the old price and the current price per user per month.
>
> **Agent:** The Product page was reviewed and the Starter plan card’s pricing was identified: the old price is $45 per user/month, and the current special-offer price is $0 per user/month. The requested task was completed successfully.

It answered: old price **$45**, current price **$0** per user per month. That matches the site.

### 3. Save it as a test case

Choose **Save**. In **Save the session**, keep **A new test case**, pick the test plan **PT8N website** and the static suite **Pricing**, and choose **Save**. The replay is recorded under the session's environment.

The agent writes the session up as a test case, and it is saved with its replay:

![Test case #15615 "Verify Power Testmation Starter pricing", with its four steps and their expected results; step 1 opens «BaseUrl»](img/10d-saved.jpg)

Test case **#15615** has four steps, each with its expected result:

1. Open «BaseUrl». *The Power Testmation website home page is displayed.*
2. Select the Product link in the top navigation. *The Product page opens, showing the Power Testmation product details.*
3. Scroll to the "Simple, Transparent Pricing" section. *The Starter plan card is visible.*
4. Read the price in the Starter plan card. *The old price is shown as $45 per user/month, and the current special-offer price is shown as $0 per user/month.*

## What you get

| Item | Result |
|---|---|
| New test case | #15615 Verify Power Testmation Starter pricing |
| Suite | PT8N website > Pricing (#15564), no longer empty |
| Replay | Recorded under the Website environment (revision 1) |

## Tips

- Keep the first message short and concrete. When the agent works for a long time without answering, **Interrupt** and tell it exactly what to read or click.
- The saved steps describe what the agent did. Read them before you rely on the test case.
- The new test case is not linked to a user story. Ask Alicia to link it, for example "Link test case 15615 to user story 15547" (example 05).
- Here step 1 already opens the site's address (`«BaseUrl»`, the environment's value). If a saved step 1 has no address, add `Open ${environment.BaseUrl}` before an agent runs it alone (example 09).

---

← Previous: [09. Run website tests with an AI agent](../09-agent-run-website/README.md) · [All examples](../README.md) · Next: [11. Export the website tests to Playwright](../11-playwright-export/README.md) →
