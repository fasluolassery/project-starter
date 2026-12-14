const config = {
  extends: ['@commitlint/config-conventional'],
  // Dependabot writes long lines.
  ignores: [(message) => /^Signed-off-by: dependabot\[bot\]/m.test(message)],
}

export default config
