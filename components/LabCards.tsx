import { labItems, type Dict, type Locale } from '@/lib/content'
import Card, { cardGrid } from './Card'

// Same card as the work board, so Lab reads as part of the same system.
export default function LabCards({ lang, t }: { lang: Locale; t: Dict['lab'] }) {
  return (
    <ul className={cardGrid}>
      {labItems.map(item => {
        const c = t.items[item.id]
        return (
          <Card
            key={item.id}
            id={`lab-${item.id}`}
            href={`/${lang}${item.path}`}
            image={`/images/lab/${item.id}_preview.png`}
            piece={item.piece}
            title={c.title}
            meta={c.tags}
            summary={c.summary}
          />
        )
      })}
    </ul>
  )
}
