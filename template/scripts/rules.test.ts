import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { appFiles } from './no-app-yet.ts'
import { highRiskFiles, type PullRequest, problemsWith, type Rules } from './pr-rules.ts'
import { chosenTypes, missingProof, type ProjectType, readRules, type Settings } from './project-type.ts'
import { blockersOf, nextIssue } from './queue.ts'

const rules = JSON.parse(readFileSync('.github/pr-rules.json', 'utf8')) as Rules
const owner = rules.approvers[0]
const good: PullRequest = {
  title: 'feat(web): add the contact form',
  body: 'Closes #12',
  author: 'someone',
  files: ['app/page.tsx'],
  deleted: [],
  manifests: [],
}
const problems = (change: Partial<PullRequest>) => problemsWith({ ...good, ...change }, rules)
const issue = (number: number, labels = ['ready'], body = '') => ({ number, title: `Issue ${number}`, body, labels })

test('an ordinary pull request passes', () => assert.deepEqual(problems({}), []))

test('a vague title is refused', () => {
  for (const title of ['Update stuff', 'feat:', 'wip: try this']) assert.equal(problems({ title }).length, 1, title)
})

test('a missing issue link is refused, even when hidden in a comment', () => {
  for (const body of ['', 'Closes #', '<!-- Closes #12 -->']) assert.equal(problems({ body }).length, 1, body)
})

test('Dependabot needs no issue, but still needs approval for high-risk files', () => {
  const bot = { body: '', author: 'dependabot[bot]' }
  assert.deepEqual(problems({ ...bot, files: ['package.json'] }), [])
  assert.equal(problems({ ...bot, files: ['.github/workflows/ci.yml'] }).length, 1)
})

test('a high-risk change waits for the owner, and only the owner can approve it', () => {
  const files = ['src/auth/login.ts']
  assert.match(problems({ files })[0], /src\/auth\/login\.ts/)
  assert.equal(problems({ files, approvedBy: 'someone-else' }).length, 1)
  assert.deepEqual(problems({ files, approvedBy: owner }), [])
})

test('changing a command in package.json waits, so a check cannot be switched off quietly', () => {
  const before = { scripts: { 'check:app': 'vitest run' } }
  const manifests = [{ path: 'package.json', before, after: { scripts: { 'check:app': 'true' } } }]
  assert.match(problems({ manifests })[0], /check:app/)
  assert.match(problems({ manifests: [{ path: 'package.json', before, after: {} }] })[0], /check:app/)
  assert.deepEqual(problems({ manifests, approvedBy: owner }), [])
})

test('a new package waits, and a version update does not', () => {
  const before = { dependencies: { next: '1.0.0' } }
  const change = (after: object) => problems({ manifests: [{ path: 'package.json', before, after: { ...after } }] })
  assert.match(change({ dependencies: { next: '1.0.0', leftpad: '1.0.0' } })[0], /leftpad/)
  assert.deepEqual(change({ dependencies: { next: '1.0.1' } }), [])
  assert.deepEqual(change({ devDependencies: { next: '1.0.0' } }), [])
})

test('deleting a test waits for the owner', () => {
  for (const file of ['tests/e2e/site.ts', 'src/cart.test.ts', 'app/form.spec.tsx'])
    assert.equal(problems({ files: [file], deleted: [file] }).length, 1, file)
  assert.deepEqual(problems({ files: ['src/old.ts'], deleted: ['src/old.ts'] }), [])
})

test('the risk list covers the workflow itself and sensitive code', () => {
  const risky = ['.github/pr-rules.json', '.claude/skills/work-queue/SKILL.md', 'scripts/check-pr.ts', 'src/auth.ts', 'src/cms/access.ts', 'apps/api/src/payments/pay.ts', 'app/api/webhooks/stripe/route.ts', 'Dockerfile', 'playwright.config.ts', 'docs/playbook/security.md', '.dependency-cruiser.cjs']
  assert.deepEqual(highRiskFiles(risky, rules.highRisk), risky)
  assert.deepEqual(highRiskFiles(['app/about/page.tsx', 'docs/spec.md', 'package.json'], rules.highRisk), [])
})

test('the queue takes the lowest-numbered issue the owner approved', () => {
  assert.equal(nextIssue([issue(7), issue(3), issue(1, [])])?.number, 3)
  assert.equal(nextIssue([issue(1, [])]), undefined)
})

