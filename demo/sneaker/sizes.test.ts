import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseLength, sizeFor } from './sizes.ts'

void test('turns a foot length into an EU size', () => {
  assert.equal(sizeFor(26.5), 42)
  assert.equal(sizeFor(23.5), 38)
})

void test('says so when no size fits', () => {
  assert.equal(sizeFor(15), null)
  assert.equal(sizeFor(33), null)
})

void test('reads lengths typed with a comma and refuses text', () => {
  assert.equal(parseLength('26,5'), 26.5)
  assert.equal(parseLength(' 26 '), 26)
  assert.equal(parseLength(''), null)
  assert.equal(parseLength('yigirma'), null)
})
