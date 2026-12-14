import { test } from 'node:test'
import assert from 'node:assert/strict'
import { W, H, emptyBoard, rotate, collides, clearLines, initialState, reducer, spawn } from './tetris.mjs'

test('rotate turns I piece vertical', () => {
  assert.deepEqual(rotate([[1, 1, 1, 1]]), [[1], [1], [1], [1]])
})

test('collides with walls, floor and filled cells', () => {
  const b = emptyBoard()
  assert.equal(collides(b, [[1]], -1, 0), true)
  assert.equal(collides(b, [[1]], W, 0), true)
  assert.equal(collides(b, [[1]], 0, H), true)
  b[5][5] = 'T'
  assert.equal(collides(b, [[1]], 5, 5), true)
  assert.equal(collides(b, [[1]], 4, 5), false)
})

test('clearLines removes full rows and shifts the rest down', () => {
  const b = emptyBoard()
  b[H - 1].fill('I')
  b[H - 2][0] = 'O'
  const { board, cleared } = clearLines(b)
  assert.equal(cleared, 1)
  assert.equal(board[H - 1][0], 'O')
  assert.equal(board.length, H)
})

test('hard drop locks the piece, clears a line and scores it', () => {
  let s = initialState('I', 'O')
  s.board[H - 1] = ['Z', 'Z', 'Z', null, null, null, null, 'Z', 'Z', 'Z']
  s = reducer(s, { type: 'drop', next: 'T' })
  assert.equal(s.lines, 1)
  assert.equal(s.score, 100)
  assert.equal(s.piece.type, 'O')
  assert.equal(s.next, 'T')
  assert.ok(s.board[H - 1].every(c => c === null))
})

test('game is over when a new piece cannot spawn', () => {
  let s = initialState('O', 'O')
  const p = spawn('O')
  s.board[2][p.x] = 'Z'
  s = reducer(s, { type: 'drop', next: 'O' })
  assert.equal(s.over, true)
  assert.deepEqual(reducer(s, { type: 'left' }), s)
})
