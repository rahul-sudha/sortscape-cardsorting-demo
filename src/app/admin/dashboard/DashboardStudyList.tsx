import Link from 'next/link'
import type { Study } from '@/lib/mock-data'
import StatusSelect from './StatusSelect'
import StudyActions from './StudyActions'

const statusBadge: Record<Study['status'], string> = {
  draft: 'bg-gray-100 text-gray-600',
  active: 'bg-green-100 text-green-700',
  inactive: 'bg-amber-100 text-amber-700',
  complete: 'bg-blue-100 text-blue-700',
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DashboardStudyList({
  studies,
  countMap,
}: {
  studies: Study[]
  countMap: Record<string, number>
}) {
  if (studies.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-20 flex flex-col items-center gap-5">
        <p className="text-gray-500 text-sm">
          No studies yet. Create your first study to get started.
        </p>
        <Link
          href="/admin/studies/new"
          className="bg-apryse-indigo text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
        >
          Create new study
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-left">
            <th className="px-6 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
              Name
            </th>
            <th className="px-6 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wider text-right">
              Submissions
            </th>
            <th className="px-6 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
              Created
            </th>
            <th className="px-6 py-3.5 font-semibold text-gray-500 text-xs uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {studies.map((study) => {
            const submissionCount = countMap[study.id] ?? 0
            return (
              <tr key={study.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-apryse-navy">{study.name}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${statusBadge[study.status]}`}
                    >
                      {study.status}
                    </span>
                    <StatusSelect currentStatus={study.status} />
                  </div>
                </td>
                <td className="px-6 py-4 text-right tabular-nums text-gray-600">
                  {submissionCount}
                  <span className="text-gray-400"> / {study.target_submissions}</span>
                </td>
                <td className="px-6 py-4 text-gray-500">{formatDate(study.created_at)}</td>
                <td className="px-6 py-4">
                  <StudyActions studyId={study.id} slug={study.slug} status={study.status} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
