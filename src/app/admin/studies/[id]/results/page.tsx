export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import ResultsClient from './ResultsClient'
import { loadResults } from './loadResults'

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

export default async function StudyResultsPage({ params }: { params: { id: string } }) {
  const data = await loadResults(params.id)
  if (!data) notFound()

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />
      <main className="max-w-[1440px] w-full mx-auto px-8 pt-6 pb-16">
        <div className="mb-5">
          <Breadcrumbs
            items={[{ label: 'Studies', href: '/admin/dashboard' }, { label: data.study.name }]}
          />
        </div>
        <ResultsClient view="submissions" {...data} />
      </main>
    </div>
  )
}
