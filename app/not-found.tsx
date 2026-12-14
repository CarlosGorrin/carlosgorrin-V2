import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-5xl flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="text-5xl font-bold tracking-tight">GAME OVER</h1>
      <p className="text-muted">This page doesn&apos;t exist. It probably cleared a line.</p>
      <div className="flex gap-3 font-mono text-sm">
        <Link href="/" className="rounded border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-black">
          Continue?
        </Link>
        <Link href="/play" className="rounded border border-line px-4 py-2 hover:border-accent">
          Insert coin
        </Link>
      </div>
    </div>
  )
}
