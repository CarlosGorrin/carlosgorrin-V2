'use client'

import { AnimatePresence, m, useReducedMotion } from 'motion/react'
import { EASE } from '@/components/ui/motion'
import { useEffect, useState, type ReactNode } from 'react'
import type { Locale } from '@/lib/i18n'
import { fill } from '@/lib/fill'
import type { AnatomyDict } from './Anatomy'
import { ANSWER, BRANDS, CITED, INTENTS, KEYWORDS, QUESTION, SOURCES, brandReport, type Source } from './data'

type P = { step: number; t: AnatomyDict; lang: Locale }

// Steps that share a scene morph in place (the question grows intents, the wall gets cut); new scenes cross-fade.
const SCENE = ['question', 'question', 'wall', 'wall', 'reading', 'answer', 'result']

export function Stage({ step, t, lang, onStep }: P & { onStep: (i: number) => void }) {
  const scene = SCENE[step]
  return (
    <div className="flex h-full flex-col">
      <nav aria-label={t.title} className="flex items-center justify-between gap-4 border-b border-(--an-ink) pb-2">
        <AnimatePresence mode="wait" initial={false}>
          <m.p
            key={step}
            className="an-mono truncate text-xs tracking-wider uppercase"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {String(step + 1).padStart(2, '0')} — {t.chapters[step].title}
          </m.p>
        </AnimatePresence>
        <ol className="flex shrink-0 gap-1">
          {t.chapters.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => onStep(i)}
                aria-current={i === step ? 'step' : undefined}
                aria-label={fill(t.goTo, { n: i + 1, title: c.title })}
                className="group grid h-6 w-5 place-items-center"
              >
                <span
                  className={`h-3 w-[3px] origin-bottom transition-all duration-300 ${i === step ? 'scale-y-150 bg-(--an-red)' : i < step ? 'bg-(--an-ink)' : 'bg-(--an-rule) group-hover:bg-(--an-muted)'}`}
                />
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="relative min-h-0 flex-1 overflow-hidden py-5 lg:py-8">
        <AnimatePresence mode="wait">
          <m.div
            key={scene}
            className="h-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            {scene === 'question' && <Question step={step} t={t} lang={lang} />}
            {scene === 'wall' && <Wall step={step} t={t} lang={lang} />}
            {scene === 'reading' && <Reading lang={lang} />}
            {scene === 'answer' && <Answer t={t} lang={lang} />}
            {scene === 'result' && <Result t={t} lang={lang} />}
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

function Question({ step, t, lang }: P) {
  const words = QUESTION[lang].split(' ')
  const read = step >= 1
  return (
    <div className="flex h-full flex-col justify-center">
      <m.p
        layout
        className={`an-serif leading-[1.02] tracking-[-0.01em] transition-[font-size] duration-500 ${read ? 'text-3xl sm:text-5xl' : 'text-4xl sm:text-6xl lg:text-7xl'}`}
      >
        {words.map((w, i) => (
          <span key={i}>
            <span
              className="an-mark"
              data-on={read && KEYWORDS[lang].includes(w.toLowerCase().replace(/^¿/, ''))}
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              {w}
            </span>{' '}
          </span>
        ))}
        {!read && (
          <m.span
            aria-hidden
            className="ml-1 inline-block h-[0.8em] w-[3px] translate-y-[0.1em] bg-(--an-red)"
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 1.1, repeat: Infinity }}
          />
        )}
      </m.p>
      <AnimatePresence>
        {read && (
          <m.ul
            className="mt-8 flex flex-wrap gap-2"
            initial="hide"
            animate="show"
            exit="hide"
            variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } }, hide: {} }}
          >
            {INTENTS.map(intent => (
              <m.li
                key={intent.label.en}
                variants={{ hide: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.4, ease: EASE }}
                className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm sm:text-base ${intent.implicit ? 'border border-dashed border-(--an-red) text-(--an-red-text)' : 'border border-(--an-ink)'}`}
              >
                {intent.label[lang]}
                {intent.implicit && <span className="an-mono text-[0.65rem] tracking-wider uppercase opacity-80">{t.implicit}</span>}
              </m.li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function Wall({ step, t, lang }: P) {
  const cut = step >= 3
  return (
    <div className="flex h-full flex-col">
      <p className="an-mono mb-4 text-xs tracking-wider text-(--an-muted) uppercase" aria-live="polite">
        {cut ? fill(t.survive, { n: CITED.length, total: SOURCES.length }) : `${SOURCES.length} ${t.sources}`}
      </p>
      <ul className="grid min-h-0 flex-1 auto-rows-fr grid-cols-3 gap-1.5 px-1.5 sm:grid-cols-4 sm:gap-2">
        {SOURCES.map((src, i) => {
          const n = CITED.indexOf(src) + 1
          const dropped = cut && !n
          return (
            <m.li
              key={src.domain + src.title.en}
              title={src.reason ? t.reasons[src.reason] : undefined}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: dropped ? 0.28 : 1, y: 0, scale: cut && n ? 1.04 : 1 }}
              transition={{ duration: 0.5, ease: EASE, delay: cut ? (n ? 0.4 : (i % 7) * 0.04) : i * 0.03 }}
              className={`relative flex min-h-0 flex-col justify-between overflow-hidden border p-2 sm:p-2.5 ${cut && n ? 'z-10 border-(--an-red) bg-(--an-card) shadow-[0_10px_30px_-14px_rgb(80_40_20/0.45)]' : 'border-(--an-rule) bg-(--an-card)/60'}`}
            >
              <p className={`an-mono shrink-0 truncate text-[0.6rem] text-(--an-muted) sm:text-[0.68rem] ${cut && n ? 'pr-6' : ''}`}>
                {src.domain}
              </p>
              <p
                className={`hidden shrink-0 truncate text-sm leading-tight sm:block ${dropped ? 'line-through decoration-(--an-red)' : ''}`}
              >
                {src.title[lang]}
              </p>
              {dropped && src.reason && (
                <m.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 + (i % 7) * 0.04 }}
                  className="an-mono shrink-0 text-[0.55rem] tracking-wider text-(--an-red-text) uppercase sm:text-[0.62rem]"
                >
                  {t.reasons[src.reason]}
                </m.span>
              )}
              {cut && n > 0 && <span className="an-mono absolute top-1.5 right-2 text-xs text-(--an-red-text)">[{n}]</span>}
            </m.li>
          )
        })}
      </ul>
    </div>
  )
}

/** The excerpt with the part the answer uses wrapped in a highlighter stroke. */
function Excerpt({ src, lang, on, delay = 0 }: { src: Source; lang: Locale; on: boolean; delay?: number }) {
  const text = src.excerpt![lang]
  const mark = src.mark![lang]
  const at = text.indexOf(mark)
  return (
    <>
      {text.slice(0, at)}
      <span className="an-mark" data-on={on} style={{ transitionDelay: `${delay}ms` }}>
        {mark}
      </span>
      {text.slice(at + mark.length)}
    </>
  )
}

function Reading({ lang }: { lang: Locale }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setOn(true), 250)
    return () => clearTimeout(id)
  }, [])
  return (
    <ol className="flex h-full flex-col justify-center gap-4 sm:gap-6">
      {CITED.map((src, i) => (
        <m.li
          key={src.domain}
          className="grid grid-cols-[2rem_1fr] gap-2 sm:grid-cols-[2.5rem_1fr]"
          initial={{ opacity: 0, x: -14 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: EASE, delay: i * 0.08 }}
        >
          <span className="an-mono pt-1 text-xs text-(--an-red-text)">[{i + 1}]</span>
          <div>
            <p className="an-mono text-[0.68rem] text-(--an-muted)">{src.domain}</p>
            <p className="text-sm leading-snug sm:text-lg">
              “<Excerpt src={src} lang={lang} on={on} delay={i * 220} />”
            </p>
          </div>
        </m.li>
      ))}
    </ol>
  )
}

function Answer({ t, lang }: { t: AnatomyDict; lang: Locale }) {
  const runs = ANSWER[lang].map(r => ({ ...r, words: r.text.split(/(?<=\s)/) }))
  const total = runs.reduce((n, r) => n + r.words.length, 0)
  const [streamed, setStreamed] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  // Stream it in word by word, like the real thing; reduced motion gets it whole.
  const shown = useReducedMotion() ? total : streamed
  useEffect(() => {
    const id = setInterval(() => setStreamed(n => (n >= total ? n : n + 1)), 45)
    return () => clearInterval(id)
  }, [total])
  const starts = runs.map((_, i) => runs.slice(0, i).reduce((n, r) => n + r.words.length, 0))
  const bold = (w: string): ReactNode => (BRANDS.some(b => w.startsWith(b)) ? <strong className="font-semibold">{w}</strong> : w)
  const src = hover ? CITED[hover - 1] : null
  return (
    <div className="flex h-full flex-col">
      <p className="an-mono mb-4 text-xs tracking-wider text-(--an-muted) uppercase">{t.answerLabel}</p>
      <p className="an-serif text-[1.35rem] leading-snug sm:text-[2rem] sm:leading-[1.18]" aria-live="off">
        {runs.map((r, i) => {
          const visible = r.words.slice(0, Math.max(0, shown - starts[i]))
          const done = visible.length === r.words.length
          return (
            <span key={i}>
              {(done ? visible.slice(0, -1) : visible).map((w, j) => (
                <span key={j}>{bold(w)}</span>
              ))}
              {/* The last word and its citations never split across lines. */}
              {done && (
                <span className="whitespace-nowrap">
                  {bold(visible[visible.length - 1])}
                  {r.cite?.map(n => (
                    <m.button
                      key={n}
                      type="button"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(n)}
                      onBlur={() => setHover(null)}
                      onClick={() => setHover(n)}
                      aria-label={fill(t.citeLabel, { n })}
                      className={`an-mono mx-0.5 inline-grid h-5 min-w-5 -translate-y-2 place-items-center rounded-full px-1 align-baseline text-[0.65rem] transition-colors ${hover === n ? 'bg-(--an-red) text-white' : 'bg-(--an-ink) text-(--an-paper) hover:bg-(--an-red)'}`}
                    >
                      {n}
                    </m.button>
                  ))}
                </span>
              )}
            </span>
          )
        })}
        {shown < total && <span aria-hidden className="ml-0.5 inline-block h-[0.8em] w-[2px] translate-y-[0.1em] bg-(--an-red)" />}
      </p>
      {/* On phones the source card floats over the end of the answer; there is no room below it. */}
      <div className="absolute inset-x-0 bottom-3 lg:static lg:mt-auto lg:min-h-24 lg:pt-4">
        <AnimatePresence mode="wait">
          {src && (
            <m.figure
              key={src.domain}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.25, ease: EASE }}
              className="border-l-2 border-(--an-red) bg-(--an-card) py-3 pr-4 pl-4 shadow-[0_12px_30px_-12px_rgb(80_40_20/0.35)] lg:shadow-none"
            >
              <figcaption className="an-mono text-[0.68rem] text-(--an-muted)">
                [{hover}] {src.domain} · {src.title[lang]}
              </figcaption>
              <blockquote className="mt-1 text-sm leading-snug sm:text-base">
                “<Excerpt src={src} lang={lang} on />”
              </blockquote>
            </m.figure>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function Result({ t, lang }: { t: AnatomyDict; lang: Locale }) {
  const rows = brandReport(lang).sort((a, b) => (a.position || 99) - (b.position || 99))
  const missing = rows.filter(r => !r.position).sort((a, b) => b.found - a.found)[0]
  return (
    <div className="flex h-full flex-col">
      <table className="w-full text-left">
        <thead className="an-mono text-[0.62rem] tracking-wider text-(--an-muted) uppercase sm:text-xs">
          <tr className="border-b border-(--an-ink)">
            <th className="pb-2 font-normal">{t.table.brand}</th>
            <th className="pb-2 font-normal">{t.table.found}</th>
            <th className="hidden pb-2 font-normal sm:table-cell">{t.table.cited}</th>
            <th className="pb-2 text-right font-normal">{t.table.position}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <m.tr
              key={r.brand}
              className="border-b border-(--an-rule)"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: i * 0.1 }}
            >
              <td className={`an-serif py-2.5 text-2xl sm:py-3.5 sm:text-3xl ${r.position ? '' : 'text-(--an-muted)'}`}>{r.brand}</td>
              <td className="py-2">
                {/* One tick per source that mentions it; red ticks survived the cut. */}
                <span className="flex flex-wrap gap-[3px]" aria-label={`${r.found}`}>
                  {Array.from({ length: r.found }, (_, k) => (
                    <m.span
                      key={k}
                      className={`h-3.5 w-[3px] ${k < r.cited ? 'bg-(--an-red)' : 'bg-(--an-ink)/70'}`}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 + k * 0.04 }}
                    />
                  ))}
                </span>
              </td>
              <td className="an-mono hidden py-2 text-sm sm:table-cell">{r.cited}</td>
              <td className="py-2 text-right">
                {r.position ? (
                  <span className="an-serif text-3xl text-(--an-red-text) sm:text-4xl">{r.position}º</span>
                ) : (
                  <span className="an-mono text-[0.65rem] tracking-wider text-(--an-muted) uppercase sm:text-xs">{t.notNamed}</span>
                )}
              </td>
            </m.tr>
          ))}
        </tbody>
      </table>
      {missing && (
        <m.p
          className="mt-auto pt-4 text-sm leading-snug italic sm:pt-6 sm:text-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
        >
          {fill(t.insight, { brand: missing.brand, found: missing.found })}
        </m.p>
      )}
    </div>
  )
}
