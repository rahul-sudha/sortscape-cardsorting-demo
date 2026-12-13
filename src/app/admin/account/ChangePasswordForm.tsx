'use client'

import { useEffect, useState } from 'react'
import { useFormState, useFormStatus } from 'react-dom'
import Link from 'next/link'
import { Check, Eye, EyeOff, Circle } from 'lucide-react'
import { changePassword, type ChangePasswordState } from './actions'
import { checkPassword } from '@/lib/passwordRules'

function PasswordField({
  name,
  label,
  autoComplete,
  value,
  onChange,
  invalid,
}: {
  name: string
  label: string
  autoComplete: string
  value: string
  onChange: (v: string) => void
  invalid?: boolean
}) {
  const [show, setShow] = useState(false)
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="relative">
        <input
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={invalid || undefined}
          className={`w-full border rounded-md px-3.5 py-2.5 pr-11 text-sm text-ink bg-white focus:outline-none focus:ring-4 transition ${
            invalid
              ? 'border-alert focus:ring-alert/15 focus:border-alert'
              : 'border-gray-200 focus:ring-info/15 focus:border-info'
          }`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          tabIndex={-1}
          aria-label={show ? 'Hide password' : 'Show password'}
        >
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </label>
  )
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className="bg-ink text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
    >
      {pending ? 'Saving…' : 'Update password'}
    </button>
  )
}

export default function ChangePasswordForm({
  username,
  required,
}: {
  username: string
  /** The member is on a temporary password and can't continue until they change it. */
  required: boolean
}) {
  const [state, action] = useFormState<ChangePasswordState, FormData>(changePassword, {
    status: 'idle',
  })
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  // Remember the forced mode: the page re-renders with required=false after saving.
  const [wasRequired] = useState(required)

  useEffect(() => {
    if (state.status === 'success') {
      setCurrent('')
      setNext('')
      setConfirm('')
    }
  }, [state])

  const checks = checkPassword(next, { username, current })
  const matches = confirm.length > 0 && next === confirm
  const ready = current.length > 0 && checks.every((c) => c.ok) && matches

  if (state.status === 'success' && wasRequired) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="flex items-center gap-2 text-sm text-success-text">
          <Check className="w-4 h-4" /> Your password is set.
        </p>
        <Link
          href="/admin/dashboard"
          className="bg-ink text-white px-4 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors"
        >
          Continue to Sortscape
        </Link>
      </div>
    )
  }

  const errorField = state.status === 'error' ? state.field : undefined

  return (
    <form action={action} className="flex flex-col gap-5">
      <PasswordField
        name="current"
        label={wasRequired ? 'Temporary password' : 'Current password'}
        autoComplete="current-password"
        value={current}
        onChange={setCurrent}
        invalid={errorField === 'current'}
      />

      <div className="flex flex-col gap-3">
        <PasswordField
          name="next"
          label="New password"
          autoComplete="new-password"
          value={next}
          onChange={setNext}
          invalid={errorField === 'next'}
        />
        <ul className="flex flex-col gap-1.5" aria-live="polite">
          {checks.map((c) => (
            <li
              key={c.id}
              className={`flex items-center gap-2 text-xs transition-colors ${
                c.ok ? 'text-success-text' : 'text-gray-500'
              }`}
            >
              {c.ok ? (
                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
              ) : (
                <Circle className="w-3.5 h-3.5 text-gray-300" />
              )}
              {c.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-1.5">
        <PasswordField
          name="confirm"
          label="Confirm new password"
          autoComplete="new-password"
          value={confirm}
          onChange={setConfirm}
          invalid={errorField === 'confirm' || (confirm.length > 0 && next.startsWith(confirm) === false)}
        />
        {confirm.length > 0 && !next.startsWith(confirm) && (
          <p className="text-xs text-alert-text">The passwords don&apos;t match.</p>
        )}
      </div>

      {state.status === 'error' && (
        <p className="text-sm text-alert-text bg-alert-tint border border-alert-line rounded-md px-3 py-2">
          {state.message}
        </p>
      )}
      {state.status === 'success' && (
        <p className="flex items-center gap-2 text-sm text-success-text">
          <Check className="w-4 h-4" /> Password updated. You&apos;ve been signed out on other devices.
        </p>
      )}

      <div>
        <SubmitButton disabled={!ready} />
      </div>
    </form>
  )
}
