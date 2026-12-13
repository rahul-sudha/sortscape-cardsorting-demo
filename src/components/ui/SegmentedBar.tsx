'use client'

import { useEffect, useRef, useState } from 'react'
import { useIntro } from '@/components/motion/useIntro'

/**
 * Fill timing for the intro: longer bars take longer overall but move faster
 * per tick, so short and long bars don't all finish together.
 */
/**
 * After the first render, tween the number of lit ticks from its old value to
 * the new one, so a bar grows or shrinks tick by tick when its data changes
 * (e.g. switching filters). Bigger changes take a little longer.
 */
function useTweenedCount(target: number, ready: boolean) {
  const [shown, setShown] = useState(target)
  const fromRef = useRef(target)
  const settled = useRef(false)

  useEffect(() => {
    // Snap (no tween) until the bar has measured its width, and on the first
    // measured value, so the intro fill is not overridden
    if (!ready || !settled.current) {
      if (ready) settled.current = true
      fromRef.current = target
      setShown(target)
      return
    }
    const from = fromRef.current
    if (from === target) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fromRef.current = target
      setShown(target)
      return
    }
    const distance = Math.abs(target - from)
    const duration = Math.min(600, 220 + distance * 18)
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out cubic
      const value = Math.round(from + (target - from) * eased)
      fromRef.current = value
      setShown(value)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ready])

  return shown
}

function fillTiming(filled: number, ratio: number) {
  const total = 380 + 900 * ratio // ms for the whole fill
  const step = filled > 0 ? total / filled : 0
  return { step, base: 260 }
}

/**
 * Tick-style progress indicator: a row of thin rounded lines where the filled
 * share represents the value. Tick thickness and spacing are fixed, so the
 * number of ticks adapts to the available width and every bar in the app
 * shares the same rhythm. Empty ticks use a pale tint of the same hue.
 */

export type BarTone = 'ink' | 'info' | 'success' | 'warning' | 'alert' | 'muted'

const TONES: Record<BarTone, { on: string; off: string; text: string }> = {
  ink: { on: '#0B1238', off: '#E8EAED', text: 'text-ink' },
  info: { on: '#3A7BEF', off: '#DCE7FC', text: 'text-info-text' },
  success: { on: '#2EA65A', off: '#D6EFDF', text: 'text-success-text' },
  warning: { on: '#F7B500', off: '#FBEBC0', text: 'text-warning-text' },
  alert: { on: '#E5483B', off: '#F9D7D3', text: 'text-alert-text' },
  muted: { on: '#9CA1B5', off: '#E8EAED', text: 'text-gray-500' },
}

export function toneText(tone: BarTone) {
  return TONES[tone].text
}

export function toneColor(tone: BarTone) {
  return TONES[tone].on
}

export default function SegmentedBar({
  value,
  max = 100,
  tone = 'ink',
  height = 20,
  tick = 4,
  gap = 3,
  segments,
  className = '',
  label,
}: {
  value: number
  max?: number
  tone?: BarTone
  height?: number
  /** Width of each tick in px */
  tick?: number
  /** Space between ticks in px */
  gap?: number
  /** Force a fixed tick count instead of fitting the width */
  segments?: number
  className?: string
  label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const intro = useIntro()
  // null until measured, so the intro fill always runs on the final tick count
  const [fitted, setFitted] = useState<number | null>(segments ?? null)

  useEffect(() => {
    if (segments) return
    const el = ref.current
    if (!el) return
    const fit = () => setFitted(Math.max(4, Math.floor((el.clientWidth + gap) / (tick + gap))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [segments, tick, gap])

  const count = segments ?? fitted ?? 0
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0
  // Show at least one tick for any non-zero value so small numbers stay visible
  const filled = ratio === 0 ? 0 : Math.max(1, Math.round(ratio * count))
  const { on, off } = TONES[tone]
  const { step, base } = fillTiming(filled, ratio)
  const lit = useTweenedCount(filled, count > 0)

  return (
    <div
      ref={ref}
      role="meter"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={`flex items-stretch justify-between ${className}`}
      style={{ height }}
    >
      {Array.from({ length: count }, (_, i) => {
        const isOn = i < lit
        return (
          <span
            key={i}
            className={`rounded-full transition-colors duration-150 ${intro && i < filled ? 'tick-fill' : ''}`}
            style={
              {
                backgroundColor: isOn ? on : off,
                width: tick,
                flexShrink: 0,
                '--off': off,
                animationDelay: intro && isOn ? `${base + i * step}ms` : undefined,
              } as React.CSSProperties
            }
          />
        )
      })}
    </div>
  )
}

/**
 * Same tick rhythm as SegmentedBar, but split across several parts
 * (e.g. complete vs partial). Parts are proportional to their values.
 */
export function StackedTicks({
  parts,
  total: totalOverride,
  height = 24,
  tick = 4,
  gap = 3,
  className = '',
  label,
}: {
  parts: { value: number; tone: BarTone }[]
  /** Optional whole; anything above the sum of parts stays unfilled */
  total?: number
  height?: number
  tick?: number
  gap?: number
  className?: string
  label?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const intro = useIntro()
  const [count, setCount] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => setCount(Math.max(4, Math.floor((el.clientWidth + gap) / (tick + gap))))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [tick, gap])

  const total = Math.max(
    totalOverride ?? 0,
    parts.reduce((sum, p) => sum + p.value, 0)
  )
  // Allocate ticks to parts by largest remainder so they always add up
  const raw = parts.map((p) => (total > 0 ? (p.value / total) * count : 0))
  const alloc = raw.map(Math.floor)
  const partsSum = parts.reduce((sum, p) => sum + p.value, 0)
  // Ticks the parts should cover in total (all of them unless `total` is larger)
  const target = total > 0 ? Math.round((partsSum / total) * count) : 0
  let left = target - alloc.reduce((a, b) => a + b, 0)
  raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem)
    .forEach(({ i }) => {
      if (left > 0) {
        alloc[i]++
        left--
      }
    })
  const colors: string[] = []
  parts.forEach((p, i) => {
    for (let k = 0; k < alloc[i]; k++) colors.push(TONES[p.tone].on)
  })
  const filled = colors.length
  while (colors.length < count) colors.push(TONES.muted.off)
  const { step, base } = fillTiming(filled, count > 0 ? filled / count : 0)
  const off = TONES.muted.off
  const lit = useTweenedCount(filled, count > 0)

  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`flex items-stretch justify-between ${className}`}
      style={{ height }}
    >
      {colors.map((c, i) => {
        const isOn = i < lit
        return (
          <span
            key={i}
            className={`rounded-full transition-colors duration-150 ${intro && i < filled ? 'tick-fill' : ''}`}
            style={
              {
                backgroundColor: isOn ? (i < filled ? c : colors[Math.max(0, filled - 1)]) : off,
                width: tick,
                flexShrink: 0,
                '--off': off,
                animationDelay: intro && isOn ? `${base + i * step}ms` : undefined,
              } as React.CSSProperties
            }
          />
        )
      })}
    </div>
  )
}
