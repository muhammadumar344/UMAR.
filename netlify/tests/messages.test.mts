import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import messagesApi from '../functions/messages.mts'
import { call, read, unfinished, useStorage } from './server.mts'

interface Message {
  id: string
  name: string
  email: string
  message: string
  createdAt: string
}

useStorage('messages')

const letter = {
  name: 'Aziza',
  email: 'aziza@example.com',
  message: 'Sayt kerak edi.\nQachon gaplashsak boʻladi?',
}

const send = (body: unknown = letter) =>
  call(messagesApi, '/api/messages', { method: 'POST', body })

const list = async (): Promise<Message[]> =>
  (await read<Message[]>(await call(messagesApi, '/api/messages', { admin: true }))).data

/** Stands in for Telegram. Everything else still goes to the storage server. */
const realFetch = globalThis.fetch
const withTelegram = (answer: () => Promise<Response>): { text: string; chat_id: string }[] => {
  process.env['TELEGRAM_BOT_TOKEN'] = 'sinov-token'
  process.env['TELEGRAM_CHAT_ID'] = '42'
  const heard: { text: string; chat_id: string }[] = []

  globalThis.fetch = (input, init) => {
    const address = input instanceof Request ? input.url : String(input)
    if (!address.startsWith('https://api.telegram.org/')) return realFetch(input, init)
    heard.push(JSON.parse(String(init?.body)) as { text: string; chat_id: string })
    return answer()
  }
  return heard
}

afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env['TELEGRAM_BOT_TOKEN']
  delete process.env['TELEGRAM_CHAT_ID']
})

void test('a message from the site is kept as it was written', async () => {
  const response = await send({ ...letter, name: '  Aziza ', extra: 'nope' })
  assert.equal(response.status, 200)

  const [message, ...others] = await list()
  assert.ok(message)
  assert.equal(others.length, 0)
  assert.match(message.id, /^msg_[a-z0-9-]{30,}$/)
  assert.ok(Math.abs(Date.now() - Date.parse(message.createdAt)) < 5000)
  assert.deepEqual({ ...message, id: '', createdAt: '' }, { ...letter, id: '', createdAt: '' })
})

void test('only the admin can read and remove messages', async () => {
  await send()
  const [message] = await list()
  assert.ok(message)

  assert.equal((await call(messagesApi, '/api/messages')).status, 401)
  assert.equal((await call(messagesApi, '/api/messages', { admin: 'boshqa-parol' })).status, 401)
  const path = `/api/messages?id=${message.id}`
  assert.equal((await call(messagesApi, path, { method: 'DELETE' })).status, 401)
  assert.equal((await list()).length, 1)

  assert.equal((await call(messagesApi, path, { method: 'DELETE', admin: true })).status, 200)
  assert.deepEqual(await list(), [])
})

void test('the list is never kept in a cache', async () => {
  const response = await call(messagesApi, '/api/messages', { admin: true })
  assert.equal(response.headers.get('cache-control'), 'no-store')
})

void test('a message that cannot be answered is refused, and the field is named', async () => {
  const wrong = async (body: unknown): Promise<string> => {
    const response = await send(body)
    assert.equal(response.status, 400)
    const { error } = await read(response)
    assert.equal(error.code, 'validation')
    return error.message
  }
  assert.equal(await wrong({ ...letter, name: ' ' }), 'name')
  assert.equal(await wrong({ ...letter, email: 'aziza@' }), 'email')
  assert.equal(await wrong({ ...letter, message: 'Salom' }), 'message')
  assert.equal(await wrong({}), 'name')
  assert.equal(await wrong('salom'), 'name')
  assert.deepEqual(await list(), [])
})

void test('messages that arrive at the same moment are all kept, newest first', async () => {
  await Promise.all(['Bir', 'Ikki', 'Uch', 'Toʻrt'].map((name) => send({ ...letter, name })))
  await new Promise((resolve) => setTimeout(resolve, 5))
  await send({ ...letter, name: 'Oxirgi' })

  const names = (await list()).map(({ name }) => name)
  assert.equal(names[0], 'Oxirgi')
  assert.deepEqual(names.slice(1).sort(), ['Bir', 'Ikki', 'Toʻrt', 'Uch'].sort())
})

void test('Telegram gets the message too, and the visitor does not wait for it', async () => {
  let answer: (response: Response) => void = () => undefined
  const heard = withTelegram(() => new Promise((resolve) => (answer = resolve)))

  assert.equal((await send({ ...letter, name: 'Aziza_K.' })).status, 200)
  assert.equal(heard.length, 1)
  assert.equal(heard[0]?.chat_id, '42')
  assert.match(heard[0].text, /Aziza\\_K\\\./)
  assert.match(heard[0].text, /aziza@example\\\.com/)
  assert.match(heard[0].text, /Sayt kerak edi\\\.\nQachon gaplashsak boʻladi\?/)

  answer(new Response('{}'))
  await Promise.all(unfinished)
})

void test('a message is safe when Telegram is down or refuses it', async () => {
  const silence = console.error
  console.error = () => undefined
  try {
    withTelegram(() => Promise.reject(new Error('down')))
    assert.equal((await send()).status, 200)
    withTelegram(() => Promise.resolve(new Response('{"ok":false}', { status: 400 })))
    assert.equal((await send()).status, 200)
    await Promise.all(unfinished)
  } finally {
    console.error = silence
  }
  assert.equal((await list()).length, 2)
})
