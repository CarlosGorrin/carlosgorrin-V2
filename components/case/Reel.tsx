import Image from 'next/image'
import type { Dict } from '@/lib/i18n'
import type { Img, Project } from '@/lib/projects'

export const pad = (n: number) => String(n).padStart(2, '0')

function Shot({ img, alt, sizes }: { img: Img; alt: string; sizes: string }) {
  return (
    <Image
      src={img.src}
      width={img.w}
      height={img.h}
      alt={alt}
      sizes={sizes}
      className="h-auto w-full rounded border border-line bg-panel"
    />
  )
}

// The screenshots, numbered like film frames; a pair is two phone shots side by side.
export default function Reel({ project: p, t }: { project: Project; t: Dict['work'] }) {
  return (
    <section aria-label={t.screenshots} className="space-y-10">
      {p.reel.map((frame, n) => (
        <figure key={n} className="reveal">
          {Array.isArray(frame) ? (
            <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4">
              {frame.map(img => (
                <Shot key={img.src} img={img} alt={`${p.title} ${t.onMobile}`} sizes="(min-width: 672px) 336px, 50vw" />
              ))}
            </div>
          ) : (
            <Shot img={frame} alt={`${p.title} ${t.screenshot}`} sizes="(min-width: 1024px) 992px, 100vw" />
          )}
          <figcaption className="mt-2 font-mono text-xs text-muted">
            {t.frame} {pad(n + 1)}
          </figcaption>
        </figure>
      ))}
    </section>
  )
}
