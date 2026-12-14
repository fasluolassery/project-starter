# Project starter

Starts any new project with the workflow already set up: plan → approve → Claude builds → checks → merge. Projects stay linked to this template, so improvements can reach them later.

**There is no app code here, on purpose.** Each project chooses its own stack, and `/setup-stack` installs that day's newest version with the official installer.

## Use it

```bash
bin/starter new ~/path/to/new-project      # make a project
bin/starter update ~/path/to/project       # bring newer template changes into it
```

Needs Node 24, Python 3, `jq` and `gh`.

## Project types

`new` asks what kind of project it is. Choose more than one for a mix.

| Type | Examples | What it adds |
|---|---|---|
| `showcase` | Restaurant, company or community site with a CMS | Look first. Speed, search, publishing and enquiry checks |
| `webapp` | Academy, CRM, internal tool | Roles first. Access, money and history checks |
| `integration` | Shop, or another company's system such as SAP | Contract first. Failure, repeat and full order checks |
| `product` | Our own app | Smallest version first. Upgrade, offline and size checks |

Each type brings its planning questions, first issues, files the owner must read, and **launch checks: production stays locked until each has proof**. It is all in `template/.github/project-types.json`. To choose or change a type later, run `bin/starter update <folder> -d project_types='[webapp]'`.

## The playbook

`template/docs/playbook` is the list nobody has to remember: 21 guides and about 240 short rules.

- **Product quality:** goals, brand, UX, look, components, motion, frontend, accessibility, speed, search, CMS, security, privacy and law, running it, handover
- **Engineering standards:** architecture and folders, code quality and conventions, API, data, integrations, testing

Each rule says who proves it: a tool, a test, the reviewer or the owner. An issue names the two to four guides it needs, so nobody reads everything. After planning, the `gap-finder` agent looks for what was forgotten, from the side of a visitor, an attacker, an accountant and others.

`sources.json` links each topic of seven known standards to our rules. A test fails when a topic has neither a rule nor a reason.

## How it stays up to date

| Change | How it gets in |
|---|---|
| New framework versions | Nothing to do: every project installs the newest one when it starts |
| New versions of the workflow's own tools | Dependabot opens a pull request every Monday, tested on a fresh project |
| Something outside breaks us | The same test runs every Monday, even when nothing changed |
| Lessons from projects | `/retro` in a project proposes them here |
| A better framework or tool | Try it on one small project first, then bring it here |

**Every three months, spend an hour on this:** compare the playbook with the newest versions of its standards and update the date in `sources.json`. Then: which rules and checks never caught anything, which tools have been overtaken, and what can be deleted?

## What protects a project

| Risk | What stops it |
|---|---|
| Broken code | Checks and browser tests must pass, for admins too |
| An app with no tests | The checks fail until real ones are connected |
| Weakening the checks | Changed commands, deleted tests and edited check settings wait for the owner |
| A pull request editing its own gate | The gate always runs `main`'s copy |
| A sneaky approval | Only the owner's label counts, and new commits remove it |
| Leaked secrets | Blocked when pushed, and the whole history is scanned |
| Bad packages or actions | New packages wait for the owner, known holes are refused, actions are pinned to exact commits |
| A bad release | Production only takes a commit that passed CI, after approval, and can go back |

**What it can't do:** if Claude works through the owner's own GitHub login, GitHub can't tell them apart. A separate GitHub account for Claude turns the approval into a real lock.

## Release a version

Projects get the newest **tag**, not the newest commit. After merging:

```bash
bin/test-template
git tag v0.2.0 && git push --tags
```

## What is where

- `template/`: what a project gets. Files ending in `.jinja` have the answers filled in
- `copier.yml`: the questions, and the files that updates leave alone
- `bin/test-template`: makes a throwaway project and runs all its checks

The only link between the workflow and the app is a few `npm run` commands, listed in `template/.claude/skills/setup-stack/SKILL.md`. That is why any stack fits.
