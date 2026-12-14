/** The rules every pull request must follow. Pure functions, tested in tests/unit. */
import { matchesGlob } from 'node:path'

export type PullRequest = {
  title: string
  body: string
  author: string
  labels: string[]
  files: string[]
}

const TITLE = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: \S.*$/
const ISSUE = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+#\d+\b/i
const COMMENT = /<!--[\s\S]*?(?:-->|$)/g

export const highRiskFiles = (files: string[], patterns: string[]): string[] =>
  files.filter((file) => patterns.some((pattern) => matchesGlob(file, pattern)))

/** What is wrong with this pull request. An empty list means it may merge. */
export const problemsWith = (pr: PullRequest, highRisk: string[]): string[] => {
  const problems: string[] = []
  if (!TITLE.test(pr.title)) {
    problems.push('The title must look like "feat(web): add the contact form".')
  }
  if (pr.author !== 'dependabot[bot]' && !ISSUE.test(pr.body.replace(COMMENT, ''))) {
    problems.push('The description must link the issue it finishes, for example "Closes #12".')
  }
  const risky = highRiskFiles(pr.files, highRisk)
  if (risky.length > 0 && !pr.labels.includes('owner-approved')) {
    problems.push(
      `High-risk files changed: ${risky.join(', ')}. The owner must read this and add the "owner-approved" label.`,
    )
  }
  return problems
}
