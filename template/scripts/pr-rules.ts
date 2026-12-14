/** The rules every pull request must follow. Pure functions, tested in rules.test.ts. */
import { matchesGlob } from 'node:path'

export type Rules = { approvers: string[]; requireIssue: boolean; highRisk: string[] }
export type Manifest = Record<string, unknown>
export type PullRequest = {
  title: string
  body: string
  author: string
  /** Who added the "owner-approved" label that is on it now, if anyone. */
  approvedBy?: string
  files: string[]
  deleted: string[]
  /** Every changed package.json, before and after. */
  manifests: { path: string; before: Manifest; after: Manifest }[]
}

const TITLE = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9-]+\))?!?: \S.*$/
const ISSUE = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+#\d+\b/i
const COMMENT = /<!--[\s\S]*?(?:-->|$)/g
export const TEST_FILE = /(?:^|\/)(?:tests?|e2e|__tests__)\/|\.(?:test|spec)\.[cm]?[jt]sx?$/
const PACKAGE_LISTS = ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']

export const highRiskFiles = (files: string[], patterns: string[]): string[] =>
  files.filter((file) => patterns.some((pattern) => matchesGlob(file, pattern)))

const packages = (manifest: Manifest): string[] =>
  PACKAGE_LISTS.flatMap((list) => Object.keys((manifest[list] as object | undefined) ?? {}))

/** Changes to package.json that could switch off a check or bring in new outside code. */
export const manifestRisks = ({ path, before, after }: PullRequest['manifests'][number]): string[] => {
  const risks: string[] = []
  const old = (before.scripts ?? {}) as Record<string, string>
  const now = (after.scripts ?? {}) as Record<string, string>
  const changed = [...new Set([...Object.keys(old), ...Object.keys(now)])].filter((k) => old[k] !== now[k])
  if (changed.length > 0) risks.push(`${path} changes these commands: ${changed.join(', ')}`)
  const known = new Set(packages(before))
  const added = [...new Set(packages(after))].filter((name) => !known.has(name))
  if (added.length > 0) risks.push(`${path} adds these packages: ${added.join(', ')}`)
  return risks
}

/** Everything in this pull request that the owner must read first. */
export const reasonsForOwner = (pr: PullRequest, rules: Rules): string[] => {
  const risky = highRiskFiles(pr.files, rules.highRisk)
  const lostTests = pr.deleted.filter((file) => TEST_FILE.test(file))
  return [
    ...(risky.length > 0 ? [`high-risk files: ${risky.join(', ')}`] : []),
    ...(lostTests.length > 0 ? [`deleted tests: ${lostTests.join(', ')}`] : []),
    ...pr.manifests.flatMap(manifestRisks),
  ]
}

/** What is wrong with this pull request. An empty list means it may merge. */
export const problemsWith = (pr: PullRequest, rules: Rules): string[] => {
  const problems: string[] = []
  if (!TITLE.test(pr.title)) {
    problems.push('The title must look like "feat(web): add the contact form".')
  }
  if (rules.requireIssue && pr.author !== 'dependabot[bot]' && !ISSUE.test(pr.body.replace(COMMENT, ''))) {
    problems.push('The description must link the issue it finishes, for example "Closes #12".')
  }
  const reasons = reasonsForOwner(pr, rules)
  if (reasons.length > 0 && !(pr.approvedBy && rules.approvers.includes(pr.approvedBy))) {
    problems.push(
      `${rules.approvers.join(' or ')} must read this and add the "owner-approved" label. Why: ${reasons.join('; ')}.`,
    )
  }
  return problems
}
