'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

export default function StudyActions({
  studyId,
  slug,
  status,
}: {
  studyId: string
  slug: string
  status: string
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const isDraft = status === 'draft'
  const canCopyLink = slug && status !== 'draft'

  useEffect(() => {
    if (!menuOpen) return
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  async function handleCopy() {
    if (!slug) return
    await navigator.clipboard.writeText(`${window.location.origin}/s/${slug}`)
    setCopied(true)
    setMenuOpen(false)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center gap-2">
      {isDraft ? (
        <Link
          href={`/admin/studies/${studyId}/edit`}
          className="text-apryse-indigo hover:underline text-sm font-medium whitespace-nowrap"
        >
          Edit study
        </Link>
      ) : (
        <Link
          href={`/admin/studies/${studyId}/results`}
          className="text-apryse-indigo hover:underline text-sm font-medium whitespace-nowrap"
        >
          View results
        </Link>
      )}

      {canCopyLink && (
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            title="More options"
            className={`w-7 h-7 flex items-center justify-center rounded border transition-colors text-base leading-none tracking-widest ${
              menuOpen
                ? 'border-apryse-indigo text-apryse-indigo bg-indigo-50'
                : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
            }`}
          >
            ···
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
              <button
                onClick={handleCopy}
                className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-green-600 font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    Copy shareable link
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
