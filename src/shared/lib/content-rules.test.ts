import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cleanCertificate,
  cleanProject,
  cleanVideo,
  isHideable,
  mediaIds,
  toSlug,
} from './content-rules.ts'

const now = new Date('2026-12-25T10:00:00.000Z')

void test('a video keeps what was written and gets the rest from its link', () => {
  const result = cleanVideo(
    {
      title: '  Nasiya daftari,   5-qism ',
      note: ' Bobo qayerda? ',
      series: 'Nasiya daftari',
      link: 'https://youtube.com/shorts/aBcDeFgHiJk?feature=share',
      extra: 'nope',
    },
    now,
  )
  assert.ok(result.ok)
  assert.match(result.value.id, /^vid_[a-z0-9-]{10,}$/)
  assert.deepEqual(
    { ...result.value, id: '' },
    {
      id: '',
      title: 'Nasiya daftari, 5-qism',
      note: 'Bobo qayerda?',
      series: 'Nasiya daftari',
      year: 2026,
      link: 'https://www.youtube.com/shorts/aBcDeFgHiJk',
      shape: 'tall',
      poster: 'https://i.ytimg.com/vi/aBcDeFgHiJk/hqdefault.jpg',
      createdAt: '2026-12-25T10:00:00.000Z',
    },
  )
})

void test('an uploaded video keeps its own shape, picture and length', () => {
  const result = cleanVideo(
    {
      id: 'vid_0123456789',
      title: '5-qism',
      link: '/api/media/med_0123456789ab',
      poster: '/api/media/med_poster456789',
      preview: '/api/media/med_preview56789',
      shape: 'tall',
      seconds: 48.6,
      year: 2027,
      createdAt: '2026-12-01T00:00:00.000Z',
    },
    now,
  )
  assert.ok(result.ok)
  assert.equal(result.value.id, 'vid_0123456789')
  assert.equal(result.value.shape, 'tall')
  assert.equal(result.value.poster, '/api/media/med_poster456789')
  assert.equal(result.value.seconds, 49)
  assert.equal(result.value.year, 2027)
  assert.equal(result.value.createdAt, '2026-12-01T00:00:00.000Z')
  assert.deepEqual(mediaIds(result.value), [
    'med_0123456789ab',
    'med_poster456789',
    'med_preview56789',
  ])
})

void test('a video without a title or a real link is refused', () => {
  assert.deepEqual(cleanVideo({ title: '', link: 'https://youtu.be/dQw4w9WgXcQ' }, now), {
    ok: false,
    field: 'title',
  })
  for (const link of ['', 'javascript:alert(1)', 'https://example.com/', 42, null])
    assert.deepEqual(cleanVideo({ title: 'Salom', link }, now), { ok: false, field: 'link' })
  assert.equal(cleanVideo(null, now).ok, false)
  assert.equal(cleanVideo('x', now).ok, false)
})

void test('pictures and addresses can only point to safe places', () => {
  const video = cleanVideo(
    { title: 'a b', link: '/api/media/med_0123456789ab', poster: 'javascript:alert(1)' },
    now,
  )
  assert.ok(video.ok)
  assert.equal(video.value.poster, '')

  const certificate = cleanCertificate(
    {
      title: 'Claude 101',
      issuer: 'Claude Academy',
      date: '2026-12-22',
      image: 'data:text/html,<script>',
      link: 'ftp://x',
    },
    now,
  )
  assert.ok(certificate.ok)
  assert.equal(certificate.value.image, '')
  assert.equal(certificate.value.link, '')
})

void test('a certificate needs a name, who gave it and a date that is a date', () => {
  const good = { title: 'Claude 101', issuer: 'Claude Academy', date: '2026-12-22' }
  assert.ok(cleanCertificate(good, now).ok)
  assert.ok(cleanCertificate({ ...good, date: '2026-12' }, now).ok)
  assert.ok(cleanCertificate({ ...good, date: '2026' }, now).ok)
  assert.deepEqual(cleanCertificate({ ...good, title: ' ' }, now), { ok: false, field: 'title' })
  assert.deepEqual(cleanCertificate({ ...good, issuer: '' }, now), { ok: false, field: 'issuer' })
  for (const date of ['', 'kecha', '2026-13', '2026-02-31', '22.12.2026'])
    assert.deepEqual(cleanCertificate({ ...good, date }, now), { ok: false, field: 'date' }, date)
})

