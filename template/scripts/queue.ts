/** Picks the next issue to work on. Pure functions, tested in tests/unit. */
export type Issue = { number: number; title: string; body: string; labels: string[] }

const HOLD = ['blocked', 'needs-decision', 'in-progress']

/** Reads lines such as "Blocked by: #3, #4". The issue form writes a heading, so that works too. */
export const blockersOf = (body: string): number[] =>
  [...body.matchAll(/blocked by:?[ \t]*(?:\r?\n\s*)?((?:#\d+[ \t,]*(?:and[ \t]+)?)+)/gi)].flatMap((m) =>
    [...m[1].matchAll(/#(\d+)/g)].map((n) => Number(n[1])),
  )

export const isAvailable = (issue: Issue, open: Set<number>): boolean =>
  issue.labels.includes('ready') &&
  !issue.labels.some((label) => HOLD.includes(label)) &&
  !blockersOf(issue.body).some((n) => open.has(n))

/** The lowest-numbered available issue, or undefined when the queue is empty. */
export const nextIssue = (openIssues: Issue[]): Issue | undefined => {
  const open = new Set(openIssues.map((i) => i.number))
  return openIssues.filter((i) => isAvailable(i, open)).sort((a, b) => a.number - b.number)[0]
}
