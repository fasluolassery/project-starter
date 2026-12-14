---
name: setup-stack
description: Add the project's framework using its official installer, at today's newest working version, and connect it to this repo's checks. Use once, after the spec is approved, or when replacing the framework.
---

# Set up the stack

The template has no app code on purpose, so every project starts on current versions.

1. **Choose.** Use the stack in `docs/spec.md` or its decision. If there is none, research current options, recommend one, and let the owner choose. Record it in `docs/decisions/`.
2. **Read** the official install guide online now. Your memory of it may be old.
3. **Install** with the official tool at `@latest`, in an empty temporary folder, with its telemetry off. Then move the result here without overwriting `AGENTS.md`, `CLAUDE.md`, `README.md`, `.claude`, `.github`, `.husky`, `scripts` or `docs`. Merge `package.json` and `.gitignore` by hand. Don't copy code from another project.
4. **Check that versions fit.** The newest major isn't always supported by everything around it. Look at peer dependencies, and write down anything held back, and why.
5. **Connect the commands.** CI and the work queue use only these:

   | Command | What it must do |
   |---|---|
   | `npm run check:structure` | Import directions and circular imports (ARCH-01, ARCH-02), unused code (CODE-06), copied code (CODE-07) |
   | `npm run check:app` | Formatting, lint with no warnings, strictest types, size and complexity limits, tests (CODE-02 to CODE-05, CODE-09) |
   | `npm run test:e2e` | Make the production build and test it in a real browser |
   | `npm run db:up` | Start the local database and wait for it. Leave out if there is none |
   | `npm run dev` | Run the app while working on it |

   | `npm run deploy:staging`, `npm run deploy:production` | Deploy the checked-out commit, test that the live address answers with it, and fail if not. Add them once hosting is chosen (`docs/release.md`) |

   Both checks must work on a fresh checkout with no secrets.
6. **Write the first browser tests,** for a phone and a computer size: each page loads, has no console errors, doesn't scroll sideways and passes an accessibility scan. An unknown address gives a 404.
7. **Prove that the checks work.** First read `npm run playbook -- architecture code`. Then break a type, a test, a page, an import direction and leave a file unused, one at a time. Each must fail. Undo each one.
8. **Mark the risk.** Add this stack's sign-in, access, payment, migration and settings files to `.github/pr-rules.json`.
9. **Keep it current.** In `.github/dependabot.yml`, group packages that must move together.
10. **Draw the structure.** Follow the default in the architecture guide where the framework allows, with one small real module as the example to copy. Write down where you differ, and why.
11. **Write `docs/stack.md`:** where things are, how to run it the first time, and known limits.

Open it as one pull request. It changes the rules, so the owner approves it.
