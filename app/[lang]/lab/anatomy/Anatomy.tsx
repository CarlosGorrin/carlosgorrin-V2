'use client'

import { LazyMotion, MotionConfig, domMax } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { Dict, Locale } from '@/lib/i18n'
import { Stage } from './Stage'

export type AnatomyDict = Dict['anatomy']

export default function Anatomy({ t, lang }: { t: AnatomyDict; lang: Locale }) {
  const [step, setStep] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])

  // The chapter crossing the reading line is the one the stage shows. On phones the stage takes the top half,
  // so the reading line sits lower.
  useEffect(() => {
    const phone = matchMedia('(max-width: 1023px)').matches
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: phone ? '-72% 0px -20% 0px' : '-48% 0px -48% 0px' }
    )
    refs.current.forEach(el => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const goTo = (i: number) => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <section className="mx-auto grid max-w-7xl grid-cols-1 px-5 pb-24 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-x-16">
          <div className="sticky top-12 z-10 -mx-5 h-[58dvh] border-b border-(--an-rule) bg-(--an-paper) px-5 pt-4 lg:top-24 lg:col-start-2 lg:row-start-1 lg:mx-0 lg:h-[calc(100dvh-8rem)] lg:self-start lg:border-none lg:bg-transparent lg:p-0">
            <Stage step={step} t={t} lang={lang} onStep={goTo} />
          </div>
          <div className="lg:col-start-1 lg:row-start-1">
            {t.chapters.map((c, i) => (
              <article
                key={c.title}
                ref={el => {
                  refs.current[i] = el
                }}
                data-step={i}
                className={`flex min-h-[62dvh] flex-col justify-center py-12 transition-opacity duration-500 lg:min-h-[92dvh] ${step === i ? '' : 'opacity-30'}`}
              >
                <p className="an-mono text-xs tracking-wider text-(--an-red-text)">
                  {String(i + 1).padStart(2, '0')} / {String(t.chapters.length).padStart(2, '0')}
                </p>
                <h2 className="an-serif mt-3 text-4xl leading-none sm:text-5xl">{c.title}</h2>
                <p className="mt-5 text-lg leading-relaxed sm:text-xl">{c.text}</p>
              </article>
            ))}
            <div aria-hidden className="h-[20dvh]" />
          </div>
        </section>
      </LazyMotion>
    </MotionConfig>
  )
}
