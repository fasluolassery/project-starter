/**
 * Stands in for a real check until the project has an app. It passes while there is only planning,
 * and fails as soon as app code appears, so nobody can merge an app that has no checks.
 */
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

const CODE = /\.(?:[cm]?[jt]sx?|vue|svelte|astro|css|html|py|go|rs|php|rb|java|kt|swift|dart)$/
const OURS = /^(?:scripts\/|\.claude\/|\.github\/|commitlint\.config\.)/

export const appFiles = (files: string[]): string[] =>
  files.filter((file) => CODE.test(file) && !OURS.test(file))

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const name = process.argv[2] ?? 'this check'
  const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  const found = appFiles(tracked.split('\n'))
  if (found.length > 0) {
    console.error(`There is app code (${found[0]}), but "${name}" in package.json tests nothing yet. Run /setup-stack.`)
    process.exit(1)
  }
  console.log(`${name}: no app yet, so nothing to test.`)
}
