import Link from 'next/link'
import { notFound } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import ResultsClient from './ResultsClient'
import {
  getStudyById,
  getQuestionsByStudy,
  getCardsByStudy,
  getCategoriesByStudy,
  getSubmissionsByStudy,
} from '@/lib/mock-data'

export type Card = { id: string; label: string }
export type Category = { id: string; name: string; order_index: number }
export type Question = {
  id: string
  question_text: string
  question_type: string
  options: string[] | null
  order_index: number
}
export type Submission = {
  id: string
  participant_id: string
  status: 'complete' | 'partial'
  pre_study_answers: Record<string, string> | null
  card_sort_result: Array<{ card_id: string; category_id: string; sort_sequence: number }> | null
  post_sort_comment: string | null
  started_at: string | null
  submitted_at: string | null
  time_taken_seconds: number | null
}

export default function StudyResultsPage({ params }: { params: { id: string } }) {
  const study = getStudyById(params.id)
  if (!study) notFound()

  const questions = getQuestionsByStudy(params.id) as Question[]
  const cards = getCardsByStudy(params.id) as Card[]
  const categories = getCategoriesByStudy(params.id) as Category[]
  const submissions = getSubmissionsByStudy(params.id) as Submission[]

  return (
    <div className="min-h-screen bg-apryse-gray">
      <AdminNav />
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <Link
            href="/admin/dashboard"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors inline-flex items-center gap-1"
          >
            ← Back to dashboard
          </Link>
          <h1 className="text-2xl font-bold text-apryse-navy mt-2">{study.name}</h1>
          <p className="text-sm text-gray-400 mt-0.5">Results</p>
        </div>

        <ResultsClient
          study={{ id: study.id, name: study.name }}
          questions={questions}
          cards={cards}
          categories={categories}
          submissions={submissions}
        />
      </main>
    </div>
  )
}
