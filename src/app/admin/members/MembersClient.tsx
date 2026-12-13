'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Check,
  Copy,
  Ellipsis,
  KeyRound,
  ShieldCheck,
  ShieldOff,
  Trash2,
  UserPlus,
} from 'lucide-react'
import Avatar from '@/components/ui/Avatar'
import {
  addMember,
  removeMember,
  resetMemberPassword,
  setMemberRole,
  type MemberActionResult,
} from './actions'

export type Member = {
  id: string
  username: string
  fullName: string
  isAdmin: boolean
  /** Still on a temporary password. */
  pending: boolean
  passwordChangedAt: string | null
  createdAt: string | null
  studies: number
}

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Berlin',
})

function formatDate(iso: string | null) {
  return iso ? dateFormat.format(new Date(iso)) : '–'
}

/* ── Dialog shell, same look as the study delete dialog ── */

function Dialog({
  title,
  children,
  onClose,
}: {
  title: string
  children: React.ReactNode
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-md">
        <h2 className="text-lg font-semibold tracking-tight text-ink mb-2">{title}</h2>
        {children}
      </div>
    </div>
  )
}

const primaryBtn =
  'w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold hover:bg-ink-2 disabled:opacity-50 transition-colors'
const dangerBtn =
  'w-full bg-alert-text text-white py-2.5 rounded-md text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-colors'
const secondaryBtn =
  'w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 disabled:opacity-50 transition-colors'
const inputCls =
  'w-full border border-gray-200 rounded-md px-3.5 py-2.5 text-sm text-ink bg-white focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info transition'

/* ── Temporary password, shown once ── */

