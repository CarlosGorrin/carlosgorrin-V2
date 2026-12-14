import { notFound } from 'next/navigation'

// Always 404s on purpose, so there's nothing to validate for instant navigation.
export const instant = false

// Any URL no other route matches lands here, so the 404 renders inside the localized layout.
export default function CatchAll() {
  notFound()
}
