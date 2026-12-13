'use client'

import { useState, useTransition } from 'react'
import type { StudyData, SortEntry } from '../types'
import { submitSurvey } from '../actions'

const MAX_CHARS = 500

export default function PostCommentScreen({
  study,
  participantId,
  answers,
  sortMap,
  startedAt,
  onSubmitted,
}: {
  study: StudyData
  participantId: string
  answers: Record<string, string>
  sortMap: Record<string, SortEntry>
  startedAt: string
  onSubmitted: () => void
}) {
  // PostCommentScreen is only shown when there are no post-study questions
  const [comment, setComment] = useState('')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function buildPayload(includeComment: boolean) {
    const cardSortResult = Object.entries(sortMap)
      .filter(([, entry]) => entry.categoryId !== null)
      .map(([cardId, entry]) => ({
        card_id: cardId,
        category_id: entry.categoryId as string,
        sort_sequence: entry.sequence,
      }))

    const allCardsSorted = cardSortResult.length === study.cards.length
    const submittedAt = new Date().toISOString()
    const timeTakenSeconds = Math.max(
      0,
      Math.floor((new Date(submittedAt).getTime() - new Date(startedAt).getTime()) / 1000)
    )

    return {
      studyId: study.id,
      participantId,
      preSurveyAnswers: answers,
      postStudyAnswers: {},
      cardSortResult,
      postSortComment: includeComment && comment.trim() ? comment.trim() : null,
      allCardsSorted,
      startedAt,
      submittedAt,
      timeTakenSeconds,
    }
  }

  function handleSubmit(includeComment: boolean) {
    setError(null)
    startTransition(async () => {
      const result = await submitSurvey(buildPayload(includeComment))
      if (result.error) {
        setError(result.error)
        return
      }
      onSubmitted()
    })
  }

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-card shadow-card border border-line p-10 w-full max-w-lg">
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-2">One last thing</h1>
        <p className="text-sm text-gray-500 mb-6">
          Anything you&apos;d like to share about how you grouped these cards?
        </p>

        <textarea
          rows={5}
          maxLength={MAX_CHARS}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional. Share your thoughts, but please leave out personal details."
          disabled={isPending}
          className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info resize-none"
        />
        <p className="text-xs text-gray-500 text-right mt-1 mb-6">
          {comment.length} / {MAX_CHARS}
        </p>

        {error && <p className="text-sm text-alert-text mb-4">{error}</p>}

        <div className="flex flex-col gap-3">
          <button
            onClick={() => handleSubmit(true)}
            disabled={isPending}
            className="w-full bg-ink text-white py-3 rounded-md text-sm font-medium hover:bg-ink-2 disabled:opacity-50 transition-colors"
          >
            {isPending ? 'Submitting…' : 'Submit'}
          </button>
          <button
            onClick={() => handleSubmit(false)}
            disabled={isPending}
            className="w-full border border-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            Skip and submit
          </button>
        </div>
      </div>
    </main>
  )
}
