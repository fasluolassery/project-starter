/** `npm run project:guide`: the questions, first issues and launch checks for this type of project. */
import { readSettings, readTypes } from './project-type.ts'

const settings = readSettings()
if (!settings.types?.length) {
  console.log('No project type is chosen yet. Ask the owner, then set "types" in .github/pr-rules.json.\n')
}
const list = (title: string, items: string[]) => console.log(`${title}\n${items.map((i) => `- ${i}`).join('\n')}\n`)
for (const type of readTypes(settings)) {
  console.log(`# ${type.name}\n`)
  list('Ask:', type.questions)
  list('First issues, in order:', type.firstIssues)
  list('The owner always reads:', type.ownerReads)
  list('Proof needed before launch:', Object.entries(type.launchChecks).map(([id, c]) => `${id} (${c.proof}): ${c.need}`))
}
