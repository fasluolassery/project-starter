---
name: plan-project
description: Turn an idea or client brief into a spec, decisions and small issues that the work queue can build. Use at the start of a project or a big new feature, before any code.
---

# Plan a project

The owner's time goes here, so that building needs no "go on". Write no product code.

## 1. Understand

Read `docs/` and anything the owner gives you. Then ask what you can't work out, a few questions at a time, each with lettered options and a recommendation. Cover:

- Who uses it, and the one thing they must be able to do
- Pages, content types and who may edit what
- Forms, and where their messages go
- Design: is there an approved look? Languages?
- What it is (website, CRM, shop, app) and which stack fits. Research what is current today and recommend one: don't repeat the last project's choice out of habit
- Where it will be hosted, both the test site and the live site
- What is out of scope, and the deadline

## 2. Write it down

- `docs/spec.md`: replace every placeholder. Give each need an ID (`REQ-001`) and a way to check it.
- `docs/decisions/NNNN-title.md`: one per choice that would be expensive to change, from `0000-template.md`.

Open these as a pull request, and wait until the owner approves the spec.

## 3. Split into issues

Use the headings from `.github/ISSUE_TEMPLATE/task.yml`: What, Done when, Don't touch, Blocked by.

- Each issue is one pull request, aiming for under 300 changed lines, and leaves the site working.
- "Done when" can be answered yes or no. Looks can't be tested, so "looks good" is not allowed.
- **Design first:** make one issue for the look of each key page. The owner approves it before the issues that build on it start.
- Early issues: the stack (`/setup-stack`), a test site, then one thin path through the whole product.
- Give unanswered questions the `needs-decision` label, and make the issues that wait for them "Blocked by" it.

Show the owner the full list, in order, with the risk of each, **before** creating them on GitHub.

## 4. Hand over

Create the issues without the `ready` label. Tell the owner how to approve them, for example:
`gh issue edit 1 2 3 --add-label ready`, then `/work-queue`.
