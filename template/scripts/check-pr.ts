/** Run by the "PR rules" check. Reads the pull request from GitHub as data, never as code. */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { problemsWith } from './pr-rules.ts'

type ApiPull = { title: string; body: string | null; user: { login: string }; labels: { name: string }[] }
type ApiFile = { filename: string; previous_filename?: string }

const api = (path: string, ...flags: string[]) =>
  JSON.parse(
    execFileSync('gh', ['api', path, ...flags], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 }),
  )

const { REPO, PR } = process.env
if (!REPO || !PR) throw new Error('REPO and PR must be set.')

const pull: ApiPull = api(`repos/${REPO}/pulls/${PR}`)
const pages: ApiFile[][] = api(`repos/${REPO}/pulls/${PR}/files?per_page=100`, '--paginate', '--slurp')
const files = pages.flat().flatMap((f) => [f.filename, f.previous_filename ?? f.filename])
const { highRisk } = JSON.parse(readFileSync('.github/risk.json', 'utf8')) as { highRisk: string[] }

const problems = problemsWith(
  {
    title: pull.title,
    body: pull.body ?? '',
    author: pull.user.login,
    labels: pull.labels.map((l) => l.name),
    files: [...new Set(files)],
  },
  highRisk,
)
// GitHub lists at most 3,000 files, so a bigger change can't be checked.
if (pages.flat().length >= 3000) problems.push('Too many files to check. Split this up.')

for (const problem of problems) console.error(`::error::${problem}`)
if (problems.length > 0) process.exit(1)
console.log('This pull request follows the rules.')
