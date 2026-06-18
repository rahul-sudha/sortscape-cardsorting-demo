'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { StudyFormData } from './types'
import StepIndicator from './StepIndicator'
import Step1BasicInfo from './steps/Step1BasicInfo'
import Step2WelcomePage from './steps/Step2WelcomePage'
import Step3Questions from './steps/Step3Questions'
import Step4CardsCategories from './steps/Step4CardsCategories'
import Step5Instructions from './steps/Step5Instructions'
import Step6Review from './steps/Step6Review'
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
  // In edit mode all steps are pre-filled so start fully unlocked (index 5 = last step)
  const [maxVisitedStep, setMaxVisitedStep] = useState(isEdit ? 5 : 0)
  const [data, setData] = useState<StudyFormData>(initialData ?? defaultData)
  const [showCancelModal, setShowCancelModal] = useState(false)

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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm">
            <h2 className="text-lg font-bold text-apryse-navy mb-2">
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
                className="w-full bg-apryse-indigo text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
              >
                Keep editing
              </button>
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="w-full border border-red-200 text-red-600 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-50 transition-colors"
              >
                {isEdit ? 'Discard changes' : 'Cancel study'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col min-h-0">
        {/* Subheader */}
        <div className="bg-white border-b border-gray-100 px-8 py-3 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">
            {isEdit ? 'Edit study' : 'Create new study'}
          </span>
          <button
            onClick={() => setShowCancelModal(true)}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>

        <StepIndicator
          currentStep={step}
          maxVisitedStep={maxVisitedStep}
          onStepClick={setStep}
        />

        <div className="max-w-5xl mx-auto w-full px-6 py-8">
          {step === 0 && <Step1BasicInfo {...stepProps} />}
          {step === 1 && <Step2WelcomePage {...stepProps} />}
          {step === 2 && <Step3Questions {...stepProps} />}
          {step === 3 && <Step4CardsCategories {...stepProps} />}
          {step === 4 && <Step5Instructions {...stepProps} />}
          {step === 5 && (
            <Step6Review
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
