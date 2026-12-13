'use client'

import { useState, useTransition } from 'react'
import type { StudyData, StudyQuestion, SortEntry } from '../types'
import { submitSurvey } from '../actions'
import Select from '@/components/ui/Select'
import PrivacyHint from './PrivacyHint'

function TextQuestion({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type your answer…"
      className="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info"
    />
  )
}

function YesNoQuestion({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-3">
      {['Yes', 'No'].map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium border transition-colors ${
            value === opt
              ? 'bg-ink text-white border-info'
              : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function DropdownQuestion({
  question,
  value,
  onChange,
}: {
  question: StudyQuestion
  value: string
  onChange: (v: string) => void
}) {
  return (
    <Select
      size="lg"
      value={value}
      onChange={onChange}
      placeholder="Select an option…"
      className="w-full"
      options={Array.from(new Set((question.options ?? []).filter((o) => o.trim() !== ''))).map(
        (opt) => ({ value: opt, label: opt }),
      )}
    />
  )
}

export default function PostQuestionsScreen({
  study,
  participantId,
  answers,
  postAnswers,
  sortMap,
  startedAt,
  onAnswerChange,
  onSubmitted,
}: {
  study: StudyData
  participantId: string
  answers: Record<string, string>
  postAnswers: Record<string, string>
  sortMap: Record<string, SortEntry>
  startedAt: string
  onAnswerChange: (qId: string, value: string) => void
  onSubmitted: () => void
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const allRequiredAnswered = study.post_questions
    .filter((q) => q.is_required)
    .every((q) => (postAnswers[q.id] ?? '').trim() !== '')

  function handleSubmit() {
    setError(null)
    startTransition(async () => {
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

      const result = await submitSurvey({
        studyId: study.id,
        participantId,
        preSurveyAnswers: answers,
        postStudyAnswers: postAnswers,
        cardSortResult,
        postSortComment: null,
        allCardsSorted,
        startedAt,
        submittedAt,
        timeTakenSeconds,
      })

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
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-1">A few last questions</h1>
        <p className="text-sm text-gray-500 mb-5">
          Questions marked with <span className="text-alert-text">*</span> are required.
        </p>
        <PrivacyHint className="mb-8" />

        <div className="flex flex-col gap-8">
          {study.post_questions.map((q) => (
            <div key={q.id}>
              <label className="block text-sm font-medium text-ink mb-3">
                {q.question_text}
                {q.is_required && <span className="text-alert-text ml-1">*</span>}
              </label>

              {q.question_type === 'text' && (
                <TextQuestion
                  value={postAnswers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
              {q.question_type === 'yes_no' && (
                <YesNoQuestion
                  value={postAnswers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
              {q.question_type === 'dropdown' && (
                <DropdownQuestion
                  question={q}
                  value={postAnswers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
            </div>
          ))}
        </div>

        {error && <p className="text-sm text-alert-text mt-6">{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={!allRequiredAnswered || isPending}
          className="mt-10 w-full bg-ink text-white py-3 rounded-md text-sm font-medium hover:bg-ink-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Submitting…' : 'Submit'}
        </button>
      </div>
    </main>
  )
}
