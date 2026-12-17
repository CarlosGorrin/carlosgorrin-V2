'use client'

import { m } from 'motion/react'
import { useId } from 'react'
import { SPRING } from './motion'

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange
}: {
  label: string
  options: { id: T; name: string }[]
  value: T
  onChange: (value: T) => void
}) {
  const indicator = useId()
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-lg border border-line bg-panel p-1">
      {options.map(o => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className="relative rounded-md px-2.5 py-1.5 text-sm text-muted transition-[color,scale] duration-150 hover:text-fg active:scale-[.97] aria-pressed:text-fg min-[400px]:px-3"
        >
          {o.id === value && (
            <m.span layoutId={indicator} aria-hidden className="absolute inset-0 rounded-md bg-line" transition={SPRING} />
          )}
          <span className="relative">{o.name}</span>
        </button>
      ))}
    </div>
  )
}
