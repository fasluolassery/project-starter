/** `npm run queue:next`: prints the next issue to work on, or what is holding the queue up. */
import { execFileSync } from 'node:child_process'

import { type Issue, nextIssue } from './queue.ts'

const json = execFileSync(
  'gh',
  ['issue', 'list', '--state', 'open', '--limit', '1000', '--json', 'number,title,body,labels'],
  { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
)
const issues: Issue[] = (JSON.parse(json) as (Omit<Issue, 'labels'> & { labels: { name: string }[] })[]).map(
  (issue) => ({ ...issue, labels: issue.labels.map((l) => l.name) }),
)

const next = nextIssue(issues)
if (next) {
  console.log(`NEXT #${next.number} ${next.title}`)
} else {
  console.log('NOTHING READY')
  for (const i of issues) console.log(`#${i.number} ${i.title} [${i.labels.join(', ') || 'no labels'}]`)
}
