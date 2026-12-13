export const dynamic = 'force-dynamic'

import { createAdminClient } from '@/lib/supabase/admin'
import type { StudyData } from './types'
import ParticipantFlow from './ParticipantFlow'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('studies')
    .select('name')
    .eq('slug', params.slug)
    .single()
  return { title: data ? `${data.name} — Sortscape` : 'Sortscape' }
}

export default async function StudyPage({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()

  const { data: study } = await supabase
    .from('studies')
    .select('id, name, slug, welcome_title, welcome_body, welcome_closing, instructions, status, show_fallback_comment')
    .eq('slug', params.slug)
    .single()

  if (!study || study.status !== 'active') {
    return (
      <main className="min-h-screen bg-canvas flex items-center justify-center px-4">
        <div className="bg-white rounded-card shadow-card border border-line p-10 text-center max-w-sm">
          <h1 className="text-lg font-semibold tracking-tight text-ink mb-2">Study not available</h1>
          <p className="text-sm text-gray-500">This study is no longer available.</p>
        </div>
      </main>
    )
  }

  const [{ data: allQuestions }, { data: cards }, { data: categories }] = await Promise.all([
    supabase.from('questions').select('*').eq('study_id', study.id).order('order_index'),
    supabase.from('cards').select('*').eq('study_id', study.id),
    supabase.from('categories').select('*').eq('study_id', study.id).order('order_index'),
  ])

  const questions = (allQuestions ?? []).filter((q) => q.phase === 'pre' || !q.phase)
  const postQuestions = (allQuestions ?? []).filter((q) => q.phase === 'post')

  const studyData: StudyData = {
    id: study.id,
    name: study.name,
    slug: study.slug,
    welcome_title: study.welcome_title,
    welcome_body: study.welcome_body,
    welcome_closing: study.welcome_closing,
    instructions: study.instructions,
    questions,
    post_questions: postQuestions,
    show_fallback_comment: study.show_fallback_comment ?? true,
    cards: cards ?? [],
    categories: categories ?? [],
  }

  return <ParticipantFlow study={studyData} />
}
