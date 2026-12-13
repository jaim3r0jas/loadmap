import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  engines: { vscode: string }
  devDependencies: Record<string, string>
}
const parts = (version: string) =>
  version
    .replace(/^[\^~>=]+/, '')
    .split('.')
    .map(Number)

// vsce refuses types newer than the engine, but it never sees them: stage.ts packages a manifest without
// devDependencies. Newer types would let the extension call APIs the oldest VS Code it promises lacks.
it('types the extension against the oldest VS Code it supports, not a newer one', () => {
  const [major, minor] = parts(manifest.engines.vscode)
  const [typesMajor, typesMinor] = parts(manifest.devDependencies['@types/vscode'] ?? '')
  expect(typesMajor).toBe(major)
  expect(typesMinor).toBeLessThanOrEqual(minor!)
})
