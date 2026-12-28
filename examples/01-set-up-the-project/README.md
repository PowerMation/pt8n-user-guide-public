# 01. Set up the project

**Goal:** get an Azure DevOps project ready for PT8N: requirements to test against, environments, and an AI agent.

**Guide sections:** 1.6, 1.7 (admin), 2.5, 4.1, 4.2, 5.4, 5.5

**Who:** a project admin.

## Setup

| Item | Value |
|---|---|
| Organization | `tfslaboratory` (the extension was already installed) |
| Project | **MyFirstProject**, Agile process. It already had older plans, environments and agents; everything below is new and tagged or named for these examples |
| Release | PT8N 1.0.0.389 |

## Steps

### 1. Write the requirements

Alicia works best from real requirements, so we start with user stories. We added 4 features and 14 user stories, each with acceptance criteria. The full text is in [user-stories.json](user-stories.json).

| Feature | User stories |
|---|---|
| 15530 PT8N extension | 15531, 15535 to 15539 |
| 15532 Alicia | 15540 to 15543 |
| 15533 Knowledge | 15544, 15545 |
| 15534 PT8N website | 15546, 15547 |

All of them carry the tag `guide-examples`.

### 2. Create the variable and its values

In **Power Testmation** > **Environments** > **Variables**, we added one variable, `BaseUrl`. Then, on the variable itself, we added the two addresses it can take:

- `https://powert8n.com`
- `https://dev.azure.com/tfslaboratory/MyFirstProject`

![The BaseUrl variable with its two values, at the end of the project's list](img/01c-variables.jpg)

> **Good to know:** an environment can only pick from the values you add here. Type them on the Variables tab first.

### 3. Create the environments

On the **Environments** tab we added **Website** and **Azure DevOps**. On each one, **+** (**Add variable**) opens a panel: pick `BaseUrl` (in a long list, type to filter it), tick its value, and choose **Ok**.

![Adding BaseUrl to the Website environment: the values come from the Variables tab](img/01e-add-variable-to-env.jpg)

![Both environments, each with its BaseUrl, at the end of the list](img/01d-environments.jpg)

Test steps then use `${environment.BaseUrl}`, so the same test case opens the website in **Website** and the project in **Azure DevOps**.

### 4. Create an agent

In **Custom agents** we typed **Website tester** and chose **Add agent**. It starts with the default setup (Adaptive Execution), which is fine for a public website.

![The Website tester agent](img/01g-agent.jpg)

### 5. Runner

**Runners** belong to the project, so a new project starts with none. Our project already had three from earlier work; one of them, **Mars**, is connected. The licence line shows the organization's slots: here, 4 of 10 used.

![The Runners hub: Mars connected, two inactive runners, and the licence line](img/01f-no-runners.jpg)

Example 09 runs its tests on Mars (guide 4.1 shows how to start a runner).

### 6. Create the Knowledge repository

In **Repos**, the repository list at the top has **New repository**. This needs the **Create repository** permission: without it, the option isn't in the list at all, and a project admin has to grant it.

![The repository list with New repository; pt8n-alicia-knowledge is already there](img/01h-new-repository-menu.jpg)

Name it `pt8n-alicia-knowledge` exactly, and clear **Add a README** so the repository stays empty.

![The Create a repository panel, before you type the name and clear Add a README](img/01i-create-knowledge-repo.jpg)

In our project the repository already existed from earlier work (it's in the list above), so we closed the panel with **Cancel**. Its permissions were enough for **Sync knowledge** in example 04 (guide 5.5 lists them).

> **Until the project is synced**, Alicia can't check the rest of the project for existing test cases, and she says so (example 03).

## Result

- 14 user stories ready for Alicia.
- Two environments that share one variable.
- One agent, ready for when the project has a runner.
- The Knowledge repository, ready for the sync in example 04.

---

[All examples](../README.md) · Next: [02. Create the plans, then let Alicia build the suites](../02-create-the-plans/README.md) →
