'use client'
import { useState } from 'react'

// Remounts its children so their CSS animations play again.
export default function Replay({ children, label }: { children: React.ReactNode; label: string }) {
  const [n, setN] = useState(0)
  return (
    <div className="flex flex-col items-start gap-6">
      <div key={n}>{children}</div>
      <button
        type="button"
        onClick={() => setN(n + 1)}
        className="rounded border border-line px-3 py-1 font-mono text-xs text-muted hover:text-fg focus-visible:outline-fg"
      >
        {label}
      </button>
    </div>
  )
}