function TempPasswordView({
  username,
  password,
  intro,
  onDone,
}: {
  username: string
  password: string
  intro: string
  onDone: () => void
}) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(`Username: ${username}\nTemporary password: ${password}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <>
      <p className="text-sm text-gray-500 mb-5">{intro}</p>
      <div className="rounded-md border border-line bg-fog divide-y divide-line mb-3">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-gray-500">Username</span>
          <span className="text-sm font-medium text-ink">{username}</span>
        </div>
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-xs text-gray-500">Temporary password</span>
          <span className="font-mono text-sm font-medium text-ink tracking-wide">{password}</span>
        </div>
      </div>
      <p className="text-xs text-gray-500 mb-6">
        This is the only time the password is shown. Share it privately; the member sets their own
        password when they first sign in.
      </p>
      <div className="flex flex-col gap-3">
        <button onClick={copy} className={primaryBtn}>
          <span className="inline-flex items-center gap-2">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied' : 'Copy username and password'}
          </span>
        </button>
        <button onClick={onDone} className={secondaryBtn}>
          Done
        </button>
      </div>
    </>
  )
}

/* ── Add member ── */

function AddMemberDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [result, setResult] = useState<MemberActionResult | null>(null)

  function submit(formData: FormData) {
    start(async () => {
      const res = await addMember(formData)
      setResult(res)
      if (res.ok) router.refresh()
    })
  }

  if (result?.ok && result.tempPassword && result.username) {
    return (
      <Dialog title="Member added" onClose={onClose}>
        <TempPasswordView
          username={result.username}
          password={result.tempPassword}
          intro="Send these sign-in details to the new member."
          onDone={onClose}
        />
      </Dialog>
    )
  }

  return (
    <Dialog title="Add member" onClose={onClose}>
      <p className="text-sm text-gray-500 mb-6">
        Sortscape creates a temporary password for them to replace on first sign-in.
      </p>
      <form action={submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Full name</span>
          <input name="fullName" required maxLength={60} autoFocus className={inputCls} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-gray-700">Username</span>
          <input
            name="username"
            required
            minLength={3}
            maxLength={32}
            pattern="[a-zA-Z0-9._\-]+"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            placeholder="jane.doe"
            className={inputCls}
          />
          <span className="text-xs text-gray-500">
            Lowercase letters, numbers, dots, dashes or underscores.
          </span>
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-sm font-medium text-gray-700 mb-1.5">Role</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              { value: 'member', label: 'Member', hint: 'Manages their own studies' },
              { value: 'admin', label: 'Admin', hint: 'Manages all studies and members' },
            ].map((r) => (
              <label
                key={r.value}
                className="relative flex flex-col gap-0.5 rounded-md border border-gray-200 px-3 py-2.5 cursor-pointer has-[:checked]:border-info has-[:checked]:ring-4 has-[:checked]:ring-info/15 transition"
              >
                <input type="radio" name="role" value={r.value} defaultChecked={r.value === 'member'} className="sr-only" />
                <span className="text-sm font-medium text-ink">{r.label}</span>
                <span className="text-xs text-gray-500">{r.hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {result && !result.ok && (
          <p className="text-sm text-alert-text bg-alert-tint border border-alert-line rounded-md px-3 py-2">
            {result.error}
          </p>
        )}

        <div className="flex flex-col gap-3 mt-2">
          <button type="submit" disabled={pending} className={primaryBtn}>
            {pending ? 'Adding…' : 'Add member'}
          </button>
          <button type="button" onClick={onClose} disabled={pending} className={secondaryBtn}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  )
}

/* ── Confirm dialogs for row actions ── */

type RowAction = { kind: 'reset' | 'role' | 'remove'; member: Member }

function RowActionDialog({ action, onClose }: { action: RowAction; onClose: () => void }) {
  const router = useRouter()
  const [pending, start] = useTransition()
  const [result, setResult] = useState<MemberActionResult | null>(null)
  const { member, kind } = action

  function run() {
    start(async () => {
      const res =
        kind === 'reset'
          ? await resetMemberPassword(member.id)
          : kind === 'role'
            ? await setMemberRole(member.id, !member.isAdmin)
            : await removeMember(member.id)
      setResult(res)
      if (res.ok) {
        router.refresh()
        if (kind !== 'reset') onClose()
      }
    })
  }

  if (kind === 'reset' && result?.ok && result.tempPassword) {
    return (
      <Dialog title="Password reset" onClose={onClose}>
        <TempPasswordView
          username={member.username}
          password={result.tempPassword}
          intro={`${member.fullName} has been signed out. Send them the new temporary password.`}
          onDone={onClose}
        />
      </Dialog>
    )
  }

  const copy = {
    reset: {
      title: 'Reset password?',
      body: (
        <>
          <span className="font-medium text-ink">{member.fullName}</span> will be signed out and get
          a new temporary password. They choose their own the next time they sign in.
        </>
      ),
      confirm: 'Reset password',
      busy: 'Resetting…',
      danger: false,
    },
    role: {
      title: member.isAdmin ? 'Remove admin rights?' : 'Make admin?',
      body: member.isAdmin ? (
        <>
          <span className="font-medium text-ink">{member.fullName}</span> will only be able to manage
          their own studies. They&apos;ll be signed out so the change takes effect.
        </>
      ) : (
        <>
          <span className="font-medium text-ink">{member.fullName}</span> will be able to manage all
          studies and members. They&apos;ll be signed out so the change takes effect.
        </>
      ),
      confirm: member.isAdmin ? 'Remove admin rights' : 'Make admin',
      busy: 'Saving…',
      danger: member.isAdmin,
    },
    remove: {
      title: 'Remove member?',
      body: (
        <>
          <span className="font-medium text-ink">{member.fullName}</span> loses access immediately.
          {member.studies > 0 &&
            ` Their ${member.studies === 1 ? 'study stays' : `${member.studies} studies stay`} in Sortscape.`}
        </>
      ),
      confirm: 'Remove member',
      busy: 'Removing…',
      danger: true,
    },
  }[kind]

  return (
    <Dialog title={copy.title} onClose={onClose}>
      <p className="text-sm text-gray-500 mb-6">{copy.body}</p>
      {result && !result.ok && (
        <p className="text-sm text-alert-text bg-alert-tint border border-alert-line rounded-md px-3 py-2 mb-4">
          {result.error}
        </p>
      )}
      <div className="flex flex-col gap-3">
        <button onClick={run} disabled={pending} className={copy.danger ? dangerBtn : primaryBtn}>
          {pending ? copy.busy : copy.confirm}
        </button>
        <button onClick={onClose} disabled={pending} className={secondaryBtn}>
          Cancel
        </button>
      </div>
    </Dialog>
  )
}

/* ── Row menu ── */

function RowMenu({ member, onAction }: { member: Member; onAction: (a: RowAction) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  const item =
    'group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors'
  const pick = (kind: RowAction['kind']) => {
    setOpen(false)
    onAction({ kind, member })
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={`Actions for ${member.fullName}`}
        className={`w-7 h-7 flex items-center justify-center rounded-md border transition-colors ${
          open
            ? 'border-gray-300 text-ink bg-gray-50'
            : 'border-gray-200 text-gray-400 hover:border-gray-300 hover:text-gray-600'
        }`}
      >
        <Ellipsis className="w-4 h-4" />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-lg shadow-pop border border-line p-1 z-20">
          <button onClick={() => pick('reset')} className={item}>
            <KeyRound className="w-4 h-4 flex-shrink-0" />
            Reset password
          </button>
          <button onClick={() => pick('role')} className={item}>
            {member.isAdmin ? (
              <ShieldOff className="w-4 h-4 flex-shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
            )}
            {member.isAdmin ? 'Remove admin rights' : 'Make admin'}
          </button>
          <button
            onClick={() => pick('remove')}
            className="group w-full text-left px-3 py-2 rounded-md text-sm text-alert-text hover:bg-alert-tint flex items-center gap-2.5 transition-colors"
          >
            <Trash2 className="w-4 h-4 flex-shrink-0" />
            Remove member
          </button>
        </div>
      )}
    </div>
  )
}

/* ── Page body ── */

export default function MembersClient({
  members,
  currentUserId,
}: {
  members: Member[]
  currentUserId: string
}) {
  const [adding, setAdding] = useState(false)
  const [action, setAction] = useState<RowAction | null>(null)
  const admins = members.filter((m) => m.isAdmin).length

  return (
    <>
      {adding && <AddMemberDialog onClose={() => setAdding(false)} />}
      {action && <RowActionDialog action={action} onClose={() => setAction(null)} />}

      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-ink">Members</h1>
          <p className="text-sm text-gray-500 mt-1">
            {members.length} {members.length === 1 ? 'person has' : 'people have'} access to
            Sortscape, {admins} of them {admins === 1 ? 'an admin' : 'admins'}.
          </p>
        </div>
        <button
          onClick={() => setAdding(true)}
          className="group inline-flex items-center gap-1.5 bg-ink text-white pl-3 pr-4 py-2 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors"
        >
          <UserPlus className="w-4 h-4" strokeWidth={2.25} /> Add member
        </button>
      </div>

      <div className="bg-white rounded-card shadow-card border border-line">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left bg-gray-50/60 [&>th:first-child]:rounded-tl-card [&>th:last-child]:rounded-tr-card">
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Member</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Role</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Status</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Studies</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Password changed</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Added</th>
              <th className="px-6 py-2.5 font-medium text-gray-500 text-xs w-16">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {members.map((m) => {
              const isMe = m.id === currentUserId
              return (
                <tr key={m.id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={m.username} size={32} />
                      <div className="min-w-0">
                        <p className="font-medium text-ink truncate">
                          {m.fullName}
                          {isMe && <span className="ml-2 text-xs font-normal text-gray-500">You</span>}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{m.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-3">
                    <span className="text-xs font-medium text-gray-600 border border-line rounded px-2 py-0.5">
                      {m.isAdmin ? 'Admin' : 'Member'}
                    </span>
                  </td>
                  <td className="px-6 py-3">
                    {m.pending ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-warning-text">
                        <span className="w-1.5 h-1.5 rounded-full bg-warning" /> Awaiting first sign-in
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                        <span className="w-1.5 h-1.5 rounded-full bg-success" /> Active
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-3 text-gray-600 tabular-nums">{m.studies}</td>
                  <td className="px-6 py-3 text-gray-600">
                    {m.pending ? '–' : formatDate(m.passwordChangedAt)}
                  </td>
                  <td className="px-6 py-3 text-gray-600">{formatDate(m.createdAt)}</td>
                  <td className="px-6 py-3">
                    {isMe ? null : <RowMenu member={m} onAction={setAction} />}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}
