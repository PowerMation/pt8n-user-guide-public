# User examples

Eleven worked examples, recorded in one Azure DevOps project (**PT8N Test**) that tests Power Testmation itself: the extension, Alicia, Knowledge and the public website at https://powert8n.com. They build on each other, so read them in order the first time.

| # | Example | What it shows | Guide sections |
|---|---|---|---|
| 01 | [Set up the project](01-set-up-the-project/README.md) | New project, the Knowledge repository, environments and user stories | 1.6, 1.7, 2.5, 4.1, 4.2, 5.4, 5.5 |
| 02 | [Create the plans, then let Alicia build the suites](02-create-the-plans/README.md) | Four test plans; Alicia creates every suite | 2.1, 2.2, 3.1, 3.4 |
| 03 | [Alicia writes test cases from a user story](03-test-cases-from-a-user-story/README.md) | Scope analysis, drafts, review and create | 3.2, 3.3, 3.5 |
| 04 | [First Knowledge sync, and Alicia using it](04-first-knowledge-sync/README.md) | The first sync, existing cases found, regression questions across plans | 5.6, 5.7, 5.8 |
| 05 | [Organize the plan and link test cases to stories](05-organize-and-link/README.md) | Move and rename test cases, new suite, links to stories | 3.3, 3.4, 3.5 |
| 06 | [Find duplicates](06-find-duplicates/README.md) | A duplicate pair found, renamed and linked | 3.5, 5.7 |
| 07 | [Change many test cases at once](07-change-many-test-cases/README.md) | Add a first step to every test case linked to a story | 3.3, 3.6 |
| 08 | [Run a test case by hand, and how to report a bug](08-run-by-hand/README.md) | A passing manual run, then the bug menu | 2.5, 2.6 |
| 09 | [Run website tests with an AI agent](09-agent-run-website/README.md) | Runs from the menu and from the chat, the live dock, results and evidence | 3.7, 4.1, 4.3, 4.4 |
| 10 | [Turn a supervised session into a test case](10-supervised-session/README.md) | Steer an agent, then save the session as a test case | 4.5 |
| 11 | [Export the website tests to Playwright](11-playwright-export/README.md) | Export, download and what's in the project | 6.1 to 6.4 |

**Short paths**
- New to Power Testmation: 01, 02, 03.
- Alicia: 03, 05, 06, 07.
- Knowledge: 04, then 06.
- Running tests: 08 (by hand), 09 (AI agent), 10 (supervised session).
- Automation in code: 11.

## Add your own example

Each example gets its own folder:

```
examples/
  checkout-regression/
    README.md      what the user wanted, the prompts, and what happened
    img/           screenshots (blur names and private data)
```

An example's README should say:

1. **Goal:** what the user wanted to do.
2. **Setup:** the plan, suites and environment it used (no secrets or real customer data).
3. **Prompts:** what the user asked Alicia or the agent, word for word.
4. **Result:** what came back, with a screenshot.
5. **Guide sections:** which parts of the guide it goes with, for example 3.2 or 5.8.
