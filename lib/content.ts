import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import en from '@/content/en.json'
import es from '@/content/es.json'
import { compilations, locales, type Locale } from './site'

export { locales, type Locale }

// All copy lives in content/<locale>.json; this file holds what doesn't change between languages.
export type Dict = typeof en
const dicts: Record<Locale, Dict> = { en, es }
export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l)
export const getDict = (l: Locale): Dict => dicts[l]

// For pages under /[lang]: the validated locale, or a 404.
export async function pageLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return lang
}

// Lab pages are titled "<experiment> · Lab" in the reader's language.
export async function labMetadata(params: Promise<{ lang: string }>, pick: (d: Dict) => { title: string; metaDescription: string }): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const d = getDict(lang)
  const t = pick(d)
  return { title: `${t.title} · ${d.groups.lab}`, description: t.metaDescription }
}

export type Piece = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L'
export type Img = { src: string; w: number; h: number }
// A frame is one wide shot, or a pair of mobile shots shown side by side.
export type Frame = Img | [Img, Img]

type ProjectBase = {
  slug: string
  title: string
  group: 'jobs' | 'solo' | 'old'
  piece: Piece
  website?: string
  platform?: string
  stack?: string
  reel: Frame[]
  parts?: string[] // a compilation card: these projects are shown together on its page
}
export type Project = ProjectBase & {
  year: string
  summary: string
  body: string[]
  role?: string
  case?: { title: string; text: string[] }[] // a full case study, shown between the intro and the screenshots
}

const img = (name: string, w: number, h: number): Img => ({ src: `/images/work/${name}.png`, w, h })

// 'old' projects aren't on the board; they live inside the 'beginnings' compilation.
export const groups = [
  { id: 'jobs' },
  { id: 'solo' }
] as const

// Lab items: copy lives in content/<locale>.json under lab.items; the preview is /images/lab/<id>_preview.png.
export const labItems: { id: keyof Dict['lab']['items']; path: string; piece: Piece }[] = [
  { id: 'anatomy', path: '/lab/anatomy', piece: 'Z' },
  { id: 'radar', path: '/lab/radar', piece: 'J' },
  { id: 'pitstop', path: '/lab/pitstop', piece: 'T' },
  { id: 'wordmark', path: '/lab/wordmark', piece: 'L' },
  { id: 'play', path: '/play', piece: 'I' }
]

export const getProjects = (l: Locale): Project[] =>
  base.map(p => ({ ...p, ...getDict(l).projects[p.slug as keyof Dict['projects']] }))

// What the board, the scene counter and prev/next walk through.
export const getBoardProjects = (l: Locale) => getProjects(l).filter(p => p.group !== 'old')

