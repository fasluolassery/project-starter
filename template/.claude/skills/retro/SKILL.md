---
name: retro
description: Find what this project taught us and propose it for the starter template, so that the next project begins better. Use when a project or phase ends.
disable-model-invocation: true
---

# Send lessons back to the template

1. Find the template: `_src_path` and `_commit` in `.copier-answers.yml`.
2. Look for evidence, not opinions:
   - Files from the template that this project changed, and why
   - Issues labelled `blocked`, and pull requests that needed several tries
   - Bugs found after merging: which check would have caught them?
   - Corrections the owner had to repeat
   - Rules and checks that never helped. **Removing things counts as an improvement.**
3. Keep a lesson only if the next project would probably need it too. Leave out anything about this client: names, content, addresses.
   Most lessons belong to one type of project: a question, a first issue, a risky path or a launch check in `template/.github/project-types.json`. A lesson for every type goes under `all`.
   A lesson about how to build something becomes a rule in `template/docs/playbook/`: the next free number, one sentence, and who proves it. Look in this project's `docs/playbook/local.md` for candidates. Never reuse a number.
4. Show the owner a short table: lesson, evidence, change to the template. Recommend keep or skip for each.
5. For the ones the owner picks, open one pull request in the template repo, with a test where possible. A check that a machine runs beats a rule that someone must remember.
