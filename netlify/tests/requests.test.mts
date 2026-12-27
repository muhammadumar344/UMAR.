import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { getStore } from '@netlify/blobs'
import contentApi from '../functions/content.mts'
import messagesApi from '../functions/messages.mts'
import requestsApi from '../functions/requests.mts'
import { call, read, unfinished, useStorage } from './server.mts'

interface Order {
  id: string
  name: string
  status: string
  createdAt: string
  updatedAt: string
}

useStorage('project-requests')

const order = {
  name: 'Aziza',
  email: 'aziza@example.com',
  messenger: '@aziza_k',
  company: 'Gul & Co',
  projectType: 'website',
  budget: '250-500',
  deadline: '1-week',
  description: 'Gul do‘koni uchun sayt kerak.',
  referenceUrl: 'https://example.com/a_b',
  additionalRequirements: 'Rus tilida ham bo‘lsin.',
}

const send = (body: unknown = order) => call(requestsApi, '/api/requests', { method: 'POST', body })

const list = async (): Promise<Order[]> =>
  (await read<Order[]>(await call(requestsApi, '/api/requests', { admin: true }))).data

const change = (body: unknown, admin = true) =>
  call(requestsApi, '/api/requests', { method: 'PATCH', body, admin })

/** Stands in for Telegram. Everything else still goes to the storage server. */
const realFetch = globalThis.fetch
const withTelegram = (answer: () => Promise<Response>): string[] => {
  process.env['TELEGRAM_BOT_TOKEN'] = 'sinov-token'
  process.env['TELEGRAM_CHAT_ID'] = '42'
  const heard: string[] = []

  globalThis.fetch = (input, init) => {
    const address = input instanceof Request ? input.url : String(input)
    if (!address.startsWith('https://api.telegram.org/')) return realFetch(input, init)
    heard.push((JSON.parse(String(init?.body)) as { text: string }).text)
    return answer()
  }
  return heard
}

afterEach(() => {
  globalThis.fetch = realFetch
  delete process.env['TELEGRAM_BOT_TOKEN']
  delete process.env['TELEGRAM_CHAT_ID']
})

void test('an order from the site is kept as it was written, choices only from the list', async () => {
  assert.equal((await send({ ...order, name: ' Aziza ', budget: '1 mln', extra: 1 })).status, 200)

  const [kept, ...others] = await list()
  assert.ok(kept)
  assert.equal(others.length, 0)
  assert.match(kept.id, /^req_[a-z0-9-]{30,}$/)
  assert.deepEqual(
    { ...kept, id: '', createdAt: '', updatedAt: '' },
    { ...order, budget: null, status: 'new', id: '', createdAt: '', updatedAt: '' },
  )
})

void test('an order nobody can answer is refused', async () => {
  for (const wrong of [
    { ...order, name: 'A' },
    { ...order, email: 'aziza@' },
    { ...order, description: 'Sayt' },
    'salom',
  ]) {
    const response = await send(wrong)
    assert.equal(response.status, 400)
    assert.equal((await read(response)).error.code, 'validation')
  }
  assert.deepEqual(await list(), [])
})

void test('orders that arrive at the same moment are all kept, newest first', async () => {
  await Promise.all(['Bir', 'Ikki', 'Uch', 'Toʻrt'].map((name) => send({ ...order, name })))
  await new Promise((resolve) => setTimeout(resolve, 5))
  await send({ ...order, name: 'Oxirgi' })

  const names = (await list()).map(({ name }) => name)
  assert.equal(names[0], 'Oxirgi')
  assert.deepEqual(names.slice(1).sort(), ['Bir', 'Ikki', 'Toʻrt', 'Uch'].sort())
})

void test('orders stored before are still in the list, also those the old list had lost', async () => {
  const store = getStore('project-requests')
  const old = (id: string, day: number) => ({
    ...order,
    id,
    status: 'pending',
    createdAt: `2026-09-0${day}T10:00:00.000Z`,
    updatedAt: `2026-09-0${day}T10:00:00.000Z`,
  })
  await store.setJSON('req_eski-1', old('req_eski-1', 1))
  await store.setJSON('req_eski-2', old('req_eski-2', 2))
  await store.setJSON('index', ['req_eski-1'])
  await send()

  assert.deepEqual((await list()).map(({ id }) => id).slice(1), ['req_eski-2', 'req_eski-1'])
})

void test('only the admin sees the orders, and the answer is never kept in a cache', async () => {
  await send()
  assert.equal((await call(requestsApi, '/api/requests')).status, 401)
  assert.equal((await call(requestsApi, '/api/requests', { admin: 'boshqa-parol' })).status, 401)
  assert.equal((await change({ id: 'req_x', status: 'pending' }, false)).status, 401)

  const response = await call(requestsApi, '/api/requests', { admin: true })
  assert.equal(response.headers.get('cache-control'), 'no-store')
})

void test('the admin changes the status of an order', async () => {
  await send()
  const [kept] = await list()
  assert.ok(kept)

  assert.equal((await change({ id: kept.id, status: 'completed' })).status, 200)
  assert.equal((await list())[0]?.status, 'completed')

  assert.equal((await change({ id: kept.id, status: 'nope' })).status, 400)
  assert.equal((await change({ id: 'index', status: 'pending' })).status, 400)
  const gone = await change({ id: 'req_yoq-bunday', status: 'pending' })
  assert.equal(gone.status, 404)
  assert.equal((await read(gone)).error.code, 'not_found')
})

void test('Telegram gets the order, and the visitor does not wait for it', async () => {
  let answer: (response: Response) => void = () => undefined
  const heard = withTelegram(() => new Promise((resolve) => (answer = resolve)))

  assert.equal((await send()).status, 200)
  assert.deepEqual(heard, [
    [
      '🚀 *YANGI LOYIHA SO\\-ROVI*',
      '👤 *Mijoz:* Aziza',
      '📧 *Email:* aziza@example\\.com',
      '💬 *Messenjer:* @aziza\\_k',
      '🏢 *Kompaniya:* Gul & Co',
      '🧩 *Loyiha:* Veb\\-sayt',
      '💰 *Byudjet:* $250 – $500',
      '⏱ *Muddat:* 1 hafta',
      '📝 *Tavsif:*',
      'Gul do‘koni uchun sayt kerak\\.',
      '\n🔗 *Namuna:* https://example\\.com/a\\_b',
      "\n➕ *Qo'shimcha:*\nRus tilida ham bo‘lsin\\.",
    ].join('\n'),
  ])

  answer(new Response('{}'))
  await Promise.all(unfinished)
})

void test('without a password in Netlify the panel says so instead of "wrong password"', async () => {
  delete process.env['ADMIN_PASSWORD']
  const calls = [
    call(requestsApi, '/api/requests', { admin: true }),
    call(messagesApi, '/api/messages', { admin: true }),
    call(contentApi, '/api/content/videos', {
      method: 'POST',
      body: {},
      params: { kind: 'videos' },
    }),
  ]
  for (const response of await Promise.all(calls)) {
    assert.equal(response.status, 503)
    assert.equal((await read(response)).error.code, 'not_configured')
  }
  // Visitors are not affected.
  assert.equal((await send()).status, 200)
})
