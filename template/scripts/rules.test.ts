import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { appFiles } from './no-app-yet.ts'
import { highRiskFiles, problemsWith } from './pr-rules.ts'
import { blockersOf, nextIssue } from './queue.ts'

const { highRisk } = JSON.parse(readFileSync('.github/risk.json', 'utf8')) as { highRisk: string[] }
const good = { title: 'feat(web): add the contact form', body: 'Closes #12', author: 'someone', labels: [] as string[], files: ['app/page.tsx'] }
const problems = (change: Partial<typeof good>) => problemsWith({ ...good, ...change }, highRisk)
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

test('a high-risk change waits for the owner', () => {
  assert.match(problems({ files: ['src/auth/login.ts'] })[0], /src\/auth\/login\.ts/)
  assert.deepEqual(problems({ files: ['src/auth/login.ts'], labels: ['owner-approved'] }), [])
})

test('the risk list covers the workflow itself and sensitive code', () => {
  const risky = ['.github/risk.json', '.claude/skills/work-queue/SKILL.md', 'scripts/check-pr.ts', 'src/auth.ts', 'src/cms/access.ts', 'apps/api/src/payments/pay.ts', 'app/api/webhooks/stripe/route.ts', 'Dockerfile']
  assert.deepEqual(highRiskFiles(risky, highRisk), risky)
  assert.deepEqual(highRiskFiles(['app/about/page.tsx', 'docs/spec.md', 'package.json'], highRisk), [])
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
