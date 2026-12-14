/** `npm run check:launch`: production stays locked until every launch check has its proof. */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

import { missingProof, readSettings, readTypes } from './project-type.ts'
import { TEST_FILE } from './pr-rules.ts'

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' })
  .split('\0')
  .filter((path) => path.startsWith('docs/launch/') || (TEST_FILE.test(path) && !path.startsWith('scripts/')))
  .map((path) => ({ path, text: readFileSync(path, 'utf8') }))

const settings = readSettings()
const missing = missingProof(settings, readTypes(settings), files)
if (missing.length > 0) {
  console.error(`Not ready for launch. Still without proof:\n- ${missing.join('\n- ')}\n\nSee docs/release.md.`)
  process.exit(1)
}
console.log('Every launch check has its proof.')
