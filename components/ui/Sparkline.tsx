export function Sparkline({ data, className = '' }: { data: number[]; className?: string }) {
  const lo = Math.min(...data),
    hi = Math.max(...data)
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${(i / (data.length - 1)) * 100},${28 - ((v - lo) / (hi - lo || 1)) * 24}`).join('')
  return (
    <svg aria-hidden viewBox="0 0 100 30" preserveAspectRatio="none" className={`wipe-in overflow-visible ${className}`}>
      <path d={d} fill="none" stroke="var(--color-accent)" strokeWidth="2" />
    </svg>
  )
}
