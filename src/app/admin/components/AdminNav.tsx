import Link from 'next/link'

export default function AdminNav() {
  return (
    <nav className="bg-apryse-navy px-8 h-14 flex items-center justify-between flex-shrink-0">
      <Link
        href="/admin/dashboard"
        className="text-white font-semibold text-lg tracking-tight hover:text-white/90 transition-colors"
      >
        Sortscape
      </Link>
    </nav>
  )
}
