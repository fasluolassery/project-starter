import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

import { guidesFor, parseGuide, readGuides } from './playbook.ts'

const guides = readGuides()
const ids = guides.flatMap((g) => g.rules.map((r) => r.id))
const types = Object.keys(JSON.parse(readFileSync('.github/project-types.json', 'utf8')) as object)

test('every rule has its own ID, and a guide uses one prefix', () => {
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [])
  for (const g of guides) assert.ok(new Set(g.rules.map((r) => r.id.split('-')[0])).size <= 1, g.name)
})

test('guides belong to project types that exist', () => {
  for (const g of guides) for (const t of g.types) assert.ok(types.includes(t), `${g.name}: ${t}`)
})

test('every topic of the standards is covered by a rule that exists, or left out with a reason', () => {
  const { _about, ...sources } = JSON.parse(readFileSync('docs/playbook/sources.json', 'utf8'))
  assert.match(_about, /Last compared: \d{4}-\d{2}-\d{2}/)
  for (const [source, topics] of Object.entries(sources as Record<string, Record<string, string[] | string>>))
    for (const [topic, cover] of Object.entries(topics)) {
      const place = `${source}: ${topic}`
      if (typeof cover === 'string') assert.match(cover, /^Left out: \S/, place)
      else {
        assert.ok(cover.length > 0, place)
        assert.deepEqual(cover.filter((id) => !ids.includes(id)), [], place)
      }
    }
})

test('rules that mention another rule point to one that exists', () => {
  const prefixes = new Set(ids.map((id) => id.split('-')[0]))
  for (const g of guides)
    for (const [id, prefix] of g.text.matchAll(/\b([A-Z0-9]+)-\d{2}\b/g))
      if (prefixes.has(prefix)) assert.ok(ids.includes(id), `${g.name}: ${id}`)
})

test('a project sees the guides for its own types, and all of them before it has one', () => {
  const names = (t: string[]) => guidesFor(guides, t).map((g) => g.name)
  assert.ok(names(['showcase']).includes('motion') && !names(['showcase']).includes('api'))
  assert.ok(names(['webapp']).includes('api') && names(['webapp']).includes('architecture'))
  assert.equal(names([]).length, guides.length)
})

test('a broken guide is refused', () => {
  const head = '---\ntitle: T\nwhen: W\ntypes: all\n---\n\n'
  assert.equal(parseGuide('x', `${head}- [test] X-01: Fine.\n`).rules.length, 1)
  assert.throws(() => parseGuide('x', '- [test] X-01: No head'))
  assert.throws(() => parseGuide('x', `${head}- [maybe] X-01: Unknown proof`))
  assert.throws(() => parseGuide('x', `${head}- a line without an ID`))
})
