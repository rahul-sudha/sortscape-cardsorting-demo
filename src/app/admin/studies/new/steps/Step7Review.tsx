'use client'

import { useState, useTransition } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { StepProps, StudyFormData } from '../types'
import StepFooter from '../StepFooter'

type Step7Props = StepProps & {
  publishAction: (data: StudyFormData) => Promise<{ error?: string } | void>
  draftAction: (data: StudyFormData) => Promise<{ error?: string } | void>
  isEdit: boolean
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em] mb-3">{title}</h3>
      <div className="bg-canvas rounded-lg p-4">{children}</div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between py-1.5">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-medium text-ink">{value}</span>
    </div>
  )
}

export default function Step7Review({ data, onBack, publishAction, draftAction }: Step7Props) {
  const [publishError, setPublishError] = useState<string | null>(null)
  const [isPublishing, startPublish] = useTransition()
  const [isDrafting, startDraft] = useTransition()

  const isPending = isPublishing || isDrafting
  const canSubmit = data.cards.length > 0 && data.categories.length > 0

  function handlePublish() {
    setPublishError(null)
    startPublish(async () => {
      const result = await publishAction(data)
      if (result?.error) setPublishError(result.error)
    })
  }

  function handleSaveDraft() {
    setPublishError(null)
    startDraft(async () => {
      const result = await draftAction(data)
      if (result?.error) setPublishError(result.error)
    })
  }

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Review & Publish</h2>
      <p className="text-sm text-gray-500 mb-6">
        Review your study before publishing. Published studies are immediately live.
      </p>

      <div className="bg-white rounded-card shadow-card border border-line p-8 flex flex-col gap-8">
        <Section title="Study overview">
          <Row label="Study name" value={data.name} />
          <Row label="Sort type" value="Closed" />
          <Row label="Target submissions" value={data.target_submissions} />
        </Section>

        <Section title="Welcome page">
          <Row label="Title" value={data.welcome_title} />
          {data.welcome_closing && <Row label="Closing note" value={data.welcome_closing} />}
        </Section>

        <Section title={`Pre-study questions (${data.questions.length})`}>
          {data.questions.length === 0 ? (
            <p className="text-sm text-gray-500">No questions added.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {data.questions.map((q, i) => (
                <div key={q.id} className="flex items-start gap-3 py-1.5">
                  <span className="text-xs text-gray-500 w-4 flex-shrink-0 mt-0.5">{i + 1}.</span>
                  <div className="flex-1">
                    <span className="text-sm text-ink">{q.question_text}</span>
                    <span className="ml-2 text-xs text-gray-500 capitalize">
                      ({q.question_type.replace('_', ' ')}{q.is_required ? ' · required' : ''})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title={`Cards (${data.cards.length})`}>
          {data.cards.length === 0 ? (
            <p className="text-sm text-alert-text">No cards added — go back to Step 4.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {data.cards.map((c) => (
                <span
                  key={c.id}
                  className="bg-white border border-gray-200 text-sm text-ink px-3 py-1 rounded-md"
                >
                  {c.label}
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section title={`Post-study questions (${data.post_study_questions.length})`}>
          {data.post_study_questions.length === 0 ? (
            <p className="text-sm text-gray-500">
              {data.show_fallback_comment
                ? 'No questions added. A general comment box will be shown.'
                : 'No questions added. Participants will go straight to the end.'}
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {data.post_study_questions.map((q, i) => (
                <div key={q.id} className="flex items-start gap-3 py-1.5">
                  <span className="text-xs text-gray-500 w-4 flex-shrink-0 mt-0.5">{i + 1}.</span>
                  <div className="flex-1">
                    <span className="text-sm text-ink">{q.question_text}</span>
                    <span className="ml-2 text-xs text-gray-500 capitalize">
                      ({q.question_type.replace('_', ' ')}{q.is_required ? ' · required' : ''})
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title={`Categories (${data.categories.length})`}>
          {data.categories.length === 0 ? (
            <p className="text-sm text-alert-text">No categories added — go back to Step 4.</p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {data.categories.map((cat, i) => (
                <div key={cat.id} className="flex items-start gap-3 py-1.5">
                  <span className="text-xs text-gray-500 w-4 flex-shrink-0 mt-0.5">{i + 1}.</span>
                  <div>
                    <span className="text-sm font-medium text-ink">{cat.name}</span>
                    {cat.description && (
                      <span className="ml-2 text-xs text-gray-500">{cat.description}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {publishError && (
          <p className="text-sm text-alert-text bg-alert-tint border border-alert-line rounded-md px-4 py-3">
            {publishError}
          </p>
        )}
      </div>

      <StepFooter>
        <button
          onClick={onBack}
          disabled={isPending}
          className="group bg-white border border-gray-200 text-gray-600 px-6 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-x-[3px]" /> Back
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveDraft}
            disabled={isPending}
            className="bg-white border border-gray-200 text-gray-600 px-6 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            {isDrafting ? 'Saving…' : 'Save as draft'}
          </button>
          <button
            onClick={handlePublish}
            disabled={isPending || !canSubmit}
            className="bg-ink text-white px-8 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 disabled:cursor-not-allowed transition-colors"
          >
            {isPublishing ? 'Publishing…' : 'Publish study'}
          </button>
        </div>
      </StepFooter>
    </div>
  )
}
