import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MESSAGE_LIMIT, cleanDraft, wrongFields } from './contact-rules.ts'

const letter = {
  name: 'Aziza',
  email: 'aziza@example.com',
  message: 'Sayt kerak edi, gaplashaylik.',
}

void test('spaces around and between are tidied, line breaks in the message stay', () => {
  assert.deepEqual(
    cleanDraft({
      name: ' Aziza \n Karimova',
      email: ' a@b.uz ',
      message: '\r\nSalom.\r\nSayt kerak. ',
    }),
    { name: 'Aziza Karimova', email: 'a@b.uz', message: 'Salom.\nSayt kerak.' },
  )
})

void test('what is not text counts as empty, and a very long message is cut', () => {
  assert.deepEqual(cleanDraft({ name: 5, email: null }), { name: '', email: '', message: '' })
  assert.equal(cleanDraft({ message: 'a'.repeat(5000) }).message.length, MESSAGE_LIMIT)
})

void test('every field that needs attention is named', () => {
  assert.deepEqual(wrongFields(letter), [])
  assert.deepEqual(wrongFields({ name: 'A', email: 'aziza@', message: 'Salom' }), [
    'name',
    'email',
    'message',
  ])
  assert.deepEqual(wrongFields({ ...letter, email: 'a b@example.com' }), ['email'])
  assert.deepEqual(wrongFields({ ...letter, message: 'O‘n belgi.' }), [])
})
