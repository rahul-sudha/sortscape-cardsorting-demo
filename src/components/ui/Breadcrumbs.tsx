import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

export type Crumb = { label: string; href?: string }

/** Chevron-separated trail. Earlier steps are links, the last is the current page. */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5 text-sm">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={i} className="flex items-center gap-1.5 min-w-0">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="text-gray-500 hover:text-ink transition-colors truncate max-w-[320px]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className="text-ink truncate max-w-[420px]"
                >
                  {item.label}
                </span>
              )}
              {!last && <ChevronRight className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" strokeWidth={2} />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
