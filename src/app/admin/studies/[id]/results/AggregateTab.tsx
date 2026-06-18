'use client'

import { useMemo } from 'react'
import type { Category, Question, Submission } from './page'

type Card = { id: string; label: string }

function escapeCSV(value: string | number | null | undefined): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}

function buildCSV(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(escapeCSV).join(',')).join('\n')
}

function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n - 1) + '…' : str
}

export default function AggregateTab({
  studyName,
  cards,
  categories,
  questions,
  submissions,
  filter,
  setFilter,
}: {
  studyName: string
  cards: Card[]
  categories: Category[]
  questions: Question[]
  submissions: Submission[]
  filter: 'all' | 'complete'
  setFilter: (f: 'all' | 'complete') => void
}) {
  const filteredSubs = filter === 'all' ? submissions : submissions.filter((s) => s.status === 'complete')
  const hasEnough = filteredSubs.length >= 2

  const { matrixCards, coMap, maxCoOccurrence, catFreq, maxCatFreq } = useMemo(() => {
    const everSortedIds = new Set<string>()
    for (const sub of filteredSubs) {
      for (const entry of sub.card_sort_result ?? []) {
        if (entry.category_id) everSortedIds.add(entry.card_id)
      }
    }

    const matrixCards = cards.filter((c) => everSortedIds.has(c.id))

    const coMap: Record<string, Record<string, number>> = {}
    for (const sub of filteredSubs) {
      const byCat: Record<string, string[]> = {}
      for (const entry of sub.card_sort_result ?? []) {
        if (!entry.category_id) continue
        if (!byCat[entry.category_id]) byCat[entry.category_id] = []
        byCat[entry.category_id].push(entry.card_id)
      }
      for (const cardIds of Object.values(byCat)) {
        for (let i = 0; i < cardIds.length; i++) {
          for (let j = i + 1; j < cardIds.length; j++) {
            const a = cardIds[i], b = cardIds[j]
            if (!coMap[a]) coMap[a] = {}
            if (!coMap[b]) coMap[b] = {}
            coMap[a][b] = (coMap[a][b] ?? 0) + 1
            coMap[b][a] = (coMap[b][a] ?? 0) + 1
          }
        }
      }
    }

    let maxCoOccurrence = 1
    for (const row of Object.values(coMap)) {
      for (const val of Object.values(row)) {
        if (val > maxCoOccurrence) maxCoOccurrence = val
      }
    }

    const catFreq: Record<string, number> = {}
    for (const sub of filteredSubs) {
      const usedCats: Record<string, true> = {}
      for (const entry of sub.card_sort_result ?? []) {
        if (entry.category_id) usedCats[entry.category_id] = true
      }
      for (const catId of Object.keys(usedCats)) {
        catFreq[catId] = (catFreq[catId] ?? 0) + 1
      }
    }

    const maxCatFreq = Math.max(1, ...Object.values(catFreq))

    return { matrixCards, coMap, maxCoOccurrence, catFreq, maxCatFreq }
  }, [filteredSubs, cards])

  function getCellBg(rowId: string, colId: string): string | undefined {
    if (rowId === colId) return undefined
    const val = coMap[rowId]?.[colId] ?? 0
    if (val === 0) return undefined
    const opacity = Math.max(0.1, val / maxCoOccurrence)
    return `rgba(2, 6, 168, ${opacity})`
  }

  function getCellText(rowId: string, colId: string): string {
    if (rowId === colId) return '—'
    const val = coMap[rowId]?.[colId] ?? 0
    return val > 0 ? String(val) : ''
  }

  function handleExportMatrix() {
    const labels = matrixCards.map((c) => c.label)
    const rows: (string | number)[][] = [
      ['', ...labels],
      ...matrixCards.map((rowCard) => [
        rowCard.label,
        ...matrixCards.map((colCard) =>
          rowCard.id === colCard.id ? '—' : coMap[rowCard.id]?.[colCard.id] ?? 0,
        ),
      ]),
    ]
    downloadCSV(buildCSV(rows), `${studyName} — co-occurrence matrix.csv`)
  }

  function handleExportRaw() {
    const catById = Object.fromEntries(categories.map((c) => [c.id, c.name]))
    const qHeaders = questions.map((q) => q.question_text)

    const header = [
      'Participant ID',
      'Status',
      'Submitted At',
      'Time Taken (s)',
      'Card Label',
      'Category Assigned',
      'Sort Sequence',
      ...qHeaders,
    ]

    const dataRows: (string | number | null)[][] = []
    for (const sub of filteredSubs) {
      const answers = sub.pre_study_answers ?? {}
      const sortEntries = sub.card_sort_result ?? []
      const sortByCard = Object.fromEntries(sortEntries.map((e) => [e.card_id, e]))

      for (const card of cards) {
        const entry = sortByCard[card.id]
        const category = entry?.category_id ? (catById[entry.category_id] ?? 'Unknown') : 'Unsorted'
        dataRows.push([
          sub.participant_id,
          sub.status,
          sub.submitted_at ?? '',
          sub.time_taken_seconds ?? '',
          card.label,
          category,
          entry?.sort_sequence ?? '',
          ...questions.map((q) => answers[q.id] ?? ''),
        ])
      }
    }

    downloadCSV(buildCSV([header, ...dataRows]), `${studyName} — raw data.csv`)
  }

  return (
    <div>
      {/* Filter + export row */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div className="flex items-center gap-2">
          {(['all', 'complete'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                filter === f
                  ? 'bg-apryse-indigo text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {f === 'all' ? 'All submissions' : 'Complete only'}
            </button>
          ))}
          <span className="text-xs text-gray-400">
            {filteredSubs.length} {filteredSubs.length === 1 ? 'submission' : 'submissions'}
          </span>
        </div>

        {hasEnough && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportRaw}
              className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              Export raw data CSV
            </button>
            <button
              onClick={handleExportMatrix}
              className="text-xs font-semibold text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors"
            >
              Export matrix CSV
            </button>
          </div>
        )}
      </div>

      {!hasEnough ? (
        <div className="py-16 text-center">
          <p className="text-gray-400 text-sm">
            Aggregate analysis requires at least 2 submissions to calculate meaningful patterns.
          </p>
          {submissions.length < 2 && (
            <p className="text-gray-300 text-xs mt-1">
              {submissions.length === 0
                ? 'No submissions yet.'
                : '1 submission received — need at least 1 more.'}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {/* Category frequency chart */}
          <section>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">
              Category frequency
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              Number of submissions that placed at least one card in each category
            </p>
            <div className="flex flex-col gap-2.5">
              {categories
                .slice()
                .sort((a, b) => (catFreq[b.id] ?? 0) - (catFreq[a.id] ?? 0))
                .map((cat) => {
                  const count = catFreq[cat.id] ?? 0
                  const pct = maxCatFreq > 0 ? (count / maxCatFreq) * 100 : 0
                  return (
                    <div key={cat.id} className="flex items-center gap-3">
                      <div
                        className="text-right text-xs text-gray-600 font-medium shrink-0"
                        style={{ width: 160 }}
                        title={cat.name}
                      >
                        {truncate(cat.name, 22)}
                      </div>
                      <div className="flex-1 bg-gray-100 rounded-full h-6 relative overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: 'rgba(2, 6, 168, 0.7)',
                          }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 tabular-nums w-8 text-right">
                        {count}
                      </div>
                    </div>
                  )
                })}
            </div>
          </section>

          {/* Co-occurrence matrix */}
          <section>
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">
              Co-occurrence matrix
            </h2>
            <p className="text-xs text-gray-400 mb-4">
              How many participants sorted each pair of cards into the same category. Darker = more
              often grouped together.
            </p>

            {matrixCards.length < 2 ? (
              <p className="text-sm text-gray-400">
                Not enough sorted cards to build a matrix.
              </p>
            ) : (
              <div className="overflow-auto max-h-[600px] border border-gray-100 rounded-xl">
                <table className="text-xs border-collapse">
                  <thead>
                    <tr>
                      {/* Corner */}
                      <th className="sticky top-0 left-0 z-30 bg-white border-b border-r border-gray-100 p-2 min-w-[140px] max-w-[140px]" />
                      {matrixCards.map((col) => (
                        <th
                          key={col.id}
                          className="sticky top-0 z-20 bg-white border-b border-gray-100 px-1 py-2 font-medium text-gray-500 text-center"
                          style={{ minWidth: 44, maxWidth: 44, writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                          title={col.label}
                        >
                          {truncate(col.label, 16)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrixCards.map((rowCard) => (
                      <tr key={rowCard.id}>
                        <td
                          className="sticky left-0 z-10 bg-white border-r border-gray-100 px-3 py-1.5 font-medium text-gray-600 whitespace-nowrap"
                          style={{ minWidth: 140, maxWidth: 140 }}
                          title={rowCard.label}
                        >
                          {truncate(rowCard.label, 20)}
                        </td>
                        {matrixCards.map((colCard) => {
                          const bg = getCellBg(rowCard.id, colCard.id)
                          const text = getCellText(rowCard.id, colCard.id)
                          const isDiag = rowCard.id === colCard.id
                          return (
                            <td
                              key={colCard.id}
                              className={`text-center tabular-nums border-b border-gray-50 ${
                                isDiag ? 'text-gray-300' : bg ? 'text-white font-semibold' : 'text-gray-300'
                              }`}
                              style={{
                                minWidth: 44,
                                maxWidth: 44,
                                height: 36,
                                backgroundColor: isDiag ? '#F9FAFB' : bg,
                              }}
                              title={
                                !isDiag
                                  ? `${rowCard.label} + ${colCard.label}: ${coMap[rowCard.id]?.[colCard.id] ?? 0}`
                                  : undefined
                              }
                            >
                              {text}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
