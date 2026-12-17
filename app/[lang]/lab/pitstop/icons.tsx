import type { Kind, ServiceType } from './store'

// One stroke style for every icon: 24 grid, 1.75 stroke, round caps, like SF Symbols at regular weight.
function Icon({ d, className = 'size-5' }: { d: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={d} />
    </svg>
  )
}

const KIND: Record<Kind, string> = {
  car: 'M3 16v-3.5l2-5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5l2 5V16a1 1 0 0 1-1 1h-1M3 16a1 1 0 0 0 1 1h1m14 0H9m-4 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M3.5 12h17',
  moto: 'M2 16a3 3 0 1 0 6 0 3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 16l4-6h5l2 6m-2-6 1.5-3H19M8.5 10 7 7H5',
  truck: 'M2 6h11v10H2zM13 9h4.5l3.5 4v3h-8M5.5 16a2 2 0 1 0 4 0 2 2 0 1 0-4 0m10 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0'
}

const TYPE: Record<ServiceType, string> = {
  oil: 'M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z',
  rotation: 'M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2',
  alignment: 'M12 3v18M3 12h18M7 7l10 10M17 7 7 17',
  brakes: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m6 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 3v3m9 6h-3',
  tires: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m4 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  battery: 'M3 8h18v11H3zM7 5v3m10-3v3M8 13.5h3m6-1.5v3m-1.5-1.5h3',
  tune: 'M14.7 6.3a4 4 0 0 0-5.4 5.2L3.6 17.2a1.4 1.4 0 0 0 2 2l5.7-5.7a4 4 0 0 0 5.2-5.4l-2.4 2.4-2-2Z'
}

export const KindIcon = ({ kind, className }: { kind: Kind; className?: string }) => <Icon d={KIND[kind]} className={className} />
export const TypeIcon = ({ type, className }: { type: ServiceType; className?: string }) => <Icon d={TYPE[type]} className={className} />
export const PlusIcon = ({ className }: { className?: string }) => <Icon d="M12 5v14M5 12h14" className={className} />
export const BellIcon = ({ className }: { className?: string }) => (
  <Icon d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Zm4 10.5a2 2 0 0 0 4 0" className={className} />
)
export const CloseIcon = ({ className }: { className?: string }) => <Icon d="M6 6l12 12M18 6 6 18" className={className} />
