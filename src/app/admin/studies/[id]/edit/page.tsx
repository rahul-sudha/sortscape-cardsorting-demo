import { notFound } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import NewStudyForm from '../../new/NewStudyForm'
import type { StudyFormData } from '../../new/types'
import {
  getStudyById,
  getQuestionsByStudy,
  getCardsByStudy,
  getCategoriesByStudy,
} from '@/lib/mock-data'

export default function EditStudyPage({ params }: { params: { id: string } }) {
  const study = getStudyById(params.id)
  if (!study || study.status !== 'draft') notFound()

  const questions = getQuestionsByStudy(params.id)
  const cards = getCardsByStudy(params.id)
  const categories = getCategoriesByStudy(params.id)

  const initialData: StudyFormData = {
    name: study.name,
    sort_type: 'closed',
    target_submissions: study.target_submissions,
    welcome_title: study.welcome_title ?? '',
    welcome_body: study.welcome_body ?? '',
    welcome_closing: study.welcome_closing ?? '',
    instructions: study.instructions ?? '',
    questions: questions.map((q) => ({
      id: q.id,
      question_text: q.question_text,
      question_type: q.question_type as 'text' | 'yes_no' | 'dropdown',
      is_required: q.is_required,
      options: (q.options as string[] | null) ?? [],
    })),
    cards: cards.map((c) => ({
      id: c.id,
      label: c.label,
      helper_text: c.helper_text ?? '',
      helper_display_mode: 'tooltip' as const,
    })),
    categories: categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      description: cat.description ?? '',
    })),
  }

  return (
    <div className="min-h-screen bg-apryse-gray flex flex-col">
      <AdminNav />
      <NewStudyForm initialData={initialData} studyId={params.id} />
    </div>
  )
}
