import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cleanCertificate, cleanVideo, isHideable, mediaIds } from './content-rules.ts'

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
