import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('shared ornament styles reference existing WebP artwork', () => {
  const sheets = [
    '../src/components/Modal.scss',
    '../src/components/Paper.scss',
    '../src/components/ProgressionPath.scss',
    '../src/playground/components/HeroPresentation.scss',
  ]
  const assets = new Set()
  for (const sheet of sheets) {
    const url = new URL(sheet, import.meta.url)
    const css = readFileSync(url, 'utf8')
    for (const [, path] of css.matchAll(/url\(['"]([^'"]*\/assets\/ui\/[^'"]+\.webp)['"]\)/g)) {
      const asset = new URL(path, url)
      const bytes = readFileSync(asset)
      assert.equal(bytes.subarray(0, 4).toString(), 'RIFF', path)
      assert.equal(bytes.subarray(8, 12).toString(), 'WEBP', path)
      assets.add(asset.href)
    }
  }
  assert.equal(assets.size, 9)
})
