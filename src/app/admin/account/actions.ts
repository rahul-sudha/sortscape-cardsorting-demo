'use server'

import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session'
import { checkPassword, PASSWORD_MAX } from '@/lib/passwordRules'

export type ChangePasswordState =
  | { status: 'idle' }
  | { status: 'error'; message: string; field?: 'current' | 'next' | 'confirm' }
  | { status: 'success' }

const BCRYPT_COST = 10

export async function changePassword(
  _prev: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const user = await getCurrentUser()
  if (!user) return { status: 'error', message: 'Your session has ended. Log in again.' }

  const current = (formData.get('current') as string) ?? ''
  const next = (formData.get('next') as string) ?? ''
  const confirm = (formData.get('confirm') as string) ?? ''

  if (!current) return { status: 'error', message: 'Enter your current password.', field: 'current' }

  const failed = checkPassword(next, { username: user.username, current }).find((c) => !c.ok)
  if (failed) {
    const tooLong = new TextEncoder().encode(next).length > PASSWORD_MAX
    return {
      status: 'error',
      message: tooLong ? `Use at most ${PASSWORD_MAX} characters.` : `New password: ${failed.label.toLowerCase()}.`,
      field: 'next',
    }
  }
  if (next !== confirm) return { status: 'error', message: "The new passwords don't match.", field: 'confirm' }

  const supabase = createAdminClient()
  const { data: row } = await supabase
    .from('admin_users')
    .select('password_hash, session_version, is_admin, full_name, username')
    .eq('id', user.id)
    .single()
  if (!row) return { status: 'error', message: 'Your account could not be found.' }

  const valid = await bcrypt.compare(current, row.password_hash)
  if (!valid) return { status: 'error', message: 'Your current password is incorrect.', field: 'current' }

  // Bumping the version signs out every other browser; this one gets a fresh token below.
  const nextVersion = (row.session_version ?? 1) + 1
  const { error } = await supabase
    .from('admin_users')
    .update({
      password_hash: await bcrypt.hash(next, BCRYPT_COST),
      session_version: nextVersion,
      must_change_password: false,
      password_changed_at: new Date().toISOString(),
    })
    .eq('id', user.id)
  if (error) return { status: 'error', message: "Your password couldn't be saved. Try again." }

  const token = await createSession(
    user.id,
    row.username,
    row.is_admin ?? false,
    row.full_name ?? row.username,
    nextVersion,
  )
  cookies().set(SESSION_COOKIE, token, sessionCookieOptions)
  revalidatePath('/admin/account')

  return { status: 'success' }
}
