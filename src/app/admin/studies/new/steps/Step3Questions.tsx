'use client'

import { useState } from 'react'
import type { StepProps, Question, QuestionType } from '../types'

const inputCn =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo w-full'

function genId() {
  return Math.random().toString(36).slice(2, 10)
}

const TYPE_LABELS: Record<QuestionType, string> = {
  text: 'Text',
  yes_no: 'Yes / No',
  dropdown: 'Dropdown',
}

export default function Step3Questions({ data, update, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  function addQuestion() {
    if (data.questions.length >= 6) return
    update({
      questions: [
        ...data.questions,
        { id: genId(), question_text: '', question_type: 'text', is_required: false, options: ['', ''] },
      ],
    })
  }

  function removeQuestion(id: string) {
    update({ questions: data.questions.filter((q) => q.id !== id) })
    setErrors((p) => { const n = { ...p }; delete n[id]; return n })
  }

  function updateQuestion(id: string, partial: Partial<Question>) {
    update({ questions: data.questions.map((q) => (q.id === id ? { ...q, ...partial } : q)) })
    if (partial.question_text !== undefined) setErrors((p) => ({ ...p, [id]: '' }))
  }

  function moveUp(index: number) {
    if (index === 0) return
    const q = [...data.questions]
    ;[q[index - 1], q[index]] = [q[index], q[index - 1]]
    update({ questions: q })
  }

  function moveDown(index: number) {
    if (index === data.questions.length - 1) return
    const q = [...data.questions]
    ;[q[index], q[index + 1]] = [q[index + 1], q[index]]
    update({ questions: q })
  }

  function addOption(qId: string) {
    update({
      questions: data.questions.map((q) =>
        q.id === qId && q.options.length < 5 ? { ...q, options: [...q.options, ''] } : q
      ),
    })
  }

  function removeOption(qId: string, i: number) {
    update({
      questions: data.questions.map((q) =>
        q.id === qId ? { ...q, options: q.options.filter((_, idx) => idx !== i) } : q
      ),
    })
  }

  function updateOption(qId: string, i: number, value: string) {
    update({
      questions: data.questions.map((q) =>
        q.id === qId ? { ...q, options: q.options.map((o, idx) => (idx === i ? value : o)) } : q
      ),
    })
  }

  function validate() {
    const e: Record<string, string> = {}
    data.questions.forEach((q) => {
      if (!q.question_text.trim()) e[q.id] = 'Question text is required'
      if (q.question_type === 'dropdown' && q.options.filter(Boolean).length < 2)
        e[`${q.id}_opts`] = 'Add at least 2 options'
    })
    return e
  }

  function handleNext() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onNext()
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-apryse-navy mb-1">Pre-Study Questions</h2>
      <p className="text-sm text-gray-500 mb-6">
        Optional questions shown to participants before the card sort. Up to 6 questions.
      </p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col gap-4">
        {data.questions.length === 0 && (
          <p className="text-sm text-gray-400 text-center py-6">
            No questions yet. Add one below.
          </p>
        )}

        {data.questions.map((q, index) => (
          <div key={q.id} className="border border-gray-100 rounded-xl p-5 flex flex-col gap-4">
            {/* Header row */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Question {index + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed text-xs"
                  title="Move up"
                >
                  ▲
                </button>
                <button
                  onClick={() => moveDown(index)}
                  disabled={index === data.questions.length - 1}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed text-xs"
                  title="Move down"
                >
                  ▼
                </button>
                <button
                  onClick={() => removeQuestion(q.id)}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors text-sm"
                  title="Remove question"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Question text */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Question text <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={q.question_text}
                onChange={(e) => updateQuestion(q.id, { question_text: e.target.value })}
                className={inputCn}
                placeholder="e.g. What is your role?"
              />
              {errors[q.id] && <p className="text-xs text-red-500">{errors[q.id]}</p>}
            </div>

            {/* Type + Required */}
            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-sm font-medium text-gray-700">Type</label>
                <select
                  value={q.question_type}
                  onChange={(e) =>
                    updateQuestion(q.id, {
                      question_type: e.target.value as QuestionType,
                      options: e.target.value === 'dropdown' && q.options.length < 2 ? ['', ''] : q.options,
                    })
                  }
                  className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo bg-white"
                >
                  {(Object.entries(TYPE_LABELS) as [QuestionType, string][]).map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Required toggle */}
              <label className="flex items-center gap-2 cursor-pointer mt-5">
                <div
                  className={`relative w-9 h-5 rounded-full transition-colors ${
                    q.is_required ? 'bg-apryse-indigo' : 'bg-gray-200'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      q.is_required ? 'translate-x-4' : 'translate-x-0.5'
                    }`}
                  />
                </div>
                <span className="text-sm font-medium text-gray-600">Required</span>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={q.is_required}
                  onChange={(e) => updateQuestion(q.id, { is_required: e.target.checked })}
                />
              </label>
            </div>

            {/* Dropdown options */}
            {q.question_type === 'dropdown' && (
              <div className="flex flex-col gap-2 pl-4 border-l-2 border-apryse-gray">
                <label className="text-sm font-medium text-gray-700">
                  Options <span className="font-normal text-gray-400">(2–5)</span>
                </label>
                {errors[`${q.id}_opts`] && (
                  <p className="text-xs text-red-500">{errors[`${q.id}_opts`]}</p>
                )}
                {q.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(q.id, i, e.target.value)}
                      placeholder={`Option ${i + 1}`}
                      className={inputCn}
                    />
                    {q.options.length > 2 && (
                      <button
                        onClick={() => removeOption(q.id, i)}
                        className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors text-sm flex-shrink-0"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                {q.options.length < 5 && (
                  <button
                    onClick={() => addOption(q.id)}
                    className="self-start text-sm text-apryse-indigo font-medium hover:underline"
                  >
                    + Add option
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {data.questions.length < 6 && (
          <button
            onClick={addQuestion}
            className="self-start border border-dashed border-gray-300 text-gray-500 hover:border-apryse-indigo hover:text-apryse-indigo px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            + Add question
          </button>
        )}
        {data.questions.length === 6 && (
          <p className="text-xs text-gray-400">Maximum of 6 questions reached.</p>
        )}
      </div>

      <div className="flex justify-between pt-6">
        <button
          onClick={onBack}
          className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          className="bg-apryse-indigo text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
