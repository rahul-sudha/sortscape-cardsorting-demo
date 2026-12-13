export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import { History } from 'lucide-react'
import AdminNav from '@/app/admin/components/AdminNav'
import Avatar from '@/components/ui/Avatar'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import ChangePasswordForm from './ChangePasswordForm'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Europe/Berlin',
})

/** "today", "yesterday", "12 days ago", plus the exact date. */
function describeDate(iso: string) {
  const then = new Date(iso)
  const days = Math.floor((Date.now() - then.getTime()) / 86_400_000)
  const relative = days <= 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`
  return { relative, exact: dateFormat.format(then) }
}

/** One row of the settings card: label on the left, value or controls on the right. */
function SettingsRow({
  label,
  description,
  meta,
  children,
}: {
  label: string
  description?: string
  meta?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="grid grid-cols-[minmax(0,320px)_minmax(0,1fr)] gap-12 py-6 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        {description && <p className="text-sm text-gray-500 mt-1 leading-relaxed">{description}</p>}
        {meta}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

export default async function AccountPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const { data: row } = await createAdminClient()
    .from('admin_users')
    .select('username, full_name, is_admin, must_change_password, password_changed_at, created_at')
    .eq('id', user.id)
    .single()
  if (!row) redirect('/login')

  const required = row.must_change_password === true
  const fullName = row.full_name ?? row.username

  const changed = row.password_changed_at ? describeDate(row.password_changed_at) : null
  const created = row.created_at ? describeDate(row.created_at) : null

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />

      <main className={`max-w-[1440px] mx-auto px-8 pb-16 ${required ? 'pt-10' : 'pt-6'}`}>
        {/* No way out while a temporary password must be replaced, so no trail either */}
        {!required && (
          <div className="mb-5">
            <Breadcrumbs
              items={[{ label: 'Studies', href: '/admin/dashboard' }, { label: 'Account settings' }]}
            />
          </div>
        )}
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-ink">
          {required ? 'Set your password' : 'Account settings'}
        </h1>
        <p className="text-sm text-gray-500 mt-1 mb-8">
          {required
            ? "You're signed in with a temporary password. Choose your own to continue."
            : 'Your profile and sign-in details.'}
        </p>

        <div className="bg-white rounded-card shadow-card border border-line p-8 divide-y divide-line">
          {!required && (
            <>
              <SettingsRow
                label="Profile"
                description="Your name, the username you sign in with, and your role."
              >
                <div className="flex items-center gap-4">
                  <Avatar name={row.username} size={44} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-ink truncate">{fullName}</span>
                      <span className="text-xs font-medium text-gray-600 border border-line rounded px-2 py-0.5">
                        {row.is_admin ? 'Admin' : 'Member'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      Username <span className="text-ink font-medium">{row.username}</span>
                    </p>
                  </div>
                </div>
              </SettingsRow>
            </>
          )}

          <SettingsRow
            label={required ? 'New password' : 'Password'}
            description="Changing your password signs you out on all other devices."
            meta={
              !required && (
                <p className="flex items-center gap-2 text-xs text-gray-500 mt-4">
                  <History className="w-3.5 h-3.5 flex-shrink-0" />
                  {changed ? (
                    <span>
                      Last changed <span className="text-ink font-medium">{changed.relative}</span>{' '}
                      ({changed.exact})
                    </span>
                  ) : created ? (
                    <span>Not changed since your account was created ({created.exact})</span>
                  ) : (
                    <span>Not changed since your account was created</span>
                  )}
                </p>
              )
            }
          >
            <div className="max-w-md">
              <ChangePasswordForm username={row.username} required={required} />
            </div>
          </SettingsRow>
        </div>
      </main>
    </div>
  )
}
