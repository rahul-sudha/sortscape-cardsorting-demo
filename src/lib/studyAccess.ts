import { createAdminClient } from '@/lib/supabase/admin'
import { getCurrentUser } from '@/lib/getCurrentUser'

/**
 * Whether the signed-in member may change or delete a study: its creator, or
 * an admin. Checked on the server for every change, since hiding a button in
 * the interface doesn't stop a crafted request. Admin rights come from the
 * database, not the login token.
 */
export async function canManageStudy(studyId: string): Promise<boolean> {
  const user = await getCurrentUser()
  if (!user) return false

  const supabase = createAdminClient()
  const [{ data: me }, { data: study }] = await Promise.all([
    supabase.from('admin_users').select('is_admin').eq('id', user.id).single(),
    supabase.from('studies').select('created_by').eq('id', studyId).single(),
  ])
  if (!me || !study) return false
  return me.is_admin === true || study.created_by === user.username
}
