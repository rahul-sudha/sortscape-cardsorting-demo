export const dynamic = 'force-dynamic'

import { notFound } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import ResultsClient from '../results/ResultsClient'
import { loadResults } from '../results/loadResults'

export default async function StudyAnalysisPage({ params }: { params: { id: string } }) {
  const data = await loadResults(params.id)
  if (!data) notFound()

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />
      <main className="max-w-[1440px] w-full mx-auto px-8 pt-6 pb-16">
        <div className="mb-5">
          <Breadcrumbs
            items={[
              { label: 'Studies', href: '/admin/dashboard' },
              { label: data.study.name, href: `/admin/studies/${params.id}/results` },
              { label: 'Analysis' },
            ]}
          />
        </div>
        <ResultsClient view="analysis" {...data} />
      </main>
    </div>
  )
}
