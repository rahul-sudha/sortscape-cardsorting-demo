export type StudyStatus = 'draft' | 'active' | 'inactive' | 'complete'

export const statusBadge: Record<StudyStatus, { pill: string; dot: string }> = {
  draft: { pill: 'bg-gray-50 text-gray-600 border-gray-200', dot: 'bg-gray-400' },
  active: { pill: 'bg-info-tint text-info-text border-info-line', dot: 'bg-info' },
  inactive: { pill: 'bg-warning-tint text-warning-text border-warning-line', dot: 'bg-warning' },
  complete: { pill: 'bg-success-tint text-success-text border-success-line', dot: 'bg-success' },
}

export const statusPillBase =
  'inline-flex items-center gap-1.5 pl-1.5 pr-2 py-0.5 rounded border text-xs font-medium capitalize'
