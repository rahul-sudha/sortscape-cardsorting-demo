'use client'

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export type SelectOption<T extends string> = { value: T; label: string; hint?: string }

const SIZES = {
  sm: 'text-xs pl-2.5 pr-2 py-1.5 gap-2',
  md: 'text-sm pl-3 pr-2.5 py-2.5 gap-2',
  lg: 'text-sm pl-4 pr-3 py-3 gap-3',
} as const

/**
 * Custom dropdown that matches the app's menus (status, export, more).
 * Keyboard: Enter / Space / Arrow keys open; arrows move; Enter selects;
 * Esc closes; Home / End jump; typing a letter jumps to a matching option.
 * Opens upwards when there is not enough room below.
 */
export default function Select<T extends string>({
  value,
  onChange,
  options,
  placeholder = 'Select…',
  size = 'md',
  className = '',
  menuClassName = '',
  ariaLabel,
}: {
  value: T | ''
  onChange: (value: T) => void
  options: readonly SelectOption<T>[]
  placeholder?: string
  size?: keyof typeof SIZES
  /** Width and layout of the trigger, e.g. "w-full" */
  className?: string
  menuClassName?: string
  ariaLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [dropUp, setDropUp] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  const selectedIndex = options.findIndex((o) => o.value === value)
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null

  function openMenu(startAt?: number) {
    setActive(startAt ?? (selectedIndex >= 0 ? selectedIndex : 0))
    setOpen(true)
  }

  function close(focusButton = true) {
    setOpen(false)
    if (focusButton) buttonRef.current?.focus()
  }

  function choose(i: number) {
    const opt = options[i]
    if (opt) onChange(opt.value)
    close()
  }

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  // Flip upwards when the menu would run off the bottom of the viewport
  useLayoutEffect(() => {
    if (!open || !buttonRef.current || !listRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const menuH = listRef.current.offsetHeight
    const below = window.innerHeight - rect.bottom
    setDropUp(below < menuH + 12 && rect.top > below)
  }, [open])

  // Keep the active option in view
  useEffect(() => {
    if (!open || active < 0) return
    const el = listRef.current?.children[active] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        openMenu()
      }
      return
    }
    switch (e.key) {
      case 'Escape':
      case 'Tab':
        if (e.key === 'Escape') e.preventDefault()
        close(e.key === 'Escape')
        break
      case 'ArrowDown':
        e.preventDefault()
        setActive((i) => Math.min(options.length - 1, i + 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((i) => Math.max(0, i - 1))
        break
      case 'Home':
        e.preventDefault()
        setActive(0)
        break
      case 'End':
        e.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        if (active >= 0) choose(active)
        break
      default:
        if (e.key.length === 1) {
          const k = e.key.toLowerCase()
          const start = active + 1
          const order = [...options.slice(start), ...options.slice(0, start)]
          const hit = order.findIndex((o) => o.label.toLowerCase().startsWith(k))
          if (hit >= 0) setActive((start + hit) % options.length)
        }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={`w-full inline-flex items-center justify-between bg-white border rounded-md text-left transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-info/15 focus-visible:border-info ${
          SIZES[size]
        } ${open ? 'border-gray-300 bg-gray-50' : 'border-line hover:border-gray-300'}`}
      >
        <span className={`truncate ${selected ? 'text-ink' : 'text-gray-400'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-500 flex-shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          data-lenis-prevent
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className={`absolute z-40 left-0 min-w-full max-h-72 overflow-auto bg-white rounded-lg shadow-pop border border-line p-1 ${
            dropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } ${menuClassName}`}
        >
          {options.map((o, i) => {
            const isSelected = o.value === value
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(i)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm cursor-pointer whitespace-nowrap transition-colors ${
                  i === active ? 'bg-gray-50' : ''
                } ${isSelected ? 'text-ink font-medium' : 'text-gray-700'}`}
              >
                <span className="flex-1">
                  {o.label}
                  {o.hint && <span className="block text-xs text-gray-400 font-normal mt-0.5">{o.hint}</span>}
                </span>
                <Check
                  className={`w-4 h-4 text-ink flex-shrink-0 ${isSelected ? 'opacity-100' : 'opacity-0'}`}
                  strokeWidth={2.25}
                />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
