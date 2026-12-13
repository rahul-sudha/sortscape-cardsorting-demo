'use client'

import { useIntro } from './useIntro'

/**
 * Odometer-style number: on first view each digit spins vertically into place,
 * digits further right starting slightly later. Non-digit characters
 * (%, commas, units such as "m" and "s") stay still. Pure CSS animation, so
 * it starts on first paint with no hydration flash.
 */
export default function RollingNumber({
  value,
  className = '',
}: {
  value: string | number
  className?: string
}) {
  const intro = useIntro()
  const text = String(value)
  let digitIndex = 0

  return (
    <span className={`inline-flex items-baseline ${className}`} aria-label={text}>
      {text.split('').map((ch, i) => {
        if (!/[0-9]/.test(ch)) {
          return (
            <span key={i} aria-hidden>
              {ch === ' ' ? ' ' : ch}
            </span>
          )
        }
        const d = Number(ch)
        const k = digitIndex++
        return (
          <span key={i} aria-hidden className="roll-digit">
            <span
              className={`roll-strip ${intro ? 'roll-intro' : ''}`}
              style={{ '--d': d + 10, '--k': k } as React.CSSProperties}
            >
              {/* Two full cycles so the roll travels a satisfying distance */}
              {Array.from({ length: 20 }, (_, n) => (
                <span key={n}>{n % 10}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
