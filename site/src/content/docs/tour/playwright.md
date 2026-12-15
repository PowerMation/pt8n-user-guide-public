---
title: Playwright export
description: Alicia turns Power Testmation test cases into a Playwright project with one test file per test case, coding agents and an Azure Pipelines file.
---

When your test cases are ready to automate, Alicia turns them into a Playwright project you finish in your own IDE.

## Ask in plain words

"Export the whole plan to Playwright." "Export the priority 1 test cases tagged regression, in all plans." Alicia works out which test cases you mean, says in one line what she will export, and posts a download link. One export holds up to 500 test cases.

![Alicia states the scope in one line, then posts the project's download message](../guide/img/s20a-export-summary.jpg)

## What you get

| Part | What it is |
| --- | --- |
| One test file per test case | Named after the test case's ID. It starts as a placeholder, reported as skipped, never as passed, until it is written. |
| Coding agents | Commands for the AI coding tool in your IDE. They read each test case from Azure DevOps, plan the test for your approval, write it and check it. |
| `azure-pipelines.yml` | Runs the tests in Azure Pipelines and publishes the results to the run's Tests tab. |
| Knowledge skill | With Knowledge synced, the coding agents can read your test cases offline. |

The project is a head start that follows your test cases. Open it in any IDE with AI coding tools, like VS Code with Claude Code, and automate one test case at a time.

## Learn more

- Guide: [Playwright export](../../guide/06-playwright-export/)
- Example: [Export the website tests to Playwright](../../examples/11-playwright-export/)
