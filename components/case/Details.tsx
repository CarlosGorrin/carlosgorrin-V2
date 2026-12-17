import type { Dict } from '@/lib/i18n'
import type { Project } from '@/lib/projects'
import Prose from './Prose'

// "https://www.example.com/" reads better as "example.com".
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

export default function Details({ project: p, t }: { project: Project; t: Dict['work'] }) {
  const facts = [
    { label: t.role, value: p.role },
    { label: t.platform, value: p.platform },
    { label: t.stack, value: p.stack },
    {
      label: t.website,
      value: p.website && (
        <a href={p.website} target="_blank" rel="noreferrer" className="break-all text-accent hover:underline">
          {bare(p.website)} ↗
        </a>
      )
    }
  ].filter(f => f.value)

  return (
    <section className="reveal grid gap-8 md:grid-cols-[1fr_18rem]">
      <Prose text={p.body} />
      <dl className="space-y-4 border-l border-line pl-6 font-mono text-sm">
        {facts.map(f => (
          <div key={f.label}>
            <dt className="text-xs tracking-widest text-muted uppercase">{f.label}</dt>
            <dd className="leading-relaxed">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
