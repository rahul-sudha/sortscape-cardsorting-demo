'use client'

import type { StudyData, StudyQuestion } from '../types'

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
      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo"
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
          className={`px-6 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
            value === opt
              ? 'bg-apryse-indigo text-white border-apryse-indigo'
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
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-apryse-indigo"
    >
      <option value="">Select an option…</option>
      {(question.options ?? []).map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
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
    <main className="min-h-screen bg-apryse-gray flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-apryse-navy mb-1">A few quick questions</h1>
        <p className="text-sm text-gray-400 mb-8">
          Questions marked with <span className="text-red-500">*</span> are required.
        </p>

        <div className="flex flex-col gap-8">
          {study.questions.map((q) => (
            <div key={q.id}>
              <label className="block text-sm font-medium text-apryse-navy mb-3">
                {q.question_text}
                {q.is_required && <span className="text-red-500 ml-1">*</span>}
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
          className="mt-10 w-full bg-apryse-indigo text-white py-3 rounded-xl font-semibold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
        >
          Start sorting →
        </button>
      </div>
    </main>
  )
}
