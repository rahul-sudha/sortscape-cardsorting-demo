import Link from 'next/link'
import { Check } from 'lucide-react'
import { headers } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'
import AdminNav from '@/app/admin/components/AdminNav'
import CopyButton from './CopyButton'

export default async function SuccessPage({ params }: { params: { id: string } }) {
  const supabase = createAdminClient()
  const { data: study } = await supabase
    .from('studies')
    .select('name, slug')
    .eq('id', params.id)
    .single()

  const headersList = headers()
  const host = headersList.get('host') ?? 'localhost:3001'
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http'
  const shareUrl = `${protocol}://${host}/s/${study?.slug}`

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <AdminNav />

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="bg-white rounded-card shadow-card border border-line p-10 w-full max-w-lg text-center">
          <div className="w-14 h-14 bg-success-tint rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-7 h-7 text-success-text" strokeWidth={2.5} />
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-ink mb-2">Study published!</h1>
          <p className="text-gray-500 text-sm mb-8">
            <span className="font-medium text-ink">{study?.name}</span> is now live and accepting responses.
          </p>

          <div className="flex flex-col gap-3 mb-8">
            <p className="font-mono text-[11px] font-medium text-gray-500 uppercase tracking-[0.08em] text-left">
              Shareable link
            </p>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-canvas border border-line rounded-md px-4 py-2.5 text-[13px] text-ink font-mono truncate text-left">
                {shareUrl}
              </div>
              <CopyButton text={shareUrl} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/admin/dashboard"
              className="block w-full bg-ink text-white py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors text-center"
            >
              Back to dashboard
            </Link>
            <Link
              href={`/admin/studies/${params.id}/results`}
              className="block w-full border border-line text-ink py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors text-center"
            >
              View results
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
