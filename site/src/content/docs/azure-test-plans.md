---
title: Coming from Azure Test Plans
description: How Power Testmation compares with Azure Test Plans, what it adds, and how to bring your existing test suites over without duplicating anything.
---

Power Testmation is test management inside Azure DevOps, like Azure Test Plans. Your test cases stay ordinary Azure DevOps work items. What changes is the licence your team needs and what you can do with those test cases.

## Side by side

| | Azure Test Plans | Power Testmation |
|---|---|---|
| Access level to create test plans and suites | Basic + Test Plans ([Microsoft](https://learn.microsoft.com/en-us/azure/devops/test/manual-test-permissions?view=azure-devops)) | Basic |
| Where test cases live | Azure DevOps work items | Azure DevOps work items, tagged **PowerT8n** |
| Boards, queries and permissions | Work as usual | Work as usual |
| Bringing in your existing suites | Already there | Copied in with one command, as the same work items |

Microsoft lists Basic + Test Plans at $52 per user per month and Basic at $6, with the first five Basic users free ([Azure DevOps pricing](https://azure.microsoft.com/en-us/pricing/details/devops/azure-devops-services/), checked December 2026).

Comparing more tools? See [Power Testmation next to TestRail, Testmo, Zephyr, Xray and qTest](../compare/).

## What Power Testmation adds

- **[Alicia, your AI tester](../tour/alicia/).** She writes test cases from a user story, a document or a sentence, organizes suites, links requirements and finds duplicates. Nothing is saved until you say so.
- **[AI agents that run your tests](../tour/agents/)** in a real browser on runners you host, with every step, the verdict and a screenshot saved as an ordinary test run.
- **[Supervised sessions](../tour/supervised/).** Steer an agent in plain words and save what it did as a new test case.
- **[Knowledge](../tour/knowledge/).** Alicia sees every synced test plan, spots tests that already exist and tells you which ones to run for a change.
- **[Playwright export](../tour/playwright/).** Turn a test plan into a Playwright project with coding agents, ready for any IDE with AI coding tools, like VS Code with Claude Code.

## Move over in five steps

1. **Install** Power Testmation from the Visual Studio Marketplace ([guide 1.3](../guide/01-getting-started/#13-install-the-extension)). Your users need Basic access.
2. **Create a test plan** in Power Testmation ([guide 2.1](../guide/02-first-test-plan/)).
3. **Copy your suites.** On a static suite, choose **Copy from other suite...**, open the **Azure Test Plans** tab and pick the plan and suite ([guide 2.4](../guide/02-first-test-plan/#24-bring-in-suites-from-azure-test-plans)). The copy adds the same work items, so nothing is duplicated and your Azure Test Plans suites stay as they are.
4. **Sync Knowledge** so Alicia can see the whole project ([guide 5](../guide/05-knowledge/)).
5. **Ask Alicia** what's missing, what's duplicated, and which tests to run before your next release.

When you're ready for agents to run tests, set up a runner ([guide 4](../guide/04-running-tests/)).

<small>Azure DevOps and Azure Test Plans are trademarks of Microsoft Corporation.</small>
