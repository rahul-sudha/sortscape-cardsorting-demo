'use client'

import { useState, useRef, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Check, ChevronDown } from 'lucide-react'
import { updateStudyStatus } from './actions'
import { statusBadge, statusPillBase, type StudyStatus } from './statusStyles'

const transitions: Record<string, string[]> = {
  active: ['inactive', 'complete'],
  inactive: ['active', 'complete'],
}

const statusLabels: Record<string, string> = {
  active: 'Active',
  inactive: 'Inactive',
  complete: 'Complete',
}

const statusHints: Record<string, string> = {
  active: 'Accepting responses',
  inactive: 'Paused, link closed',
  complete: 'Closed permanently',
}

/**
 * Status badge that doubles as the status menu trigger.
 * Studies with no allowed transitions render as a plain badge.
 */
export default function StatusSelect({
  studyId,
  currentStatus,
  canManage = true,
}: {
  studyId: string
  currentStatus: StudyStatus
  canManage?: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (!menuOpen) return
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [menuOpen])

  const options = canManage ? transitions[currentStatus] ?? [] : []
  const style = statusBadge[currentStatus]
  // Active studies are live: their dot emits a soft pulse
  const live = currentStatus === 'active'

  if (options.length === 0) {
    return (
      <span className={`${statusPillBase} ${style.pill}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${style.dot} ${live ? 'pulse-dot' : ''}`} />
        {currentStatus}
      </span>
    )
  }

  function applyChange(status: string) {
    startTransition(async () => {
      await updateStudyStatus(studyId, status)
      router.refresh()
    })
  }

  function handleSelect(newStatus: string) {
    setMenuOpen(false)
    if (newStatus === 'complete') {
      setShowCompleteModal(true)
    } else {
      applyChange(newStatus)
    }
  }

  return (
    <>
      <div className="relative inline-block" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          disabled={isPending}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          title="Change status"
          className={`${statusPillBase} pr-1.5 transition-shadow hover:shadow-[0_0_0_3px_rgba(11,18,56,0.05)] disabled:opacity-50 ${
            style.pill
          } ${menuOpen ? 'shadow-[0_0_0_3px_rgba(11,18,56,0.06)]' : ''}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${style.dot} ${live ? 'pulse-dot' : ''}`} />
          {isPending ? 'Updating…' : currentStatus}
          <ChevronDown
            className={`w-3 h-3 opacity-70 transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`}
            strokeWidth={2.5}
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            className="absolute left-0 top-full mt-1.5 w-64 bg-white rounded-lg shadow-pop border border-line p-1 z-20"
          >
            <p className="px-3 pt-1.5 pb-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-gray-400">
              Change status
            </p>
            {/* Current status, shown for orientation */}
            <div className="w-full px-3 py-2 rounded-md flex items-center gap-2.5 text-sm text-gray-400 cursor-default">
              <span className={`w-2 h-2 rounded-full ${style.dot}`} />
              <span className="flex-1 capitalize">{currentStatus}</span>
              <Check className="w-4 h-4 text-gray-400" strokeWidth={2.25} />
            </div>
            {options.map((s) => (
              <button
                key={s}
                type="button"
                role="menuitem"
                onClick={() => handleSelect(s)}
                className="w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
              >
                <span className={`w-2 h-2 rounded-full ${statusBadge[s as StudyStatus].dot}`} />
                <span className="flex-1">{statusLabels[s]}</span>
                <span className="text-xs text-gray-400">{statusHints[s]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {showCompleteModal && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-sm">
            <h2 className="text-lg font-semibold tracking-tight text-ink mb-2">Mark as Complete?</h2>
            <p className="text-sm text-gray-500 mb-6">
              Once marked as Complete, this study cannot be reactivated. It will be permanently
              closed to new submissions.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setShowCompleteModal(false)
                  applyChange('complete')
                }}
                disabled={isPending}
                className="w-full bg-ink text-white py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 disabled:opacity-50 transition-colors"
              >
                Mark as Complete
              </button>
              <button
                onClick={() => setShowCompleteModal(false)}
                className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
