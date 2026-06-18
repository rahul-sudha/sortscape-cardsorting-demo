'use client'

const STEP_LABELS = [
  'Basic Info',
  'Welcome Page',
  'Pre-Study Questions',
  'Cards & Categories',
  'Instructions',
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
    <div className="bg-white border-b border-gray-100 px-6 py-5">
      <div className="max-w-5xl mx-auto flex items-start">
        {STEP_LABELS.map((label, i) => {
          const isCompleted = i < currentStep
          const isCurrent = i === currentStep
          const isClickable = i <= maxVisitedStep && !isCurrent

          return (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => isClickable && onStepClick(i)}
                  disabled={!isClickable}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all focus:outline-none ${
                    isCurrent
                      ? 'bg-apryse-indigo text-white ring-4 ring-indigo-100 cursor-default'
                      : isCompleted
                      ? 'bg-apryse-indigo text-white hover:bg-indigo-700 cursor-pointer'
                      : isClickable
                      ? 'bg-apryse-indigo text-white hover:bg-indigo-700 cursor-pointer'
                      : 'bg-gray-100 text-gray-400 cursor-default'
                  }`}
                >
                  {isCompleted ? (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2.5}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </button>
                <span
                  className={`text-xs whitespace-nowrap font-medium ${
                    i <= currentStep ? 'text-apryse-indigo' : 'text-gray-400'
                  }`}
                >
                  {label}
                </span>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-3 mb-5 transition-colors ${
                    i < currentStep ? 'bg-apryse-indigo' : 'bg-gray-200'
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
