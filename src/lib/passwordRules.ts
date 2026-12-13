/** Password rules, shared by the account form (live hints) and the server (enforcement). */

export const PASSWORD_MIN = 12
/** bcrypt only reads the first 72 bytes, so longer passwords would be silently cut. */
export const PASSWORD_MAX = 72

export type PasswordCheck = { id: string; label: string; ok: boolean }

export function checkPassword(
  password: string,
  { username, current }: { username: string; current?: string },
): PasswordCheck[] {
  const lower = password.toLowerCase()
  return [
    {
      id: 'length',
      label: `At least ${PASSWORD_MIN} characters`,
      ok: password.length >= PASSWORD_MIN && new TextEncoder().encode(password).length <= PASSWORD_MAX,
    },
    {
      id: 'username',
      label: "Doesn't contain your username",
      ok: password.length > 0 && !lower.includes(username.toLowerCase()),
    },
    {
      id: 'current',
      label: 'Different from your current password',
      ok: password.length > 0 && (current === undefined || current === '' || password !== current),
    },
  ]
}
