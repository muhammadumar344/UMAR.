import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseVideoLink } from './video-link.ts'

const embed = (input: string) => parseVideoLink(input)?.embedUrl
const shape = (input: string) => parseVideoLink(input)?.shape

void test('every way YouTube writes a link leads to the same video', () => {
  const id = 'dQw4w9WgXcQ'
  for (const link of [
    `https://www.youtube.com/watch?v=${id}`,
    `https://youtube.com/watch?v=${id}&t=42s&list=PL123`,
    `https://m.youtube.com/watch?app=desktop&v=${id}`,
    `https://youtu.be/${id}?si=abc_DEF-123`,
    `youtu.be/${id}`,
    `www.youtube.com/embed/${id}`,
    `https://www.youtube.com/live/${id}?feature=share`,
    `  https://www.youtube-nocookie.com/embed/${id}  `,
  ]) {
    const video = parseVideoLink(link)
    assert.equal(video?.provider, 'youtube', link)
    assert.equal(video?.id, id, link)
    assert.equal(video?.shape, 'wide', link)
    assert.match(video?.embedUrl ?? '', /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/)
    assert.equal(video?.poster, `https://i.ytimg.com/vi/${id}/mqdefault.jpg`)
  }
})

void test('a YouTube short is upright', () => {
  const video = parseVideoLink('https://youtube.com/shorts/aBcDeFgHiJk?feature=share')
  assert.equal(video?.id, 'aBcDeFgHiJk')
  assert.equal(video?.shape, 'tall')
  assert.equal(video?.url, 'https://www.youtube.com/shorts/aBcDeFgHiJk')
  assert.equal(video?.poster, 'https://i.ytimg.com/vi/aBcDeFgHiJk/hqdefault.jpg')
})

void test('Vimeo, also with the private part of an unlisted video', () => {
  assert.equal(embed('https://vimeo.com/76979871'), 'https://player.vimeo.com/video/76979871')
  assert.equal(
    embed('https://vimeo.com/channels/staffpicks/76979871'),
    'https://player.vimeo.com/video/76979871',
  )
  assert.equal(
    embed('https://vimeo.com/76979871/8272103f6e'),
    'https://player.vimeo.com/video/76979871?h=8272103f6e',
  )
  assert.equal(
    embed('https://player.vimeo.com/video/76979871?h=8272103f6e'),
    'https://player.vimeo.com/video/76979871?h=8272103f6e',
  )
})

void test('Instagram reels and posts', () => {
  assert.equal(
    embed('https://www.instagram.com/reel/CuZ1x2yABCd/?igsh=MzRl'),
    'https://www.instagram.com/reel/CuZ1x2yABCd/embed/',
  )
  assert.equal(
    embed('https://instagram.com/umar/reel/CuZ1x2yABCd/'),
    'https://www.instagram.com/reel/CuZ1x2yABCd/embed/',
  )
  assert.equal(
    embed('https://www.instagram.com/p/CuZ1x2yABCd/'),
    'https://www.instagram.com/p/CuZ1x2yABCd/embed/',
  )
  assert.equal(shape('https://www.instagram.com/reels/CuZ1x2yABCd/'), 'tall')
})

void test('TikTok', () => {
  const video = parseVideoLink('https://www.tiktok.com/@umar.dev/video/7123456789012345678?lang=en')
  assert.equal(video?.provider, 'tiktok')
  assert.equal(video?.embedUrl, 'https://www.tiktok.com/player/v1/7123456789012345678')
  assert.equal(video?.shape, 'tall')
})

void test('a post in an open Telegram channel', () => {
  const video = parseVideoLink('https://t.me/umar_dev/128')
  assert.equal(video?.provider, 'telegram')
  assert.equal(video?.embedUrl, 'https://t.me/umar_dev/128?embed=1')
  assert.equal(video?.url, 'https://t.me/umar_dev/128')
  assert.equal(embed('t.me/s/umar_dev/128'), 'https://t.me/umar_dev/128?embed=1')
})

void test('a video file by its address, and one uploaded here', () => {
  assert.equal(parseVideoLink('https://cdn.example.com/a/reel.MP4?x=1')?.provider, 'file')
  assert.equal(parseVideoLink('https://cdn.example.com/a/reel.webm')?.provider, 'file')
  assert.equal(parseVideoLink('/api/media/med_1a2b3c')?.url, '/api/media/med_1a2b3c')
})

void test('what is not a video gives nothing, so the form can say so', () => {
  for (const link of [
    '',
    '   ',
    'salom',
    'https://youtube.com/@umar',
    'https://www.youtube.com/watch?v=short',
    'https://vimeo.com/about',
    'https://www.instagram.com/umar/',
    'https://t.me/umar_dev',
    'https://t.me/+AbCdEfGh',
    'https://t.me/c/1234567/89',
    'https://vm.tiktok.com/ZMabcdef/',
    'https://example.com/page',
    'javascript:alert(1)',
    'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ',
    'http://evil.example/?u=https://youtu.be/dQw4w9WgXcQ',
    '//evil.example/api/media/med_1',
    '/api/media/../secret',
  ]) {
    assert.equal(parseVideoLink(link), null, link)
  }
})

void test('a video that comes with the site is a file too', () => {
  const video = parseVideoLink('/films/nasiya-1.mp4')
  assert.equal(video?.provider, 'file')
  assert.equal(video?.url, '/films/nasiya-1.mp4')
  assert.equal(parseVideoLink('/work/karvon'), null)
  assert.equal(parseVideoLink('/films/../admin.mp4'), null)
})
