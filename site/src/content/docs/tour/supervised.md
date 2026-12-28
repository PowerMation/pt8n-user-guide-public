---
title: Supervised sessions
description: Tell a PT8N AI agent in plain words what to do, steer it turn by turn, and save the session as a new test case.
---

A supervised session is a conversation with an AI agent while it works. You tell it in plain words what to do, watch it in a real browser, and steer it turn by turn. When it got it right, you save the session as a test case.

## Tell it what to do

Open **Supervised session**, pick an environment and type the task, with the app's address: "Open the shop, add two products to the cart and check the total." A runner takes the session and the agent starts.

![Starting a supervised session: the environment Website and the instruction for the agent, then Start session](../guide/img/g04-session-start.jpg)

## Watch and steer

Each turn shows your message, the agent's steps, what it says and the screenshot it ended on. When the agent waits for you, tell it what to do next. If it goes the wrong way, **Interrupt** stops the turn and you point it in the right direction.

> **Recorded session** · supervised session on the runner Mars, 18 Dec 2026
>
> **Turn 1** · Turn completed
>
> **You:** Open https://powert8n.com and find where the price of Power Testmation is shown. Tell me the price you see.
>
> **Agent:** Opened powert8n.com and inspected the page content. Located the “Simple, Transparent Pricing” section for Power Testmation, where the Starter plan shows $45 crossed out and a special-offer price of $0 per user/month. The requested price was successfully identified.
>
> **Turn 2** · Turn completed
>
> **You:** You are on the Product page. Read the price shown in the Starter plan card and tell me the old price and the current price per user per month.
>
> **Agent:** The Product page was reviewed and the Starter plan card’s pricing was identified: the old price is $45 per user/month, and the current special-offer price is $0 per user/month. The requested task was completed successfully.

## Save it as a test case

When you're happy, choose **Save**. Pick a plan and a static suite, and the session becomes a new test case with the steps the agent wrote and its replay. Or add the replay to a test case you already have. From then on, agents can run it like any other test case.

![The Save the session dialog: save as a new test case in the plan PT8N website, static suite Pricing](../guide/img/g04-session-save.jpg)

## Learn more

- Guide: [Supervised sessions](../../guide/04-running-tests/#45-supervised-sessions)
- Example: [Turn a supervised session into a test case](../../examples/10-supervised-session/)
