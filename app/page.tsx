import Image from 'next/image'
import BlockName from '@/components/BlockName'
import WorkBoard from '@/components/WorkBoard'
import { intro, links, stack } from '@/lib/content'

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl space-y-24 px-4">
      <section className="flex min-h-[80dvh] flex-col justify-center gap-8 py-12">
        <p className="font-mono text-sm text-accent">Hello, I&apos;m a developer based in Buenos Aires!</p>
        <BlockName />
        <div className="flex items-center gap-4">
          <Image
            src="/images/carlos.jpg"
            alt="Carlos Gorrin"
            width={64}
            height={64}
            className="rounded-md border-2 border-line"
          />
          <p className="text-lg text-muted sm:text-xl">
            Web Developer <span className="text-line">/</span> Cybersecurity Analyst
          </p>
        </div>
      </section>

      <section aria-labelledby="intro" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="intro" className="font-mono text-sm text-muted">
          01 · Intro
        </h2>
        <div className="space-y-4 text-lg leading-relaxed">
          {intro.map(p => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="scroll-mt-20">
        <h2 id="work-title" className="mb-8 font-mono text-sm text-muted">
          02 · The Board
        </h2>
        <WorkBoard />
      </section>

      <section aria-labelledby="stack" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="stack" className="font-mono text-sm text-muted">
          03 · Stack
        </h2>
        <div className="space-y-4 leading-relaxed">
          <p className="text-lg">{stack.main}.</p>
          <p className="text-muted">Also worked with {stack.also}.</p>
        </div>
      </section>

      <section aria-labelledby="online" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="online" className="font-mono text-sm text-muted">
          04 · Online
        </h2>
        <ul className="flex flex-wrap gap-3">
          {links.map(l => (
            <li key={l.href}>
              <a
                href={l.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex gap-2 rounded border border-line px-4 py-2 transition hover:border-accent hover:text-accent"
              >
                <span className="text-muted">{l.label}</span> {l.handle}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
