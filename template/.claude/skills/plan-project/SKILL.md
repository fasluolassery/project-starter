---
name: plan-project
description: Turn an idea or client brief into a spec, decisions and small issues that the work queue can build. Use at the start of a project or a big new feature, before any code.
---

# Plan a project

The owner's time goes here, so that building needs no "go on". Write no product code.

## 1. Understand

Run `npm run project:guide`. It lists the questions, first issues and launch checks for this type of project. If no type is chosen, ask that first.

Read `docs/` and anything the owner gives you, and answer what you can from that. Then ask the rest: **at most 10 questions, together**, each with lettered options and a recommendation. Choose small things yourself and list them in the spec under "Decided for you". Besides the guide, cover:

- Pages, content types and who may edit what
- Design: is there an approved look? Languages?
- Which stack fits. Research what is current today and recommend one: don't repeat the last project's choice out of habit
- Keep the website, API and admin in one repo, unless different teams or customers need them apart

Then run `npm run playbook -- --owner`. Settle what matters for this project from the brief, put the few real choices into the same batch of questions, and leave the rest for the issue where it comes up.

## 2. Write it down

- `docs/spec.md`: replace every placeholder. Give each need an ID (`REQ-001`) and a way to check it.
- `docs/decisions/NNNN-title.md`: one per choice that would be expensive to change, from `0000-template.md`.

**Then ask what is missing.** Give the `gap-finder` agent only the repo, not your reasoning. Fix what it is right about. Show the owner the gaps that need a choice, and note the ones left out on purpose under "Out of scope".

Open these as a pull request, and wait until the owner approves the spec.

## 3. Split into issues

Use the headings from `.github/ISSUE_TEMPLATE/task.yml`: What, Done when, Don't touch, Guides, Blocked by. Name two to four guides from `npm run playbook`, not all of them.

- Each issue is one pull request, aiming for under 300 changed lines, and leaves the site working.
- "Done when" can be answered yes or no. Looks can't be tested, so "looks good" is not allowed.
- **Design first:** make one issue for the look of each key page. The owner approves it before the issues that build on it start.
- Start with the first issues from the guide. Give every launch check from the guide to an issue, with its ID under "Done when".
- Give unanswered questions the `needs-decision` label, and make the issues that wait for them "Blocked by" it.

Show the owner the full list, in order, with the risk of each, **before** creating them on GitHub.

## 4. Hand over

Create the issues without the `ready` label. Tell the owner how to approve them, for example:
`gh issue edit 1 2 3 --add-label ready`, then `/work-queue`.
