'use client'

import { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { ChevronDown, Download } from 'lucide-react'

/** Height of the fixed admin nav (h-14). */
const NAV_H = '3.5rem'
/** Breathing room between the nav and a stuck results header */
const GAP = '1rem'
/** Where the results header sticks: below the nav plus the gap (56 + 16 px) */
export const STICK_TOP = `calc(${NAV_H} + ${GAP})`
const STICK_TOP_PX = 72
const BAR_VAR = '--results-bar-h'

// useLayoutEffect warns during SSR; fall back to useEffect on the server.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

/**
 * Header row of a results card, pinned under the nav while the page scrolls.
 * It publishes its own height as a CSS variable so sticky table headers can
 * sit right below it.
 */
export function StickyBar({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const root = document.documentElement
    const update = () => root.style.setProperty(BAR_VAR, `${el.offsetHeight}px`)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      ro.disconnect()
      root.style.removeProperty(BAR_VAR)
    }
  }, [])

  return (
    <div ref={ref} style={{ top: STICK_TOP }} className="sticky z-30 -mx-px -mt-px px-[25px]">
      {/* Page-coloured strip filling the gap above (and the rounded corners),
          so rows scrolling underneath never show through */}
      <span
        aria-hidden
        className="pointer-events-none absolute -left-[3px] -right-[3px] bottom-[calc(100%-10px)] h-[calc(1rem+10px)] bg-canvas -z-20"
      />
      {/* The header panel. It sits exactly over the card's own border (-m-px)
          so it keeps a full outline and rounded top once it sticks */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-white border border-line rounded-t-card -z-10"
      />
      {children}
    </div>
  )
}

/**
 * Wraps a wide table. When the table fits the available width the page does
 * all the scrolling and headers stick under the toolbar. When it is wider
 * than the page, the frame becomes its own scroll box sized to the viewport,
 * so the sticky header row and first column keep working in both directions.
 */
export function ChartFrame({
  children,
  pan = false,
}: {
  children: (layout: { stickyTop: string; scrolls: boolean }) => React.ReactNode
  /** Drag to pan with a mouse, like the hand tool in Figma, whenever the frame scrolls */
  pan?: boolean
}) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  const [maxHeight, setMaxHeight] = useState<number | null>(null)
  const [panning, setPanning] = useState(false)
  const drag = useRef<{ x: number; y: number; left: number; top: number; id: number } | null>(null)
  const canPan = pan && scrolls

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Mouse only: touch and pens already scroll natively
    if (!canPan || e.pointerType !== 'mouse' || e.button !== 0) return
    const frame = e.currentTarget
    // Leave the native scrollbars usable
    const r = frame.getBoundingClientRect()
    if (e.clientX - r.left > frame.clientWidth || e.clientY - r.top > frame.clientHeight) return
    drag.current = { x: e.clientX, y: e.clientY, left: frame.scrollLeft, top: frame.scrollTop, id: e.pointerId }
    frame.setPointerCapture(e.pointerId)
    setPanning(true)
    e.preventDefault()
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    e.currentTarget.scrollLeft = d.left - (e.clientX - d.x)
    e.currentTarget.scrollTop = d.top - (e.clientY - d.y)
  }
  const endPan = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || drag.current.id !== e.pointerId) return
    drag.current = null
    setPanning(false)
  }

  useIsoLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const check = () => {
      const content = frame.firstElementChild as HTMLElement | null
      if (!content) return
      const wide = content.offsetWidth > frame.clientWidth + 1
      setScrolls(wide)
      if (!wide) return
      // Size the box so that, at the bottom of the page, its top edge still
      // sits just below the toolbar and its header row stays in view.
      const rootStyle = getComputedStyle(document.documentElement)
      const barH = parseFloat(rootStyle.getPropertyValue(BAR_VAR)) || 0
      const frameBottom = frame.getBoundingClientRect().bottom + window.scrollY
      const spaceBelow = Math.max(0, document.documentElement.scrollHeight - frameBottom)
      setMaxHeight(Math.max(320, window.innerHeight - STICK_TOP_PX - barH - spaceBelow - 16))
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(frame)
    if (frame.firstElementChild) ro.observe(frame.firstElementChild)
    window.addEventListener('resize', check)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', check)
    }
  }, [])

  return (
    <div
      ref={frameRef}
      // Let the wide-table scroll box scroll natively under Lenis
      data-lenis-prevent={scrolls ? '' : undefined}
      // `isolate` keeps the table's sticky cells beneath the page toolbar
      className={`relative isolate border border-line rounded-md bg-white ${
        scrolls ? 'overflow-auto overscroll-x-contain' : 'overflow-clip'
      } ${pan ? 'select-none' : ''} ${canPan ? (panning ? 'cursor-grabbing' : 'cursor-grab') : ''}`}
      style={scrolls && maxHeight ? { maxHeight } : undefined}
      onPointerDown={canPan ? onPointerDown : undefined}
      onPointerMove={canPan ? onPointerMove : undefined}
      onPointerUp={canPan ? endPan : undefined}
      onPointerCancel={canPan ? endPan : undefined}
      onLostPointerCapture={canPan ? endPan : undefined}
    >
      {children({
        scrolls,
        stickyTop: scrolls ? '0px' : `calc(${NAV_H} + ${GAP} + var(${BAR_VAR}, 0px))`,
      })}
    </div>
  )
}

/** Export button with a small menu, styled like the dashboard's more menu. */
export function ExportMenu({
  items,
}: {
  items: { label: string; hint?: string; onSelect: () => void }[]
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`group text-xs font-medium text-ink border rounded-md pl-3 pr-2 py-1.5 bg-white transition-colors inline-flex items-center gap-1.5 ${
          open ? 'border-gray-300 bg-gray-50' : 'border-line hover:bg-gray-50 hover:border-gray-300'
        }`}
      >
        <Download className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-y-[2px]" /> Export
        <ChevronDown
          className={`w-3 h-3 text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-lg shadow-pop border border-line p-1 z-40"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false)
                item.onSelect()
              }}
              className="group w-full text-left px-3 py-2 rounded-md hover:bg-gray-50 flex items-start gap-2.5 transition-colors"
            >
              <Download className="w-4 h-4 mt-0.5 text-gray-500 flex-shrink-0 transition-transform duration-200 ease-out group-hover:translate-y-[2px]" />
              <span>
                <span className="block text-sm text-gray-700">{item.label}</span>
                {item.hint && (
                  <span className="block text-xs text-gray-400 mt-0.5">{item.hint}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Small study name that fades into the toolbar once the page title scrolls away. */
export function StickyTitle({ name, targetId }: { name: string; targetId: string }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const target = document.getElementById(targetId)
    if (!target) return
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), {
      rootMargin: `-${STICK_TOP_PX}px 0px 0px 0px`,
    })
    io.observe(target)
    return () => io.disconnect()
  }, [targetId])

  return (
    <div
      className={`overflow-hidden transition-all duration-200 ${
        visible ? 'max-w-[220px] opacity-100' : 'max-w-0 opacity-0'
      }`}
      aria-hidden={!visible}
    >
      <p className="text-sm font-semibold text-ink truncate whitespace-nowrap pr-3 mr-3 border-r border-line">
        {name}
      </p>
    </div>
  )
}
