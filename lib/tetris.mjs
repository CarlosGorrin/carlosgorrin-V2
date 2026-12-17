// Pure Tetris rules, shared by the game and the site's block visuals.
// Plain .mjs so `node --test` can run the tests without a TS toolchain.

export const W = 10
export const H = 20

export const PIECES = {
  I: { shape: [[1, 1, 1, 1]], color: '#22d3ee' },
  O: {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: '#facc15'
  },
  T: {
    shape: [
      [1, 1, 1],
      [0, 1, 0]
    ],
    color: '#a855f7'
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: '#22c55e'
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: '#ef4444'
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: '#3b82f6'
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: '#f97316'
  }
}

export const TYPES = Object.keys(PIECES)
export const SCORES = [0, 100, 300, 500, 800]

export const randomType = () => TYPES[Math.floor(Math.random() * TYPES.length)]
export const emptyBoard = () => Array.from({ length: H }, () => Array(W).fill(null))
export const rotate = m => m[0].map((_, c) => m.map(row => row[c]).reverse())
export const levelOf = lines => Math.floor(lines / 10) + 1
export const speedOf = level => Math.max(100, 800 - (level - 1) * 70)

export function collides(board, shape, x, y) {
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue
      const nx = x + c
      const ny = y + r
      if (nx < 0 || nx >= W || ny >= H) return true
      if (ny >= 0 && board[ny][nx]) return true
    }
  return false
}

export function merge(board, { shape, x, y, type }) {
  const b = board.map(row => row.slice())
  shape.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v && y + r >= 0) b[y + r][x + c] = type
    })
  )
  return b
}

export function clearLines(board) {
  const kept = board.filter(row => row.some(cell => !cell))
  const cleared = H - kept.length
  return { board: [...Array.from({ length: cleared }, () => Array(W).fill(null)), ...kept], cleared }
}

export function spawn(type) {
  const { shape } = PIECES[type]
  return { type, shape, x: Math.floor((W - shape[0].length) / 2), y: 0 }
}

/** @typedef {{ type: string, shape: number[][], x: number, y: number }} ActivePiece */
/** @typedef {{ board: (string | null)[][], piece: ActivePiece, next: string, score: number, lines: number, over: boolean, paused: boolean }} State */

/** @param {string} first @param {string} next @returns {State} */
export function initialState(first, next) {
  return { board: emptyBoard(), piece: spawn(first), next, score: 0, lines: 0, over: false, paused: false }
}

function lock(state, nextType) {
  const { board, cleared } = clearLines(merge(state.board, state.piece))
  const lines = state.lines + cleared
  const piece = spawn(state.next)
  return {
    ...state,
    board,
    piece,
    next: nextType,
    lines,
    score: state.score + SCORES[cleared] * levelOf(state.lines),
    over: collides(board, piece.shape, piece.x, piece.y)
  }
}

const moved = (state, dx, dy) => {
  const { piece } = state
  return collides(state.board, piece.shape, piece.x + dx, piece.y + dy)
    ? null
    : { ...state, piece: { ...piece, x: piece.x + dx, y: piece.y + dy } }
}

// Actions that can lock a piece carry `next` so the reducer stays pure.
/** @param {State} state @param {{ type: string, next?: string, first?: string }} action @returns {State} */
export function reducer(state, action) {
  if (action.type === 'restart') return initialState(action.first, action.next)
  if (state.over) return state
  if (action.type === 'pause') return { ...state, paused: !state.paused }
  if (state.paused) return state

  switch (action.type) {
    case 'left':
      return moved(state, -1, 0) ?? state
    case 'right':
      return moved(state, 1, 0) ?? state
    case 'down':
    case 'tick':
      return moved(state, 0, 1) ?? lock(state, action.next)
    case 'drop': {
      let s = state
      for (let n = moved(s, 0, 1); n; n = moved(s, 0, 1)) s = n
      return lock(s, action.next)
    }
    case 'rotate': {
      const shape = rotate(state.piece.shape)
      for (const kick of [0, -1, 1, -2, 2]) {
        const x = state.piece.x + kick
        if (!collides(state.board, shape, x, state.piece.y)) return { ...state, piece: { ...state.piece, shape, x } }
      }
      return state
    }
    default:
      return state
  }
}
