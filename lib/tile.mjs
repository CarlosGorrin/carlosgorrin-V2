// Block letters tiled with real tetrominoes, for the name hero.
import { PIECES, rotate } from './tetris.mjs'

// 2-cell strokes on a 10-row grid; every letter's cell count is a multiple of 4 so it can be tiled.
export const FONT = {
  C: ['######', '######', '##....', '##....', '##....', '##....', '##....', '##....', '######', '######'],
  A: ['######', '######', '##..##', '##..##', '######', '######', '##..##', '##..##', '##..##', '##..##'],
  R: ['#####.', '######', '##..##', '##..##', '######', '#####.', '##.###', '##.###', '##..##', '##..##'],
  L: ['##....', '##....', '##....', '##....', '##....', '##....', '##....', '##....', '######', '######'],
  O: ['######', '######', '##..##', '##..##', '##..##', '##..##', '##..##', '##..##', '######', '######'],
  S: ['######', '######', '##....', '##....', '######', '######', '....##', '....##', '######', '######'],
  G: ['#####.', '######', '##....', '##....', '##.###', '##.###', '##..##', '##..##', '######', '#####.'],
  I: ['##', '##', '##', '##', '##', '##', '##', '##', '##', '##'],
  N: ['##..##', '##..##', '###.##', '###.##', '######', '######', '##.###', '##.###', '##..##', '##..##']
}

// Every distinct orientation of every piece, as cell offsets anchored on its first cell in reading order.
const ORIENTATIONS = Object.entries(PIECES).flatMap(([type, { shape }]) => {
  const seen = new Set()
  const out = []
  let m = shape
  for (let i = 0; i < 4; i++, m = rotate(m)) {
    const cells = m.flatMap((row, r) => row.flatMap((v, c) => (v ? [[r, c]] : [])))
    const [r0, c0] = cells[0]
    const rel = cells.map(([r, c]) => [r - r0, c - c0])
    const key = JSON.stringify(rel)
    if (!seen.has(key)) {
      seen.add(key)
      out.push({ type, rel })
    }
  }
  return out
})

// Deterministic PRNG so server render is stable.
function rng(seed) {
  return () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
}

// Exact-cover backtracking: fill the first empty cell with any fitting orientation.
// O goes last so 2-wide strokes don't collapse into a wall of squares.
export function tile(rows, seed = 1) {
  const rand = rng(seed)
  const order = ORIENTATIONS.map(o => ({ o, k: (o.type === 'O' ? 1 : 0) + rand() }))
    .sort((a, b) => a.k - b.k)
    .map(x => x.o)
  const free = rows.map(row => [...row].map(ch => ch === '#'))
  const pieces = []
  const solve = () => {
    const r = free.findIndex(row => row.includes(true))
    if (r < 0) return true
    const c = free[r].indexOf(true)
    for (const { type, rel } of order) {
      const cells = rel.map(([dr, dc]) => [r + dr, c + dc])
      if (!cells.every(([y, x]) => free[y]?.[x])) continue
      cells.forEach(([y, x]) => (free[y][x] = false))
      pieces.push({ type, cells })
      if (solve()) return true
      pieces.pop()
      cells.forEach(([y, x]) => (free[y][x] = true))
    }
    return false
  }
  if (!solve()) throw new Error(`cannot tile letter: ${rows.join('/')}`)
  return pieces
}
