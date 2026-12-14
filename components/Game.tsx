'use client'

import { useEffect, useReducer, useSyncExternalStore } from 'react'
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
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center">
      <div className="relative">
        <div
          className="grid gap-px rounded border-2 border-line bg-line/40 p-px"
          style={{ gridTemplateColumns: `repeat(${W}, var(--sq))`, '--sq': 'min(6vw, 3.4vh, 26px)' } as React.CSSProperties}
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

      <div className="flex w-full max-w-xs flex-col gap-4 font-mono text-sm">
        <dl className="grid grid-cols-2 gap-2 rounded border border-line bg-panel p-4">
          <dt className="text-muted">{t.score}</dt>
          <dd className="text-right">{state.score}</dd>
          <dt className="text-muted">{t.best}</dt>
          <dd className="text-right text-accent">{best}</dd>
          <dt className="text-muted">{t.lines}</dt>
          <dd className="text-right">{state.lines}</dd>
          <dt className="text-muted">{t.level}</dt>
          <dd className="text-right">{level}</dd>
          <dt className="text-muted">{t.next}</dt>
          <dd className="text-right">
            <PieceIcon piece={state.next as Piece} size={10} />
          </dd>
        </dl>
        <p className="hidden text-muted sm:block">
          {t.keys[0]}
          <br />
          {t.keys[1]}
        </p>
        <div className="grid grid-cols-5 gap-2 sm:hidden">
          {[
            ['left', '◀', t.moveLeft],
            ['rotate', '⟳', t.rotate],
            ['down', '▼', t.softDrop],
            ['right', '▶', t.moveRight],
            ['drop', '⤓', t.hardDrop]
          ].map(([type, label, name]) => (
            <button
              key={type}
              onClick={() => act(type)}
              aria-label={name}
              className="rounded border border-line bg-panel py-3 text-lg active:bg-line"
            >
              {label}
            </button>
          ))}
        </div>
        <button onClick={() => act('pause')} className="text-muted underline-offset-4 hover:underline sm:hidden">
          {t.pause}
        </button>
      </div>
    </div>
  )
}
