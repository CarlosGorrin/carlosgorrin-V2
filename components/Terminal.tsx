'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import type { Dict, Locale } from '@/lib/i18n'
import type { Project } from '@/lib/projects'
import { fill } from '@/lib/fill'

type Props = {
  lang: Locale
  t: Dict['terminal']
  groups: { id: string; title: string }[]
  projects: Pick<Project, 'slug' | 'group'>[]
  stack: Dict['stack']
  links: { label: string; href: string }[]
}

export default function Terminal({ lang, t, groups, projects, stack, links }: Props) {
  const PAGES: Record<string, string> = { home: `/${lang}`, about: `/${lang}/about`, play: `/${lang}/play` }
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<string[]>([t.welcome])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)
  // iOS keeps fixed overlays full height under the keyboard; size the overlay to what is actually visible.
  const [visible, setVisible] = useState<{ top: number; height: number } | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t.closest('input, textarea, [contenteditable="true"]') && t !== inputRef.current
      if ((e.key === '`' || e.key === '~') && !typing) {
        e.preventDefault()
        setOpen(o => !o)
      } else if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    const vv = window.visualViewport
    if (!open || !vv) return
    const fit = () => setVisible({ top: vv.offsetTop, height: vv.height })
    fit()
    vv.addEventListener('resize', fit)
    vv.addEventListener('scroll', fit)
    return () => {
      vv.removeEventListener('resize', fit)
      vv.removeEventListener('scroll', fit)
    }
  }, [open])

  // Braces matter: newer browsers return a Promise from scrollIntoView, which React would treat as a cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [lines])

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  const run = (raw: string) => {
    const [cmd = '', arg = ''] = raw.trim().toLowerCase().split(/\s+/)
    const out = (text: string) => setLines(l => [...l, `$ ${raw}`, text])

    switch (cmd) {
      case '':
        return
      case 'help':
        return out(t.help)
      case 'whoami':
        return out(t.whoami)
      case 'ls':
        return out(
          groups
            .map(
              g =>
                `${g.title.toLowerCase()}/\n  ${projects
                  .filter(p => p.group === g.id)
                  .map(p => p.slug)
                  .join('  ')}`
            )
            .join('\n')
        )
      case 'open':
      case 'cd': {
        if (PAGES[arg]) return go(PAGES[arg])
        if (projects.some(p => p.slug === arg)) return go(`/${lang}/work/${arg}`)
        return out(fill(t.noProject, { arg: arg || t.none }))
      }
      case 'stack':
        return out(`${stack.lead}\n${stack.main}\n\n${t.also}: ${stack.also}`)
      case 'contact':
        return out(links.map(l => `${l.label.padEnd(10)}${l.href}`).join('\n'))
      case 'play':
        return go(PAGES.play)
      case 'sudo':
        return out(t.sudo)
      case 'clear':
        return setLines([])
      case 'exit':
        return setOpen(false)
      default:
        return out(fill(t.notFound, { cmd }))
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-40 rounded border border-line bg-panel px-2.5 py-1 font-mono text-sm text-muted hover:text-accent"
        aria-label={t.open}
      >
        ~
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t.label}
          className="fixed inset-x-0 top-0 z-[60] flex h-dvh items-end bg-black/60 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
          style={visible ? { top: visible.top, height: visible.height } : undefined}
          onClick={() => setOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="flex h-[60dvh] max-h-full w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-line bg-[#07070a] font-mono text-sm shadow-2xl sm:h-[70dvh]"
          >
            <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs text-muted">
              <span>guest@carlosgorrin: ~</span>
              <button onClick={() => setOpen(false)} aria-label={t.close} className="hover:text-fg">
                esc
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 whitespace-pre-wrap text-accent" aria-live="polite">
              {lines.map((l, i) => (
                <div key={i} className={l.startsWith('$') ? 'text-fg' : undefined}>
                  {l}
                </div>
              ))}
              <div ref={endRef} />
            </div>
            <form
              className="flex gap-2 border-t border-line px-3 py-2"
              onSubmit={e => {
                e.preventDefault()
                run(input)
                setInput('')
              }}
            >
              <span className="text-accent" aria-hidden>
                $
              </span>
              <input
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value.replace(/[`~]/g, ''))}
                aria-label={t.command}
                autoCapitalize="off"
                autoComplete="off"
                spellCheck={false}
                className="flex-1 bg-transparent text-fg outline-none"
              />
            </form>
          </div>
        </div>
      )}
    </>
  )
}
