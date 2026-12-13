'use client'

import Avatar from '@/components/ui/Avatar'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { ChevronDown, LogOut, Settings, Users } from 'lucide-react'
import { signOut } from '@/app/admin/actions'
import type { CurrentUser } from '@/lib/getCurrentUser'

function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0]
}

export default function UserMenu({ user }: { user: CurrentUser | null }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  if (!user) return null
  const firstName = getFirstName(user.fullName)

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-2 rounded-md pl-1 pr-2 py-1 transition-colors ${
          open ? 'bg-fog' : 'hover:bg-fog'
        }`}
      >
        <Avatar name={user.username} size={24} />
        <span className="text-ink text-sm font-medium">{firstName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-lg shadow-pop border border-line p-1 z-50">
          <div className="px-3 py-2.5 mb-1 border-b border-line">
            <p className="text-sm font-semibold text-ink">{user.fullName}</p>
            <p className="text-xs text-gray-500 mt-0.5">{user.username}</p>
          </div>
          <Link
            href="/admin/account"
            onClick={() => setOpen(false)}
            className="group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
          >
            <Settings className="w-4 h-4 transition-transform duration-300 ease-out group-hover:rotate-45" />
            Account settings
          </Link>
          {user.isAdmin && (
            <Link
              href="/admin/members"
              onClick={() => setOpen(false)}
              className="group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
            >
              <Users className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-110" />
              Members
            </Link>
          )}
          <form action={signOut}>
            <button
              type="submit"
              className="group w-full text-left px-3 py-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
            >
              <LogOut className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
