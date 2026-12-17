export function Delta({
  value,
  digits = 0,
  unit = '',
  lowerIsBetter = false,
  locale = 'en'
}: {
  value: number
  digits?: number
  unit?: string
  lowerIsBetter?: boolean
  locale?: string
}) {
  const shown = Number(value.toFixed(digits))
  const good = lowerIsBetter ? shown < 0 : shown > 0
  const tone = shown === 0 ? 'text-muted' : good ? 'text-accent' : 'text-negative'
  const text = new Intl.NumberFormat(locale, {
    signDisplay: 'exceptZero',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(shown)
  return (
    <span className={`tabular-nums ${tone}`}>
      <span aria-hidden>{shown > 0 ? '↑ ' : shown < 0 ? '↓ ' : ''}</span>
      {text}
      {unit}
    </span>
  )
}
