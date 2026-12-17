import { PIECES } from '@/lib/tetris.mjs'
import { FONT, tile } from '@/lib/tile.mjs'

export type Variant = 'mono' | 'grey' | 'ghost' | 'lean'

const ROWS = 10
const LETTER_GAP = 1
const WORD_GAP = 3
const LINE_GAP = 2
const STEP = 0.05 // s per row, lowest rows land first
const FALL = 0.5 // keep in sync with --fall in globals.css

// fg mixed into bg at 94/80/66/52%, 70% and 82% (oklab), as plain hex: older Chromium builds drop color-mix() and the pieces vanish.
const MONO = ['#ddddde', '#b9b9bb', '#979799', '#757578']
const GHOST = '#a0a0a2'
const LEAN = '#bebec0'
const GREY: Record<string, string> = { I: '#f4f4f5', O: '#a1a1aa', T: '#d4d4d8', S: '#e4e4e7', Z: '#71717a', J: '#bdbdc4', L: '#8d8d96' }

// Lay out every piece of the name on one shared grid.
function layout(LINES: string[]) {
  let seed = 1
  const pieces = LINES.flatMap((word, line) => {
    let x = 0
    return [...word].flatMap(ch => {
      if (ch === ' ') return ((x += WORD_GAP - LETTER_GAP), [])
      const rows = FONT[ch as keyof typeof FONT]
      const out = (tile(rows, seed++) as { type: string; cells: [number, number][] }[]).map(p => ({
        type: p.type,
        cells: p.cells.map(([r, c]) => [r + line * (ROWS + LINE_GAP), c + x])
      }))
      x += rows[0].length + LETTER_GAP
      return out
    })
  })
  const width = (ch: string) => (ch === ' ' ? WORD_GAP - LETTER_GAP : FONT[ch as keyof typeof FONT][0].length)
  const cols = Math.max(...LINES.map(w => [...w].reduce((s, ch) => s + width(ch), 0) + (w.length - 1) * LETTER_GAP))
  const rows = LINES.length * ROWS + (LINES.length - 1) * LINE_GAP
  const rand = (i: number) => (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1
  const timed = pieces.map((p, i) => ({ ...p, d: (rows - Math.max(...p.cells.map(([r]) => r))) * STEP + rand(i) * 0.12 }))
  const end = Math.max(...timed.map(p => p.d)) + FALL + 0.1
  const filled = new Set(timed.flatMap(p => p.cells.map(([r, c]) => `${r},${c}`)))
  return { pieces: timed, cols, rows, end, filled }
}

const LAYOUTS = { stacked: layout(['CARLOS', 'GORRIN']), inline: layout(['CARLOS GORRIN']) }

export default function StackName({ variant, lines = 'stacked' }: { variant: Variant; lines?: keyof typeof LAYOUTS }) {
  const { pieces, cols, rows, end, filled } = LAYOUTS[lines]
  const fill = (type: string, i: number) =>
    variant === 'grey' ? GREY[type] : variant === 'ghost' ? GHOST : variant === 'lean' ? LEAN : MONO[Math.floor(rand4(i))]
  return (
    <span
      aria-hidden
      data-variant={variant}
      className="stack"
      style={{ '--cols': cols, '--rows': rows, '--end': `${end}s` } as React.CSSProperties}
    >
      {pieces.map((p, i) => {
        const r0 = Math.min(...p.cells.map(([r]) => r))
        const c0 = Math.min(...p.cells.map(([, c]) => c))
        return (
          <span
            key={i}
            className="stack-piece"
            style={
              {
                top: `calc(${r0} * var(--p))`,
                left: `calc(${c0} * var(--p))`,
                '--d': `${p.d.toFixed(3)}s`,
                '--fill': fill(p.type, i),
                '--c': PIECES[p.type as keyof typeof PIECES].color
              } as React.CSSProperties
            }
          >
            {p.cells.map(([r, c]) => {
              // Inset only the sides that face another piece, so each piece reads as one solid shape;
              // 'lean' outlines the whole letter instead, hiding the pieces until hover.
              const open = (dr: number, dc: number) =>
                (variant === 'lean' ? filled.has(`${r + dr},${c + dc}`) : p.cells.some(([y, x]) => y === r + dr && x === c + dc)) ? 0 : 1
              const [t, rt, b, l] = [open(-1, 0), open(0, 1), open(1, 0), open(0, -1)]
              return (
                <span
                  key={`${r}-${c}`}
                  className="stack-cell"
                  style={
                    {
                      top: `calc(${r - r0} * var(--p) + ${t} * var(--g))`,
                      left: `calc(${c - c0} * var(--p) + ${l} * var(--g))`,
                      width: `calc(var(--p) - ${l + rt} * var(--g))`,
                      height: `calc(var(--p) - ${t + b} * var(--g))`,
                      borderWidth: `${t}px ${rt}px ${b}px ${l}px`,
                      '--x': c
                    } as React.CSSProperties
                  }
                />
              )
            })}
          </span>
        )
      })}
    </span>
  )
}

// Stable 0–4 tone index per piece, so neighbours rarely share a shade.
const rand4 = (i: number) => ((i * 7 + 3) % 11) % 4
