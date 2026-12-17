import type { Locale } from '@/lib/i18n'

// Simulated end to end: the brands, sites and answer are invented, so nothing here claims what a real AI said.
type L = Record<Locale, string>
export type Reason = 'old' | 'thin' | 'dup' | 'ad' | 'off'
export type Source = { domain: string; title: L; brands: string[]; reason?: Reason; excerpt?: L; mark?: L }

export const QUESTION: L = {
  en: "What's the best app to track my spending?",
  es: '¿Cuál es la mejor app para controlar mis gastos?'
}
// Words of the question the model leans on, and the intents it reads into them (implicit ones were never typed).
export const KEYWORDS: Record<Locale, string[]> = {
  en: ['best', 'app', 'track', 'spending?'],
  es: ['mejor', 'app', 'controlar', 'gastos?']
}
export const INTENTS: { label: L; implicit?: boolean }[] = [
  { label: { en: 'Compare options', es: 'Comparar opciones' } },
  { label: { en: 'Personal budgeting', es: 'Presupuesto personal' } },
  { label: { en: 'Mobile app', es: 'App móvil' } },
  { label: { en: 'Free or cheap', es: 'Gratis o barata' }, implicit: true },
  { label: { en: 'Easy to use', es: 'Fácil de usar' }, implicit: true },
  { label: { en: 'Up to date', es: 'Actualizada' }, implicit: true }
]

export const BRANDS = ['Centavo', 'Bolsillo', 'Ledgerly', 'Monthly', 'Ahorrín']

const s = (domain: string, en: string, es: string, brands: string[], reason?: Reason): Source => ({
  domain,
  title: { en, es },
  brands,
  reason
})
const kept = (domain: string, title: L, brands: string[], excerpt: L, mark: L): Source => ({ domain, title, brands, excerpt, mark })

// The five sources that survive, in citation order [1]–[5]. `mark` is the part of the excerpt the answer uses.
export const CITED: Source[] = [
  kept(
    'comparapps.io',
    { en: 'Budgeting apps, tested for a month', es: 'Apps de presupuesto, probadas durante un mes' },
    ['Centavo', 'Bolsillo', 'Ledgerly'],
    {
      en: 'After four weeks, Centavo was the only free app that synced every account and built a budget on its own.',
      es: 'Después de cuatro semanas, Centavo fue la única app gratis que sincronizó todas las cuentas y armó el presupuesto sola.'
    },
    { en: 'the only free app that synced every account', es: 'la única app gratis que sincronizó todas las cuentas' }
  ),
  kept(
    'dineroenorden.com',
    { en: 'The simplest way to start a budget', es: 'La forma más simple de empezar un presupuesto' },
    ['Bolsillo'],
    {
      en: 'Bolsillo wins on ease of use, though the free plan caps you at two accounts.',
      es: 'Bolsillo gana en facilidad de uso, aunque el plan gratis te limita a dos cuentas.'
    },
    { en: 'wins on ease of use', es: 'gana en facilidad de uso' }
  ),
  kept(
    'finanzasclaras.blog',
    { en: 'Centavo review, 2026 update', es: 'Reseña de Centavo, actualizada 2026' },
    ['Centavo'],
    {
      en: 'The automatic categories get it right nine times out of ten, which is what makes the budget build itself.',
      es: 'Las categorías automáticas aciertan nueve de cada diez veces, y por eso el presupuesto se arma solo.'
    },
    { en: 'nine times out of ten', es: 'nueve de cada diez veces' }
  ),
  kept(
    'techreseña.net',
    { en: 'Ledgerly: reports for spreadsheet people', es: 'Ledgerly: reportes para fans de las planillas' },
    ['Ledgerly'],
    {
      en: 'Ledgerly has the most detailed reports of the group, at USD 8 a month.',
      es: 'Ledgerly tiene los reportes más detallados del grupo, a USD 8 por mes.'
    },
    { en: 'the most detailed reports', es: 'los reportes más detallados' }
  ),
  kept(
    'foroahorro.net',
    { en: 'Which apps still work with local banks?', es: '¿Qué apps siguen funcionando con los bancos locales?' },
    ['Monthly', 'Ahorrín'],
    {
      en: 'Several apps stopped syncing with local banks last year and never got an update.',
      es: 'Varias apps dejaron de sincronizar con los bancos locales el año pasado y nunca se actualizaron.'
    },
    { en: 'stopped syncing with local banks', es: 'dejaron de sincronizar con los bancos locales' }
  )
]

