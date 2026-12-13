import { cookies } from 'next/headers'
import { verifySession, SESSION_COOKIE } from './session'

export type CurrentUser = {
  id: string
  username: string
  isAdmin: boolean
  fullName: string
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  try {
    const token = cookies().get(SESSION_COOKIE)?.value
    if (!token) return null
    const payload = await verifySession(token)
    return {
      id: payload.sub,
      username: payload.username,
      isAdmin: payload.isAdmin ?? false,
      fullName: payload.fullName ?? payload.username,
    }
  } catch {
    return null
  }
}
