'use client'

import Link from 'next/link'
import { ArrowRight, ChartColumnBig } from 'lucide-react'
import type { Submission } from './page'
import SegmentedControl from '@/components/ui/SegmentedControl'
import { StickyBar, STICK_TOP } from './ResultsChrome'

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

const statusBadge: Record<'complete' | 'partial', { pill: string; dot: string }> = {
  complete: { pill: 'bg-success-tint text-success-text border-success-line', dot: 'bg-success' },
  partial: { pill: 'bg-warning-tint text-warning-text border-warning-line', dot: 'bg-warning' },
}

function Count({ n }: { n: number }) {
  return <span className="ml-1.5 tabular-nums text-gray-400">{n}</span>
}

// Table headers stick just below the stuck results header
const STICKY_TOP = `calc(${STICK_TOP} + var(--results-bar-h, 0px))`

export default function SubmissionsTab({
  lead,
  submissions,
  studyId,
  filter,
  setFilter,
}: {
  lead: React.ReactNode
  submissions: Submission[]
  studyId: string
  filter: 'all' | 'complete' | 'partial'
  setFilter: (f: 'all' | 'complete' | 'partial') => void
}) {
  const filtered = filter === 'all' ? submissions : submissions.filter((s) => s.status === filter)

  const completeCount = submissions.filter((x) => x.status === 'complete').length

  const header = (
    <StickyBar>
      <div className="py-3 flex items-center justify-between gap-4">
        <div className="flex items-center min-w-0">
          {lead}
          <h2 className="text-sm font-semibold text-ink whitespace-nowrap">Submissions</h2>
        </div>
        <div className="flex items-center gap-3">
          <SegmentedControl
            size="sm"
            options={
              [
                {
                  value: 'all',
                  label: (
                    <>
                      All
                      <Count n={submissions.length} />
                    </>
                  ),
                },
                {
                  value: 'complete',
                  label: (
                    <>
                      Complete
                      <Count n={completeCount} />
                    </>
                  ),
                },
                {
                  value: 'partial',
                  label: (
                    <>
                      Partial
                      <Count n={submissions.length - completeCount} />
                    </>
                  ),
                },
              ] as const
            }
            value={filter}
            onChange={setFilter}
          />
          <span className="w-px h-5 bg-line" />
          <Link
            href={`/admin/studies/${studyId}/analysis`}
            className="group inline-flex items-center gap-1.5 bg-ink text-white pl-2.5 pr-3 py-1.5 rounded-md text-xs font-medium hover:bg-ink-2 transition-colors"
          >
            <ChartColumnBig className="w-3.5 h-3.5 transition-transform duration-200 ease-out origin-bottom group-hover:scale-y-110 group-hover:scale-x-105" /> Analysis
          </Link>
        </div>
      </div>
    </StickyBar>
  )

  return (
    <div className="bg-white rounded-card shadow-card border border-line">
      {header}
      {filtered.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-gray-500 text-sm">
            {submissions.length === 0 ? 'No submissions yet.' : 'No submissions match this filter.'}
          </p>
        </div>
      ) : (
        <div className="overflow-clip rounded-b-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left">
                <th
                  className="sticky z-10 bg-white/95 backdrop-blur py-2.5 pl-6 pr-4 font-medium text-gray-500 text-xs shadow-[inset_0_-1px_0_#E8EAED]"
                  style={{ top: STICKY_TOP }}
                >
                  Participant
                </th>
                <th
                  className="sticky z-10 bg-white/95 backdrop-blur py-2.5 pr-4 font-medium text-gray-500 text-xs shadow-[inset_0_-1px_0_#E8EAED]"
                  style={{ top: STICKY_TOP }}
                >
                  Status
                </th>
                <th
                  className="sticky z-10 bg-white/95 backdrop-blur py-2.5 pr-4 font-medium text-gray-500 text-xs shadow-[inset_0_-1px_0_#E8EAED]"
                  style={{ top: STICKY_TOP }}
                >
                  Submitted
                </th>
                <th
                  className="sticky z-10 bg-white/95 backdrop-blur py-2.5 pr-4 font-medium text-gray-500 text-xs shadow-[inset_0_-1px_0_#E8EAED]"
                  style={{ top: STICKY_TOP }}
                >
                  Time taken
                </th>
                <th
                  className="sticky z-10 bg-white/95 backdrop-blur py-2.5 pr-6 font-medium text-gray-500 text-xs shadow-[inset_0_-1px_0_#E8EAED]"
                  style={{ top: STICKY_TOP }}
                />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 pl-6 pr-4 font-mono text-xs text-ink max-w-[180px] truncate">
                    {s.participant_id}
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded border text-xs font-medium capitalize ${statusBadge[s.status].pill}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusBadge[s.status].dot}`} />
                      {s.status}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-gray-500 whitespace-nowrap">
                    {s.submitted_at ? formatDate(s.submitted_at) : '—'}
                  </td>
                  <td className="py-2.5 pr-4 text-gray-500 num whitespace-nowrap">
                    {formatTime(s.time_taken_seconds)}
                  </td>
                  <td className="py-2.5 pr-6 text-right whitespace-nowrap">
                    <Link
                      href={`/admin/studies/${studyId}/results/${s.id}`}
                      className="group inline-flex items-center gap-1 text-xs font-medium text-ink px-2.5 py-1 rounded-md border border-line hover:bg-gray-50 hover:border-gray-300 transition-colors"
                    >
                      View details <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
