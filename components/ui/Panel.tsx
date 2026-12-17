import type { ReactNode } from 'react'

export const labelClass = 'font-mono text-xs uppercase tracking-wider text-muted'

export function Panel({
  id,
  title,
  action,
  className = '',
  children
}: {
  id: string
  title: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className={`rounded-panel border border-line bg-panel p-5 ${className}`}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        <h2 id={id} className={labelClass}>
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}
