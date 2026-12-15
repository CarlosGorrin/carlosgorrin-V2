// Demo dataset for the Radar prototype: fictional brands, hand-written numbers that tell one story
// (Inkline publishes comparison content and climbs while the leader slips).

export type ModelId = 'claude' | 'gpt' | 'perplexity'
export type BrandId = 'inkline' | 'notary' | 'pagefold' | 'quillbase'

export const MODELS: { id: ModelId; name: string }[] = [
  { id: 'claude', name: 'Claude' },
  { id: 'gpt', name: 'ChatGPT' },
  { id: 'perplexity', name: 'Perplexity' }
]

export const BRANDS: { id: BrandId; name: string; color: string; ours?: boolean }[] = [
  { id: 'inkline', name: 'Inkline', color: 'var(--color-accent)', ours: true },
  { id: 'notary', name: 'Notary', color: 'var(--color-chart-2)' },
  { id: 'pagefold', name: 'Pagefold', color: 'var(--color-chart-3)' },
  { id: 'quillbase', name: 'Quillbase', color: 'var(--color-chart-4)' }
]

// Monday of each measured week; labels are formatted per locale.
export const WEEKS = ['2026-11-03', '2026-11-10', '2026-11-17', '2026-11-24', '2026-12-01', '2026-12-08']

// % of answers that mention the brand, per model, per week.
export const VISIBILITY: Record<BrandId, Record<ModelId, number[]>> = {
  inkline: { claude: [22, 25, 31, 38, 44, 51], gpt: [18, 19, 24, 29, 33, 37], perplexity: [30, 34, 36, 42, 49, 56] },
  notary: { claude: [58, 57, 55, 54, 52, 50], gpt: [64, 63, 63, 61, 60, 58], perplexity: [52, 50, 49, 47, 45, 44] },
  pagefold: { claude: [35, 36, 34, 33, 35, 34], gpt: [40, 41, 39, 40, 38, 39], perplexity: [28, 29, 31, 30, 32, 31] },
  quillbase: { claude: [15, 14, 16, 15, 13, 14], gpt: [20, 21, 19, 18, 19, 17], perplexity: [12, 13, 12, 14, 13, 12] }
}

// Our average rank inside answers that mention us (1 = named first).
export const POSITION: Record<ModelId, number[]> = {
  claude: [4.1, 3.9, 3.4, 3.1, 2.8, 2.4],
  gpt: [5.2, 5.0, 4.6, 4.3, 4.0, 3.7],
  perplexity: [3.6, 3.3, 3.1, 2.7, 2.3, 2.0]
}

// Answers that cite a page on our own site.
export const CITATIONS: Record<ModelId, number[]> = {
  claude: [3, 4, 6, 9, 12, 15],
  gpt: [1, 2, 2, 4, 5, 7],
  perplexity: [8, 10, 13, 17, 22, 27]
}

export const SOURCES = [
  { domain: 'reddit.com', n: 142 },
  { domain: 'notary.app', n: 121 },
  { domain: 'youtube.com', n: 88 },
  { domain: 'inkline.app', n: 64, ours: true },
  { domain: 'producthunt.com', n: 51 },
  { domain: 'blog.pagefold.io', n: 37 }
]

// Question and answer text live in content/<locale>.json under radar.questions.
export type PromptId = 'remote' | 'cheaper' | 'students' | 'offline' | 'wiki'
export type Prompt = { id: PromptId; rank: Record<ModelId, number | null>; cites: string[] }

export const PROMPTS: Prompt[] = [
  { id: 'remote', rank: { claude: 2, gpt: 3, perplexity: 1 }, cites: ['reddit.com', 'inkline.app', 'notary.app'] },
  { id: 'cheaper', rank: { claude: 1, gpt: 1, perplexity: 1 }, cites: ['inkline.app', 'producthunt.com', 'reddit.com'] },
  { id: 'students', rank: { claude: 3, gpt: null, perplexity: 2 }, cites: ['youtube.com', 'notary.app'] },
  { id: 'offline', rank: { claude: null, gpt: null, perplexity: 4 }, cites: ['blog.pagefold.io', 'reddit.com'] },
  { id: 'wiki', rank: { claude: 4, gpt: 5, perplexity: 3 }, cites: ['notary.app', 'reddit.com', 'youtube.com'] }
]
