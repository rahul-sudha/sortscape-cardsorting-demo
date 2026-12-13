'use server'

import bcrypt from 'bcryptjs'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import { generateTempPassword } from '@/lib/tempPassword'

const BCRYPT_COST = 10
const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/

export type MemberActionResult =
  | { ok: true; tempPassword?: string; username?: string }
  | { ok: false; error: string }

/**
 * Admin rights are read from the database on every call, never from the
 * login token, so a revoked admin can't act on a stale session.
 */
async function requireAdmin() {
  const user = await getCurrentUser()
  if (!user) return null
  const { data } = await createAdminClient()
    .from('admin_users')
    .select('id, is_admin')
    .eq('id', user.id)
    .single()
  return data?.is_admin ? { id: user.id } : null
}

async function adminCount() {
  const { count } = await createAdminClient()
    .from('admin_users')
    .select('id', { count: 'exact', head: true })
    .eq('is_admin', true)
  return count ?? 0
}

async function getMember(id: string) {
  const { data } = await createAdminClient()
    .from('admin_users')
    .select('id, username, is_admin, session_version')
    .eq('id', id)
    .single()
  return data
}

export async function addMember(formData: FormData): Promise<MemberActionResult> {
  const admin = await requireAdmin()
  if (!admin) return { ok: false, error: 'Only admins can add members.' }

  const fullName = ((formData.get('fullName') as string) ?? '').trim()
  const username = ((formData.get('username') as string) ?? '').trim().toLowerCase()
  const isAdmin = formData.get('role') === 'admin'

  if (!fullName) return { ok: false, error: 'Enter a name.' }
  if (fullName.length > 60) return { ok: false, error: 'Keep the name under 60 characters.' }
  if (!USERNAME_PATTERN.test(username)) {
    return {
      ok: false,
      error: 'Usernames are 3 to 32 characters: lowercase letters, numbers, dots, dashes or underscores.',
    }
  }

  const tempPassword = generateTempPassword()
  const { error } = await createAdminClient()
    .from('admin_users')
    .insert({
      username,
      full_name: fullName,
      is_admin: isAdmin,
      password_hash: await bcrypt.hash(tempPassword, BCRYPT_COST),
      must_change_password: true,
    })

  if (error) {
    if (error.code === '23505') return { ok: false, error: 'That username is already taken.' }
    return { ok: false, error: "The member couldn't be added. Try again." }
  }

  revalidatePath('/admin/members')
  return { ok: true, tempPassword, username }
}

export async function resetMemberPassword(memberId: string): Promise<MemberActionResult> {
  const admin = await requireAdmin()
  if (!admin) return { ok: false, error: 'Only admins can reset passwords.' }
  if (memberId === admin.id) {
    return { ok: false, error: 'Change your own password in Account settings.' }
  }

  const member = await getMember(memberId)
  if (!member) return { ok: false, error: 'That member no longer exists.' }

  const tempPassword = generateTempPassword()
  const { error } = await createAdminClient()
    .from('admin_users')
    .update({
      password_hash: await bcrypt.hash(tempPassword, BCRYPT_COST),
      must_change_password: true,
      // Signs the member out everywhere, so the old password stops working at once.
      session_version: (member.session_version ?? 1) + 1,
    })
    .eq('id', memberId)
  if (error) return { ok: false, error: "The password couldn't be reset. Try again." }

  revalidatePath('/admin/members')
  return { ok: true, tempPassword, username: member.username }
}

export async function setMemberRole(memberId: string, makeAdmin: boolean): Promise<MemberActionResult> {
  const admin = await requireAdmin()
  if (!admin) return { ok: false, error: 'Only admins can change roles.' }
  if (memberId === admin.id) return { ok: false, error: "You can't change your own role." }

  const member = await getMember(memberId)
  if (!member) return { ok: false, error: 'That member no longer exists.' }
  if (member.is_admin === makeAdmin) return { ok: true }
  if (!makeAdmin && (await adminCount()) <= 1) {
    return { ok: false, error: 'Sortscape needs at least one admin.' }
  }

  const { error } = await createAdminClient()
    .from('admin_users')
    .update({
      is_admin: makeAdmin,
      // The role is stored in the login token, so the member signs in again to pick it up.
      session_version: (member.session_version ?? 1) + 1,
    })
    .eq('id', memberId)
  if (error) return { ok: false, error: "The role couldn't be changed. Try again." }

  revalidatePath('/admin/members')
  return { ok: true }
}

export async function removeMember(memberId: string): Promise<MemberActionResult> {
  const admin = await requireAdmin()
  if (!admin) return { ok: false, error: 'Only admins can remove members.' }
  if (memberId === admin.id) return { ok: false, error: "You can't remove yourself." }

  const member = await getMember(memberId)
  if (!member) return { ok: true }
  if (member.is_admin && (await adminCount()) <= 1) {
    return { ok: false, error: 'Sortscape needs at least one admin.' }
  }

  // Their studies stay: studies.created_by keeps the username as plain text.
  const { error } = await createAdminClient().from('admin_users').delete().eq('id', memberId)
  if (error) return { ok: false, error: "The member couldn't be removed. Try again." }

  revalidatePath('/admin/members')
  return { ok: true }
}
