import Link from 'next/link'
import AdminNav from '@/app/admin/components/AdminNav'
import CopyButton from './CopyButton'
import { getStudyById } from '@/lib/mock-data'

export default function SuccessPage({ params }: { params: { id: string } }) {
  const study = getStudyById(params.id)
  const shareUrl = study ? `/s/${study.slug}` : '/s/demo'

  return (
    <div className="min-h-screen bg-apryse-gray flex flex-col">
      <AdminNav />

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 w-full max-w-lg text-center">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-7 h-7 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-apryse-navy mb-2">Study published!</h1>
          <p className="text-gray-500 text-sm mb-8">
            <span className="font-medium text-apryse-navy">{study?.name ?? 'Your study'}</span> is now live and accepting responses.
          </p>

          <div className="flex flex-col gap-3 mb-8">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest text-left">
              Shareable link
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-apryse-gray rounded-lg px-4 py-2.5 text-sm text-apryse-navy font-mono truncate text-left">
                {shareUrl}
              </div>
              <CopyButton text={shareUrl} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/admin/dashboard"
              className="block w-full bg-apryse-indigo text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity text-center"
            >
              Back to dashboard
            </Link>
            <Link
              href={`/admin/studies/${params.id}/results`}
              className="block w-full border border-gray-200 text-gray-600 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors text-center"
            >
              View results
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
