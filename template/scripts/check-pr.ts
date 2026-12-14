/** Run by the "PR rules" check. Reads the pull request from GitHub as data, never as code. */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { type Manifest, problemsWith, type Rules } from './pr-rules.ts'

type Pull = {
  title: string
  body: string | null
  user: { login: string }
  labels: { name: string }[]
  base: { sha: string }
  head: { sha: string }
}
type File = { filename: string; previous_filename?: string; status: string }
type Event = { event: string; label?: { name: string }; actor: { login: string } | null }

const LABEL = 'owner-approved'
const { REPO, PR } = process.env
if (!REPO || !PR) throw new Error('REPO and PR must be set.')

const gh = (...args: string[]) =>
  execFileSync('gh', ['api', ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 })
const all = <T>(path: string): T[] =>
  (JSON.parse(gh(`repos/${REPO}/${path}?per_page=100`, '--paginate', '--slurp')) as T[][]).flat()
const manifest = (path: string, commit: string): Manifest =>
  JSON.parse(
    gh('-H', 'Accept: application/vnd.github.raw+json', `repos/${REPO}/contents/${encodeURI(path)}?ref=${commit}`),
  )

const rules: Rules = JSON.parse(readFileSync('.github/pr-rules.json', 'utf8'))
const pull: Pull = JSON.parse(gh(`repos/${REPO}/pulls/${PR}`))
const files = all<File>(`pulls/${PR}/files`)
const approval = pull.labels.some((l) => l.name === LABEL)
  ? all<Event>(`issues/${PR}/events`).findLast((e) => e.event === 'labeled' && e.label?.name === LABEL)
  : undefined

const problems = problemsWith(
  {
    title: pull.title,
    body: pull.body ?? '',
    author: pull.user.login,
    approvedBy: approval?.actor?.login,
    files: [...new Set(files.flatMap((f) => [f.filename, f.previous_filename ?? f.filename]))],
    deleted: files.filter((f) => f.status === 'removed').map((f) => f.filename),
    manifests: files
      .filter((f) => /(^|\/)package\.json$/.test(f.filename) && f.status !== 'removed')
      .map((f) => ({
        path: f.filename,
        before: f.status === 'added' ? {} : manifest(f.previous_filename ?? f.filename, pull.base.sha),
        after: manifest(f.filename, pull.head.sha),
      })),
  },
  rules,
)
// GitHub lists at most 3,000 files, so a bigger change can't be checked.
if (files.length >= 3000) problems.push('Too many files to check. Split this up.')

for (const problem of problems) console.error(`::error::${problem}`)
if (problems.length > 0) process.exit(1)
console.log('This pull request follows the rules.')
