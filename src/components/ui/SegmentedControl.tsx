'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * Measures the active item inside a container and returns its offset and
 * width, so an indicator can slide between items. The first position is set
 * without a transition; later changes animate.
 */
export function useSlidingIndicator(activeKey: string) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)
  const [animate, setAnimate] = useState(false)

  useIsoLayoutEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = () => {
      const el = container.querySelector<HTMLElement>(`[data-key="${CSS.escape(activeKey)}"]`)
      if (el) setBox({ left: el.offsetLeft, width: el.offsetWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(container)
    container.querySelectorAll('[data-key]').forEach((n) => ro.observe(n))
    return () => ro.disconnect()
  }, [activeKey])

  // Enable the transition only after the first position has painted
  useEffect(() => {
    if (!box || animate) return
    const id = requestAnimationFrame(() => setAnimate(true))
    return () => cancelAnimationFrame(id)
  }, [box, animate])

  return { containerRef, box, animate }
}

/** Tab switcher with a white thumb that slides to the selected option. */
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'md',
}: {
  options: readonly { value: T; label: React.ReactNode }[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
}) {
  const pad = size === 'sm' ? 'px-3 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
  const { containerRef, box, animate } = useSlidingIndicator(value)

  return (
    <div
      ref={containerRef}
      role="tablist"
      className="relative inline-flex items-center gap-0.5 rounded-md bg-fog p-[3px]"
    >
      {/* Sliding thumb */}
      <span
        aria-hidden
        className={`absolute top-[3px] bottom-[3px] left-0 rounded-[5px] bg-white shadow-[0_1px_2px_rgba(11,18,56,0.08),0_0_0_1px_rgba(11,18,56,0.05)] ${
          animate ? 'transition-[transform,width] duration-300 ease-[cubic-bezier(0.3,0.9,0.3,1)]' : ''
        } ${box ? 'opacity-100' : 'opacity-0'}`}
        style={box ? { width: box.width, transform: `translateX(${box.left}px)` } : undefined}
      />
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            data-key={o.value}
            onClick={() => onChange(o.value)}
            className={`relative z-10 ${pad} rounded-[5px] font-medium whitespace-nowrap transition-colors duration-200 ${
              active ? 'text-ink' : 'text-gray-500 hover:text-ink'
            } ${active && !box ? 'bg-white' : ''}`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
