import type { Metadata } from 'next'
import { JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import Nav from '@/components/Nav'
import Terminal from '@/components/Terminal'
import './globals.css'

const display = Space_Grotesk({ variable: '--font-display', subsets: ['latin'] })
const code = JetBrains_Mono({ variable: '--font-code', subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://www.carlosgorrin.com'),
  title: { default: 'Carlos Gorrin', template: '%s · Carlos Gorrin' },
  description: 'Carlos Gonzalo Gorrin: web developer and cybersecurity analyst based in Buenos Aires.',
  authors: [{ name: 'Carlos Gonzalo Gorrin' }],
  openGraph: { siteName: 'Carlos Gorrin', type: 'website', images: '/images/carlos.jpg' },
  twitter: { card: 'summary', creator: '@speedtetris' }
}

async function Year() {
  'use cache'
  return new Date().getFullYear()
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${code.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-panel focus:p-2">
          Skip to content
        </a>
        <Nav />
        <main id="main" className="flex-1 pt-16">
          {children}
        </main>
        <footer className="mx-auto w-full max-w-5xl px-4 pt-10 pb-16 text-center font-mono text-xs text-muted">
          © <Year /> Carlos Gonzalo Gorrin · psst: press <kbd className="text-accent">~</kbd>
        </footer>
        <Terminal />
      </body>
    </html>
  )
}
