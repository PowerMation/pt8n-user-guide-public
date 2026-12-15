---
title: Alicia writes your test cases
description: Alicia, the AI tester in Power Testmation, writes, changes, organizes and links test cases in Azure DevOps from plain words, user stories and documents.
---

Alicia is a chat next to your test plan in Azure DevOps. You tell her what you need in plain words, she proposes it, and nothing changes until you approve.

## From a story, a document or a sentence

Give Alicia a user story number, paste a requirement, attach a specification or a screenshot, or just describe what to test. She works in four steps:

1. **Scope and coverage.** She reads the requirement and the suite, checks for test cases that already cover it, and lists the inputs, valid and invalid values and boundaries to test.
2. **Drafts.** When you approve the analysis, she drafts test cases with a description, preconditions, steps and expected results.
3. **Your review.** Ask for changes in plain words: "add a case for an expired card", "merge cases 2 and 3".
4. **Create.** When you say yes, she creates them in your suite and links them to the story.

![Alicia's scope and coverage analysis for a user story, with her question at the end](../guide/img/s10a-alicia-analysis.png)

## Keep the plan in shape

- **Change test cases:** rename them, add steps, assign them. She says what she will change and waits for your OK.
- **Organize:** create, rename and move suites, move test cases between suites, and get an overview of the plan.
- **Link requirements:** add the Tests / Tested By links, so each user story shows what covers it.
- **Find duplicates:** exact or semantic matches, with a recommendation of which test case to keep. Nothing is deleted.
- **Work in bulk:** up to 500 test cases at once, by plan, suite, tags, priority, state or saved query.

![Alicia's duplicate check: her three questions, then a pair of semantic duplicates and her recommendation](../guide/img/s12-alicia-duplicates.png)

Alicia never deletes test cases. She can remove one from a suite when you ask, and it stays in the project.

## Learn more

- Guide: [Working with Alicia](../../guide/03-working-with-alicia/)
- Examples: [Test cases from a user story](../../examples/03-test-cases-from-a-user-story/), [Organize and link](../../examples/05-organize-and-link/), [Find duplicates](../../examples/06-find-duplicates/), [Change many test cases at once](../../examples/07-change-many-test-cases/)
