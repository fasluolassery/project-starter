# Project starter

Starts any new project with the workflow already set up: plan → approve → Claude builds → checks → merge. Projects stay linked to this template, so improvements can reach them later.

**There is no app code here, on purpose.** Each project chooses its own stack, and `/setup-stack` installs that day's newest version with the official installer.

## Use it

```bash
bin/starter new ~/path/to/new-project      # make a project
bin/starter update ~/path/to/project       # bring newer template changes into it
```

Needs Node 24, Python 3, `jq` and `gh`.

## How it stays up to date

| Change | How it gets in |
|---|---|
| New framework versions | Nothing to do: every project installs the newest one when it starts |
| New versions of the workflow's own tools | Dependabot opens a pull request every Monday, tested on a fresh project |
| Something outside breaks us | The same test runs every Monday, even when nothing changed |
| Lessons from projects | `/retro` in a project proposes them here |
| A better framework or tool | Try it on one small project first, then bring it here |

**Every three months, spend an hour on this:** which checks never caught anything, which tools have been overtaken, and what can be deleted?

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
