'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { FlaskConical, X } from 'lucide-react'

/**
 * A small floating note on every page saying this is the demo build, with
 * the sample sign-in. It can be dismissed for the rest of the visit.
 */
export default function DemoBadge() {
  const pathname = usePathname()
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    try {
      setHidden(sessionStorage.getItem('sortscape-demo-badge') === 'hidden')
    } catch {
      setHidden(false)
    }
  }, [])

  // Participants taking a study see the study, not the demo note.
  if (hidden || pathname.startsWith('/s/')) return null

  function dismiss() {
    setHidden(true)
    try {
      sessionStorage.setItem('sortscape-demo-badge', 'hidden')
    } catch {}
  }

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 rounded-full bg-ink text-white/90 pl-4 pr-2 py-2 text-xs shadow-pop">
      <FlaskConical className="w-3.5 h-3.5 text-white/70" aria-hidden />
      <span>
        <span className="font-semibold text-white">Demo</span> with sample data. Changes reset when
        the server restarts. Sign in as <span className="font-mono text-white">admin</span> /{' '}
        <span className="font-mono text-white">sortscape-demo</span>
      </span>
      <button
        onClick={dismiss}
        aria-label="Hide demo note"
        className="w-6 h-6 flex items-center justify-center rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
