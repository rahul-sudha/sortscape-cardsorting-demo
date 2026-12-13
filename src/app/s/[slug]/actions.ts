'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'

export async function submitSurvey(payload: {
  studyId: string
  participantId: string
  preSurveyAnswers: Record<string, string>
  postStudyAnswers: Record<string, string>
  cardSortResult: { card_id: string; category_id: string; sort_sequence: number }[]
  postSortComment: string | null
  allCardsSorted: boolean
  startedAt: string
  submittedAt: string
  timeTakenSeconds: number
}): Promise<{ error?: string }> {
  const supabase = createAdminClient()

  const { error } = await supabase.from('submissions').insert({
    study_id: payload.studyId,
    participant_id: payload.participantId,
    status: payload.allCardsSorted ? 'complete' : 'partial',
    pre_study_answers: payload.preSurveyAnswers,
    post_study_answers: Object.keys(payload.postStudyAnswers).length > 0 ? payload.postStudyAnswers : null,
    card_sort_result: payload.cardSortResult,
    post_sort_comment: payload.postSortComment,
    started_at: payload.startedAt,
    submitted_at: payload.submittedAt,
    time_taken_seconds: payload.timeTakenSeconds,
  })

  if (error) {
    console.error('[submitSurvey] insert error:', error.message)
    return { error: error.message }
  }

  console.log('[submitSurvey] submission saved for study', payload.studyId, 'participant', payload.participantId)
  revalidatePath('/admin/dashboard')
  return {}
}
