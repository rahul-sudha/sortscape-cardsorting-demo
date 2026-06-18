'use client'

import type { StepProps } from '../types'

const MAX = 800

export default function Step5Instructions({ data, update, onNext, onBack }: StepProps) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-bold text-apryse-navy mb-1">Instructions</h2>
      <p className="text-sm text-gray-500 mb-6">
        Participants see these instructions before they begin sorting.
      </p>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700">Sorting instructions</label>
          <textarea
            rows={7}
            maxLength={MAX}
            value={data.instructions}
            onChange={(e) => update({ instructions: e.target.value })}
            className="border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo resize-none w-full"
          />
          <p className={`text-xs ${data.instructions.length > MAX * 0.9 ? 'text-amber-500' : 'text-gray-400'}`}>
            {data.instructions.length} / {MAX} characters
          </p>
        </div>

        {/* Mini preview */}
        <div className="border border-gray-100 rounded-xl p-5 bg-apryse-gray">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
            Instructions modal preview
          </p>
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <h4 className="text-sm font-semibold text-apryse-navy mb-2">How to complete this study</h4>
            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {data.instructions || <span className="text-gray-300">Instructions will appear here.</span>}
            </p>
            <button
              disabled
              className="mt-4 bg-apryse-indigo text-white text-xs font-semibold px-4 py-1.5 rounded-lg opacity-50 cursor-default"
            >
              Got it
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
          onClick={onNext}
          className="bg-apryse-indigo text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
