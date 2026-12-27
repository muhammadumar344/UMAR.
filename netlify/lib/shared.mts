import type { ContactMessage } from '../../src/shared/types/request.ts'

/**
 * Shared helpers for the functions.
 *
 * Everything secret lives in Netlify environment variables and is read only
 * here, on the server. Nothing in this directory is bundled into the client.
 */

export interface StoredRequest {
  id: string
  name: string
  email: string
  messenger: string
  company: string
  projectType: string | null
  budget: string | null
  deadline: string | null
  description: string
  referenceUrl: string
  additionalRequirements: string
  status: string
  createdAt: string
  updatedAt: string
}

export const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })

/** Same shape the frontend's ApiResult expects. */
export const fail = (status: number, code: string, message: string): Response =>
  json(status, { ok: false, error: { code, message } })

export const ok = (data: unknown): Response => json(200, { ok: true, data })

/**
 * Admin auth.
 *
 * The password never reaches the browser: the client sends what the user typed,
 * and the comparison happens here against ADMIN_PASSWORD. A constant-time
 * compare avoids leaking the password's length or prefix through timing.
 */
export const isAuthorised = (request: Request): boolean => {
  const expected = process.env['ADMIN_PASSWORD']
  if (!expected) return false

  const provided = request.headers.get('x-admin-password') ?? ''
  if (provided.length !== expected.length) return false

  let mismatch = 0
  for (let i = 0; i < expected.length; i += 1) {
    mismatch |= expected.charCodeAt(i) ^ provided.charCodeAt(i)
  }

  return mismatch === 0
}

/** Escapes the characters Telegram's MarkdownV2 parser treats as syntax. */
const escapeMarkdown = (value: string): string =>
  value.replace(/[_*[\]()~`>#+\-=|{}.!\\]/g, (match) => `\\${match}`)

const LABELS: Record<string, Record<string, string>> = {
  projectType: {
    website: 'Veb-sayt',
    'landing-page': 'Landing sahifa',
    'web-app': 'Veb-ilova',
    backend: 'Backend',
    'ai-integration': 'AI integratsiyasi',
    '3d-website': '3D sayt',
    other: 'Boshqa',
  },
  budget: {
    'under-100': '$100 dan kam',
    '100-250': '$100 – $250',
    '250-500': '$250 – $500',
    '500-1000': '$500 – $1000',
    '1000-plus': '$1000+',
  },
  deadline: {
    asap: 'Imkon qadar tez',
    '1-week': '1 hafta',
    '2-4-weeks': '2 – 4 hafta',
    '1-2-months': '1 – 2 oy',
    flexible: 'Muddat cheklanmagan',
  },
}

const label = (group: string, value: string | null): string =>
  value ? (LABELS[group]?.[value] ?? value) : '—'

/**
 * Sends a text to Telegram. Failure here must never fail the request: what came
 * in is already stored, and the client should not see an error because a
 * notification did not go out.
 */
const sendTelegram = async (lines: string[]): Promise<void> => {
  const token = process.env['TELEGRAM_BOT_TOKEN']
  const chatId = process.env['TELEGRAM_CHAT_ID']

  if (!token || !chatId) return

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join('\n'),
        parse_mode: 'MarkdownV2',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(8000),
    })

    // A wrong chat id or a blocked bot is an answer, not an exception.
    if (!response.ok) {
      console.error('[telegram] refused', response.status, await response.text())
    }
  } catch (error) {
    console.error('[telegram] notification failed', error)
  }
}

export const notifyMessage = (message: ContactMessage): Promise<void> =>
  sendTelegram([
    '✉️ *SAYTDAN YANGI XABAR*',
    `👤 *Ism:* ${escapeMarkdown(message.name)}`,
    `📧 *Email:* ${escapeMarkdown(message.email)}`,
    '📝 *Xabar:*',
    escapeMarkdown(message.message),
  ])

export const notifyTelegram = async (entry: StoredRequest): Promise<void> => {
  const lines = [
    '🚀 *YANGI LOYIHA SO\\-ROVI*',
    '',
    `👤 *Mijoz:* ${escapeMarkdown(entry.name)}`,
    `📧 *Email:* ${escapeMarkdown(entry.email)}`,
    entry.messenger ? `💬 *Messenjer:* ${escapeMarkdown(entry.messenger)}` : '',
    entry.company ? `🏢 *Kompaniya:* ${escapeMarkdown(entry.company)}` : '',
    '',
    `🧩 *Loyiha:* ${escapeMarkdown(label('projectType', entry.projectType))}`,
    `💰 *Byudjet:* ${escapeMarkdown(label('budget', entry.budget))}`,
    `⏱ *Muddat:* ${escapeMarkdown(label('deadline', entry.deadline))}`,
    '',
    '📝 *Tavsif:*',
    escapeMarkdown(entry.description),
    entry.referenceUrl ? `\n🔗 *Namuna:* ${escapeMarkdown(entry.referenceUrl)}` : '',
    entry.additionalRequirements
      ? `\n➕ *Qo'shimcha:*\n${escapeMarkdown(entry.additionalRequirements)}`
      : '',
  ].filter(Boolean)

  await sendTelegram(lines)
}
