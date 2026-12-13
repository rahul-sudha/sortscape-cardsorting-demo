/**
 * Demo build: sessions are plain, unsigned tokens. There's nothing to
 * protect, since all data is sample data that resets when the server restarts,
 * so no secret key is needed. The real app signs its sessions.
 */

export const SESSION_COOKIE = 'sortscape_demo_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7

export type SessionPayload = {
  sub: string
  username: string
  isAdmin: boolean
  fullName: string
  ver?: number
}

export async function createSession(
  userId: string,
  username: string,
  isAdmin: boolean,
  fullName: string,
  sessionVersion: number,
): Promise<string> {
  const payload: SessionPayload = { sub: userId, username, isAdmin, fullName, ver: sessionVersion }
  return Buffer.from(JSON.stringify(payload)).toString('base64url')
}

export async function verifySession(token: string): Promise<SessionPayload> {
  const payload = JSON.parse(Buffer.from(token, 'base64url').toString('utf8')) as SessionPayload
  if (!payload.sub || !payload.username) throw new Error('Invalid demo session')
  return payload
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: SESSION_MAX_AGE,
  path: '/',
}
