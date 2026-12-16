'use client'

import { useEffect } from 'react'

// Touch screens have no hover: the card crossing the middle of the screen gets data-active, styled like hover.
export default function CenterActive() {
  useEffect(() => {
    if (!matchMedia('(hover: none)').matches) return
    const io = new IntersectionObserver(
      entries => entries.forEach(e => e.target.toggleAttribute('data-active', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' }
    )
    document.querySelectorAll('[data-card]').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return null
}
