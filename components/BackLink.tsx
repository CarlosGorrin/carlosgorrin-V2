import Link from 'next/link'

export default function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group/back inline-flex items-center gap-2 font-mono text-sm text-accent">
      <span
        aria-hidden
        className="inline-block transition-transform duration-200 group-hover/back:-translate-x-0.5 motion-reduce:transition-none"
      >
        ←
      </span>
      {label}
    </Link>
  )
}
