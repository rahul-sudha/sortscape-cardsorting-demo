'use client'

import type { StudyData } from '../types'

export default function WelcomeScreen({
  study,
  onStart,
}: {
  study: StudyData
  onStart: () => void
}) {
  return (
    <main className="min-h-screen bg-apryse-gray flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-lg">
        <h1 className="text-2xl font-bold text-apryse-navy mb-4 leading-snug">
          {study.welcome_title || 'Welcome'}
        </h1>

        {study.welcome_body && (
          <p className="text-gray-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
            {study.welcome_body}
          </p>
        )}

        {study.welcome_closing && (
          <p className="text-xs text-gray-500 italic mb-8">{study.welcome_closing}</p>
        )}

        <button
          onClick={onStart}
          className="w-full bg-apryse-indigo text-white py-3 rounded-xl font-semibold hover:opacity-90 transition-opacity"
        >
          Get started →
        </button>
      </div>
    </main>
  )
}
