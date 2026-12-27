import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Video } from '../types/content.ts'
import { fillRow, formatLength, groupVideos, neighbours } from './video-groups.ts'

const video = (id: string, title: string, series: string, day: number, note = ''): Video => ({
  id,
  title,
  note,
  series,
  year: 2026,
  link: `/films/${id}.mp4`,
  shape: 'tall',
  poster: '',
  createdAt: `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`,
})

void test('the parts of a series stand together, in order, whenever they were added', () => {
  const groups = groupVideos([
    video('n2', '2-qism', 'Nasiya daftari', 24),
    video('w', '2026 Wrapped', '', 24, 'Yil sonlarda'),
    video('n10', '10-qism', ' nasiya  daftari', 23),
    video('n1', '1-qism', 'Nasiya daftari', 24, 'Temurning do‘koni'),
  ])
  assert.deepEqual(
    groups.map((group) => [group.title, group.videos.map((entry) => entry.id)]),
    [
      ['Nasiya daftari', ['n1', 'n2', 'n10']],
      ['2026 Wrapped', ['w']],
    ],
  )
  assert.equal(groups[0]?.note, 'Temurning do‘koni')
  assert.deepEqual(
    groups.map((group) => group.isSeries),
    [true, false],
  )
  assert.equal(groups[1]?.note, 'Yil sonlarda')
})

void test('without part numbers the older one comes first', () => {
  const [group] = groupVideos([
    video('b', 'Tun', 'Hikoyalar', 12),
    video('a', 'Tong', 'Hikoyalar', 11),
  ])
  assert.deepEqual(
    group?.videos.map((entry) => entry.id),
    ['a', 'b'],
  )
})

void test('whatever got something new last stands first', () => {
  const groups = groupVideos([
    video('old', 'Eski', '', 1),
    video('p1', '1-qism', 'Serial', 2),
    video('new', 'Yangi', '', 20),
    video('p2', '2-qism', 'Serial', 25),
  ])
  assert.deepEqual(
    groups.map((group) => group.title),
    ['Serial', 'Yangi', 'Eski'],
  )
})

void test('the player knows what comes before and after inside a group', () => {
  const groups = groupVideos([
    video('p1', '1-qism', 'Serial', 2),
    video('p2', '2-qism', 'Serial', 3),
    video('one', 'Bitta', '', 1),
  ])
  assert.equal(neighbours(groups, 'p1')?.previous, undefined)
  assert.equal(neighbours(groups, 'p1')?.next?.id, 'p2')
  assert.equal(neighbours(groups, 'p2')?.previous?.id, 'p1')
  assert.equal(neighbours(groups, 'p2')?.next, undefined)
  assert.equal(neighbours(groups, 'one')?.next, undefined)
  assert.equal(neighbours(groups, 'yoq'), null)
})

void test('length is written the way players write it', () => {
  assert.equal(formatLength(51), '0:51')
  assert.equal(formatLength(65.4), '1:05')
  assert.equal(formatLength(3671), '1:01:11')
})

void test('one row takes as many videos as it has places, and a wide one takes two', () => {
  const videos = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => video(id, id, '', 1))
  const row = (places: number, shapes: Record<string, Video['shape']> = {}): string =>
    fillRow(
      videos.map((entry) => ({ ...entry, shape: shapes[entry.id] ?? 'tall' })),
      places,
    )
      .map(({ id }) => id)
      .join('')

  assert.equal(row(5), 'abcde')
  assert.equal(row(5, { b: 'wide' }), 'abcd')
  // The wide one does not fit into the last place, the next one does.
  assert.equal(row(4, { d: 'wide' }), 'abce')
  assert.equal(fillRow([], 5).length, 0)
})
