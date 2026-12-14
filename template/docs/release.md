# Releasing

| Where | When | Who decides |
|---|---|---|
| Staging | By itself, after each merge to `main` passes CI | Nobody |
| Production | GitHub → Actions → Deploy → Run workflow | The owner approves it |

Only a commit that is on `main` and passed CI can go to production. On private repos, GitHub's approval step may need a paid plan. `npm run github:setup` says if it was refused.

## Going back

Run the same workflow with the full commit of the last good version. A database change isn't undone by this, so make each one work with the version before it.

## Setting up hosting

1. Choose the hosting and record it in `docs/decisions/`.
2. Add `deploy:staging` and `deploy:production` to `package.json`. Until then, staging does nothing and production fails.
3. Keep each environment's secrets in GitHub → Settings → Environments, never in the code. Pass only those to the deploy step.
4. Practise going back once, before launch.

## Before the first launch

Production stays locked until every launch check has proof. `npm run check:launch` shows what is missing, and `npm run project:guide` explains each one.

| Kind | Proof |
|---|---|
| `test` | A test with the ID in its title, for example `LAUNCH-LINKS: no link leads nowhere` |
| `person` | `docs/launch/<ID>.md`: who checked, when, and what they saw |

If one doesn't apply, add it to `launchChecksNotNeeded` in `.github/pr-rules.json` with the reason. The owner approves that file.

Also look at these by hand:

- [ ] The domain, HTTPS and email sending work
- [ ] Test accounts and test content are gone
- [ ] Privacy and cookie pages match what the site really collects
