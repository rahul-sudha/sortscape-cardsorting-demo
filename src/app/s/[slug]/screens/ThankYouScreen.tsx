'use client'

import { Check } from 'lucide-react'

export default function ThankYouScreen() {
  return (
    <main className="min-h-screen bg-canvas flex items-center justify-center px-4">
      <div className="relative bg-white rounded-card shadow-card border border-line p-10 w-full max-w-sm text-center">
        <div className="w-14 h-14 bg-success-tint rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-7 h-7 text-success-text" strokeWidth={2.5} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-2">
          Thank you for participating!
        </h1>
        <p className="text-sm text-gray-500">Your responses have been recorded.</p>
      </div>
    </main>
  )
}
