import type { Metadata } from 'next'
import Game from '@/components/Game'

export const metadata: Metadata = { title: 'Insert Coin', robots: { index: false } }

export default function Play() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-8 text-center font-mono text-sm tracking-[0.3em] text-accent uppercase">Beat Carlos&apos;s score</h1>
      <Game />
    </div>
  )
}
