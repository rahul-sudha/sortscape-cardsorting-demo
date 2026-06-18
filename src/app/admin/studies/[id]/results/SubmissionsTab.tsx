'use client'

import Link from 'next/link'
import type { Submission } from './page'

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

const statusBadge: Record<'complete' | 'partial', string> = {
  complete: 'bg-green-100 text-green-700',
  partial: 'bg-amber-100 text-amber-700',
}

export default function SubmissionsTab({
  submissions,
  studyId,
  filter,
  setFilter,
}: {
  submissions: Submission[]
  studyId: string
  filter: 'all' | 'complete' | 'partial'
  setFilter: (f: 'all' | 'complete' | 'partial') => void
}) {
  const filtered =
    filter === 'all' ? submissions : submissions.filter((s) => s.status === filter)

  if (submissions.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-gray-400 text-sm">No submissions yet.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-5">
        {(['all', 'complete', 'partial'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              filter === f
                ? 'bg-apryse-indigo text-white'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {f === 'all' ? 'All' : f === 'complete' ? 'Complete' : 'Partial'}
          </button>
        ))}
        <span className="ml-1 text-xs text-gray-400">
          {filtered.length} {filtered.length === 1 ? 'submission' : 'submissions'}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-gray-400 text-sm">No submissions match this filter.</p>
        </div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-left">
              <th className="pb-3 pr-4 font-semibold text-gray-400 text-xs uppercase tracking-wider">
                Participant
              </th>
              <th className="pb-3 pr-4 font-semibold text-gray-400 text-xs uppercase tracking-wider">
                Status
              </th>
              <th className="pb-3 pr-4 font-semibold text-gray-400 text-xs uppercase tracking-wider">
                Submitted
              </th>
              <th className="pb-3 pr-4 font-semibold text-gray-400 text-xs uppercase tracking-wider">
                Time taken
              </th>
              <th className="pb-3 font-semibold text-gray-400 text-xs uppercase tracking-wider" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                <td className="py-3.5 pr-4 font-mono text-xs text-gray-600 max-w-[180px] truncate">
                  {s.participant_id}
                </td>
                <td className="py-3.5 pr-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge[s.status]}`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="py-3.5 pr-4 text-gray-500 whitespace-nowrap">
                  {s.submitted_at ? formatDate(s.submitted_at) : '—'}
                </td>
                <td className="py-3.5 pr-4 text-gray-500 tabular-nums whitespace-nowrap">
                  {formatTime(s.time_taken_seconds)}
                </td>
                <td className="py-3.5 text-right whitespace-nowrap">
                  <Link
                    href={`/admin/studies/${studyId}/results/${s.id}`}
                    className="text-apryse-indigo hover:underline text-xs font-semibold"
                  >
                    View details →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
