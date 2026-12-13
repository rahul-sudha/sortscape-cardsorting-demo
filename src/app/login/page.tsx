'use client'

import { useState } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'
import { loginAction, type LoginState } from './actions'
import { Logo } from '@/components/ui/BrandMark'
import Reveal from '@/components/motion/Reveal'
import SegmentedBar, { type BarTone, toneText } from '@/components/ui/SegmentedBar'

function PreviewRow({
  label,
  category,
  score,
  tone,
}: {
  label: string
  category: string
  score: number
  tone: BarTone
}) {
  return (
    <div className="rounded-[10px] bg-white p-5 shadow-pop">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-ink">{label}</span>
        <span className="text-xs text-gray-600 border border-line rounded px-2 py-0.5">
          {category}
        </span>
      </div>
      <div className="flex items-baseline gap-1.5 mb-2.5">
        <span className="text-xs text-gray-500">Agreement</span>
        <span className={`num text-sm font-semibold ${toneText(tone)}`}>{score}%</span>
      </div>
      <SegmentedBar value={score} tone={tone} height={18} />
    </div>
  )
}

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold hover:bg-ink-2 disabled:opacity-60 transition-colors"
    >
      {pending ? 'Signing in…' : 'Log in'}
    </button>
  )
}

const initialState: LoginState = null

export default function LoginPage() {
  const [state, action] = useFormState(loginAction, initialState)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <main className="min-h-screen bg-canvas grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* Form column */}
      <section className="flex flex-col px-14 py-10">
        <div>
          <Logo size={28} />
        </div>

        <div className="flex-1 flex items-center justify-center">
          <Reveal order={1} className="w-full max-w-[360px]">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-info mb-3">
              Card sorting, simplified
            </p>
            <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-ink mb-2">
              Log in to Sortscape
            </h1>
            <p className="text-sm text-gray-500 mb-8">
              Sort, organise, and make sense of your ideas with ease.
            </p>

            <form action={action} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-600">Username</span>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  placeholder="your.username"
                  className="w-full border border-gray-200 rounded-md px-3.5 py-2.5 text-sm text-ink placeholder:text-gray-400 bg-white shadow-card focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info transition"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-gray-600">Password</span>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    className="w-full border border-gray-200 rounded-md px-3.5 py-2.5 pr-11 text-sm text-ink placeholder:text-gray-400 bg-white shadow-card focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              {state?.error && (
                <p
                  className="text-sm text-alert-text bg-alert-tint border border-alert-line rounded-md px-3 py-2"
                  role="alert"
                >
                  {state.error}
                </p>
              )}

              <div className="mt-2">
                <SubmitButton />
              </div>
            </form>
          </Reveal>
        </div>

        <div className="text-xs text-gray-500 space-y-1 text-center">
          <p>Sortscape is invite only at the moment as part of testing.</p>
          <p>Optimised for desktop. Tablet and mobile devices are not supported.</p>
          <p className="pt-2">
            <Link href="/privacy" className="text-gray-600 hover:text-ink hover:underline underline-offset-2">
              Privacy policy
            </Link>
          </p>
        </div>
      </section>

      {/* Showcase column (decorative preview of the results view) */}
      <aside aria-hidden className="p-3">
        <div className="relative h-full rounded-xl bg-ink overflow-hidden flex items-center justify-center">
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <Reveal order={3} className="relative w-[400px] flex flex-col gap-3">
            <PreviewRow label="Billing history" category="Account" score={88} tone="success" />
            <PreviewRow label="Export to PDF" category="Documents" score={61} tone="warning" />
            <PreviewRow label="API tokens" category="Settings" score={34} tone="alert" />
            <p className="mt-4 text-center text-sm text-white/60">
              See where participants agree, and where they don&apos;t.
            </p>
          </Reveal>
        </div>
      </aside>
    </main>
  )
}
