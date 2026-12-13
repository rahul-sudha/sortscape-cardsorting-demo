export const dynamic = 'force-dynamic'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import Reveal from '@/components/motion/Reveal'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import AdminNav from '@/app/admin/components/AdminNav'
import DashboardStudyList from './DashboardStudyList'

type Study = {
  id: string
  name: string
  slug: string | null
  status: 'draft' | 'active' | 'inactive' | 'complete'
  target_submissions: number
  created_at: string
  created_by: string | null
}

export default async function DashboardPage() {
  const supabase = createAdminClient()

  const [currentUser, { data: studies }, { data: subRows }] = await Promise.all([
    getCurrentUser(),
    supabase
      .from('studies')
      .select('id, name, slug, status, target_submissions, created_at, created_by')
      .order('created_at', { ascending: false }),
    supabase.from('submissions').select('study_id'),
  ])

  const countMap = (subRows ?? []).reduce<Record<string, number>>((acc, row) => {
    acc[row.study_id] = (acc[row.study_id] ?? 0) + 1
    return acc
  }, {})

  const rows = (studies ?? []) as Study[]

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />

      <main className="max-w-[1440px] mx-auto px-8 pt-10 pb-16">
        <Reveal order={0}>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h1 className="text-[26px] leading-tight font-semibold tracking-tight text-ink">
                Studies
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Every card sort you&apos;re running, and how close each one is to its target.
              </p>
            </div>
            <Link
              href="/admin/studies/new"
              className="group inline-flex items-center gap-1.5 bg-ink text-white pl-3 pr-4 py-2 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors"
            >
              <Plus className="w-4 h-4 transition-transform duration-300 ease-out group-hover:rotate-90" strokeWidth={2.25} /> New study
            </Link>
          </div>
        </Reveal>

        <DashboardStudyList
          studies={rows}
          initialCountMap={countMap}
          currentUser={
            currentUser ?? { id: '', username: 'admin', isAdmin: true, fullName: 'Admin' }
          }
        />
      </main>
    </div>
  )
}
