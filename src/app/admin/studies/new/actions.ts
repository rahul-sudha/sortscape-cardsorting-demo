'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/getCurrentUser'
import type { StudyFormData } from './types'

function generateSlug(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

async function insertRelated(supabase: ReturnType<typeof createAdminClient>, studyId: string, formData: StudyFormData) {
  const allQuestions = [
    ...formData.questions.map((q, i) => ({ ...q, order_index: i, phase: 'pre' })),
    ...formData.post_study_questions.map((q, i) => ({ ...q, order_index: i, phase: 'post' })),
  ]
  if (allQuestions.length > 0) {
    const { error } = await supabase.from('questions').insert(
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
    if (error) return error
  }
  if (formData.cards.length > 0) {
    const { error } = await supabase.from('cards').insert(
      formData.cards.map((c) => ({
        study_id: studyId,
        label: c.label,
        helper_text: c.helper_text || null,
        helper_display_mode: c.helper_display_mode,
      }))
    )
    if (error) return error
  }
  if (formData.categories.length > 0) {
    const { error } = await supabase.from('categories').insert(
      formData.categories.map((cat, i) => ({
        study_id: studyId,
        name: cat.name,
        description: cat.description || null,
        order_index: i,
      }))
    )
    if (error) return error
  }
  return null
}

export async function publishStudy(formData: StudyFormData): Promise<{ error?: string }> {
  const supabase = createAdminClient()
  const currentUser = await getCurrentUser()

  const { data: study, error: studyError } = await supabase
    .from('studies')
    .insert({
      name: formData.name,
      slug: generateSlug(),
      status: 'active',
      sort_type: formData.sort_type,
      target_submissions: formData.target_submissions,
      welcome_title: formData.welcome_title,
      welcome_body: formData.welcome_body,
      welcome_closing: formData.welcome_closing,
      instructions: formData.instructions,
      show_fallback_comment: formData.post_study_questions.length > 0 ? false : formData.show_fallback_comment,
      created_by: currentUser?.username ?? null,
    })
    .select('id')
    .single()

  if (studyError || !study) {
    return { error: studyError?.message ?? 'Failed to create study. Please try again.' }
  }

  const relErr = await insertRelated(supabase, study.id, formData)
  if (relErr) return { error: relErr.message }

  revalidatePath('/admin/dashboard')
  redirect(`/admin/studies/${study.id}/success`)
}

export async function saveDraft(formData: StudyFormData): Promise<{ error?: string }> {
  const supabase = createAdminClient()
  const currentUser = await getCurrentUser()

  const { data: study, error: studyError } = await supabase
    .from('studies')
    .insert({
      name: formData.name,
      slug: generateSlug(),
      status: 'draft',
      sort_type: formData.sort_type,
      target_submissions: formData.target_submissions,
      welcome_title: formData.welcome_title,
      welcome_body: formData.welcome_body,
      welcome_closing: formData.welcome_closing,
      instructions: formData.instructions,
      show_fallback_comment: formData.post_study_questions.length > 0 ? false : formData.show_fallback_comment,
      created_by: currentUser?.username ?? null,
    })
    .select('id')
    .single()

  if (studyError || !study) {
    return { error: studyError?.message ?? 'Failed to save draft.' }
  }

  const relErr = await insertRelated(supabase, study.id, formData)
  if (relErr) return { error: relErr.message }

  revalidatePath('/admin/dashboard')
  redirect('/admin/dashboard')
}
