'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { StudyData } from '../types'
import BrandMark from '@/components/ui/BrandMark'

export default function WelcomeScreen({
  study,
  onStart,
}: {
  study: StudyData
  onStart: () => void
}) {
  return (
    <main className="min-h-screen bg-canvas flex flex-col items-center justify-center gap-5 px-4 py-12">
      <div className="relative bg-white rounded-card shadow-card border border-line p-10 w-full max-w-lg">
        <div className="mb-8">
          <BrandMark size={30} />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink mb-4 leading-snug">
          {study.welcome_title || 'Welcome'}
        </h1>

        {study.welcome_body && (
          <p className="text-gray-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">
            {study.welcome_body}
          </p>
        )}

        {study.welcome_closing && (
          <p className="text-xs text-gray-600 mb-8 border-l-2 border-info pl-3 py-0.5">{study.welcome_closing}</p>
        )}

        <button
          onClick={onStart}
          className="group w-full bg-ink text-white py-3 rounded-md text-sm font-semibold hover:bg-ink-2 transition-colors"
        >
          <span className="inline-flex items-center gap-2">Get started <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" /></span>
        </button>
      </div>

      <p className="max-w-lg text-center text-xs text-gray-500 leading-relaxed">
        Please don&apos;t enter personal information, such as your name or contact details.{' '}
        <Link
          href="/privacy"
          target="_blank"
          className="whitespace-nowrap text-gray-600 hover:text-ink underline underline-offset-2"
        >
          Privacy policy
        </Link>
      </p>
    </main>
  )
}
