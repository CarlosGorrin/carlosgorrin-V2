'use client'

import { m, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'

// Tweens between values instead of snapping, so a filter change reads as the same number moving.
export function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const reduce = useReducedMotion()
  const spring = useSpring(value, { stiffness: 120, damping: 20 })
  const text = useTransform(spring, format)
  useEffect(() => {
    if (reduce) spring.jump(value)
    else spring.set(value)
  }, [spring, value, reduce])
  return <m.span className="tabular-nums">{text}</m.span>
}
