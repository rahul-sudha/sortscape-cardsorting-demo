import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import DesktopGate from './DesktopGate'
import DemoBanner from './DemoBanner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Sortscape',
  description: 'Card sorting research tool for UX designers',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <DesktopGate>
          <DemoBanner />
          {children}
        </DesktopGate>
      </body>
    </html>
  )
}
