'use client'

import { useState } from 'react'
import type { StepProps } from '../types'

const inputCn =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo w-full'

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
    <div className="max-w-xl">
      <h2 className="text-xl font-bold text-apryse-navy mb-1">Basic Info</h2>
      <p className="text-sm text-gray-500 mb-6">Name your study and set the target number of responses.</p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col gap-6">
        {/* Study name */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">
            Study name <span className="text-red-400">*</span>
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
            <p className="text-xs text-red-500">{errors.name}</p>
          ) : (
            <p className="text-xs text-gray-400">{data.name.length} / 100 characters</p>
          )}
        </div>

        {/* Sort type */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Sort type</label>
          <input
            type="text"
            value="Closed"
            readOnly
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-400 bg-gray-50 cursor-not-allowed w-full"
          />
          <p className="text-xs text-gray-400">Open sort coming in v2</p>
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
            <p className="text-xs text-red-500">{errors.target}</p>
          ) : (
            <p className="text-xs text-gray-400">Min 5 · Max 50</p>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-6">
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
