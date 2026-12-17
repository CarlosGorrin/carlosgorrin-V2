import LabShell, { labMetadata } from '@/components/LabShell'
import { getDict, pageLocale } from '@/lib/i18n'
import Radar from './Radar'

export const generateMetadata = ({ params }: PageProps<'/[lang]/lab/radar'>) => labMetadata(params, d => d.radar)

export default async function RadarLab({ params }: PageProps<'/[lang]/lab/radar'>) {
  const lang = await pageLocale(params)
  const t = getDict(lang).radar
  return (
    <LabShell lang={lang} id="radar" t={t}>
      <Radar t={t} lang={lang} />
    </LabShell>
  )
}
