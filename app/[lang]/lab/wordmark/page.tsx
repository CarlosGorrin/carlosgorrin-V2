import BackLink from '@/components/BackLink'
import Replay from '@/components/Replay'
import StackName, { type Variant } from '@/components/StackName'
import { getDict, pageLocale } from '@/lib/i18n'
import { labMetadata } from '@/components/LabShell'

const VARIANTS: Variant[] = ['mono', 'grey', 'ghost', 'lean']
const CHOSEN: Variant = 'lean'

export const generateMetadata = ({ params }: PageProps<'/[lang]/lab/wordmark'>) =>
  labMetadata(params, d => ({ title: d.lab.items.wordmark.title, metaDescription: d.lab.wordmark.metaDescription }))

export default async function Wordmark({ params }: PageProps<'/[lang]/lab/wordmark'>) {
  const lang = await pageLocale(params)
  const t = getDict(lang).lab
  const w = t.wordmark
  return (
    <article className="mx-auto max-w-5xl space-y-20 px-4 py-12">
      <header className="space-y-10">
        <div className="space-y-3">
          <BackLink href={`/${lang}#lab-wordmark`} label={getDict(lang).nav.work} />
          <h1 className="text-4xl font-semibold">{t.items.wordmark.title}</h1>
          <p className="max-w-2xl text-base text-muted sm:text-lg">{w.intro}</p>
        </div>
        <p className="sr-only">Carlos Gorrin</p>
        <Replay label={w.replay}>
          <span className="hidden sm:block">
            <StackName variant={CHOSEN} lines="inline" />
          </span>
          <span className="sm:hidden">
            <StackName variant={CHOSEN} />
          </span>
        </Replay>
      </header>

      {w.sections.map((s, i) => (
        <section key={s.title} aria-labelledby={`s${i}`} className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
          <h2 id={`s${i}`} className="font-mono text-sm text-muted">
            {String(i + 1).padStart(2, '0')} · {s.title}
          </h2>
          <div className="max-w-2xl space-y-4 text-base leading-relaxed sm:text-lg">
            {s.text.map(p => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="variants" className="space-y-12">
        <div className="space-y-2">
          <h2 id="variants" className="text-2xl font-semibold">
            {w.variantsTitle}
          </h2>
          <p className="text-muted">{w.variantsNote}</p>
        </div>
        {VARIANTS.map(v => (
          <div key={v} className="space-y-6 border-t border-line pt-8">
            <div>
              <h3 className="flex items-center gap-3 text-lg">
                {w.variants[v].name}
                {v === CHOSEN && (
                  <span className="rounded-full border border-accent/50 px-2 py-0.5 font-mono text-xs text-accent">{w.chosen}</span>
                )}
              </h3>
              <p className="text-sm text-muted">{w.variants[v].note}</p>
            </div>
            <p className="sr-only">Carlos Gorrin</p>
            <Replay label={w.replay}>
              <StackName variant={v} />
            </Replay>
          </div>
        ))}
      </section>
    </article>
  )
}
