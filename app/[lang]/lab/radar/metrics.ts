import { BRANDS, CITATIONS, MODELS, POSITION, VISIBILITY, WEEKS, type BrandId, type ModelId } from './data'

export type Filter = ModelId | 'all'

export const LAST = WEEKS.length - 1
export const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const avg = (xs: number[]) => sum(xs) / xs.length

// One value per week: the chosen model's series, or all models folded together.
const byWeek = (pick: (m: ModelId) => number[], f: Filter, fold = avg) =>
  WEEKS.map((_, i) => (f === 'all' ? fold(MODELS.map(m => pick(m.id)[i])) : pick(f)[i]))

export const visibility = (b: BrandId, f: Filter) => byWeek(m => VISIBILITY[b][m], f)
export const position = (f: Filter) => byWeek(m => POSITION[m], f)
export const citations = (f: Filter) => byWeek(m => CITATIONS[m], f, sum)
export const share = (f: Filter) => {
  const all = BRANDS.map(b => visibility(b.id, f))
  return visibility('inkline', f).map((v, i) => (v / sum(all.map(s => s[i]))) * 100)
}

// Pushes labels down until each sits at least `gap` below the one above, so close lines stay readable.
export function spreadLabels(ys: { id: string; y: number }[], gap: number) {
  const sorted = [...ys].sort((a, b) => a.y - b.y)
  sorted.forEach((e, i) => {
    if (i && e.y - sorted[i - 1].y < gap) e.y = sorted[i - 1].y + gap
  })
  return Object.fromEntries(sorted.map(e => [e.id, e.y]))
}
