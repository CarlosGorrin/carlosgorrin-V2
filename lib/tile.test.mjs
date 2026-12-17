import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FONT, tile } from './tile.mjs'

test('every letter is tiled exactly by tetrominoes', () => {
  for (const [ch, rows] of Object.entries(FONT)) {
    for (const seed of [1, 7, 42]) {
      const pieces = tile(rows, seed)
      const hit = pieces.flatMap(p => p.cells.map(([r, c]) => `${r},${c}`))
      const want = rows.flatMap((row, r) => [...row].flatMap((v, c) => (v === '#' ? [`${r},${c}`] : [])))
      assert.ok(
        pieces.every(p => p.cells.length === 4),
        ch
      )
      assert.equal(new Set(hit).size, hit.length, `${ch} overlaps`)
      assert.deepEqual(hit.sort(), want.sort(), `${ch} coverage`)
    }
  }
})
