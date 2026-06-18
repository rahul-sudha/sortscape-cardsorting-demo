/* eslint-disable @typescript-eslint/no-unused-vars */
'use server'

import { redirect } from 'next/navigation'

export async function updateStudyStatus(studyId: string, status: string) {}

export async function deleteStudy(studyId: string) {}

export async function duplicateStudy(studyId: string) {}

export async function signOut() {
  redirect('/admin/dashboard')
}
