'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { StepProps } from '../types'
import StepFooter from '../StepFooter'

const inputCn =
  'border border-gray-200 rounded-md px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info w-full'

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
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Welcome Page</h2>
      <p className="text-sm text-gray-500 mb-6">
        This is the first screen participants see before starting the study.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-card shadow-card border border-line p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Title <span className="text-alert-text">*</span>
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
              <p className="text-xs text-alert-text">{errors.title}</p>
            ) : (
              <p className="text-xs text-gray-500">{data.welcome_title.length} / 100</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Body <span className="text-alert-text">*</span>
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
            {errors.body && <p className="text-xs text-alert-text">{errors.body}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">
              Closing note{' '}
              <span className="font-normal text-gray-500">(optional)</span>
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
              <p className="text-xs text-alert-text">{errors.closing}</p>
            ) : (
              <p className="text-xs text-gray-500">{data.welcome_closing.length} / 200</p>
            )}
          </div>
        </div>

        {/* Live preview */}
        <div className="bg-canvas rounded-[10px] flex flex-col items-center justify-center p-8 gap-3">
          <p className="font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em] self-start">
            Preview
          </p>
          <div className="bg-white rounded-lg shadow-card border border-gray-100 p-8 w-full">
            <h3 className="text-lg font-semibold tracking-tight text-ink mb-3 leading-snug">
              {data.welcome_title || <span className="text-gray-500">Title goes here</span>}
            </h3>
            <p className="text-sm text-gray-600 mb-5 whitespace-pre-wrap leading-relaxed">
              {data.welcome_body || (
                <span className="text-gray-500">Body text will appear here.</span>
              )}
            </p>
            {data.welcome_closing && (
              <p className="text-xs text-gray-500 italic mb-5">{data.welcome_closing}</p>
            )}
            <button
              disabled
              className="group w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold opacity-50 cursor-default inline-flex items-center justify-center gap-2"
            >
              Start study <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
            </button>
          </div>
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
