'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import type { StudyFormData } from '../../new/types'
import { canManageStudy } from '@/lib/studyAccess'

function generateSlug(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

async function replaceRelated(studyId: string, formData: StudyFormData) {
  const supabase = createAdminClient()

  await Promise.all([
    supabase.from('questions').delete().eq('study_id', studyId),
    supabase.from('cards').delete().eq('study_id', studyId),
    supabase.from('categories').delete().eq('study_id', studyId),
  ])

  const allQuestions = [
    ...formData.questions.map((q, i) => ({ ...q, order_index: i, phase: 'pre' })),
    ...formData.post_study_questions.map((q, i) => ({ ...q, order_index: i, phase: 'post' })),
  ]
  if (allQuestions.length > 0) {
    await supabase.from('questions').insert(
      allQuestions.map((q) => ({
        study_id: studyId,
        order_index: q.order_index,
        phase: q.phase,
        question_text: q.question_text,
        question_type: q.question_type,
        is_required: q.is_required,
        options: q.question_type === 'dropdown' ? q.options.filter(Boolean) : null,
      }))
    )
  }

  if (formData.cards.length > 0) {
    await supabase.from('cards').insert(
      formData.cards.map((c) => ({
        study_id: studyId,
        label: c.label,
        helper_text: c.helper_text || null,
        helper_display_mode: c.helper_display_mode,
      }))
    )
  }

  if (formData.categories.length > 0) {
    await supabase.from('categories').insert(
      formData.categories.map((cat, i) => ({
        study_id: studyId,
        name: cat.name,
        description: cat.description || null,
        order_index: i,
      }))
    )
  }
}

export async function updateDraft(studyId: string, formData: StudyFormData): Promise<{ error?: string }> {
  if (!(await canManageStudy(studyId))) return { error: "You can't edit this study." }
  const supabase = createAdminClient()

  const { error } = await supabase
    .from('studies')
    .update({
      name: formData.name,
      sort_type: formData.sort_type,
      target_submissions: formData.target_submissions,
      welcome_title: formData.welcome_title,
      welcome_body: formData.welcome_body,
      welcome_closing: formData.welcome_closing,
      instructions: formData.instructions,
      show_fallback_comment: formData.post_study_questions.length > 0 ? false : formData.show_fallback_comment,
      updated_at: new Date().toISOString(),
    })
    .eq('id', studyId)

  if (error) return { error: error.message }

  await replaceRelated(studyId, formData)

  revalidatePath('/admin/dashboard')
  redirect('/admin/dashboard')
}

export async function updateAndPublish(studyId: string, formData: StudyFormData): Promise<{ error?: string }> {
  if (!(await canManageStudy(studyId))) return { error: "You can't edit this study." }
  const supabase = createAdminClient()

  // Reuse the existing slug if already generated, otherwise create one
  const { data: current } = await supabase
    .from('studies')
    .select('slug')
    .eq('id', studyId)
    .single()

  const slug = current?.slug || generateSlug()

  const { error } = await supabase
    .from('studies')
    .update({
      name: formData.name,
      slug,
      status: 'active',
      sort_type: formData.sort_type,
      target_submissions: formData.target_submissions,
      welcome_title: formData.welcome_title,
      welcome_body: formData.welcome_body,
      welcome_closing: formData.welcome_closing,
      instructions: formData.instructions,
      show_fallback_comment: formData.post_study_questions.length > 0 ? false : formData.show_fallback_comment,
      updated_at: new Date().toISOString(),
    })
    .eq('id', studyId)

  if (error) return { error: error.message }

  await replaceRelated(studyId, formData)

  revalidatePath('/admin/dashboard')
  redirect(`/admin/studies/${studyId}/success`)
}
