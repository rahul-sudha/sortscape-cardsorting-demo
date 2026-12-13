'use client'

import { useState, useEffect } from 'react'
import SubmissionsTab from './SubmissionsTab'
import AggregateTab from './AggregateTab'
import { createClient } from '@/lib/supabase/client'
import { StackedTicks } from '@/components/ui/SegmentedBar'
import Reveal from '@/components/motion/Reveal'
import RollingNumber from '@/components/motion/RollingNumber'
import { StickyTitle } from './ResultsChrome'
import type { Card, Category, Question, Submission } from './page'

function formatTime(seconds: number | null): string {
  if (!seconds) return '—'
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="px-6 first:pl-0">
      <p className="text-[30px] leading-none font-semibold tracking-[-0.03em] tabular-nums text-ink">
        <RollingNumber value={value} />
      </p>
      <p className="text-xs text-gray-500 mt-2">{label}</p>
    </div>
  )
}

export default function ResultsClient({
  view,
  study,
  questions,
  cards,
  categories,
  submissions: initialSubmissions,
}: {
  view: 'submissions' | 'analysis'
  study: { id: string; name: string; sortType: string; target: number | null }
  questions: Question[]
  cards: Card[]
  categories: Category[]
  submissions: Submission[]
}) {
  const [submissions, setSubmissions] = useState<Submission[]>(initialSubmissions)
  const [subFilter, setSubFilter] = useState<'all' | 'complete' | 'partial'>('all')
  const [aggFilter, setAggFilter] = useState<'all' | 'complete'>('all')

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel(`submissions-results-${study.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'submissions',
          filter: `study_id=eq.${study.id}`,
        },
        (payload) => {
          const incoming = payload.new as Submission
          setSubmissions((prev) => [incoming, ...prev])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [study.id])

  const total = submissions.length
  const target = study.target && study.target > 0 ? study.target : null
  const complete = submissions.filter((s) => s.status === 'complete').length
  const partial = total - complete
  const avgSeconds =
    total > 0
      ? Math.round(submissions.reduce((sum, s) => sum + (s.time_taken_seconds ?? 0), 0) / total)
      : null

  const completeShare = total > 0 ? Math.round((complete / total) * 100) : 0
  const lead = <StickyTitle name={study.name} targetId="results-title" />

  const titleRow = (subtitle: string) => (
    <div>
      <div className="flex items-center gap-2.5">
        <h1
          id="results-title"
          className="text-[24px] leading-tight font-semibold tracking-[-0.02em] text-ink"
        >
          {study.name}
        </h1>
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-gray-500 bg-fog border border-line rounded-[3px] px-1.5 py-0.5">
          {study.sortType} sort
        </span>
      </div>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
  )

  if (view === 'analysis') {
    return (
      <div>
        <Reveal order={0}>
          <div className="bg-white rounded-card shadow-card border border-line px-6 py-5 mb-5">
            {titleRow(
              `Aggregate analysis across ${total} ${total === 1 ? 'submission' : 'submissions'}`
            )}
          </div>
        </Reveal>
        <Reveal order={1}>
          <AggregateTab
            lead={lead}
            studyName={study.name}
            cards={cards}
            categories={categories}
            questions={questions}
            submissions={submissions}
            filter={aggFilter}
            setFilter={setAggFilter}
            sortType={study.sortType}
          />
        </Reveal>
      </div>
    )
  }

  return (
    <div>
      <Reveal order={0}>
        <div className="bg-white rounded-card shadow-card border border-line px-6 py-5 mb-5">
          {titleRow('Submissions and completion')}

          <div className={`mt-6 grid gap-6 ${target ? 'lg:grid-cols-2 lg:gap-0' : ''}`}>
            {target ? (
              <div className="min-w-0 lg:pr-8">
                <div className="flex items-center justify-between gap-4 mb-2.5 text-xs">
                  <span className="text-sm font-medium text-ink">Responses</span>
                  <p className="text-gray-500">
                    <span className="font-semibold tabular-nums text-ink">{total}</span> / {target}{' '}
                    {total >= target ? (
                      <span className="text-success-text font-medium">target reached</span>
                    ) : (
                      'target'
                    )}
                  </p>
                </div>
                <StackedTicks
                  parts={[{ value: total, tone: 'ink' }]}
                  total={target}
                  height={28}
                  label={`${total} of ${target} target responses`}
                />
              </div>
            ) : null}

            <div className={`min-w-0 ${target ? 'lg:pl-8 lg:border-l lg:border-line' : ''}`}>
              <div className="flex items-center justify-between gap-4 mb-2.5 text-xs">
                <div className="flex items-center gap-4 text-gray-600">
                  <span className="text-sm font-medium text-ink">Completion</span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-success" /> Complete
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-warning" /> Partial
                  </span>
                </div>
                <p className="text-gray-500 whitespace-nowrap">
                  <span className="font-semibold tabular-nums text-ink">{completeShare}%</span>{' '}
                  finished every step
                </p>
              </div>
              <StackedTicks
                parts={[
                  { value: complete, tone: 'success' },
                  { value: partial, tone: 'warning' },
                ]}
                height={28}
                label={`${complete} complete, ${partial} partial`}
              />
            </div>
          </div>

          <div className="grid grid-cols-4 divide-x divide-line border-t border-line mt-5 pt-5">
            <Stat label="Total submissions" value={total} />
            <Stat label="Complete" value={complete} />
            <Stat label="Partial" value={partial} />
            <Stat label="Avg. time taken" value={formatTime(avgSeconds)} />
          </div>
        </div>
      </Reveal>

      <Reveal order={1}>
        <SubmissionsTab
          lead={lead}
          submissions={submissions}
          studyId={study.id}
          filter={subFilter}
          setFilter={setSubFilter}
        />
      </Reveal>
    </div>
  )
}
