'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { StudyFormData } from './types'
import StepIndicator from './StepIndicator'
import Step1BasicInfo from './steps/Step1BasicInfo'
import Step2WelcomePage from './steps/Step2WelcomePage'
import Step3Questions from './steps/Step3Questions'
import Step4CardsCategories from './steps/Step4CardsCategories'
import Step5Instructions from './steps/Step5Instructions'
import Step6PostStudyQuestions from './steps/Step6PostStudyQuestions'
import Step7Review from './steps/Step7Review'
import { publishStudy, saveDraft } from './actions'
import { updateAndPublish, updateDraft } from '../[id]/edit/actions'

const defaultData: StudyFormData = {
  name: '',
  sort_type: 'closed',
  target_submissions: 30,
  welcome_title: 'Welcome to the card sort study!',
  welcome_body:
    'In this study, you will help us understand how people naturally group and organise information.\n\nThere are no right or wrong answers — we are simply interested in your perspective.',
  welcome_closing: 'There are no wrong answers — sort based on what feels natural to you.',
  questions: [],
  cards: [],
  categories: [],
  post_study_questions: [],
  show_fallback_comment: true,
  instructions:
    "You'll see a list of cards on the left and categories on the right. Drag each card into the category you think it belongs to. You can move cards between categories at any time. There are no wrong answers — sort based on what feels natural to you.",
}

export default function NewStudyForm({
  initialData,
  studyId,
}: {
  initialData?: StudyFormData
  studyId?: string
} = {}) {
  const router = useRouter()
  const isEdit = !!studyId
  const [step, setStep] = useState(0)
  // In edit mode all steps are pre-filled so start fully unlocked (index 6 = last step)
  const [maxVisitedStep, setMaxVisitedStep] = useState(isEdit ? 6 : 0)
  const [data, setData] = useState<StudyFormData>(initialData ?? defaultData)
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [isSavingDraft, startSavingDraft] = useTransition()

  function handleSaveDraftAndLeave() {
    startSavingDraft(async () => {
      await draftAction(data)
      router.push('/admin/dashboard')
    })
  }

  function update(partial: Partial<StudyFormData>) {
    setData((prev) => ({ ...prev, ...partial }))
  }

  // Decide which server actions to use based on create vs edit mode
  const publishAction = isEdit
    ? (formData: StudyFormData) => updateAndPublish(studyId, formData)
    : publishStudy

  const draftAction = isEdit
    ? (formData: StudyFormData) => updateDraft(studyId, formData)
    : saveDraft

  function goNext() {
    setStep((s) => {
      const next = s + 1
      setMaxVisitedStep((prev) => Math.max(prev, next))
      return next
    })
  }

  const stepProps = {
    data,
    update,
    onNext: goNext,
    onBack: () => setStep((s) => s - 1),
  }

  return (
    <>
      {/* Cancel / discard modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-sm">
            <h2 className="text-lg font-semibold tracking-tight text-ink mb-2">
              {isEdit ? 'Discard changes?' : 'Cancel study creation?'}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              {isEdit
                ? 'Any unsaved changes will be lost.'
                : 'If you cancel now, all progress will be lost. Are you sure?'}
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setShowCancelModal(false)}
                disabled={isSavingDraft}
                className="w-full bg-ink text-white py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors disabled:opacity-50"
              >
                Keep editing
              </button>
              {!isEdit && (
                <button
                  onClick={handleSaveDraftAndLeave}
                  disabled={isSavingDraft}
                  className="w-full border border-gray-200 text-gray-700 py-2.5 rounded-md text-sm font-semibold hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  {isSavingDraft ? 'Saving…' : 'Save as draft'}
                </button>
              )}
              <button
                onClick={() => router.push('/admin/dashboard')}
                disabled={isSavingDraft}
                className="w-full border border-alert-line text-alert-text py-2.5 rounded-md text-sm font-semibold hover:bg-alert-tint transition-colors disabled:opacity-50"
              >
                {isEdit ? 'Discard changes' : 'Discard and cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col min-h-0">
        {/* Subheader */}
        <div className="bg-white">
          <div className="max-w-[1440px] mx-auto px-8 pt-6 pb-4 flex items-end justify-between">
            <div>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-gray-500">
                Step {step + 1} of 7
              </p>
              <h1 className="text-xl font-semibold tracking-tight text-ink mt-1">
                {isEdit ? 'Edit study' : 'Create new study'}
              </h1>
            </div>
            <button
              onClick={() => setShowCancelModal(true)}
              className="text-sm font-medium text-gray-600 px-3 py-1.5 rounded-md border border-line hover:bg-gray-50 hover:text-ink transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>

        {/* Stepper stays pinned under the nav while the step scrolls */}
        <div className="sticky top-14 z-30">
          <StepIndicator
            currentStep={step}
            maxVisitedStep={maxVisitedStep}
            onStepClick={setStep}
          />
        </div>

        <div className="max-w-[1440px] mx-auto w-full px-8 pt-8 pb-28">
          {step === 0 && <Step1BasicInfo {...stepProps} />}
          {step === 1 && <Step2WelcomePage {...stepProps} />}
          {step === 2 && <Step3Questions {...stepProps} />}
          {step === 3 && <Step4CardsCategories {...stepProps} />}
          {step === 4 && <Step5Instructions {...stepProps} />}
          {step === 5 && <Step6PostStudyQuestions {...stepProps} />}
          {step === 6 && (
            <Step7Review
              {...stepProps}
              publishAction={publishAction}
              draftAction={draftAction}
              isEdit={isEdit}
            />
          )}
        </div>
      </div>
    </>
  )
}
