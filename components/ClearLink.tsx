'use client'

import Link from 'next/link'
import { useClearing } from './useClearing'

// A card link that plays the board's line-clear before navigating.
export default function ClearLink({ href, className, ...rest }: React.ComponentProps<typeof Link> & { href: string; className: string }) {
  const { clearing, open } = useClearing()
  return <Link href={href} onClick={e => open(e, href, href)} className={`${className} ${clearing ? 'clearing' : ''}`} {...rest} />
}
