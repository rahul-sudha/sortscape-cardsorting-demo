'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, ShieldCheck, X } from 'lucide-react'
import type { StepProps, Question, QuestionType } from '../types'
import Select from '@/components/ui/Select'
import StepFooter from '../StepFooter'

const inputCn =
  'border border-gray-200 rounded-md px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info w-full'

function genId() {
  return Math.random().toString(36).slice(2, 10)
}

const TYPE_LABELS: Record<QuestionType, string> = {
  text: 'Text',
  yes_no: 'Yes / No',
  dropdown: 'Dropdown',
}

export default function Step6PostStudyQuestions({ data, update, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  const questions = data.post_study_questions
  const hasQuestions = questions.length > 0

  function addQuestion() {
    if (questions.length >= 6) return
    update({
      post_study_questions: [
        ...questions,
        { id: genId(), question_text: '', question_type: 'text', is_required: false, options: ['', ''] },
      ],
    })
  }

  function removeQuestion(id: string) {
    update({ post_study_questions: questions.filter((q) => q.id !== id) })
    setErrors((p) => { const n = { ...p }; delete n[id]; return n })
  }

  function updateQuestion(id: string, partial: Partial<Question>) {
    update({ post_study_questions: questions.map((q) => (q.id === id ? { ...q, ...partial } : q)) })
    if (partial.question_text !== undefined) setErrors((p) => ({ ...p, [id]: '' }))
  }

  function moveUp(index: number) {
    if (index === 0) return
    const q = [...questions]
    ;[q[index - 1], q[index]] = [q[index], q[index - 1]]
    update({ post_study_questions: q })
  }

  function moveDown(index: number) {
    if (index === questions.length - 1) return
    const q = [...questions]
    ;[q[index], q[index + 1]] = [q[index + 1], q[index]]
    update({ post_study_questions: q })
  }

  function addOption(qId: string) {
    update({
      post_study_questions: questions.map((q) =>
        q.id === qId && q.options.length < 5 ? { ...q, options: [...q.options, ''] } : q
      ),
    })
  }

  function removeOption(qId: string, i: number) {
    update({
      post_study_questions: questions.map((q) =>
        q.id === qId ? { ...q, options: q.options.filter((_, idx) => idx !== i) } : q
      ),
    })
  }

  function updateOption(qId: string, i: number, value: string) {
    update({
      post_study_questions: questions.map((q) =>
        q.id === qId ? { ...q, options: q.options.map((o, idx) => (idx === i ? value : o)) } : q
      ),
    })
  }

  function validate() {
    const e: Record<string, string> = {}
    questions.forEach((q) => {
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
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Post-Study Questions</h2>
      <p className="text-sm text-gray-500 mb-4">
        Optional questions shown to participants after the card sort. Up to 6 questions.
      </p>
      <p className="flex items-start gap-2 text-xs text-gray-600 bg-fog border border-line rounded-md px-3 py-2.5 mb-6">
        <ShieldCheck className="w-4 h-4 flex-shrink-0 text-gray-500" aria-hidden />
        Avoid questions that ask for names, emails, ages or other personal details.
      </p>

      <div className="bg-white rounded-card shadow-card border border-line p-8 flex flex-col gap-4">
        {questions.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-6">
            No questions yet. Add one below.
          </p>
        )}

        {questions.map((q, index) => (
          <div key={q.id} className="border border-gray-100 rounded-lg p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em]">
                Question {index + 1}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs"
                  title="Move up"
                >▲</button>
                <button
                  onClick={() => moveDown(index)}
                  disabled={index === questions.length - 1}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed text-xs"
                  title="Move down"
                >▼</button>
                <button
                  onClick={() => removeQuestion(q.id)}
                  className="w-7 h-7 flex items-center justify-center rounded border border-gray-200 text-gray-500 hover:text-alert-text hover:border-alert-line transition-colors"
                  title="Remove question"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Question text {q.is_required && <span className="text-alert-text">*</span>}
              </label>
              <input
                type="text"
                value={q.question_text}
                onChange={(e) => updateQuestion(q.id, { question_text: e.target.value })}
                className={inputCn}
                placeholder="e.g. How easy was it to sort these cards?"
              />
              {errors[q.id] && <p className="text-xs text-alert-text">{errors[q.id]}</p>}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-1.5 flex-1">
                <label className="text-sm font-medium text-gray-700">Type</label>
                <Select
                  value={q.question_type}
                  onChange={(t) =>
                    updateQuestion(q.id, {
                      question_type: t,
                      options: t === 'dropdown' && q.options.length < 2 ? ['', ''] : q.options,
                    })
                  }
                  options={(Object.entries(TYPE_LABELS) as [QuestionType, string][]).map(([v, label]) => ({
                    value: v,
                    label,
                  }))}
                  ariaLabel="Question type"
                  className="min-w-[180px]"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-5">
                <div
                  className={`relative w-9 h-5 rounded-full transition-colors ${
                    q.is_required ? 'bg-ink' : 'bg-gray-200'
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

            {q.question_type === 'dropdown' && (
              <div className="flex flex-col gap-2 pl-4 border-l-2 border-gray-200">
                <label className="text-sm font-medium text-gray-700">
                  Options <span className="font-normal text-gray-500">(2–5)</span>
                </label>
                {errors[`${q.id}_opts`] && (
                  <p className="text-xs text-alert-text">{errors[`${q.id}_opts`]}</p>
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
                        className="w-7 h-7 flex items-center justify-center text-gray-500 hover:text-alert-text transition-colors flex-shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
                {q.options.length < 5 && (
                  <button
                    onClick={() => addOption(q.id)}
                    className="self-start text-sm text-success-text font-medium hover:underline"
                  >
                    + Add option
                  </button>
                )}
              </div>
            )}
          </div>
        ))}

        {questions.length < 6 && (
          <button
            onClick={addQuestion}
            className="self-start border border-dashed border-gray-300 text-gray-500 hover:border-info hover:text-success-text px-4 py-2.5 rounded-md text-sm font-medium transition-colors"
          >
            + Add question
          </button>
        )}
        {questions.length === 6 && (
          <p className="text-xs text-gray-500">Maximum of 6 questions reached.</p>
        )}

        {/* Fallback comment checkbox */}
        <div className={`border-t border-gray-100 pt-4 mt-2 ${hasQuestions ? 'opacity-40' : ''}`}>
          <label className={`flex items-center gap-3 ${hasQuestions ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
            <input
              type="checkbox"
              checked={!hasQuestions && data.show_fallback_comment}
              disabled={hasQuestions}
              onChange={(e) => update({ show_fallback_comment: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-success-text focus:ring-info/40"
            />
            <div>
              <p className="text-sm font-medium text-gray-700">
                Show a general comment box if no questions are defined
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Gives participants a free-text field to share any thoughts after sorting.
                {hasQuestions && ' Disabled when post-study questions are set.'}
              </p>
            </div>
          </label>
        </div>
      </div>

      <StepFooter>
        <button
          onClick={onBack}
          className="group bg-white border border-gray-200 text-gray-600 px-6 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-x-[3px]" /> Back
        </button>
        <button
          onClick={handleNext}
          className="group bg-ink text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          Next <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
        </button>
      </StepFooter>
    </div>
  )
}
