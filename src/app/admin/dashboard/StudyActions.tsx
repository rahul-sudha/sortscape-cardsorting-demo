'use client'

import { useState, useRef, useEffect, useTransition } from 'react'
import { Check, Link2, Copy, Trash2, Ellipsis } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { deleteStudy, duplicateStudy } from './actions'

export default function StudyActions({
  studyId,
  studyName,
  slug,
  status,
  isOwner,
  isAdmin,
}: {
  studyId: string
  studyName: string
  slug: string | null
  status: string
  isOwner: boolean
  isAdmin: boolean
}) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()
  const menuRef = useRef<HTMLDivElement>(null)

  const canManage = isOwner || isAdmin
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

  function handleDuplicate() {
    setMenuOpen(false)
    startTransition(async () => {
      await duplicateStudy(studyId)
      router.refresh()
    })
  }

  function handleDeleteConfirm() {
    startTransition(async () => {
      await deleteStudy(studyId)
      setShowDeleteModal(false)
      router.refresh()
    })
  }

  // Non-owner drafts: only show kebab with Duplicate
  // Non-owner published: show View results + kebab with Copy Link + Duplicate
  const showEditLink = canManage && isDraft
  const showViewResults = !isDraft
  const showDelete = canManage

  return (
    <>
      {showDeleteModal && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-sm">
            <h2 className="text-lg font-semibold tracking-tight text-ink mb-2">Delete study?</h2>
            <p className="text-sm text-gray-500 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-medium text-ink">{studyName}</span>? This will
              permanently delete the study and all its submissions. This cannot be undone.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={handleDeleteConfirm}
                disabled={isPending}
                className="w-full bg-alert-text text-white py-2.5 rounded-md text-sm font-semibold hover:bg-alert-text disabled:opacity-50 transition-colors"
              >
                {isPending ? 'Deleting…' : 'Delete'}
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isPending}
                className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {showEditLink && (
          <Link
            href={`/admin/studies/${studyId}/edit`}
            className="text-sm font-medium text-ink whitespace-nowrap px-2.5 py-1 rounded-md border border-line hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            Edit study
          </Link>
        )}
        {showViewResults && (
          <Link
            href={`/admin/studies/${studyId}/results`}
            className="text-sm font-medium text-ink whitespace-nowrap px-2.5 py-1 rounded-md border border-line hover:bg-gray-50 hover:border-gray-300 transition-colors"
          >
            View results
          </Link>
        )}

        {/* Kebab menu — always shown (duplicate available to everyone) */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            title="More options"
            disabled={isPending}
            className={`w-7 h-7 flex items-center justify-center rounded-md border transition-colors disabled:opacity-50 ${
              menuOpen
                ? 'border-gray-300 text-ink bg-gray-50'
                : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
            }`}
          >
            <Ellipsis className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-lg shadow-pop border border-line p-1 z-20">
              {canCopyLink && (
                <button
                  onClick={handleCopy}
                  className="group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-success-text flex-shrink-0" strokeWidth={2.5} />
                      <span className="text-success-text font-medium">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-4 h-4 flex-shrink-0 transition-transform duration-300 ease-out group-hover:-rotate-45" />
                      Copy shareable link
                    </>
                  )}
                </button>
              )}

              <button
                onClick={handleDuplicate}
                className="group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
              >
                <Copy className="w-4 h-4 flex-shrink-0 transition-transform duration-200 ease-out group-hover:-rotate-6 group-hover:scale-110" />
                Duplicate study
              </button>

              {showDelete && (
                <button
                  onClick={() => { setMenuOpen(false); setShowDeleteModal(true) }}
                  className="group w-full text-left px-3 py-2 rounded-md text-sm text-alert-text hover:bg-alert-tint flex items-center gap-2.5 transition-colors"
                >
                  <Trash2 className="w-4 h-4 flex-shrink-0 transition-transform duration-200 ease-out group-hover:-rotate-12" />
                  Delete study
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
