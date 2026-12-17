import LabShell, { labMetadata } from '@/components/LabShell'
import { getDict, pageLocale } from '@/lib/i18n'
import Pitstop from './Pitstop'

export const generateMetadata = ({ params }: PageProps<'/[lang]/lab/pitstop'>) => labMetadata(params, d => d.pitstop)

export default async function PitstopLab({ params }: PageProps<'/[lang]/lab/pitstop'>) {
  const lang = await pageLocale(params)
  const t = getDict(lang).pitstop
  return (
    <LabShell lang={lang} id="pitstop" t={t}>
      <Pitstop t={t} lang={lang} />
    </LabShell>
  )
}
