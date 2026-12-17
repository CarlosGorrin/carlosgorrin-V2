'use client'

import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState } from 'react'
import { Panel } from '@/components/ui/Panel'
import { Skeleton } from '@/components/ui/Skeleton'
import { EASE } from '@/components/ui/motion'
import { BRANDS, MODELS, type Prompt } from './data'
import type { RadarDict } from './format'
import { Rank } from './Prompts'

// shortcut: simulated run over stored answers; becomes a streamed call to an API route once keys are set.
export function AgentPanel({
  prompt,
  text,
  t,
  missing
}: {
  prompt: Prompt
  text: { q: string; answer: string }
  t: RadarDict['agent']
  missing: string
}) {
  const STREAM = t.steps.length // after the steps, the answer types itself out
  const DONE = STREAM + 1
  const [step, setStep] = useState(DONE)
  const [chars, setChars] = useState(text.answer.length)

  useEffect(() => {
    if (step < STREAM) {
      const timer = setTimeout(() => setStep(step + 1), 650)
      return () => clearTimeout(timer)
    }
    if (step === STREAM) {
      const timer = setInterval(
        () =>
          setChars(c => {
            if (c >= text.answer.length) {
              setStep(DONE)
              return c
            }
            return c + 3
          }),
        16
      )
      return () => clearInterval(timer)
    }
  }, [step, STREAM, DONE, text.answer.length])

  const run = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setStep(DONE)
    setChars(0)
    setStep(0)
  }
  const stop = () => {
    setChars(text.answer.length)
    setStep(DONE)
  }
  const busy = step < DONE

  return (
    <Panel
      id="agent"
      title={t.title}
      className="flex flex-col"
      action={
        <button
          type="button"
          onClick={busy ? stop : run}
          className="flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm transition-[color,border-color,scale] duration-150 hover:border-accent hover:text-accent active:scale-[.97]"
        >
          <span aria-hidden className={`size-1.5 rounded-full ${busy ? 'animate-pulse bg-accent' : 'bg-muted'}`} />
          {busy ? t.stop : t.run}
        </button>
      }
    >
      <m.div
        key={prompt.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="space-y-4"
      >
        <p className="text-lg leading-snug text-balance">“{text.q}”</p>

        <AnimatePresence initial={false}>
          {busy && (
            <m.ol
              className="space-y-1.5 overflow-hidden font-mono text-xs"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
            >
              {t.steps.map((s, i) => (
                <li
                  key={s}
                  className={`flex items-center gap-2 transition-colors duration-300 ${i < step ? 'text-muted' : i === step ? 'text-fg' : 'text-line'}`}
                >
                  <span aria-hidden className="grid size-3 place-items-center">
                    {i < step ? (
                      <m.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-accent">
                        ✓
                      </m.span>
                    ) : (
                      <span className={`size-1.5 rounded-full ${i === step ? 'animate-pulse bg-accent' : 'bg-line'}`} />
                    )}
                  </span>
                  {s}
                </li>
              ))}
            </m.ol>
          )}
        </AnimatePresence>
        <p className="sr-only" aria-live="polite">
          {busy ? (t.steps[step] ?? t.writing) : t.done}
        </p>

        {step < STREAM ? (
          <div aria-hidden className="space-y-2 pt-1">
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-11/12" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            <Highlight text={text.answer.slice(0, chars)} />
            {busy && <span aria-hidden className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-accent align-middle" />}
          </p>
        )}

        <dl className="grid grid-cols-3 gap-2 border-t border-line pt-4 text-center">
          {MODELS.map((model, i) => (
            <div key={model.id} className="space-y-1">
              <dt className="text-xs text-muted">{model.name}</dt>
              <dd className="grid h-7 place-items-center text-xl font-semibold">
                {busy ? (
                  <Skeleton className="h-6 w-10" />
                ) : (
                  <m.span
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3, ease: EASE, delay: i * 0.06 }}
                  >
                    <Rank n={prompt.rank[model.id]} missing={missing} />
                  </m.span>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <p className="font-mono text-xs text-muted">
          {t.sources}: {busy ? '…' : prompt.cites.join(' · ')}
        </p>
      </m.div>
    </Panel>
  )
}

const NAMES = new RegExp(`(${BRANDS.map(b => b.name).join('|')})`)

function Highlight({ text }: { text: string }) {
  return text.split(NAMES).map((part, i) => {
    const b = BRANDS.find(b => b.name === part)
    if (!b) return part
    return (
      <mark key={i} className={b.ours ? 'rounded-sm bg-accent/15 px-0.5 text-accent' : 'bg-transparent text-fg'}>
        {part}
      </mark>
    )
  })
}
