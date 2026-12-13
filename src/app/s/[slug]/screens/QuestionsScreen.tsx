'use client'

import { ArrowRight } from 'lucide-react'
import type { StudyData, StudyQuestion } from '../types'
import Select from '@/components/ui/Select'
import PrivacyHint from './PrivacyHint'

function TextQuestion({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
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

function YesNoQuestion({
  value,
  onChange,
}: {
  value: string
  onChange: (v: string) => void
}) {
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

export default function QuestionsScreen({
  study,
  answers,
  onAnswerChange,
  onComplete,
}: {
  study: StudyData
  answers: Record<string, string>
  onAnswerChange: (qId: string, value: string) => void
  onComplete: () => void
}) {
  const allRequiredAnswered = study.questions
    .filter((q) => q.is_required)
    .every((q) => (answers[q.id] ?? '').trim() !== '')

  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-card shadow-card border border-line p-10 w-full max-w-lg">
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-1">A few quick questions</h1>
        <p className="text-sm text-gray-500 mb-5">
          Questions marked with <span className="text-alert-text">*</span> are required.
        </p>
        <PrivacyHint className="mb-8" />

        <div className="flex flex-col gap-8">
          {study.questions.map((q) => (
            <div key={q.id}>
              <label className="block text-sm font-medium text-ink mb-3">
                {q.question_text}
                {q.is_required && <span className="text-alert-text ml-1">*</span>}
              </label>

              {q.question_type === 'text' && (
                <TextQuestion
                  value={answers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
              {q.question_type === 'yes_no' && (
                <YesNoQuestion
                  value={answers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
              {q.question_type === 'dropdown' && (
                <DropdownQuestion
                  question={q}
                  value={answers[q.id] ?? ''}
                  onChange={(v) => onAnswerChange(q.id, v)}
                />
              )}
            </div>
          ))}
        </div>

        <button
          onClick={onComplete}
          disabled={!allRequiredAnswered}
          className="group mt-10 w-full bg-ink text-white py-3 rounded-md text-sm font-medium hover:bg-ink-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Start sorting <ArrowRight className="w-4 h-4 inline-block transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
        </button>
      </div>
    </main>
  )
}
