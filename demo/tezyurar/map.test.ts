import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { places } from './order.ts'
import { branchOf } from './ride.ts'

interface Data {
  fps: number
  tracks: Record<string, number[][]>
  gates: Record<string, number[]>
  places: Record<string, number[]>
  map: { first: number; fork: number; home: Record<string, number>; cells: [string, number][] }
}
const data = JSON.parse(readFileSync(new URL('./film.json', import.meta.url), 'utf8')) as Data

void test('he has a place in every picture of the ride', () => {
  for (const [clip, track] of Object.entries(data.tracks)) {
    assert.ok(track.length > 30, clip)
    for (const [x = 0, y = 0, h = 0] of track) {
      assert.ok(x > 0.2 && x < 0.92 && y > 0.7 && y < 0.85, `${clip} ${x} ${y}`)
      assert.ok(h > 0.15 && h < 0.25, `${clip} ${h}`)
    }
  }
})

void test('clips that follow each other join without a jump', () => {
  const pairs = [
    ['a', 'b'],
    ['b', 'c'],
    ['b', 't'],
    ['b', 'o'],
  ] as const
  for (const [one, two] of pairs) {
    const end = data.tracks[one]?.at(-1) ?? []
    const start = data.tracks[two]?.[0] ?? []
    end.forEach((n, i) => {
      if (i < 3) assert.ok(Math.abs(n - (start[i] ?? 9)) < 0.012, `${one}-${two} ${i}`)
    })
  }
})

void test('things to point at do not lie on top of each other', () => {
  for (const group of [data.gates, data.places]) {
    const boxes = Object.values(group) as [number, number, number, number][]
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const apart =
          a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1]
        assert.ok(apart, JSON.stringify([a, b]))
      }),
    )
  }
})

void test('the map shows him on the shared road and on every way home', () => {
  const { cells, first, fork, home } = data.map
  const metres = (way: string): number[] => cells.filter((c) => c[0] === way).map((c) => c[1])
  assert.equal(Math.min(...metres('t')), first)
  assert.ok(metres('t').includes(fork))
  for (const p of places) {
    const way = branchOf[p.id]
    assert.equal(Math.max(...metres(way)), home[way])
  }
})
