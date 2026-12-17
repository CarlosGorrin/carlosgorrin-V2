'use client'

import { AnimatePresence, m } from 'motion/react'
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { SPRING } from '@/components/ui/motion'
import { CloseIcon } from './icons'

// A native <dialog> for focus trapping, Esc and the top layer; Motion only animates what's inside,
// and the dialog closes once the exit animation has finished.
export function Sheet({
  open,
  onClose,
  title,
  closeLabel,
  children
}: {
  open: boolean
  onClose: () => void
  title: string
  closeLabel: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
  }, [open])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={e => {
        e.preventDefault()
        onClose()
      }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
      className="mx-auto mt-auto mb-0 max-h-dvh w-full max-w-none overflow-hidden bg-transparent p-0 text-(--ps-fg) sm:my-auto sm:max-w-md"
    >
      <AnimatePresence onExitComplete={() => ref.current?.close()}>
        {open && (
          <m.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="max-h-[calc(100dvh-1rem)] [scrollbar-width:none] overflow-y-auto overscroll-contain rounded-t-[1.75rem] bg-(--ps-card) p-6 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.35)] sm:rounded-[1.75rem]"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 id={titleId} className="text-xl font-semibold tracking-tight">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="grid size-8 place-items-center rounded-full bg-(--ps-bg) text-(--ps-muted) transition hover:text-(--ps-fg) active:scale-95"
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
            {children}
          </m.div>
        )}
      </AnimatePresence>
    </dialog>
  )
}

export const fieldClass =
  'w-full rounded-xl border border-(--ps-line) bg-(--ps-bg) px-3.5 py-2.5 text-base outline-none transition placeholder:text-(--ps-muted) focus:border-(--ps-accent) focus:bg-(--ps-card) focus:ring-4 focus:ring-(--ps-accent-ring) aria-invalid:border-(--ps-late)'
export const labelClass = 'mb-1.5 block text-sm font-medium text-(--ps-muted)'
export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-(--ps-accent) px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 active:scale-[0.97] disabled:opacity-50'
export const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-(--ps-card) px-4 py-2 text-sm font-medium text-(--ps-fg) shadow-[0_0_0_1px_var(--ps-line)] transition hover:shadow-[0_0_0_1px_var(--ps-muted)] active:scale-[0.97]'

export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-(--ps-late-text)">
          {error}
        </p>
      )}
    </div>
  )
}

/** Radio buttons drawn as pills; the selected one gets a sliding highlight. */
export function Chips<T extends string>({
  name,
  legend,
  options,
  value,
  onChange
}: {
  name: string
  legend: string
  options: { id: T; label: string; icon?: ReactNode }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className={labelClass}>{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(o => (
          <label key={o.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={o.id === value}
              onChange={() => onChange(o.id)}
              className="peer sr-only"
            />
            {o.id === value && (
              <m.span layoutId={`${name}-chip`} aria-hidden className="absolute inset-0 rounded-full bg-(--ps-fg)" transition={SPRING} />
            )}
            <span className="relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium shadow-[0_0_0_1px_var(--ps-line)] transition peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-(--ps-accent-ring-strong)">
              {o.icon}
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
