import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import { notFound } from 'next/navigation'
import Nav from '@/components/Nav'
import Terminal from '@/components/Terminal'
import { getDict, hasLocale, locales } from '@/lib/i18n'
import { getProjects, groups, links } from '@/lib/projects'
import '../globals.css'

const display = Space_Grotesk({ variable: '--font-display', subsets: ['latin'] })
const code = JetBrains_Mono({ variable: '--font-code', subsets: ['latin'] })

// Android shrinks the page when the keyboard opens, so the terminal's dvh height follows it.
export const viewport: Viewport = { interactiveWidget: 'resizes-content' }

export function generateStaticParams() {
  return locales.map(lang => ({ lang }))
}

export async function generateMetadata(props: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await props.params
  if (!hasLocale(lang)) return {}
  return {
    metadataBase: new URL('https://www.carlosgorrin.com'),
    title: { default: 'Carlos Gorrin', template: '%s · Carlos Gorrin' },
    description: getDict(lang).meta.description,
    authors: [{ name: 'Carlos Gorrin' }],
    alternates: { languages: Object.fromEntries(locales.map(l => [l, `/${l}`])) },
    openGraph: { siteName: 'Carlos Gorrin', type: 'website', images: '/images/carlos.jpg', locale: lang },
    twitter: { card: 'summary', creator: '@speedtetris' }
  }
}

async function Year() {
  'use cache'
  return new Date().getFullYear()
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${display.variable} ${code.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-panel focus:p-2">
          {t.nav.skip}
        </a>
        <Nav lang={lang} locales={locales} t={t.nav} />
        <main id="main" className="flex-1 overflow-x-clip pt-16">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-5xl px-4 pt-10 pb-16 text-center font-mono text-xs text-muted">
          © <Year /> Carlos Gorrin · {t.nav.footerHint} <kbd className="text-accent">~</kbd>
        </footer>
        <Terminal
          lang={lang}
          t={t.terminal}
          groups={groups.map(id => ({ id, title: t.groups[id] }))}
          projects={getProjects(lang).map(({ slug, group }) => ({ slug, group }))}
          stack={t.stack}
          links={links}
        />
      </body>
    </html>
  )
}
