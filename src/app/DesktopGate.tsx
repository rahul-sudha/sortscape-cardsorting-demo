'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { Monitor } from 'lucide-react'

const BREAKPOINT = 1024

// Pages anyone must be able to read on any device
const OPEN_PATHS = ['/privacy']

function BlockedMessage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <p className="text-ink font-bold text-lg tracking-tight mb-8">Sortscape</p>
        <div className="mb-4">
          <Monitor className="w-12 h-12 text-success-text mx-auto mb-5 opacity-40" strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-3">Desktop only</h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          Sortscape is designed for desktop use. Please open this link on a laptop or desktop for
          the best experience.
        </p>
      </div>
    </div>
  )
}

export default function DesktopGate({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false)
  const [isTooSmall, setIsTooSmall] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const check = () => setIsTooSmall(window.innerWidth < BREAKPOINT)
    check()
    setMounted(true)
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  if (mounted && isTooSmall && !OPEN_PATHS.includes(pathname)) return <BlockedMessage />
  return <>{children}</>
}
