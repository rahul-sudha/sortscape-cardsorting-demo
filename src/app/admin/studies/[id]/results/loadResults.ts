import { createAdminClient } from '@/lib/supabase/admin'
import type { Card, Category, Question, Submission } from './page'

/** Data shared by the Submissions (results) page and the Analysis page. */
export async function loadResults(studyId: string) {
  const supabase = createAdminClient()

  const [
    { data: study },
    { data: questions },
    { data: cards },
    { data: categories },
    { data: submissions },
  ] = await Promise.all([
    supabase.from('studies').select('id, name, slug, sort_type, target_submissions').eq('id', studyId).single(),
    supabase
      .from('questions')
      .select('id, question_text, question_type, options, order_index')
      .eq('study_id', studyId)
      .order('order_index'),
    supabase.from('cards').select('id, label').eq('study_id', studyId).order('created_at'),
    supabase
      .from('categories')
      .select('id, name, order_index')
      .eq('study_id', studyId)
      .order('order_index'),
    supabase
      .from('submissions')
      .select('*')
      .eq('study_id', studyId)
      .order('submitted_at', { ascending: false }),
  ])

  if (!study) return null

  return {
    study: { id: study.id as string, name: study.name as string, sortType: (study.sort_type as string) ?? 'closed',
      target: (study.target_submissions as number | null) ?? null,
    },
    questions: (questions ?? []) as Question[],
    cards: (cards ?? []) as Card[],
    categories: (categories ?? []) as Category[],
    submissions: (submissions ?? []) as Submission[],
  }
}
