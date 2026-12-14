'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { groups, links, projects, stack } from '@/lib/content'

const HELP = `commands:
  whoami          who is this
  ls              list projects
  open <name>     open a project, or: home, story, play
  stack           tech I work with
  contact         where to find me
  play            insert coin
  clear           clear the screen
  exit            close (or press Esc)`

const PAGES: Record<string, string> = { home: '/', story: '/story', play: '/play' }

export default function Terminal() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [lines, setLines] = useState<string[]>(['carlosgorrin.com shell. type "help" to start.'])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const endRef = useRef<HTMLDivElement>(null)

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

  useEffect(() => endRef.current?.scrollIntoView({ block: 'end' }), [lines])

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
        return out(HELP)
      case 'whoami':
        return out('Carlos Gonzalo Gorrin. Web Developer / Cybersecurity Analyst. Buenos Aires, AR.')
      case 'ls':
        return out(
          groups
            .map(g => `${g.title.toLowerCase()}/\n  ${projects.filter(p => p.group === g.id).map(p => p.slug).join('  ')}`)
            .join('\n')
        )
      case 'open':
      case 'cd': {
        if (PAGES[arg]) return go(PAGES[arg])
        if (projects.some(p => p.slug === arg)) return go(`/work/${arg}`)
        return out(`no such project: ${arg || '(none)'}. try "ls".`)
      }
      case 'stack':
        return out(`${stack.main}\n\nalso: ${stack.also}`)
      case 'contact':
        return out(links.map(l => `${l.label.padEnd(10)}${l.href}`).join('\n'))
      case 'play':
        return go('/play')
      case 'sudo':
        return out('nice try. this incident will be reported.')
      case 'clear':
        return setLines([])
      case 'exit':
        return setOpen(false)
      default:
        return out(`command not found: ${cmd}. type "help".`)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-4 z-40 rounded border border-line bg-panel px-2.5 py-1 font-mono text-sm text-muted hover:text-accent"
        aria-label="Open terminal"
      >
        ~
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Terminal"
          className="fixed inset-0 z-[60] flex items-end bg-black/60 p-4 backdrop-blur-sm sm:items-center sm:justify-center"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="flex h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-line bg-[#07070a] font-mono text-sm shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-line px-3 py-2 text-xs text-muted">
              <span>guest@carlosgorrin: ~</span>
              <button onClick={() => setOpen(false)} aria-label="Close terminal" className="hover:text-fg">
                esc
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 whitespace-pre-wrap text-accent" aria-live="polite">
              {lines.map((l, i) => (
                <div key={i} className={l.startsWith('$ ') ? 'text-fg' : undefined}>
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
                aria-label="Command"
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
