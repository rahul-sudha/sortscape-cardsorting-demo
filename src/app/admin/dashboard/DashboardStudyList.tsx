'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import StatusSelect from './StatusSelect'
import StudyActions from './StudyActions'
import { Plus } from 'lucide-react'
import SegmentedBar from '@/components/ui/SegmentedBar'
import Avatar from '@/components/ui/Avatar'
import Reveal from '@/components/motion/Reveal'
import RollingNumber from '@/components/motion/RollingNumber'
import SegmentedControl from '@/components/ui/SegmentedControl'
import type { CurrentUser } from '@/lib/getCurrentUser'

type Study = {
  id: string
  name: string
  slug: string | null
  status: 'draft' | 'active' | 'inactive' | 'complete'
  target_submissions: number
  created_at: string
  created_by: string | null
}

function SummaryStat({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="px-6 py-5">
      <p className="text-[34px] leading-none font-semibold tracking-[-0.03em] tabular-nums text-ink">
        <RollingNumber value={value} />
      </p>
      <p className="text-xs text-gray-500 mt-2">
        {label}
        {hint && <span className="text-gray-400"> · {hint}</span>}
      </p>
    </div>
  )
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function DashboardStudyList({
  studies,
  initialCountMap,
  currentUser,
}: {
  studies: Study[]
  initialCountMap: Record<string, number>
  currentUser: CurrentUser
}) {
  const [countMap, setCountMap] = useState<Record<string, number>>(initialCountMap)
  const [filter, setFilter] = useState<'all' | 'mine'>('all')

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel('submissions-dashboard')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'submissions' },
        (payload) => {
          const studyId = (payload.new as { study_id: string }).study_id
          setCountMap((prev) => ({
            ...prev,
            [studyId]: (prev[studyId] ?? 0) + 1,
          }))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const filtered =
    filter === 'mine' ? studies.filter((s) => s.created_by === currentUser.username) : studies

  const totalResponses = studies.reduce((sum, s) => sum + (countMap[s.id] ?? 0), 0)
  const live = studies.filter((s) => s.status === 'active' || s.status === 'inactive')
  const activeCount = studies.filter((s) => s.status === 'active').length
  const avgProgress =
    live.length > 0
      ? Math.round(
          (live.reduce(
            (sum, s) =>
              sum + Math.min(1, (countMap[s.id] ?? 0) / Math.max(1, s.target_submissions)),
            0
          ) /
            live.length) *
            100
        )
      : null

  if (studies.length === 0) {
    return (
      <div className="bg-white rounded-card shadow-card border border-line py-20 flex flex-col items-center gap-5">
        <div className="w-[260px]">
          <SegmentedBar value={0} height={16} label="No submissions" />
        </div>
        <p className="text-gray-500 text-sm">
          No studies yet. Create your first study to get started.
        </p>
        <Link
          href="/admin/studies/new"
          className="group inline-flex items-center gap-1.5 bg-ink text-white pl-3 pr-4 py-2 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors"
        >
          <Plus className="w-4 h-4 transition-transform duration-300 ease-out group-hover:rotate-90" strokeWidth={2.25} /> New study
        </Link>
      </div>
    )
  }

  return (
    <div>
      {/* Summary strip */}
      <Reveal order={1}>
        <div className="grid grid-cols-4 divide-x divide-line bg-white rounded-card shadow-card border border-line mb-8">
          <SummaryStat label="Studies" value={studies.length} />
          <SummaryStat label="Active now" value={activeCount} />
          <SummaryStat label="Responses collected" value={totalResponses.toLocaleString('en-US')} />
          <SummaryStat
            label="Avg. progress to target"
            value={avgProgress === null ? '—' : `${avgProgress}%`}
            hint="live studies"
          />
        </div>
      </Reveal>

      {/* Filter */}
      <Reveal order={2}>
        <div className="flex items-center justify-between mb-3">
          <SegmentedControl
            options={
              [
                { value: 'all', label: 'All studies' },
                { value: 'mine', label: 'Created by me' },
              ] as const
            }
            value={filter}
            onChange={setFilter}
          />
          <span className="text-sm text-gray-500">
            <span className="font-semibold tabular-nums text-ink">{filtered.length}</span>{' '}
            {filtered.length === 1 ? 'study' : 'studies'}
          </span>
        </div>
      </Reveal>

      <Reveal order={3}>
        <div className="bg-white rounded-card shadow-card border border-line overflow-visible">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-gray-500 text-sm">You haven&apos;t created any studies yet.</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left bg-gray-50/60">
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Name</th>
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Status</th>
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Submissions</th>
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Created by</th>
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Created</th>
                  <th className="px-6 py-2.5 font-medium text-gray-500 text-xs">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((study) => {
                  const submissionCount = countMap[study.id] ?? 0
                  const isOwner = study.created_by === currentUser.username
                  const canManage = isOwner || currentUser.isAdmin

                  return (
                    <tr key={study.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-2.5 font-medium text-ink max-w-[280px]">
                        <span className="block truncate" title={study.name}>
                          {study.name}
                        </span>
                      </td>
                      <td className="px-6 py-2.5">
                        <StatusSelect
                          key={`${study.id}-${study.status}`}
                          studyId={study.id}
                          currentStatus={study.status}
                          canManage={canManage}
                        />
                      </td>
                      <td className="px-6 py-2.5">
                        <div className="flex items-center gap-3 min-w-[190px]">
                          <SegmentedBar
                            value={submissionCount}
                            max={study.target_submissions}
                            height={14}
                            tone={
                              submissionCount >= study.target_submissions
                                ? 'success'
                                : study.status === 'active'
                                  ? 'info'
                                  : 'ink'
                            }
                            className="w-[120px] flex-shrink-0"
                            label={`${submissionCount} of ${study.target_submissions} submissions`}
                          />
                          <span className="num text-xs text-ink whitespace-nowrap">
                            {submissionCount}
                            <span className="text-gray-400">/{study.target_submissions}</span>
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-2.5 text-gray-700">
                        {study.created_by ? (
                          <span className="inline-flex items-center gap-2">
                            <Avatar name={study.created_by} />
                            <span className="truncate max-w-[140px]">{study.created_by}</span>
                          </span>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-2.5 text-gray-500 whitespace-nowrap">
                        {formatDate(study.created_at)}
                      </td>
                      <td className="px-6 py-2.5">
                        <StudyActions
                          studyId={study.id}
                          studyName={study.name}
                          slug={study.slug}
                          status={study.status}
                          isOwner={isOwner}
                          isAdmin={currentUser.isAdmin}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </Reveal>
    </div>
  )
}
