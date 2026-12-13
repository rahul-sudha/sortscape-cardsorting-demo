'use client'

import { Check } from 'lucide-react'

const STEP_LABELS = [
  'Basic Info',
  'Welcome Page',
  'Pre-Study Questions',
  'Cards & Categories',
  'Instructions',
  'Post-Study Questions',
  'Review & Publish',
]

export default function StepIndicator({
  currentStep,
  maxVisitedStep,
  onStepClick,
}: {
  currentStep: number
  maxVisitedStep: number
  onStepClick: (step: number) => void
}) {
  return (
    <div className="bg-white border-b border-line">
      <div className="max-w-[1440px] mx-auto px-8 py-4 flex items-center">
        {STEP_LABELS.map((label, i) => {
          const isCompleted = i < currentStep
          const isCurrent = i === currentStep
          const isClickable = i <= maxVisitedStep && !isCurrent

          return (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <button
                type="button"
                onClick={() => isClickable && onStepClick(i)}
                disabled={!isClickable}
                className={`group flex items-center gap-2 shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-info/40 ${
                  isClickable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-semibold transition-all ${
                    isCurrent
                      ? 'bg-info text-white ring-4 ring-info-tint'
                      : isCompleted || isClickable
                      ? 'bg-ink text-white group-hover:bg-ink-2'
                      : 'bg-white text-gray-400 border border-gray-200'
                  }`}
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5" strokeWidth={2.75} /> : i + 1}
                </span>
                <span
                  className={`text-xs whitespace-nowrap font-medium transition-colors ${
                    isCurrent
                      ? 'text-ink'
                      : isCompleted || isClickable
                      ? 'text-gray-600 group-hover:text-ink'
                      : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </button>
              {i < STEP_LABELS.length - 1 && (
                <div
                  className={`flex-1 h-px mx-3 min-w-[12px] transition-colors ${
                    i < currentStep ? 'bg-ink' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