void test('only entries that come with the site can be hidden', () => {
  assert.ok(isHideable('videos/nasiya-1'))
  assert.ok(isHideable('certificates/claude-101'))
  for (const id of ['projects/karvon', 'videos/', 'videos/../x', '<b>', 7, null])
    assert.equal(isHideable(id), false)
})

/** What the form in the admin panel sends. */
const draft = {
  name: ' Gul  bozori ',
  slug: '',
  category: 'Landing Page',
  year: '2026',
  technologies: 'Vue, , TypeScript ,Node.js',
  coverUrl: 'https://example.com/muqova.webp',
  liveUrl: 'gulbozori.uz/yangi',
  repoUrl: '',
  featured: true,
  summary: 'Gul doʻkoni uchun sahifa.',
  statement: '',
  overview: 'Birinchi qator.\nIkkinchi qator.',
  problem: '',
  solution: '',
  role: 'Dizayn',
  challenges: 'Birinchi\n\n  Ikkinchi ',
  process: '',
  features: 'Savat',
  results: 'Tezlik | 1 soniya\n | qiymat\nBuyurtma',
  architecture: '',
  locale: 'uz',
  requestId: 'req_0123456789',
  status: 'coming-soon',
}

void test('a finished order becomes a project everybody can read', () => {
  const result = cleanProject(draft, now)
  assert.ok(result.ok)
  assert.match(result.value.id, /^proj_[a-z0-9-]{10,}$/)
  assert.deepEqual(
    { ...result.value, id: '' },
    {
      id: '',
      slug: 'gul-bozori',
      name: 'Gul bozori',
      category: 'Landing Page',
      year: '2026',
      status: 'completed',
      technologies: ['Vue', 'TypeScript', 'Node.js'],
      featured: true,
      hasCaseStudy: true,
      cover: { src: 'https://example.com/muqova.webp', alt: 'Gul bozori' },
      gallery: [],
      liveUrl: 'https://gulbozori.uz/yangi',
      source: 'published',
      content: {
        summary: 'Gul doʻkoni uchun sahifa.',
        statement: 'Gul doʻkoni uchun sahifa.',
        overview: 'Birinchi qator.\nIkkinchi qator.',
        problem: '',
        solution: '',
        role: 'Dizayn',
        challenges: ['Birinchi', 'Ikkinchi'],
        process: [],
        features: ['Savat'],
        results: [
          { label: 'Tezlik', value: '1 soniya' },
          { label: 'Buyurtma', value: '' },
        ],
        architecture: '',
      },
      contentLocale: 'uz',
      requestId: 'req_0123456789',
      publishedAt: '2026-12-25T10:00:00.000Z',
    },
  )
})

void test('a project without a name, a summary or a real address is not published', () => {
  const field = (change: object): string => {
    const result = cleanProject({ ...draft, ...change }, now)
    return result.ok ? '' : result.field
  }
  assert.equal(field({}), '')
  assert.equal(field({ name: ' G ' }), 'name')
  assert.equal(field({ summary: ' Gul' }), 'summary')
  assert.equal(field({ liveUrl: 'javascript:alert(1)' }), 'liveUrl')
  assert.equal(field({ liveUrl: 'hali yoʻq' }), 'liveUrl')
  assert.equal(field({ repoUrl: 'github' }), 'repoUrl')
  assert.equal(field({ coverUrl: 'data:image/png;base64,AAAA' }), 'coverUrl')
  assert.equal(cleanProject('salom', now).ok, false)
})

void test('what is not known falls back to something the site can show', () => {
  const result = cleanProject(
    { name: 'Гул бозори', summary: 'Сайт для цветов', category: 'Boshqa', requestId: '<b>' },
    now,
  )
  assert.ok(result.ok)
  const { value } = result
  assert.equal(value.category, 'Web Application')
  assert.equal(value.year, '2026')
  assert.equal(value.featured, false)
  assert.equal(value.hasCaseStudy, false)
  assert.equal(value.requestId, undefined)
  assert.equal(value.liveUrl, undefined)
  assert.equal(value.cover.src, '')
  // A name without Latin letters still gets an address of its own.
  assert.equal(value.slug, `loyiha-${value.id.slice(5, 13)}`)
})

void test('an address is made of small Latin letters, digits and dashes', () => {
  assert.equal(toSlug('  Usta Mebel 2.0! '), 'usta-mebel-20')
  assert.equal(toSlug('Toʻy -- xona'), 'toy-xona')
  assert.equal(toSlug('— Лола —'), '')
})
