'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { StepProps } from '../types'
import StepFooter from '../StepFooter'

const MAX = 800

export default function Step5Instructions({ data, update, onNext, onBack }: StepProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Instructions</h2>
      <p className="text-sm text-gray-500 mb-6">
        Participants see these instructions before they begin sorting.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Form */}
        <div className="bg-white rounded-card shadow-card border border-line p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-gray-700">Sorting instructions</label>
            <textarea
              rows={9}
              maxLength={MAX}
              value={data.instructions}
              onChange={(e) => update({ instructions: e.target.value })}
              className="border border-gray-200 rounded-md px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info resize-none w-full"
            />
            <p
              className={`text-xs ${
                data.instructions.length > MAX * 0.9 ? 'text-warning-text' : 'text-gray-500'
              }`}
            >
              {data.instructions.length} / {MAX} characters
            </p>
          </div>
        </div>

        {/* Live preview: shown as the modal participants see over the sorting screen */}
        <div className="bg-canvas rounded-[10px] flex flex-col items-center justify-center p-8 gap-3">
          <p className="font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em] self-start">
            Preview
          </p>
          <div className="relative w-full rounded-lg bg-ink/[0.06] p-6">
            <div className="bg-white rounded-lg shadow-pop border border-gray-100 p-6 w-full">
              <h3 className="text-base font-semibold tracking-tight text-ink mb-2">
                How to complete this study
              </h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                {data.instructions || (
                  <span className="text-gray-500">Instructions will appear here.</span>
                )}
              </p>
              <button
                disabled
                className="mt-5 bg-ink text-white text-xs font-semibold px-4 py-1.5 rounded-md opacity-50 cursor-default"
              >
                Got it
              </button>
            </div>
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
          onClick={onNext}
          className="group bg-ink text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          Next <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
        </button>
      </StepFooter>
    </div>
  )
}
