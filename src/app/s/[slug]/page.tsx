import { getStudyBySlug, getQuestionsByStudy, getCardsByStudy, getCategoriesByStudy } from '@/lib/mock-data'
import type { StudyData } from './types'
import ParticipantFlow from './ParticipantFlow'

export function generateMetadata({ params }: { params: { slug: string } }) {
  const study = getStudyBySlug(params.slug)
  return { title: study ? `${study.name} — Sortscape` : 'Sortscape' }
}

export default function StudyPage({ params }: { params: { slug: string } }) {
  const study = getStudyBySlug(params.slug)

  if (!study || study.status !== 'active') {
    return (
      <main className="min-h-screen bg-apryse-gray flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center max-w-sm">
          <h1 className="text-xl font-bold text-apryse-navy mb-2">Study not available</h1>
          <p className="text-sm text-gray-500">This study is no longer available.</p>
        </div>
      </main>
    )
  }

  const studyData: StudyData = {
    id: study.id,
    name: study.name,
    slug: study.slug,
    welcome_title: study.welcome_title,
    welcome_body: study.welcome_body,
    welcome_closing: study.welcome_closing,
    instructions: study.instructions,
    questions: getQuestionsByStudy(study.id),
    cards: getCardsByStudy(study.id).map((c) => ({ ...c, helper_display_mode: 'tooltip' as const })),
    categories: getCategoriesByStudy(study.id),
  }

  return <ParticipantFlow study={studyData} />
}
