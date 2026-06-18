/* eslint-disable @typescript-eslint/no-unused-vars */
'use server'

import { redirect } from 'next/navigation'

export async function publishStudy(data: unknown) {
  redirect('/admin/dashboard')
}

export async function saveDraft(data: unknown) {
  redirect('/admin/dashboard')
}
