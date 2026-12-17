import type { Project } from '@/lib/projects'
import Card, { cardGrid } from './Card'

type Props = {
  lang: string
  groups: { id: string; title: string }[]
  projects: Pick<Project, 'slug' | 'title' | 'group' | 'piece' | 'year' | 'summary'>[]
}

export default function WorkBoard({ lang, groups, projects }: Props) {
  return (
    <div className="space-y-12">
      {groups.map(g => (
        <section key={g.id} aria-labelledby={`group-${g.id}`}>
          <h3 id={`group-${g.id}`} className="mb-4 font-mono text-sm text-fg">
            {g.title}
          </h3>
          <ul className={cardGrid}>
            {projects
              .filter(p => p.group === g.id)
              .map(p => (
                <Card
                  key={p.slug}
                  id={`work-${p.slug}`}
                  href={`/${lang}/work/${p.slug}`}
                  image={`/images/work/${p.slug}_preview.png`}
                  piece={p.piece}
                  title={p.title}
                  meta={p.year}
                  summary={p.summary}
                />
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
