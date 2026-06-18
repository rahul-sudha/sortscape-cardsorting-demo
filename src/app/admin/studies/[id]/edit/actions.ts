/* eslint-disable @typescript-eslint/no-unused-vars */
'use server'

import { redirect } from 'next/navigation'

export async function updateAndPublish(studyId: string, data: unknown) {
  redirect('/admin/dashboard')
}

export async function updateDraft(studyId: string, data: unknown) {
  redirect('/admin/dashboard')
}
