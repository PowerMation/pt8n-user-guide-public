---
title: AI agents run your tests
description: AI agents perform your PT8N test cases in a real browser on runners you host, and report every step, the verdict and a screenshot.
---

AI agents perform your test cases in a real browser, step by step, like a tester would. You don't write a script: the agent reads the test case's steps and does them.

## How it fits together

- An **agent** is the AI that performs the test. You set it up once in **Custom agents**.
- A **runner** is where the agent works: a Docker container your team hosts on its own machine, on macOS, Linux or Windows. Because the browser runs there, agents can reach apps that are only on your network.
- A **run** is one test case, performed by one agent, in one environment, on one runner.

## Run and watch

Start a run from a test case's menu, or ask Alicia: "Run this suite in Staging." The live run dock follows every run: waiting, which runner took it, each step as it happens, and the verdict with the agent's own sentence about what happened.

![The live run dock after an agent ran a test case on the runner Mars: Verdict PASSED, the agent's sentence and its last steps](../guide/img/g04-run-dock.jpg)

## Results you can trust

Each result keeps the outcome, every step, the total time next to the execution time, the run's ids for support, and a screenshot of the page as the run ended. It is saved with the test case like any other run, and you can report a bug from it.

![Test execution results: the outcome, the total and execution times, the environment and the agent's sentence](../guide/img/g04-run-results.jpg)

## Steer one yourself

Want to guide the agent step by step instead? Start a [supervised session](../supervised/), and save what it did as a new test case.

## Learn more

- Guide: [Running tests with AI agents](../../guide/04-running-tests/)
- Examples: [Run website tests with an AI agent](../../examples/09-agent-run-website/), [Turn a supervised session into a test case](../../examples/10-supervised-session/)
