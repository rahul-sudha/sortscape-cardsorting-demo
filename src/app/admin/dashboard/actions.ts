'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { SESSION_COOKIE } from '@/lib/session'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import { canManageStudy } from '@/lib/studyAccess'

function generateSlug(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export async function signOut() {
  cookies().delete(SESSION_COOKIE)
  redirect('/login')
}

export async function updateStudyStatus(studyId: string, status: string) {
  if (!(await canManageStudy(studyId))) return
  const supabase = createAdminClient()
  await supabase
    .from('studies')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', studyId)
  revalidatePath('/admin/dashboard')
}

export async function deleteStudy(studyId: string) {
  if (!(await canManageStudy(studyId))) return
  const supabase = createAdminClient()
  await supabase.from('studies').delete().eq('id', studyId)
  revalidatePath('/admin/dashboard')
}

export async function duplicateStudy(studyId: string): Promise<{ error?: string }> {
  const supabase = createAdminClient()

  const [{ data: study }, { data: questions }, { data: cards }, { data: categories }] =
    await Promise.all([
      supabase.from('studies').select('*').eq('id', studyId).single(),
      supabase.from('questions').select('*').eq('study_id', studyId).order('order_index'),
      supabase.from('cards').select('*').eq('study_id', studyId),
      supabase.from('categories').select('*').eq('study_id', studyId).order('order_index'),
    ])

  if (!study) return { error: 'Study not found' }

  const currentUser = await getCurrentUser()

  const { data: newStudy, error: createError } = await supabase
    .from('studies')
    .insert({
      name: `${study.name} — Copy`,
      slug: generateSlug(),
      status: 'draft',
      sort_type: study.sort_type,
      target_submissions: study.target_submissions,
      welcome_title: study.welcome_title,
      welcome_body: study.welcome_body,
      welcome_closing: study.welcome_closing,
      instructions: study.instructions,
      created_by: currentUser?.username ?? null,
    })
    .select('id')
    .single()

  if (createError || !newStudy) return { error: createError?.message ?? 'Failed to duplicate.' }

  if (questions && questions.length > 0) {
    await supabase.from('questions').insert(
      questions.map((q) => ({
        study_id: newStudy.id,
        order_index: q.order_index,
        question_text: q.question_text,
        question_type: q.question_type,
        is_required: q.is_required,
        options: q.options,
      }))
    )
  }

  if (cards && cards.length > 0) {
    await supabase.from('cards').insert(
      cards.map((c) => ({
        study_id: newStudy.id,
        label: c.label,
        helper_text: c.helper_text,
        helper_display_mode: c.helper_display_mode,
      }))
    )
  }

  if (categories && categories.length > 0) {
    await supabase.from('categories').insert(
      categories.map((cat) => ({
        study_id: newStudy.id,
        name: cat.name,
        description: cat.description,
        order_index: cat.order_index,
      }))
    )
  }

  revalidatePath('/admin/dashboard')
  return {}
}