const base: ProjectBase[] = [
  {
    slug: 'betsson',
    title: 'Betsson Group',
    group: 'jobs',
    piece: 'O',
    website: 'https://www.betssongroup.com/',
    stack: 'Angular, React, Stencil, Ember (legacy)',
    platform: 'Web, iOS, Android',
    reel: [img('betsson_01', 1337, 966), img('betsson_02', 927, 923)]
  },
  {
    slug: 'homebanking',
    title: 'HomeBanking',
    group: 'jobs',
    piece: 'T',
    website: 'https://hb.hipotecario.com.ar/hb/',
    platform: 'Web',
    stack: 'Angular, TypeScript, JavaScript, RxJS, HTML, CSS, SCSS, Material, REST APIs, Bootstrap, Java, Spring Boot',
    reel: [
      img('homebanking_01', 2880, 1578),
      img('homebanking_06', 1524, 873),
      img('homebanking_04', 1525, 875),
      img('homebanking_07', 1539, 875),
      img('homebanking_02', 1523, 874),
      img('homebanking_03', 1540, 874)
    ]
  },
  {
    slug: 'dpo',
    title: 'DPO Energy',
    group: 'jobs',
    piece: 'S',
    website: 'https://dpoenergy.com/',
    platform: 'Web',
    stack: 'Angular, TypeScript, JavaScript, RxJS, HTML, CSS, SCSS, Material, REST APIs, Bootstrap, Spring Boot',
    reel: [
      img('dpo_01', 2855, 1532),
      img('dpo_02', 2350, 1570),
      img('dpo_03', 2854, 1398),
      img('dpo_04', 1875, 1574),
      img('dpo_05', 1981, 1576)
    ]
  },
  {
    slug: 'lenovo',
    title: 'Lenovo',
    group: 'jobs',
    piece: 'I',
    website: 'https://www.lenovo.com/us/en/',
    stack: 'React, JavaScript, HTML, CSS, Hybris, Tealium, Blue Triangle, Adobe Test & Target',
    reel: [
      img('lenovo_01', 2848, 1589),
      img('lenovo_02', 2848, 1577),
      img('lenovo_03', 2843, 1405),
      img('lenovo_04', 2836, 1385)
    ]
  },
  {
    slug: 'ford',
    title: 'Ford',
    group: 'jobs',
    piece: 'J',
    website: 'https://www.ford.com/',
    platform: 'Web',
    stack: 'JavaScript, CSS3, XML, Freemarker, AEM, Java',
    reel: [
      img('ford_01', 2848, 1572),
      img('ford_02', 2839, 1565),
      [img('ford_03', 796, 1579), img('ford_04', 792, 1573)],
      img('ford_05', 2870, 1569)
    ]
  },
  {
    slug: 'lincoln',
    title: 'The Lincoln Motor Company',
    group: 'jobs',
    piece: 'L',
    website: 'https://www.lincoln.com/',
    platform: 'Web',
    stack: 'JavaScript, CSS3, XML, Freemarker, AEM, Java',
    reel: [
      img('lincoln_01', 2851, 1565),
      [img('lincoln_02', 796, 1576), img('lincoln_03', 797, 1577)],
      img('lincoln_05', 2847, 1572),
      img('lincoln_04', 2846, 1575)
    ]
  },
  {
    slug: 'v2',
    title: 'carlosgorrin.com v2',
    group: 'solo',
    piece: 'J',
    website: 'https://github.com/CarlosGorrin/carlosgorrin-V2',
    platform: 'Web',
    stack: 'Next.js, React, Chakra UI, Framer Motion, JavaScript',
    reel: [img('v2_01', 2880, 2000), img('v2_02', 2880, 2000), [img('v2_03', 780, 1688), img('v2_04', 780, 1688)]]
  },
  {
    slug: 'sklz',
    title: 'SKLZ',
    group: 'solo',
    piece: 'Z',
    website: 'https://sklz.com/',
    platform: 'Web',
    stack: 'HTML, CSS, SCSS, JavaScript, jQuery, Bootstrap, Webpack, Sitecore, .NET',
    reel: [
      img('sklz_02', 2843, 1584),
      img('sklz_03', 2848, 1574),
      img('sklz_04', 2851, 1580),
      img('sklz_05', 2849, 1574)
    ]
  },
  {
    slug: 'dabliu',
    title: 'Dabliu',
    group: 'solo',
    piece: 'O',
    website: 'https://carlosgorrin.github.io/Dabliu/',
    platform: 'Web',
    stack: 'HTML, CSS, Sass, JavaScript, Bootstrap',
    reel: [
      img('dabliu_01', 2849, 1580),
      [img('dabliu_03', 798, 1578), img('dabliu_04', 795, 1576)],
      img('dabliu_02', 2853, 1573)
    ]
  },
  {
    slug: 'coolroboten',
    title: 'Cool Roboten',
    group: 'solo',
    piece: 'T',
    website: 'http://carlosgorrin.github.io/Cool-Roboten-website/',
    platform: 'Web',
    stack: 'JavaScript, HTML, SCSS, Bootstrap',
    reel: [
      img('coolroboten_01', 2855, 1578),
      img('coolroboten_02', 2858, 1577),
      img('coolroboten_03', 2854, 1582),
      img('coolroboten_04', 2850, 1576)
    ]
  },
  {
    slug: 'beginnings',
    title: 'Early Days',
    group: 'solo',
    piece: 'S',
    reel: [],
    parts: compilations.beginnings
  },
  {
    slug: 'pippo',
    title: 'Lord Filippo the Conqueror',
    group: 'old',
    piece: 'S',
    website: 'https://carlosgorrin.github.io/Lord-Filippo-the-Conquer/',
    platform: 'Web',
    stack: 'HTML, CSS, Bootstrap',
    reel: [img('pippo_01', 2849, 1573), [img('pippo_02', 771, 1576), img('pippo_03', 770, 1573)]]
  },
  {
    slug: 'kft',
    title: 'KFT Fitness',
    group: 'old',
    piece: 'L',
    platform: 'Web',
    stack: 'HTML, CSS, SCSS, JavaScript, jQuery, Skeleton',
    reel: [img('kft_01', 2603, 1576)]
  },
  {
    slug: 'dumau',
    title: 'Dumau',
    group: 'old',
    piece: 'I',
    platform: 'Web',
    stack: 'HTML, CSS, JavaScript, jQuery',
    reel: [img('dumau_01', 2686, 1400), img('dumau_02', 2690, 1398)]
  },
  {
    slug: 'kinema',
    title: 'Kinema Studio',
    group: 'old',
    piece: 'J',
    platform: 'Web',
    stack: 'HTML, CSS, jQuery',
    reel: [img('kinema_01', 2847, 1555), img('kinema_02', 2849, 1540)]
  }
]

export const links = [
  { label: 'GitHub', handle: '@CarlosGorrin', href: 'https://github.com/CarlosGorrin' },
  { label: 'LinkedIn', handle: '@carlosgorrin', href: 'https://www.linkedin.com/in/carlosgorrin/' }
]

