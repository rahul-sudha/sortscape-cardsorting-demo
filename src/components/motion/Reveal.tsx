'use client'

import { useIntro } from './useIntro'

/**
 * Fades and lifts its content in on first view of a page. `order` staggers
 * siblings (each step adds ~70ms). Leaves no transform behind once done,
 * so sticky headers and menus inside are unaffected.
 */
export default function Reveal({
  order = 0,
  className = '',
  children,
}: {
  order?: number
  className?: string
  children: React.ReactNode
}) {
  const intro = useIntro()
  return (
    <div
      className={`${intro ? 'intro-reveal' : ''} ${className}`}
      style={intro ? ({ '--i': order } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  )
}
