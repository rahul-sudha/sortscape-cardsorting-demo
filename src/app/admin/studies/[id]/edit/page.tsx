import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import AdminNav from '@/app/admin/components/AdminNav'
import { canManageStudy } from '@/lib/studyAccess'
import NewStudyForm from '../../new/NewStudyForm'
import type { StudyFormData } from '../../new/types'

export default async function EditStudyPage({ params }: { params: { id: string } }) {
  const supabase = createAdminClient()

  const { data: study } = await supabase
    .from('studies')
    .select('*')
    .eq('id', params.id)
    .single()

  // Only drafts are editable, and only by their creator or an admin
  if (!study || study.status !== 'draft' || !(await canManageStudy(params.id))) {
    redirect('/admin/dashboard')
  }

  const [{ data: questions }, { data: cards }, { data: categories }] = await Promise.all([
    supabase.from('questions').select('*').eq('study_id', params.id).order('order_index'),
    supabase.from('cards').select('*').eq('study_id', params.id),
    supabase.from('categories').select('*').eq('study_id', params.id).order('order_index'),
  ])

  const preQuestions = (questions ?? []).filter((q) => q.phase === 'pre' || !q.phase)
  const postQuestions = (questions ?? []).filter((q) => q.phase === 'post')

  const mapQuestion = (q: typeof preQuestions[0]) => ({
    id: q.id,
    question_text: q.question_text,
    question_type: q.question_type as 'text' | 'yes_no' | 'dropdown',
    is_required: q.is_required,
    options: (q.options as string[] | null) ?? [],
  })

  const initialData: StudyFormData = {
    name: study.name,
    sort_type: study.sort_type as 'closed',
    target_submissions: study.target_submissions,
    welcome_title: study.welcome_title ?? '',
    welcome_body: study.welcome_body ?? '',
    welcome_closing: study.welcome_closing ?? '',
    instructions: study.instructions ?? '',
    questions: preQuestions.map(mapQuestion),
    post_study_questions: postQuestions.map(mapQuestion),
    show_fallback_comment: study.show_fallback_comment ?? true,
    cards: (cards ?? []).map((c) => ({
      id: c.id,
      label: c.label,
      helper_text: c.helper_text ?? '',
      helper_display_mode: c.helper_display_mode as 'caption' | 'tooltip',
    })),
    categories: (categories ?? []).map((cat) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description ?? '',
    })),
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <AdminNav />
      <NewStudyForm initialData={initialData} studyId={params.id} />
    </div>
  )
}
