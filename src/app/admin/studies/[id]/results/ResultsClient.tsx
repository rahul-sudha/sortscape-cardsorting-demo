'use client'

import { useState } from 'react'
import SubmissionsTab from './SubmissionsTab'
import AggregateTab from './AggregateTab'
import type { Card, Category, Question, Submission } from './page'

function formatTime(seconds: number | null): string {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-3xl font-bold text-apryse-navy">{value}</p>
    </div>
  )
}

export default function ResultsClient({
  study,
  questions,
  cards,
  categories,
  submissions,
}: {
  study: { id: string; name: string }
  questions: Question[]
  cards: Card[]
  categories: Category[]
  submissions: Submission[]
}) {
  const [activeTab, setActiveTab] = useState<'submissions' | 'aggregate'>('submissions')
  const [subFilter, setSubFilter] = useState<'all' | 'complete' | 'partial'>('all')
  const [aggFilter, setAggFilter] = useState<'all' | 'complete'>('all')

  const total = submissions.length
  const complete = submissions.filter((s) => s.status === 'complete').length
  const partial = total - complete
  const avgSeconds =
    total > 0
      ? Math.round(
          submissions.reduce((sum, s) => sum + (s.time_taken_seconds ?? 0), 0) / total,
        )
      : null

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total submissions" value={total} />
        <StatCard label="Complete" value={complete} />
        <StatCard label="Partial" value={partial} />
        <StatCard label="Avg. time taken" value={formatTime(avgSeconds)} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="border-b border-gray-100 flex">
          {(['submissions', 'aggregate'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-semibold transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-apryse-indigo text-apryse-indigo'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'submissions' ? 'Individual submissions' : 'Aggregate analysis'}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'submissions' ? (
            <SubmissionsTab
              submissions={submissions}
              studyId={study.id}
              filter={subFilter}
              setFilter={setSubFilter}
            />
          ) : (
            <AggregateTab
              studyName={study.name}
              cards={cards}
              categories={categories}
              questions={questions}
              submissions={submissions}
              filter={aggFilter}
              setFilter={setAggFilter}
            />
          )}
        </div>
      </div>
    </>
  )
}
