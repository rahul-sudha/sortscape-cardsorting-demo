'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import { createAdminClient } from '@/lib/supabase/admin'
import { createSession, SESSION_COOKIE, sessionCookieOptions } from '@/lib/session'

export type LoginState = { error: string } | null

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = (formData.get('username') as string)?.trim()
  const password = formData.get('password') as string

  if (!username || !password) {
    return { error: 'Invalid username or password' }
  }

  const supabase = createAdminClient()
  const { data: user } = await supabase
    .from('admin_users')
    .select('id, username, password_hash, is_admin, full_name, session_version')
    .eq('username', username)
    .single()

  if (!user) {
    return { error: 'Invalid username or password' }
  }

  const valid = await bcrypt.compare(password, user.password_hash)
  if (!valid) {
    return { error: 'Invalid username or password' }
  }

  const token = await createSession(
    user.id,
    user.username,
    user.is_admin ?? false,
    user.full_name ?? user.username,
    user.session_version ?? 1,
  )
  cookies().set(SESSION_COOKIE, token, sessionCookieOptions)

  redirect('/admin/dashboard')
}
