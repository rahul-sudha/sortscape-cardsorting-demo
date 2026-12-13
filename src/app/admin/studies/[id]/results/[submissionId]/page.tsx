export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import Reveal from '@/components/motion/Reveal'
import { StackedTicks } from '@/components/ui/SegmentedBar'
import AdminNav from '@/app/admin/components/AdminNav'

type SortEntry = { card_id: string; category_id: string; sort_sequence: number }

function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (s[(v - 20) % 10] || s[v] || s[0])
}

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

export default async function SubmissionDetailPage({
  params,
}: {
  params: { id: string; submissionId: string }
}) {
  const supabase = createAdminClient()

  const [
    { data: submission },
    { data: study },
    { data: questions },
    { data: cards },
    { data: categories },
  ] = await Promise.all([
    supabase
      .from('submissions')
      .select('*')
      .eq('id', params.submissionId)
      .eq('study_id', params.id)
      .single(),
    supabase.from('studies').select('id, name').eq('id', params.id).single(),
    supabase
      .from('questions')
      .select('id, question_text, question_type, order_index, phase')
      .eq('study_id', params.id)
      .order('order_index'),
    supabase.from('cards').select('id, label').eq('study_id', params.id).order('created_at'),
    supabase
      .from('categories')
      .select('id, name, order_index')
      .eq('study_id', params.id)
      .order('order_index'),
  ])

  if (!submission || !study) notFound()

  const sortResult = (submission.card_sort_result ?? []) as SortEntry[]
  const answers = (submission.pre_study_answers ?? {}) as Record<string, string>
  const postAnswers = (submission.post_study_answers ?? {}) as Record<string, string>
  const preQuestions = (questions ?? []).filter((q) => q.phase === 'pre' || !q.phase)
  const postQuestions = (questions ?? []).filter((q) => q.phase === 'post')

  // Build card lookup
  const cardById = Object.fromEntries((cards ?? []).map((c) => [c.id, c.label]))

  // Group sorted cards by category_id
  const catGroups: Record<
    string,
    Array<{ card_id: string; card_label: string; sort_sequence: number }>
  > = {}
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

  // Categories that have at least one card, in order
  const populatedCats = (
    (categories ?? []) as Array<{ id: string; name: string; order_index: number }>
  )
    .filter((c) => catGroups[c.id])
    .sort((a, b) => a.order_index - b.order_index)

  // Cards that weren't sorted
  const sortedCardIds = new Set(sortResult.map((e) => e.card_id))
  const unsortedCards = (cards ?? []).filter((c) => !sortedCardIds.has(c.id))

  const statusBadge =
    submission.status === 'complete'
      ? 'bg-success-tint text-success-text border-success-line'
      : 'bg-warning-tint text-warning-text border-warning-line'
  const statusDot = submission.status === 'complete' ? 'bg-success' : 'bg-warning'

  const totalCards = cards?.length ?? 0
  const hasSide =
    preQuestions.length > 0 || postQuestions.length > 0 || !!submission.post_sort_comment

  const sectionLabel =
    'font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em]'

  const answerList = (
    qs: typeof preQuestions,
    values: Record<string, string>
  ) => (
    <dl className="flex flex-col divide-y divide-line">
      {qs.map((q, i) => (
        <div key={q.id} className="py-3.5 first:pt-0 last:pb-0">
          <dt className="text-sm text-gray-500">
            <span className="tabular-nums text-gray-400 mr-1.5">Q{i + 1}</span>
            {q.question_text}
          </dt>
          <dd className="text-sm font-medium text-ink mt-1">
            {values[q.id] ?? <span className="font-normal italic text-gray-400">No answer</span>}
          </dd>
        </div>
      ))}
    </dl>
  )

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />
      <main className="max-w-[1440px] mx-auto px-8 pt-6 pb-16">
        <div className="mb-5">
          <Breadcrumbs
            items={[
              { label: 'Studies', href: '/admin/dashboard' },
              { label: study.name, href: `/admin/studies/${params.id}/results` },
              { label: submission.participant_id },
            ]}
          />
        </div>

        {/* Title card */}
        <Reveal order={0}>
          <div className="bg-white rounded-card shadow-card border border-line px-6 py-5 mb-5">
            <div className="flex items-start justify-between gap-6 flex-wrap">
              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-[24px] leading-tight font-semibold text-ink font-mono tracking-tight">
                    {submission.participant_id}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded border text-xs font-medium capitalize ${statusBadge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                    {submission.status}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-1">Individual submission</p>
              </div>

              <div className="flex divide-x divide-line">
                {submission.submitted_at && (
                  <div className="px-6 first:pl-0">
                    <p className="text-xs text-gray-500">Submitted</p>
                    <p className="text-sm font-medium tabular-nums text-ink mt-1">
                      {formatDate(submission.submitted_at)}
                    </p>
                  </div>
                )}
                <div className="px-6 first:pl-0 last:pr-0">
                  <p className="text-xs text-gray-500">Time taken</p>
                  <p className="text-sm font-medium tabular-nums text-ink mt-1">
                    {formatTime(submission.time_taken_seconds)}
                  </p>
                </div>
              </div>
            </div>

            {totalCards > 0 && (
              <div className="mt-5">
                <div className="flex items-center justify-between mb-2.5 text-xs">
                  <div className="flex items-center gap-4 text-gray-600">
                    <span className="text-sm font-medium text-ink">Cards sorted</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-ink" /> Sorted
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-gray-200" /> Unsorted
                    </span>
                  </div>
                  <p className="text-gray-500">
                    <span className="font-semibold tabular-nums text-ink">
                      {sortResult.length} of {totalCards}
                    </span>{' '}
                    cards placed
                  </p>
                </div>
                <StackedTicks
                  parts={[{ value: sortResult.length, tone: 'ink' }]}
                  total={totalCards}
                  height={24}
                  label={`${sortResult.length} of ${totalCards} cards sorted`}
                />
              </div>
            )}
          </div>
        </Reveal>

        <Reveal order={1}>
          <div
            className={
              hasSide
                ? 'grid grid-cols-[minmax(0,1fr)_380px] gap-5 items-start'
                : 'grid grid-cols-1'
            }
          >
            {/* Card sort result */}
            <section className="bg-white rounded-card shadow-card border border-line p-6">
              <h2 className={`${sectionLabel} mb-5`}>Card sort</h2>

              {populatedCats.length === 0 && unsortedCards.length === 0 ? (
                <p className="text-sm text-gray-500">No card sort data.</p>
              ) : (
                <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                  {populatedCats.map((cat) => (
                    <div key={cat.id} className="min-w-0">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-ink mb-2.5">
                        {cat.name}
                        <span className="text-xs font-medium tabular-nums text-gray-500 bg-fog rounded px-1.5 py-px">
                          {(catGroups[cat.id] ?? []).length}
                        </span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {(catGroups[cat.id] ?? []).map((entry) => (
                          <div
                            key={entry.card_id}
                            title={`Placed ${ordinal(entry.sort_sequence)}`}
                            className="flex items-center gap-2 bg-white border border-line rounded-md pl-2 pr-3 py-1.5 shadow-card"
                          >
                            <span className="text-[11px] font-medium tabular-nums text-gray-400">
                              {entry.sort_sequence}
                            </span>
                            <span className="text-sm text-ink">{entry.card_label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}

                  {unsortedCards.length > 0 && (
                    <div className="col-span-2 pt-5 border-t border-line">
                      <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-500 mb-2.5">
                        Unsorted
                        <span className="text-xs font-medium tabular-nums text-gray-500 bg-fog rounded px-1.5 py-px">
                          {unsortedCards.length}
                        </span>
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {unsortedCards.map((card) => (
                          <div
                            key={card.id}
                            className="bg-fog border border-dashed border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-500"
                          >
                            {card.label}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <p className="text-xs text-gray-400 mt-6">
                Numbers show the order in which the participant placed each card.
              </p>
            </section>

            {/* Side column: answers and comment */}
            {hasSide && (
              <aside className="flex flex-col gap-5">
                {preQuestions.length > 0 && (
                  <section className="bg-white rounded-card shadow-card border border-line p-6">
                    <h2 className={`${sectionLabel} mb-4`}>Pre-study answers</h2>
                    {answerList(preQuestions, answers)}
                  </section>
                )}

                {postQuestions.length > 0 && (
                  <section className="bg-white rounded-card shadow-card border border-line p-6">
                    <h2 className={`${sectionLabel} mb-4`}>Post-study answers</h2>
                    {answerList(postQuestions, postAnswers)}
                  </section>
                )}

                {submission.post_sort_comment && (
                  <section className="bg-white rounded-card shadow-card border border-line p-6">
                    <h2 className={`${sectionLabel} mb-3`}>Post-sort comment</h2>
                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                      {submission.post_sort_comment}
                    </p>
                  </section>
                )}
              </aside>
            )}
          </div>
        </Reveal>
      </main>
    </div>
  )
}
