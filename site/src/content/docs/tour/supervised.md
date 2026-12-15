---
title: Supervised sessions
description: Tell a Power Testmation AI agent in plain words what to do, steer it turn by turn, and save the session as a new test case.
---

A supervised session is a conversation with an AI agent while it works. You tell it in plain words what to do, watch it in a real browser, and steer it turn by turn. When it got it right, you save the session as a test case.

## Tell it what to do

Open **Supervised session**, pick an environment and type the task, with the app's address: "Open the shop, add two products to the cart and check the total." A runner takes the session and the agent starts.

![Starting a supervised session: environment and the instruction for the agent](../guide/img/s17-session-start.jpg)

## Watch and steer

Each turn shows your message, the agent's steps, what it says and the screenshot it ended on. When the agent waits for you, tell it what to do next. If it goes the wrong way, **Interrupt** stops the turn and you point it in the right direction.

![A supervised session with two turns: the tester steers the agent and it completes the task](../guide/img/s17a-session-turns.jpg)

## Save it as a test case

When you're happy, choose **Save**. Pick a plan and a static suite, and the session becomes a new test case with the steps the agent wrote and its replay. Or add the replay to a test case you already have. From then on, agents can run it like any other test case.

![The Save the session dialog](../guide/img/s17b-session-save.jpg)

## Learn more

- Guide: [Supervised sessions](../../guide/04-running-tests/#45-supervised-sessions)
- Example: [Turn a supervised session into a test case](../../examples/10-supervised-session/)
