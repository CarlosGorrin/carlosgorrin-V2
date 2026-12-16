'use client'

import { useEffect, useReducer, useRef, useSyncExternalStore } from 'react'
import { PIECES, W, initialState, levelOf, randomType, reducer, speedOf } from '@/lib/tetris.mjs'
import PieceIcon from './PieceIcon'
import type { Dict, Piece } from '@/lib/content'
import { fill } from '@/lib/fill'

// shortcut: best score lives in this browser only; a global leaderboard needs a backend (e.g. a DB + API route).
const BEST_KEY = 'cg-tetris-best'
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l))
const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
const saveBest = (n: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(n))
  } catch {}
  listeners.forEach(l => l())
}

const KEYS: Record<string, string> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowDown: 'down',
  ArrowUp: 'rotate',
  ' ': 'drop',
  p: 'pause',
  P: 'pause'
}

export default function Game({ t }: { t: Dict['play'] }) {
  // Fixed opening pieces so the server render matches the client; later pieces are random.
  const [state, dispatch] = useReducer(reducer, null, () => initialState('T', 'I'))
  const saved = useSyncExternalStore(subscribe, readBest, () => 0)
  const best = Math.max(saved, state.score)
  const act = (type: string) => dispatch({ type, next: randomType(), first: randomType() })
  const level = levelOf(state.lines)

  // Touch buttons repeat while held, like a keyboard key.
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined)
  const release = () => {
    clearTimeout(hold.current)
    clearInterval(hold.current)
  }
  const press = (type: string) => {
    release()
    act(type)
    if (type === 'left' || type === 'right' || type === 'down') hold.current = setTimeout(() => (hold.current = setInterval(() => act(type), 50)), 170)
  }
  useEffect(() => release, [])

  useEffect(() => {
    if (state.score > saved) saveBest(state.score)
  }, [state.score, saved])

  useEffect(() => {
    if (state.over || state.paused) return
    const id = setInterval(() => dispatch({ type: 'tick', next: randomType() }), speedOf(level))
    return () => clearInterval(id)
  }, [level, state.over, state.paused])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const type = KEYS[e.key] ?? (e.key === 'Enter' && state.over ? 'restart' : null)
      if (!type) return
      e.preventDefault()
      dispatch({ type, next: randomType(), first: randomType() })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.over])

  const { piece } = state
  const cells = state.board.map(row => row.slice())
  piece.shape.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v && piece.y + r >= 0) cells[piece.y + r][piece.x + c] = piece.type
    })
  )

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:justify-center sm:gap-6">
      <div className="relative">
        <div
          // On phones the board scales to the height left after the nav, heading, controls and stats, so all fit in one screen.
          className="grid gap-px rounded border-2 border-line bg-line/40 p-px [--sq:min(6vw,calc((100svh-19.5rem)/20),26px)] sm:[--sq:min(6vw,3.4vh,26px)]"
          style={{ gridTemplateColumns: `repeat(${W}, var(--sq))` }}
          role="img"
          aria-label={fill(t.board, { score: state.score, level })}
        >
          {cells.flat().map((t, i) => (
            <span
              key={i}
              className="size-[var(--sq)] rounded-[2px]"
              style={{ background: t ? PIECES[t as Piece].color : '#0f0f14' }}
            />
          ))}
        </div>
        {(state.over || state.paused) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 text-center font-mono">
            <p className="text-2xl font-bold">{state.over ? t.gameOver : t.paused}</p>
            <button
              onClick={() => act(state.over ? 'restart' : 'pause')}
              className="rounded border border-accent px-3 py-1 text-accent hover:bg-accent hover:text-black"
            >
              {state.over ? t.playAgain : t.resume}
            </button>
          </div>
        )}
      </div>

      <div className="flex w-full max-w-sm flex-col gap-3 font-mono text-sm sm:max-w-xs sm:gap-4">
        {/* Phones: one compact row under the controls. Desktop: label left, value right. */}
        <dl className="order-2 grid grid-cols-5 gap-1 rounded border border-line bg-panel p-2 text-center text-xs sm:order-none sm:grid-cols-1 sm:gap-2 sm:p-4 sm:text-left sm:text-sm">
          {(
            [
              [t.score, state.score],
              [t.best, best, 'text-accent'],
              [t.lines, state.lines],
              [t.level, level],
              [t.next, <PieceIcon key="next" piece={state.next as Piece} size={10} />]
            ] as const
          ).map(([label, value, tone]) => (
            <div key={label} className="flex flex-col items-center gap-0.5 sm:flex-row sm:justify-between">
              <dt className="truncate text-muted">{label}</dt>
              <dd className={tone}>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="hidden text-muted sm:block">
          {t.keys[0]}
          <br />
          {t.keys[1]}
        </p>
        <div className="order-1 grid grid-cols-5 gap-2 sm:hidden">
          {[
            ['left', '◀', t.moveLeft],
            ['rotate', '⟳', t.rotate],
            ['down', '▼', t.softDrop],
            ['right', '▶', t.moveRight],
            ['drop', '⤓', t.hardDrop]
          ].map(([type, label, name]) => (
            <button
              key={type}
              // Touch acts on press (and repeats while held); onClick only covers keyboard activation.
              onPointerDown={e => {
                e.preventDefault()
                press(type)
              }}
              onPointerUp={release}
              onPointerLeave={release}
              onPointerCancel={release}
              onClick={e => e.detail === 0 && act(type)}
              onContextMenu={e => e.preventDefault()}
              aria-label={name}
              className="h-14 touch-manipulation rounded border border-line bg-panel text-xl select-none active:bg-line"
            >
              {label}
            </button>
          ))}
        </div>
        <button onClick={() => act('pause')} className="order-3 text-muted underline-offset-4 hover:underline sm:hidden">
          {t.pause}
        </button>
      </div>
    </div>
  )
}
