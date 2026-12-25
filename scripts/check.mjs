// Checks what the assistants must agree on: one name, version and server, and skills named after their folder.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const json = path => JSON.parse(read(path))

const claude = json('.claude-plugin/plugin.json')
for (const path of ['.codex-plugin/plugin.json', '.antigravity-plugin/plugin.json']) {
  const { name, version } = json(path)
  assert.deepEqual({ name, version }, { name: claude.name, version: claude.version }, path)
}
assert.equal(json('mcp_config.json').mcpServers.jnbot.url, json('.mcp.json').mcpServers.jnbot.url, 'server address')

for (const folder of readdirSync(new URL('../skills/', import.meta.url)).filter(name => !name.startsWith('.')))
  assert.match(read(`skills/${folder}/SKILL.md`), new RegExp(`^---\\nname: ${folder}\\ndescription: .+\\n`), folder)

console.log('Manifests and skills agree.')
