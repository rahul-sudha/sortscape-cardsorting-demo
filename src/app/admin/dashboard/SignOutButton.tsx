'use client'

import { signOut } from './actions'

export default function SignOutButton() {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className="text-white/70 hover:text-white text-sm font-medium transition-colors"
      >
        Sign out
      </button>
    </form>
  )
}
