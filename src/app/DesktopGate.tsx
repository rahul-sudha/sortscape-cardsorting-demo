'use client'

import { useState, useEffect } from 'react'

const BREAKPOINT = 1024

function BlockedMessage() {
  return (
    <div className="min-h-screen bg-apryse-gray flex items-center justify-center px-6">
      <div className="text-center max-w-sm">
        <p className="text-apryse-navy font-bold text-lg tracking-tight mb-8">Sortscape</p>
        <div className="mb-4">
          <svg
            className="w-12 h-12 text-apryse-indigo mx-auto mb-5 opacity-40"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0H3"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-apryse-navy mb-3">Desktop only</h1>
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

  useEffect(() => {
    const check = () => setIsTooSmall(window.innerWidth < BREAKPOINT)
    check()
    setMounted(true)
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  if (mounted && isTooSmall) return <BlockedMessage />
  return <>{children}</>
}