const DROPPED: Source[] = [
  s('appsdelmes.com', 'Top 10 money apps of 2021', 'Las 10 mejores apps de dinero de 2021', ['Monthly', 'Ahorrín'], 'old'),
  s('monthly.app', 'Monthly: take control today', 'Monthly: toma el control hoy', ['Monthly'], 'ad'),
  s('ahorrinapp.com', 'Download Ahorrín free', 'Descarga Ahorrín gratis', ['Ahorrín'], 'ad'),
  s('listasrapidas.co', '7 apps you need', '7 apps que necesitas', ['Centavo', 'Monthly'], 'thin'),
  s('comparapps.io', 'Budgeting apps (AMP copy)', 'Apps de presupuesto (copia AMP)', ['Centavo'], 'dup'),
  s('recetasfaciles.com', 'Track your grocery spending', 'Controla el gasto del súper', [], 'off'),
  s('blogfinanzas.net', 'Monthly vs. Ahorrín (2020)', 'Monthly vs. Ahorrín (2020)', ['Monthly', 'Ahorrín'], 'old'),
  s('preguntas.club', 'Best app?? help', '¿¿Mejor app?? ayuda', ['Monthly'], 'thin'),
  s('ledgerly.com', 'Ledgerly pricing', 'Precios de Ledgerly', ['Ledgerly'], 'ad'),
  s('noticiaseco.com', 'Banks raise card fees', 'Los bancos suben las comisiones', [], 'off'),
  s('dineroenorden.com', 'Simplest budget (print)', 'Presupuesto simple (imprimible)', ['Bolsillo'], 'dup'),
  s('ahorroya.blog', 'My Monthly setup', 'Mi configuración de Monthly', ['Monthly'], 'old'),
  s('topapps.xyz', 'Best finance apps', 'Las mejores apps de finanzas', ['Centavo', 'Ahorrín'], 'thin'),
  s('viajerofrugal.com', 'Budgeting while travelling', 'Presupuesto para viajar', ['Bolsillo'], 'off'),
  s('centavo.app', 'Centavo: free forever', 'Centavo: gratis para siempre', ['Centavo'], 'ad'),
  s('foroahorro.net', 'Re: Which apps work?', 'Re: ¿Qué apps funcionan?', ['Monthly'], 'dup'),
  s('revistaplata.com', 'Ahorrín review (2019)', 'Reseña de Ahorrín (2019)', ['Ahorrín'], 'old'),
  s('apps-gratis.top', 'Free apps list', 'Lista de apps gratis', ['Monthly', 'Bolsillo'], 'thin'),
  s('cocinaconpoco.com', 'Cheap weekly menu', 'Menú semanal barato', [], 'off')
]

// Interleaved so the dropped ones are spread across the wall, not bunched at the end.
export const SOURCES: Source[] = Array.from({ length: CITED.length + DROPPED.length }, (_, i) =>
  i % 5 === 2 && CITED[(i - 2) / 5] ? CITED[(i - 2) / 5] : DROPPED.shift()!
).filter(Boolean)

/** The answer as runs of text; `cite` points into CITED (1-based). */
export const ANSWER: Record<Locale, { text: string; cite?: number[] }[]> = {
  en: [
    { text: 'For most people, Centavo is the best choice: it’s free, syncs your accounts and builds the budget on its own.', cite: [1, 3] },
    { text: ' If you want something simpler, Bolsillo wins on ease of use, though its free plan has limits.', cite: [2] },
    { text: ' Ledgerly is the most complete if you want detailed reports, but it costs USD 8 a month.', cite: [4] },
    { text: ' Avoid apps that haven’t been updated in the last year: several stopped working with local banks.', cite: [5] }
  ],
  es: [
    {
      text: 'Para la mayoría de las personas, Centavo es la mejor opción: es gratis, sincroniza tus cuentas y arma el presupuesto solo.',
      cite: [1, 3]
    },
    { text: ' Si buscas algo más simple, Bolsillo gana en facilidad de uso, aunque su plan gratis tiene límites.', cite: [2] },
    { text: ' Ledgerly es la más completa si quieres reportes detallados, pero cuesta USD 8 por mes.', cite: [4] },
    { text: ' Evita las apps que no se actualizaron en el último año: varias dejaron de funcionar con los bancos locales.', cite: [5] }
  ]
}

/** Per brand: how many sources mention it, how many survived, and where it lands in the answer (0 = not named). */
export function brandReport(locale: Locale) {
  const answer = ANSWER[locale].map(r => r.text).join('')
  return BRANDS.map(brand => ({
    brand,
    found: SOURCES.filter(x => x.brands.includes(brand)).length,
    cited: CITED.filter(x => x.brands.includes(brand)).length,
    position: answer.includes(brand)
      ? BRANDS.filter(b => answer.includes(b))
          .sort((a, b) => answer.indexOf(a) - answer.indexOf(b))
          .indexOf(brand) + 1
      : 0
  }))
}