test('the queue skips issues on hold', () => {
  for (const label of ['blocked', 'needs-decision', 'in-progress'])
    assert.equal(nextIssue([issue(1, ['ready', label]), issue(2)])?.number, 2, label)
})

test('an issue waits until the issues it depends on are closed', () => {
  const waiting = issue(2, ['ready'], 'Blocked by: #9')
  assert.equal(nextIssue([waiting, issue(9, [])]), undefined)
  assert.equal(nextIssue([waiting])?.number, 2)
})

test('blockers are read from plain text and from the issue form', () => {
  assert.deepEqual(blockersOf('Blocked by: #3, #4'), [3, 4])
  assert.deepEqual(blockersOf('### Blocked by\r\n\r\n#3 and #4'), [3, 4])
  assert.deepEqual(blockersOf('### Blocked by\n\nnone\n\nSee #8'), [])
})

test('app code is noticed, and workflow files are not', () => {
  assert.deepEqual(appFiles(['scripts/queue.ts', 'commitlint.config.mjs', 'docs/spec.md']), [])
  assert.deepEqual(appFiles(['app/page.tsx', 'server.py']), ['app/page.tsx', 'server.py'])
})

const types = JSON.parse(readFileSync('.github/project-types.json', 'utf8')) as Record<string, ProjectType>
const settings = (change: Partial<Settings>): Settings => ({ ...rules, types: ['webapp'], launchChecksNotNeeded: {}, ...change })
const missing = (change: Partial<Settings>, files: { path: string; text: string }[]) => {
  const s = settings(change)
  return missingProof(s, chosenTypes(s.types ?? [], types), files)
}

test('every project type is complete, and each launch check ID is used once', () => {
  const ids = Object.values(types).flatMap((t) => Object.keys(t.launchChecks))
  assert.equal(new Set(ids).size, ids.length)
  for (const [name, type] of Object.entries(types)) {
    assert.ok(type.questions.length && type.firstIssues.length && type.ownerReads.length, name)
    for (const [id, check] of Object.entries(type.launchChecks)) {
      assert.match(id, /^LAUNCH-[A-Z-]+$/)
      assert.ok(['test', 'person'].includes(check.proof) && check.need, id)
    }
  }
})

test('an unknown project type is refused', () => {
  assert.throws(() => chosenTypes(['webap'], types), /not a project type/)
})

test('production stays locked with no type chosen, or with no proof', () => {
  assert.equal(missing({ types: [] }, []).length, 1)
  assert.equal(missing({}, []).length, Object.keys({ ...types.all.launchChecks, ...types.webapp.launchChecks }).length)
})

test('proof must be the right kind, in the right place, with the exact ID', () => {
  const lacks = (id: string, path: string, text: string) => missing({}, [{ path, text }]).some((m) => m.startsWith(`${id} `))
  assert.equal(lacks('LAUNCH-ROLES', 'tests/roles.ts', "test('LAUNCH-ROLES: every role')"), false)
  assert.equal(lacks('LAUNCH-ROLES', 'docs/notes.md', 'LAUNCH-ROLES'), true)
  assert.equal(lacks('LAUNCH-ROLES', 'tests/roles.ts', 'LAUNCH-ROLES-LATER'), true)
  assert.equal(lacks('LAUNCH-BACKUP', 'docs/launch/LAUNCH-BACKUP.md', 'Restored by A on 1 May'), false)
  assert.equal(lacks('LAUNCH-BACKUP', 'docs/launch/LAUNCH-BACKUP.md', ' '), true)
})

test('a check can be left out only with a reason', () => {
  const before = missing({}, []).length
  assert.equal(missing({ launchChecksNotNeeded: { 'LAUNCH-MONEY': 'No money passes through it' } }, []).length, before - 1)
  assert.equal(missing({ launchChecksNotNeeded: { 'LAUNCH-MONEY': '' } }, []).length, before)
})

test('mixed projects get the checks of both types', () => {
  const both = missing({ types: ['showcase', 'webapp'] }, []).join()
  assert.match(both, /LAUNCH-SEO[\s\S]*LAUNCH-ROLES/)
})

test("the gate also guards the risky files of this project's own types", () => {
  const own = chosenTypes((rules as Settings).types ?? [], types).flatMap((t) => t.highRisk)
  assert.deepEqual(readRules().highRisk, [...rules.highRisk, ...own])
})
