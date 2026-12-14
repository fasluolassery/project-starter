/** What kind of project this is, and what that asks of it. The knowledge is in .github/project-types.json. */
import { readFileSync } from 'node:fs'

import { type Rules, TEST_FILE } from './pr-rules.ts'

export type LaunchCheck = { proof: 'test' | 'person'; need: string }
export type ProjectType = {
  name: string
  questions: string[]
  firstIssues: string[]
  ownerReads: string[]
  highRisk: string[]
  launchChecks: Record<string, LaunchCheck>
}
export type Settings = Rules & { types?: string[]; launchChecksNotNeeded?: Record<string, string> }
export type Source = { path: string; text: string }

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'))

/** The parts that apply to every project, then those of each chosen type. */
export const chosenTypes = (names: string[], all: Record<string, ProjectType>): ProjectType[] =>
  ['all', ...names].map((name) => {
    if (!all[name]) throw new Error(`"${name}" is not a project type. Known: ${Object.keys(all).join(', ')}.`)
    return all[name]
  })

export const readSettings = (): Settings => json('.github/pr-rules.json')
export const readTypes = (settings: Settings): ProjectType[] =>
  chosenTypes(settings.types ?? [], json('.github/project-types.json'))

/** The pull request rules, with the high-risk files of the chosen types added. */
export const readRules = (): Rules => {
  const settings = readSettings()
  if (!settings.types?.length) return settings
  return { ...settings, highRisk: [...settings.highRisk, ...readTypes(settings).flatMap((t) => t.highRisk)] }
}

/** Is this ID here as a whole, and not only as the start of a longer one? */
const mentions = (text: string, id: string) => new RegExp(`(?<![\\w-])${id}(?![\\w-])`).test(text)

/**
 * What still has no proof. A test proves a check by having its ID in its title. A person proves one by
 * writing docs/launch/<ID>.md: who checked, when, and what they saw.
 */
export const missingProof = (settings: Settings, types: ProjectType[], files: Source[]): string[] => {
  if (!settings.types?.length) return ['No project type is chosen. Set "types" in .github/pr-rules.json.']
  const tests = files.filter((f) => TEST_FILE.test(f.path))
  return types.flatMap((type) =>
    Object.entries(type.launchChecks).flatMap(([id, { proof, need }]) => {
      if (settings.launchChecksNotNeeded?.[id]?.trim()) return []
      const proven =
        proof === 'test'
          ? tests.some((f) => mentions(f.text, id))
          : files.some((f) => f.path === `docs/launch/${id}.md` && f.text.trim() !== '')
      return proven ? [] : [`${id} (${proof}): ${need}`]
    }),
  )
}
