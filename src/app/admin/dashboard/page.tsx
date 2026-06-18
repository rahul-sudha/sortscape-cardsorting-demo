import Link from 'next/link'
import AdminNav from '@/app/admin/components/AdminNav'
import DashboardStudyList from './DashboardStudyList'
import { STUDIES, getSubmissionCountMap } from '@/lib/mock-data'

export default function DashboardPage() {
  const rows = STUDIES
  const countMap = getSubmissionCountMap()

  return (
    <div className="min-h-screen bg-apryse-gray">
      <AdminNav />

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-apryse-navy">Studies</h1>
          <Link
            href="/admin/studies/new"
            className="bg-apryse-indigo text-white px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
          >
            Create new study
          </Link>
        </div>

        <DashboardStudyList studies={rows} countMap={countMap} />
      </main>
    </div>
  )
}
