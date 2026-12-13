import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/ui/BrandMark'

export const metadata: Metadata = {
  title: 'Privacy policy · Sortscape',
}

const LAST_UPDATED = '13 December 2026'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="pt-8 mt-8 border-t border-line first:border-t-0 first:pt-0 first:mt-0">
      <h2 className="text-base font-semibold tracking-tight text-ink mb-3">{title}</h2>
      <div className="flex flex-col gap-3 text-sm leading-relaxed text-gray-600">{children}</div>
    </section>
  )
}

function List({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc pl-5 flex flex-col gap-1.5 marker:text-gray-400">{children}</ul>
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="max-w-[720px] mx-auto px-6 pt-8">
        <Link href="/login" aria-label="Sortscape home">
          <Logo size={24} />
        </Link>
      </header>

      <main className="max-w-[720px] mx-auto px-6 pt-12 pb-20">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-info-text mb-3">
          Last updated {LAST_UPDATED}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-ink mb-3">Privacy policy</h1>
        <p className="text-base text-gray-600 leading-relaxed mb-10">
          This is the open-source demo of Sortscape. It runs on sample data only, has no database,
          and sends nothing anywhere.
        </p>

        <div className="bg-white rounded-card shadow-card border border-line p-8">
          <Section title="What the demo stores">
            <p>
              Nothing permanent. Studies, members and submissions are sample data held in the
              running server&apos;s memory. Anything you add or change stays only until that server
              restarts.
            </p>
            <List>
              <li>No database and no external services</li>
              <li>No analytics, advertising or tracking</li>
              <li>No accounts beyond the built-in sample ones</li>
            </List>
          </Section>

          <Section title="Cookies and browser storage">
            <p>
              Signing in sets one cookie that keeps you signed in to the demo. While you take a study,
              your progress is saved in your own browser so a reload doesn&apos;t lose it. Both stay on
              your device.
            </p>
          </Section>

          <Section title="Taking part in a study">
            <p>
              The studies are examples. Please don&apos;t enter personal information, such as your
              name or contact details, in your answers.
            </p>
          </Section>

          <Section title="If you host the demo yourself">
            <p>
              Whoever runs a copy of this demo is responsible for it, including any logs their
              hosting provider keeps. The full Sortscape app, with a real database, needs its own
              privacy policy.
            </p>
          </Section>
        </div>
      </main>
    </div>
  )
}
