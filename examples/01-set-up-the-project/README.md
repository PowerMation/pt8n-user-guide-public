# 01. Set up the project

**Goal:** get a brand-new Azure DevOps project ready for Power Testmation: requirements to test against, environments, and an AI agent.

**Guide sections:** 1.6, 1.7 (admin), 2.5, 4.1, 4.2, 5.4, 5.5

**Who:** a project admin. **Time:** about 15 minutes, plus the runner.

## Setup

| Item | Value |
|---|---|
| Organization | `tfslaboratory` (the extension was already installed) |
| Project | **PT8N Test**, Agile process, created empty |
| Release | Power Testmation 1.0.0.388 |

## Steps

### 1. Write the requirements

Alicia works best from real requirements, so we start with user stories. We added 4 features and 14 user stories, each with acceptance criteria. The full text is in [user-stories.json](user-stories.json).

| Feature | User stories |
|---|---|
| 15440 PT8N extension | 15444 to 15449 |
| 15441 Alicia | 15450 to 15453 |
| 15442 Knowledge | 15454, 15455 |
| 15443 PT8N website | 15456, 15457 |

All of them carry the tag `pt8n-examples`.

### 2. Create the variable and its values

In **Power Testmation** > **Environments** > **Variables**, we added one variable, `BaseUrl`. Then, on the variable itself, we added the two addresses it can take:

- `https://powert8n.com`
- `https://dev.azure.com/tfslaboratory/PT8N%20Test`

![The BaseUrl variable with its two values](img/01c-variables.jpg)

> **Good to know:** an environment can only pick from the values you add here. Type them on the Variables tab first.

### 3. Create the environments

On the **Environments** tab we added **Website** and **Azure DevOps**. On each one, **+** (**Add variable**) opens a panel: pick `BaseUrl`, tick its value, and choose **Ok**.

![Adding BaseUrl to the Website environment: the values come from the Variables tab](img/01e-add-variable-to-env.jpg)

![Both environments, each with its BaseUrl](img/01d-environments.jpg)

Test steps then use `${environment.BaseUrl}`, so the same test case opens the website in **Website** and the project in **Azure DevOps**.

### 4. Create an agent

In **Custom agents** we typed **Website tester** and chose **Add agent**. It starts with the default setup (Adaptive Execution), which is fine for a public website.

![The Website tester agent](img/01g-agent.jpg)

### 5. Runner

**Runners** belong to the project, so a new project starts with none. The licence line shows the organization's slots: here, 3 of 10 used.

![A new project has no runners yet](img/01f-no-runners.jpg)

We start a runner in example 09, just before the first agent run (guide 4.1).

### 6. Create the Knowledge repository

In **Repos**, the repository list at the top has **New repository**. This needs the **Create repository** permission: at first our account didn't have it in the new project, and the option wasn't in the list at all. A project admin fixed that.

![The repository list with New repository](img/01h-new-repository-menu.jpg)

Name it `pt8n-alicia-knowledge` exactly, and clear **Add a README** so the repository stays empty.

![Creating the empty Knowledge repository](img/01i-create-knowledge-repo.jpg)

The project's default permissions were enough here: project Contributors can read, contribute and create branches, and a new project has no branch policies (guide 5.5).

> **Before this step**, Alicia can't check the rest of the project for existing test cases, and she says so (example 03).

## Result

- 14 user stories ready for Alicia.
- Two environments that share one variable.
- One agent, ready for when the project has a runner.
- An empty Knowledge repository, ready for the first sync (example 11).

---

[All examples](../README.md) · Next: [02. Create the plans, then let Alicia build the suites](../02-create-the-plans/README.md) →
