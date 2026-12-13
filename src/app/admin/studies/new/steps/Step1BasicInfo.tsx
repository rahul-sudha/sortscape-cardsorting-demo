'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import type { StepProps } from '../types'
import StepFooter from '../StepFooter'

const inputCn =
  'border border-gray-200 rounded-md px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info w-full'

export default function Step1BasicInfo({ data, update, onNext }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!data.name.trim()) e.name = 'Study name is required'
    else if (data.name.length > 100) e.name = 'Must be 100 characters or fewer'
    if (data.target_submissions < 5) e.target = 'Minimum is 5'
    if (data.target_submissions > 50) e.target = 'Maximum is 50'
    return e
  }

  function handleNext() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onNext()
  }

  return (
    <div className="max-w-3xl">
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Basic Info</h2>
      <p className="text-sm text-gray-500 mb-6">Name your study and set the target number of responses.</p>

      <div className="bg-white rounded-card shadow-card border border-line p-8 flex flex-col gap-6">
        {/* Study name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">
            Study name <span className="text-alert-text">*</span>
          </label>
          <input
            type="text"
            maxLength={100}
            value={data.name}
            placeholder="e.g. Navigation Card Sort — Q1 2025"
            onChange={(e) => {
              update({ name: e.target.value })
              setErrors((p) => ({ ...p, name: '' }))
            }}
            className={inputCn}
          />
          {errors.name ? (
            <p className="text-xs text-alert-text">{errors.name}</p>
          ) : (
            <p className="text-xs text-gray-500">{data.name.length} / 100 characters</p>
          )}
        </div>

        {/* Sort type */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Sort type</label>
          <input
            type="text"
            value="Closed"
            readOnly
            className="border border-gray-200 rounded-md px-3 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed w-full"
          />
          <p className="text-xs text-gray-500">Open sort coming in v2</p>
        </div>

        {/* Target submissions */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Target submissions</label>
          <input
            type="number"
            min={5}
            max={50}
            value={data.target_submissions}
            onChange={(e) => {
              update({ target_submissions: Number(e.target.value) || 30 })
              setErrors((p) => ({ ...p, target: '' }))
            }}
            className={inputCn + ' w-28'}
          />
          {errors.target ? (
            <p className="text-xs text-alert-text">{errors.target}</p>
          ) : (
            <p className="text-xs text-gray-500">Min 5 · Max 50</p>
          )}
        </div>
      </div>

      <StepFooter align="end">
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
