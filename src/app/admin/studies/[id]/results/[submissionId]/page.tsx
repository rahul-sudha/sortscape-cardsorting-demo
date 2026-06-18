import Link from 'next/link'
import { notFound } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import {
  getSubmissionById,
  getStudyById,
  getQuestionsByStudy,
  getCardsByStudy,
  getCategoriesByStudy,
} from '@/lib/mock-data'

type SortEntry = { card_id: string; category_id: string; sort_sequence: number }

function formatDate(iso: string) {
  const d = new Date(iso)
  const day = d.getDate()
  const month = d.toLocaleString('en-GB', { month: 'short' })
  const year = d.getFullYear()
  const hour = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${day} ${month} ${year}, ${hour}:${min}`
}

function formatTime(seconds: number | null): string {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

export default function SubmissionDetailPage({
  params,
}: {
  params: { id: string; submissionId: string }
}) {
  const submission = getSubmissionById(params.submissionId)
  const study = getStudyById(params.id)
  if (!submission || !study) notFound()

  const questions = getQuestionsByStudy(params.id)
  const cards = getCardsByStudy(params.id)
  const categories = getCategoriesByStudy(params.id)

  const sortResult = (submission.card_sort_result ?? []) as SortEntry[]
  const answers = (submission.pre_study_answers ?? {}) as Record<string, string>

  const cardById = Object.fromEntries(cards.map((c) => [c.id, c.label]))

  const catGroups: Record<string, Array<{ card_id: string; card_label: string; sort_sequence: number }>> = {}
  for (const entry of sortResult) {
    if (!entry.category_id) continue
    if (!catGroups[entry.category_id]) catGroups[entry.category_id] = []
    catGroups[entry.category_id].push({
      card_id: entry.card_id,
      card_label: cardById[entry.card_id] ?? entry.card_id,
      sort_sequence: entry.sort_sequence,
    })
  }
  for (const group of Object.values(catGroups)) {
    group.sort((a, b) => a.sort_sequence - b.sort_sequence)
  }

  const populatedCats = categories
    .filter((c) => catGroups[c.id])
    .sort((a, b) => a.order_index - b.order_index)

  const sortedCardIds = new Set(sortResult.map((e) => e.card_id))
  const unsortedCards = cards.filter((c) => !sortedCardIds.has(c.id))

  const statusBadge =
    submission.status === 'complete' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'

  return (
    <div className="min-h-screen bg-apryse-gray">
      <AdminNav />
      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <Link
            href={`/admin/studies/${params.id}/results`}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors inline-flex items-center gap-1"
          >
            ← Back to results
          </Link>

          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <h1 className="text-xl font-bold text-apryse-navy font-mono tracking-tight">
              {submission.participant_id}
            </h1>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge}`}
            >
              {submission.status}
            </span>
          </div>

          <div className="flex items-center gap-5 mt-1.5 text-sm text-gray-500 flex-wrap">
            {submission.submitted_at && <span>Submitted {formatDate(submission.submitted_at)}</span>}
            <span>Time taken: {formatTime(submission.time_taken_seconds)}</span>
            <span className="text-gray-300">Study: {study.name}</span>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {questions.length > 0 && (
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Pre-study answers
              </h2>
              <div className="flex flex-col gap-5">
                {questions.map((q, i) => (
                  <div key={q.id}>
                    <p className="text-xs text-gray-400 mb-1">Q{i + 1}</p>
                    <p className="text-sm font-medium text-apryse-navy mb-1.5">{q.question_text}</p>
                    <p className="text-sm text-gray-600">
                      {answers[q.id] ?? (
                        <span className="italic text-gray-300">No answer provided</span>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
              Card sort — {sortResult.length} of {cards.length} cards sorted
            </h2>

            {populatedCats.length === 0 && unsortedCards.length === 0 ? (
              <p className="text-sm text-gray-400">No card sort data.</p>
            ) : (
              <div className="flex flex-col gap-6">
                {populatedCats.map((cat) => (
                  <div key={cat.id}>
                    <h3 className="text-sm font-semibold text-apryse-navy mb-2.5">{cat.name}</h3>
                    <div className="flex flex-wrap gap-2">
                      {(catGroups[cat.id] ?? []).map((entry) => (
                        <div
                          key={entry.card_id}
                          className="flex items-center gap-1.5 bg-apryse-gray border border-gray-200 rounded-lg px-3 py-1.5"
                        >
                          <span className="text-xs font-bold text-gray-400 w-4 text-right tabular-nums">
                            {entry.sort_sequence}
                          </span>
                          <span className="text-sm text-apryse-navy">{entry.card_label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                {unsortedCards.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-400 mb-2.5">
                      Unsorted ({unsortedCards.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {unsortedCards.map((card) => (
                        <div
                          key={card.id}
                          className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-400"
                        >
                          {card.label}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {submission.post_sort_comment && (
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Post-sort comment
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                {submission.post_sort_comment}
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
