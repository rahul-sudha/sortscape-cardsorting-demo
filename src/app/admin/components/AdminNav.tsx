import Link from 'next/link'
import { getCurrentUser } from '@/lib/getCurrentUser'
import { Logo } from '@/components/ui/BrandMark'
import UserMenu from './UserMenu'
import SmoothScroll from './SmoothScroll'

export default async function AdminNav() {
  const user = await getCurrentUser()

  return (
    <>
      <SmoothScroll />
      <nav className="fixed top-0 inset-x-0 z-50 h-14 bg-white border-b border-line">
        <div className="max-w-[1440px] mx-auto px-8 h-full flex items-center justify-between">
          <Link
            href="/admin/dashboard"
            className="flex items-center hover:opacity-80 transition-opacity"
          >
            <Logo size={26} beta />
          </Link>
          <UserMenu user={user} />
        </div>
      </nav>
      <div className="h-14" />
    </>
  )
}
