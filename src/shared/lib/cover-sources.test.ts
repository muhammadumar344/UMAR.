import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { test } from 'node:test'
import { COVER_WIDTHS, coverSources } from './cover-sources.ts'

void test('a cover of ours is offered in every size it is kept in', () => {
  assert.equal(
    coverSources('/projects/chiroq/cover.webp'),
    '/projects/chiroq/cover-320.webp 320w, /projects/chiroq/cover-800.webp 800w, ' +
      '/projects/chiroq/cover-1280.webp 1280w, /projects/chiroq/cover.webp 1800w',
  )
})

void test('a cover from somewhere else has only the one address', () => {
  assert.equal(coverSources('https://example.com/projects/a/cover.webp'), undefined)
  assert.equal(coverSources('/api/media/abc.webp'), undefined)
  assert.equal(coverSources(''), undefined)
})

void test('every cover has its smaller copies, or the card would stay without a picture', () => {
  const folder = new URL('../../../public/projects/', import.meta.url)
  const missing = readdirSync(folder)
    .filter((name) => existsSync(new URL(`${name}/cover.webp`, folder)))
    .flatMap((name) => COVER_WIDTHS.map((width) => `${name}/cover-${width}.webp`))
    .filter((file) => !existsSync(new URL(file, folder)))

  assert.deepEqual(missing, [])
})
