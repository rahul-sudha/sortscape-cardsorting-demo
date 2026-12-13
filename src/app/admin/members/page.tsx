export const dynamic = 'force-dynamic'

import { redirect } from 'next/navigation'
import AdminNav from '@/app/admin/components/AdminNav'
import Breadcrumbs from '@/components/ui/Breadcrumbs'
import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'
import MembersClient, { type Member } from './MembersClient'

export default async function MembersPage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  const supabase = createAdminClient()
  const [{ data: me }, { data: rows }, { data: studies }] = await Promise.all([
    supabase.from('admin_users').select('is_admin').eq('id', user.id).single(),
    supabase
      .from('admin_users')
      .select('id, username, full_name, is_admin, must_change_password, password_changed_at, created_at')
      .order('created_at', { ascending: true }),
    supabase.from('studies').select('created_by'),
  ])

  // Members page is for admins only; checked against the database, not the login token.
  if (!me?.is_admin) redirect('/admin/dashboard')

  const studyCounts = (studies ?? []).reduce<Record<string, number>>((acc, s) => {
    if (s.created_by) acc[s.created_by] = (acc[s.created_by] ?? 0) + 1
    return acc
  }, {})

  const members: Member[] = (rows ?? []).map((r) => ({
    id: r.id,
    username: r.username,
    fullName: r.full_name ?? r.username,
    isAdmin: r.is_admin === true,
    pending: r.must_change_password === true,
    passwordChangedAt: r.password_changed_at,
    createdAt: r.created_at,
    studies: studyCounts[r.username] ?? 0,
  }))

  return (
    <div className="min-h-screen bg-canvas">
      <AdminNav />
      <main className="max-w-[1440px] mx-auto px-8 pt-6 pb-16">
        <div className="mb-5">
          <Breadcrumbs items={[{ label: 'Studies', href: '/admin/dashboard' }, { label: 'Members' }]} />
        </div>
        <MembersClient members={members} currentUserId={user.id} />
      </main>
    </div>
  )
}
