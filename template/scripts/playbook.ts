/**
 * The playbook: everything good work needs to think about, in docs/playbook.
 *   npm run playbook                  which guides exist for this project, and when to read each
 *   npm run playbook -- api data      the rules of those guides
 *   npm run playbook -- --owner       only what the owner decides
 */
import { readdirSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const PROOFS = ['tool', 'test', 'review', 'owner'] as const
export type Rule = { id: string; proof: (typeof PROOFS)[number]; text: string }
export type Guide = { name: string; title: string; when: string; types: string[]; text: string; rules: Rule[] }

const FOLDER = 'docs/playbook'
const RULE = /^- \[(\w+)\] ([A-Z0-9]+-\d{2}): (\S.*)$/

export const parseGuide = (name: string, source: string): Guide => {
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source.replaceAll('\r\n', '\n'))
  if (!match) throw new Error(`${name}: must start with title, when and types between --- lines.`)
  const head = Object.fromEntries(
    match[1].split('\n').map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]),
  )
  for (const key of ['title', 'when', 'types']) if (!head[key]) throw new Error(`${name}: "${key}" is missing.`)
  const rules = match[2]
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map((line): Rule => {
      const [, proof, id, text] = RULE.exec(line) ?? []
      if (!id || !PROOFS.includes(proof as Rule['proof'])) throw new Error(`${name}: not a rule: ${line}`)
      return { id, proof: proof as Rule['proof'], text }
    })
  return { name, title: head.title, when: head.when, types: head.types.split(',').map((t) => t.trim()), text: match[2].trim(), rules }
}

export const readGuides = (): Guide[] =>
  readdirSync(FOLDER)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => parseGuide(file.replace(/\.md$/, ''), readFileSync(`${FOLDER}/${file}`, 'utf8')))

/** The guides for these project types. With no type chosen yet, all of them. */
export const guidesFor = (guides: Guide[], types: string[]): Guide[] =>
  types.length === 0 ? guides : guides.filter((g) => g.types.some((t) => t === 'all' || types.includes(t)))

const main = (args: string[]) => {
  const { types = [] } = JSON.parse(readFileSync('.github/pr-rules.json', 'utf8')) as { types?: string[] }
  const guides = readGuides()
  if (args[0] === '--owner') {
    for (const g of guidesFor(guides, types))
      for (const r of g.rules) if (r.proof === 'owner') console.log(`${r.id}: ${r.text}`)
  } else if (args.length === 0) {
    for (const g of guidesFor(guides, types)) console.log(`${g.name.padEnd(14)} ${String(g.rules.length).padStart(2)} rules  ${g.when}`)
    console.log('\nRead some with: npm run playbook -- api data')
  } else {
    for (const name of args) {
      const guide = guides.find((g) => g.name === name)
      if (!guide) throw new Error(`No guide "${name}". There are: ${guides.map((g) => g.name).join(', ')}.`)
      console.log(`# ${guide.title}\n\n${guide.text}\n`)
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main(process.argv.slice(2))
