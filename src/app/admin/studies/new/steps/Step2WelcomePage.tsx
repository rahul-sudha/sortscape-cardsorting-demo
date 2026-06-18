'use client'

import { useState } from 'react'
import type { StepProps } from '../types'

const inputCn =
  'border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo w-full'

export default function Step2WelcomePage({ data, update, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (!data.welcome_title.trim()) e.title = 'Title is required'
    else if (data.welcome_title.length > 100) e.title = 'Must be 100 characters or fewer'
    if (!data.welcome_body.trim()) e.body = 'Body text is required'
    if (data.welcome_closing.length > 200) e.closing = 'Must be 200 characters or fewer'
    return e
  }

  function handleNext() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onNext()
  }

  return (
    <div>
      <h2 className="text-xl font-bold text-apryse-navy mb-1">Welcome Page</h2>
      <p className="text-sm text-gray-500 mb-6">
        This is the first screen participants see before starting the study.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              maxLength={100}
              value={data.welcome_title}
              onChange={(e) => {
                update({ welcome_title: e.target.value })
                setErrors((p) => ({ ...p, title: '' }))
              }}
              className={inputCn}
            />
            {errors.title ? (
              <p className="text-xs text-red-500">{errors.title}</p>
            ) : (
              <p className="text-xs text-gray-400">{data.welcome_title.length} / 100</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Body <span className="text-red-400">*</span>
            </label>
            <textarea
              rows={6}
              value={data.welcome_body}
              onChange={(e) => {
                update({ welcome_body: e.target.value })
                setErrors((p) => ({ ...p, body: '' }))
              }}
              className={inputCn + ' resize-none'}
            />
            {errors.body && <p className="text-xs text-red-500">{errors.body}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Closing note{' '}
              <span className="font-normal text-gray-400">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={200}
              value={data.welcome_closing}
              onChange={(e) => {
                update({ welcome_closing: e.target.value })
                setErrors((p) => ({ ...p, closing: '' }))
              }}
              className={inputCn}
            />
            {errors.closing ? (
              <p className="text-xs text-red-500">{errors.closing}</p>
            ) : (
              <p className="text-xs text-gray-400">{data.welcome_closing.length} / 200</p>
            )}
          </div>
        </div>

        {/* Live preview */}
        <div className="bg-apryse-gray rounded-2xl flex flex-col items-center justify-center p-8 gap-3">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest self-start">
            Preview
          </p>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 w-full">
            <h3 className="text-xl font-bold text-apryse-navy mb-3 leading-snug">
              {data.welcome_title || <span className="text-gray-300">Title goes here</span>}
            </h3>
            <p className="text-sm text-gray-600 mb-5 whitespace-pre-wrap leading-relaxed">
              {data.welcome_body || (
                <span className="text-gray-300">Body text will appear here.</span>
              )}
            </p>
            {data.welcome_closing && (
              <p className="text-xs text-gray-500 italic mb-5">{data.welcome_closing}</p>
            )}
            <button
              disabled
              className="w-full bg-apryse-indigo text-white py-2.5 rounded-lg text-sm font-semibold opacity-50 cursor-default"
            >
              Start study →
            </button>
          </div>
        </div>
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
