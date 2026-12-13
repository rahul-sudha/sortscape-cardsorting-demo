'use client'

import { useSlidingIndicator } from './SegmentedControl'

/** Text tabs with an underline that slides to the selected tab. */
export default function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: readonly { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  const { containerRef, box, animate } = useSlidingIndicator(value)

  return (
    <div ref={containerRef} role="tablist" className="relative flex gap-6">
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          data-key={id}
          onClick={() => onChange(id)}
          className={`pb-3 text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
            value === id ? 'text-ink' : 'text-gray-500 hover:text-ink'
          }`}
        >
          {label}
        </button>
      ))}
      <span
        aria-hidden
        className={`absolute -bottom-px left-0 h-0.5 bg-ink rounded-full ${
          animate ? 'transition-[transform,width] duration-300 ease-[cubic-bezier(0.3,0.9,0.3,1)]' : ''
        } ${box ? 'opacity-100' : 'opacity-0'}`}
        style={box ? { width: box.width, transform: `translateX(${box.left}px)` } : undefined}
      />
    </div>
  )
}
