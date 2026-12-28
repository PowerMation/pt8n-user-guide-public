---
title: Knowledge
description: Knowledge gives Alicia a view of every test case in your Azure DevOps project, so she spots existing coverage and plans regressions across all synced plans.
---

Knowledge gives Alicia a view of all the test cases in your project, not only the suite you have open.

## What it does

- **Sync knowledge** reads the project's test plans, suites, test cases, linked requirements, runs and defects, and writes them as files into a Git repository in your project.
- **Your data stays in your Azure DevOps organization.** It is an ordinary repository with its history, and you can read it in Repos.
- **The sync uses your own sign-in**, so it reads only what you are allowed to see.
- **Alicia only reads it.** She never changes the repository.

![Test Plan Details of a plan: Sync knowledge and its status line, "Knowledge: last synced 10 days ago, commit a4525f1"](../examples/04-first-knowledge-sync/img/04a-test-plan-details.jpg)

## Alicia checks before she writes

Before she drafts, saves or changes a test case, Alicia checks Knowledge by herself. If an existing test case may already cover it, she names up to three, with the reason, and asks whether to update one of them or create the new one anyway.

## “Which tests should we run?”

Ask Alicia which test cases to run after a change. She searches every synced plan in the project and answers with the test cases, the reason each is in the regression, and the plan it lives in. If she could only read part of the project, she says so.

Knowledge is an add-on with its own free 30-day trial, and it works with Azure DevOps Services (`dev.azure.com`).

## Learn more

- Guide: [Knowledge: setup and sync](../../guide/05-knowledge/)
- Example: [First Knowledge sync, and Alicia using it](../../examples/04-first-knowledge-sync/)
