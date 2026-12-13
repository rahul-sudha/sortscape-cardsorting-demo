'use client'

import { useEffect, useMemo, useState } from 'react'
import type { Category, Question, Submission } from './page'
import SegmentedBar, { type BarTone, toneText } from '@/components/ui/SegmentedBar'
import SegmentedControl from '@/components/ui/SegmentedControl'
import UnderlineTabs from '@/components/ui/UnderlineTabs'
import { StickyBar, ChartFrame, ExportMenu } from './ResultsChrome'
import Select from '@/components/ui/Select'

type Card = { id: string; label: string }
type SortOption = 'agreement-asc' | 'agreement-desc' | 'name-asc' | 'dominant'
type InnerTab = 'heatmap' | 'frequency' | 'matrix'

// ── CSV helpers ────────────────────────────────────────────────────────────────

function escapeCSV(value: string | number | null | undefined): string {
  return `"${String(value ?? '').replace(/"/g, '""')}"`
}
function buildCSV(rows: (string | number | null | undefined)[][]): string {
  return rows.map((row) => row.map(escapeCSV).join(',')).join('\n')
}
function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
function truncate(str: string, n: number) {
  return str.length > n ? str.slice(0, n - 1) + '…' : str
}

// ── Colour helpers ─────────────────────────────────────────────────────────────

// Data colour as RGB components (Info text shade: #1F55C7)
const P = 'rgba(31, 85, 199'

function heatmapCellStyle(pct: number): { backgroundColor?: string; textClass: string } {
  if (pct === 0) return { textClass: '' }
  if (pct <= 20) return { backgroundColor: `${P}, 0.10)`, textClass: 'text-info-text font-medium' }
  if (pct <= 40) return { backgroundColor: `${P}, 0.30)`, textClass: 'text-info-text font-medium' }
  if (pct <= 60) return { backgroundColor: `${P}, 0.60)`, textClass: 'text-white font-semibold' }
  if (pct <= 80) return { backgroundColor: `${P}, 0.85)`, textClass: 'text-white font-semibold' }
  return { backgroundColor: `${P}, 1.0)`, textClass: 'text-white font-semibold' }
}

function agreementTone(score: number): BarTone {
  if (score >= 80) return 'success'
  if (score >= 60) return 'warning'
  return 'alert'
}

// ── Placement heatmap ─────────────────────────────────────────────────────────

type HeatmapRow = {
  card: Card
  unsortedCount: number
  categoryPcts: Record<string, number>
  agreementScore: number
  dominantCatId: string
}

function PlacementHeatmap({
  cards,
  categories,
  filteredSubs,
  sort,
}: {
  cards: Card[]
  categories: Category[]
  filteredSubs: Submission[]
  sort: SortOption
}) {
  const rows = useMemo<HeatmapRow[]>(() => {
    return cards.map((card) => {
      const placedCount = filteredSubs.filter((s) =>
        (s.card_sort_result ?? []).some((e) => e.card_id === card.id && e.category_id)
      ).length
      const unsortedCount = filteredSubs.length - placedCount

      const categoryPcts: Record<string, number> = {}
      for (const cat of categories) {
        const n = filteredSubs.filter((s) =>
          (s.card_sort_result ?? []).some((e) => e.card_id === card.id && e.category_id === cat.id)
        ).length
        categoryPcts[cat.id] = placedCount > 0 ? Math.round((n / placedCount) * 100) : 0
      }

      const pctValues = categories.map((c) => categoryPcts[c.id])
      const agreementScore = pctValues.length > 0 ? Math.max(...pctValues) : 0
      const dominantCatId = categories.reduce<string>(
        (best, cat) => (categoryPcts[cat.id] > (categoryPcts[best] ?? -1) ? cat.id : best),
        categories[0]?.id ?? ''
      )

      return { card, unsortedCount, categoryPcts, agreementScore, dominantCatId }
    })
  }, [cards, categories, filteredSubs])

  const sortedRows = useMemo(() => {
    const r = [...rows]
    switch (sort) {
      case 'agreement-asc':
        return r.sort((a, b) => a.agreementScore - b.agreementScore)
      case 'agreement-desc':
        return r.sort((a, b) => b.agreementScore - a.agreementScore)
      case 'name-asc':
        return r.sort((a, b) => a.card.label.localeCompare(b.card.label))
      case 'dominant':
        return r.sort((a, b) => {
          const ai = categories.findIndex((c) => c.id === a.dominantCatId)
          const bi = categories.findIndex((c) => c.id === b.dominantCatId)
          if (ai !== bi) return ai - bi
          return a.card.label.localeCompare(b.card.label)
        })
    }
  }, [rows, sort, categories])

  return (
    <div>
      {/* Matrix table */}
      <ChartFrame pan>
        {({ stickyTop }) => (
          <table className="text-xs border-separate border-spacing-0 min-w-full">
            <thead>
              <tr>
                <th
                  className="sticky left-0 z-30 bg-white border-b border-r border-line p-3 min-w-[160px] text-left font-medium text-gray-500"
                  style={{ top: stickyTop }}
                >
                  Card
                </th>
                {categories.map((cat) => (
                  <th
                    key={cat.id}
                    className="sticky z-20 bg-white border-b border-line px-1 py-2 font-medium text-gray-500 text-center align-bottom"
                    style={{ top: stickyTop, minWidth: 52 }}
                    title={cat.name}
                  >
                    <span
                      className="inline-block"
                      style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                    >
                      {truncate(cat.name, 16)}
                    </span>
                  </th>
                ))}
                <th
                  className="sticky right-0 z-30 bg-white border-b border-l border-line p-3 min-w-[170px] text-left font-medium text-gray-500"
                  style={{ top: stickyTop }}
                >
                  Agreement
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRows.map(({ card, unsortedCount, categoryPcts, agreementScore }) => {
                const tone = agreementTone(agreementScore)
                return (
                  <tr key={card.id}>
                    <td
                      className="sticky left-0 z-10 bg-white border-r border-gray-100 px-3 py-2 whitespace-nowrap"
                      style={{ minWidth: 160 }}
                      title={card.label}
                    >
                      <span className="font-medium text-ink">{truncate(card.label, 20)}</span>
                      {unsortedCount > 0 && (
                        <span className="ml-1.5 text-gray-500 font-normal">
                          {unsortedCount} unsorted
                        </span>
                      )}
                    </td>
                    {categories.map((cat) => {
                      const pct = categoryPcts[cat.id]
                      const { backgroundColor, textClass } = heatmapCellStyle(pct)
                      return (
                        <td
                          key={cat.id}
                          className={`text-center tabular-nums border-b border-gray-50 ${textClass}`}
                          style={{ minWidth: 52, maxWidth: 52, height: 36, backgroundColor }}
                        >
                          {pct > 0 ? `${pct}%` : ''}
                        </td>
                      )
                    })}
                    <td
                      className="sticky right-0 z-10 bg-white border-l border-gray-100 px-3 py-2"
                      style={{ minWidth: 170 }}
                    >
                      <div className="flex items-center gap-2.5">
                        <SegmentedBar
                          value={agreementScore}
                          height={14}
                          tone={tone}
                          className="w-[96px] flex-shrink-0"
                          label={`Agreement ${agreementScore}%`}
                        />
                        <span
                          className={`font-semibold tabular-nums w-10 text-right ${toneText(tone)}`}
                        >
                          {agreementScore}%
                        </span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </ChartFrame>
    </div>
  )
}

function Count({ n }: { n: number }) {
  return <span className="ml-1.5 tabular-nums text-gray-400">{n}</span>
}

// ── Legends (shown at the top, inside the sticky header) ─────────────────────

function ScaleSwatches({
  from,
  to,
  palette = 'blue',
}: {
  from: string
  to: string
  palette?: MatrixPalette
}) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="tabular-nums text-gray-500">{from}</span>
      {[0.1, 0.3, 0.6, 0.85, 1].map((o) => (
        <span
          key={o}
          className="w-5 h-3 rounded-[2px]"
          style={{
            backgroundColor: palette === 'blue' ? `${P}, ${o})` : matrixColor('heat', o).bg,
          }}
        />
      ))}
      <span className="tabular-nums text-gray-500">{to}</span>
    </span>
  )
}

function HeatmapLegend() {
  return (
    <div className="flex items-center gap-6 text-xs text-gray-600">
      <span className="inline-flex items-center gap-2">
        <span className="text-ink font-medium">Placement</span>
        <span className="text-gray-500">share of participants who put the card there</span>
        <ScaleSwatches from="0%" to="100%" />
      </span>
      <span className="w-px h-4 bg-line" />
      <span className="inline-flex items-center gap-3">
        <span className="text-ink font-medium">Agreement</span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-success" /> 80%+ clear
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-warning" /> 60 to 79% mixed
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-alert" /> under 60% contested
        </span>
      </span>
    </div>
  )
}

function MatrixLegend({
  max,
  palette,
  onPaletteChange,
}: {
  max: number
  palette: MatrixPalette
  onPaletteChange: (p: MatrixPalette) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 text-xs text-gray-600">
      <div className="flex items-center gap-2">
        <span className="text-ink font-medium">Co-occurrence</span>
        <span className="text-gray-500">participants who grouped the two cards together</span>
        <ScaleSwatches from="1" to={String(Math.max(1, max))} palette={palette} />
      </div>
      <div className="flex items-center gap-2">
        <span className="text-gray-500">Colour</span>
        <SegmentedControl
          size="sm"
          options={
            [
              {
                value: 'blue',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px]"
                      style={{ backgroundColor: '#1F55C7' }}
                    />{' '}
                    Blue
                  </span>
                ),
              },
              {
                value: 'heat',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-[2px]"
                      style={{ background: 'linear-gradient(135deg, #FDD56B, #EF6B39, #A31D2B)' }}
                    />{' '}
                    Heat
                  </span>
                ),
              },
            ] as const
          }
          value={palette}
          onChange={onPaletteChange}
        />
      </div>
    </div>
  )
}

function FrequencyLegend() {
  return (
    <p className="text-xs text-gray-500">
      <span className="text-ink font-medium">Average cards per category.</span> A very high average
      can mean a catch-all whose definition is too broad; a very low one can mean the category is
      redundant or unclear.
    </p>
  )
}

// ── Category frequency ────────────────────────────────────────────────────────

function CategoryFrequency({
  categories,
  filteredSubs,
}: {
  categories: Category[]
  filteredSubs: Submission[]
}) {
  const data = useMemo(() => {
    const n = filteredSubs.length
    return categories
      .map((cat) => {
        const total = filteredSubs.reduce(
          (sum, sub) =>
            sum + (sub.card_sort_result ?? []).filter((e) => e.category_id === cat.id).length,
          0
        )
        return { cat, avg: n > 0 ? total / n : 0 }
      })
      .sort((a, b) => b.avg - a.avg)
  }, [categories, filteredSubs])

  const maxAvg = Math.max(1, ...data.map((d) => d.avg))

  return (
    <div>
      <div className="flex flex-col gap-3.5">
        {data.map(({ cat, avg }, i) => (
          <div key={cat.id} className="flex items-center gap-4">
            <div
              className="text-left text-sm text-ink shrink-0 truncate"
              style={{ width: 180 }}
              title={cat.name}
            >
              {truncate(cat.name, 26)}
            </div>
            <SegmentedBar
              value={avg}
              max={maxAvg}
              height={20}
              tone={i === 0 ? 'info' : 'ink'}
              className="flex-1"
              label={`${cat.name}: ${avg.toFixed(1)} cards on average`}
            />
            <div className="text-xs text-gray-500 w-20 text-right whitespace-nowrap">
              <span className="font-semibold tabular-nums text-ink text-sm">{avg.toFixed(1)}</span>{' '}
              avg
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Co-occurrence matrix ──────────────────────────────────────────────────────

type CoOccurrence = {
  matrixCards: Card[]
  coMap: Record<string, Record<string, number>>
  maxCoOccurrence: number
}

function useCoOccurrence(cards: Card[], filteredSubs: Submission[]): CoOccurrence {
  return useMemo(() => {
    const everSortedIds = new Set<string>()
    for (const sub of filteredSubs) {
      for (const entry of sub.card_sort_result ?? []) {
        if (entry.category_id) everSortedIds.add(entry.card_id)
      }
    }
    const matrixCards = cards.filter((c) => everSortedIds.has(c.id))

    const coMap: Record<string, Record<string, number>> = {}
    for (const sub of filteredSubs) {
      const byCat: Record<string, string[]> = {}
      for (const entry of sub.card_sort_result ?? []) {
        if (!entry.category_id) continue
        if (!byCat[entry.category_id]) byCat[entry.category_id] = []
        byCat[entry.category_id].push(entry.card_id)
      }
      for (const cardIds of Object.values(byCat)) {
        for (let i = 0; i < cardIds.length; i++) {
          for (let j = i + 1; j < cardIds.length; j++) {
            const a = cardIds[i],
              b = cardIds[j]
            if (!coMap[a]) coMap[a] = {}
            if (!coMap[b]) coMap[b] = {}
            coMap[a][b] = (coMap[a][b] ?? 0) + 1
            coMap[b][a] = (coMap[b][a] ?? 0) + 1
          }
        }
      }
    }

    let maxCoOccurrence = 1
    for (const row of Object.values(coMap)) {
      for (const val of Object.values(row)) {
        if (val > maxCoOccurrence) maxCoOccurrence = val
      }
    }

    return { matrixCards, coMap, maxCoOccurrence }
  }, [filteredSubs, cards])
}

// ── Matrix colour themes ──────────────────────────────────────────────────────

export type MatrixPalette = 'blue' | 'heat'

// Multi-hue sequential ramp (pale yellow to deep red) for the "Heat" theme
const HEAT_STOPS = ['#FFF4C7', '#FDD56B', '#F9A23F', '#EF6B39', '#D63A2F', '#A31D2B']

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Cell colours for a value t in 0..1 */
function matrixColor(palette: MatrixPalette, t: number): { bg: string; fg: string } {
  const v = Math.min(1, Math.max(0, t))
  if (palette === 'blue') {
    const opacity = Math.max(0.1, v)
    return { bg: `${P}, ${opacity})`, fg: opacity < 0.45 ? '#1F55C7' : '#FFFFFF' }
  }
  const pos = v * (HEAT_STOPS.length - 1)
  const i = Math.min(HEAT_STOPS.length - 2, Math.floor(pos))
  const f = pos - i
  const a = hexToRgb(HEAT_STOPS[i])
  const b = hexToRgb(HEAT_STOPS[i + 1])
  const rgb = a.map((c, k) => Math.round(c + (b[k] - c) * f))
  return { bg: `rgb(${rgb.join(', ')})`, fg: v < 0.55 ? '#0B1238' : '#FFFFFF' }
}

function CoOccurrenceMatrix({ data, palette }: { data: CoOccurrence; palette: MatrixPalette }) {
  const { matrixCards, coMap, maxCoOccurrence } = data

  function getCellColor(rowId: string, colId: string) {
    if (rowId === colId) return undefined
    const val = coMap[rowId]?.[colId] ?? 0
    if (val === 0) return undefined
    return matrixColor(palette, val / maxCoOccurrence)
  }

  function getCellText(rowId: string, colId: string): string {
    if (rowId === colId) return '—'
    const val = coMap[rowId]?.[colId] ?? 0
    return val > 0 ? String(val) : ''
  }

  return (
    <div>
      {matrixCards.length < 2 ? (
        <p className="text-sm text-gray-500">Not enough sorted cards to build a matrix.</p>
      ) : (
        <ChartFrame pan>
          {({ stickyTop }) => (
            <table className="text-xs border-separate border-spacing-0">
              <thead>
                <tr>
                  <th
                    className="sticky left-0 z-30 bg-white border-b border-r border-line p-2 min-w-[140px] max-w-[140px]"
                    style={{ top: stickyTop }}
                  />
                  {matrixCards.map((col) => (
                    <th
                      key={col.id}
                      className="sticky z-20 bg-white border-b border-line px-1 py-2 font-medium text-gray-500 text-center align-bottom"
                      style={{ top: stickyTop, minWidth: 44, maxWidth: 44 }}
                      title={col.label}
                    >
                      <span
                        className="inline-block"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                      >
                        {truncate(col.label, 16)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixCards.map((rowCard) => (
                  <tr key={rowCard.id}>
                    <td
                      className="sticky left-0 z-10 bg-white border-r border-b border-line px-3 py-1.5 font-medium text-ink whitespace-nowrap"
                      style={{ minWidth: 140, maxWidth: 140 }}
                      title={rowCard.label}
                    >
                      {truncate(rowCard.label, 20)}
                    </td>
                    {matrixCards.map((colCard) => {
                      const color = getCellColor(rowCard.id, colCard.id)
                      const text = getCellText(rowCard.id, colCard.id)
                      const isDiag = rowCard.id === colCard.id
                      return (
                        <td
                          key={colCard.id}
                          className={`text-center tabular-nums border-b border-gray-50 ${
                            isDiag
                              ? 'text-gray-300 bg-gray-50'
                              : color
                                ? 'font-semibold'
                                : 'text-gray-300'
                          }`}
                          style={
                            !isDiag && color
                              ? {
                                  minWidth: 44,
                                  maxWidth: 44,
                                  height: 36,
                                  backgroundColor: color.bg,
                                  color: color.fg,
                                }
                              : { minWidth: 44, maxWidth: 44, height: 36 }
                          }
                          title={
                            !isDiag
                              ? `${rowCard.label} + ${colCard.label}: ${coMap[rowCard.id]?.[colCard.id] ?? 0}`
                              : undefined
                          }
                        >
                          {text}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </ChartFrame>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

const INNER_TABS: { id: InnerTab; label: string }[] = [
  { id: 'heatmap', label: 'Placement heatmap' },
  { id: 'frequency', label: 'Category frequency' },
  { id: 'matrix', label: 'Co-occurrence matrix' },
]

export default function AggregateTab({
  lead,
  studyName,
  cards,
  categories,
  questions,
  submissions,
  filter,
  setFilter,
  sortType = 'closed',
}: {
  lead: React.ReactNode
  studyName: string
  cards: Card[]
  categories: Category[]
  questions: Question[]
  submissions: Submission[]
  filter: 'all' | 'complete'
  setFilter: (f: 'all' | 'complete') => void
  sortType?: string
}) {
  const [innerTab, setInnerTab] = useState<InnerTab>('heatmap')
  const [heatmapSort, setHeatmapSort] = useState<SortOption>('agreement-asc')
  const [matrixPalette, setMatrixPaletteState] = useState<MatrixPalette>('blue')

  // Remember the matrix colour choice per browser (a light convenience only)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('sortscape.matrixPalette')
      if (saved === 'blue' || saved === 'heat') setMatrixPaletteState(saved)
    } catch {}
  }, [])

  function setMatrixPalette(p: MatrixPalette) {
    setMatrixPaletteState(p)
    try {
      window.localStorage.setItem('sortscape.matrixPalette', p)
    } catch {}
  }

  const filteredSubs =
    filter === 'all' ? submissions : submissions.filter((s) => s.status === 'complete')
  const hasEnough = filteredSubs.length >= 2
  const isClosedOrHybrid = sortType === 'closed' || sortType === 'hybrid'

  function handleExportRaw() {
    const catById = Object.fromEntries(categories.map((c) => [c.id, c.name]))
    const qHeaders = questions.map((q) => q.question_text)
    const header = [
      'Participant ID',
      'Status',
      'Submitted At',
      'Time Taken (s)',
      'Card Label',
      'Category Assigned',
      'Sort Sequence',
      ...qHeaders,
    ]
    const dataRows: (string | number | null)[][] = []
    for (const sub of filteredSubs) {
      const answers = sub.pre_study_answers ?? {}
      const sortEntries = sub.card_sort_result ?? []
      const sortByCard = Object.fromEntries(sortEntries.map((e) => [e.card_id, e]))
      for (const card of cards) {
        const entry = sortByCard[card.id]
        const category = entry?.category_id ? (catById[entry.category_id] ?? 'Unknown') : 'Unsorted'
        dataRows.push([
          sub.participant_id,
          sub.status,
          sub.submitted_at ?? '',
          sub.time_taken_seconds ?? '',
          card.label,
          category,
          entry?.sort_sequence ?? '',
          ...questions.map((q) => answers[q.id] ?? ''),
        ])
      }
    }
    downloadCSV(buildCSV([header, ...dataRows]), `${studyName} — raw data.csv`)
  }

  function handleExportMatrix() {
    const { matrixCards, coMap } = coData
    const labels = matrixCards.map((c) => c.label)
    const rows: (string | number)[][] = [
      ['', ...labels],
      ...matrixCards.map((rowCard) => [
        rowCard.label,
        ...matrixCards.map((colCard) =>
          rowCard.id === colCard.id ? '—' : (coMap[rowCard.id]?.[colCard.id] ?? 0)
        ),
      ]),
    ]
    downloadCSV(buildCSV(rows), `${studyName} — co-occurrence matrix.csv`)
  }

  const coData = useCoOccurrence(cards, filteredSubs)
  const showInnerTabs = hasEnough && isClosedOrHybrid
  const matrixAvailable = hasEnough && coData.matrixCards.length >= 2

  const exportItems = [
    { label: 'Raw data', hint: 'One row per participant and card', onSelect: handleExportRaw },
    ...(matrixAvailable
      ? [
          {
            label: 'Co-occurrence matrix',
            hint: 'Card pairs grouped together',
            onSelect: handleExportMatrix,
          },
        ]
      : []),
  ]

  const legend = !hasEnough ? null : !isClosedOrHybrid || innerTab === 'matrix' ? (
    coData.matrixCards.length >= 2 && (
      <MatrixLegend
        max={coData.maxCoOccurrence}
        palette={matrixPalette}
        onPaletteChange={setMatrixPalette}
      />
    )
  ) : innerTab === 'heatmap' ? (
    <HeatmapLegend />
  ) : (
    <FrequencyLegend />
  )

  return (
    <div className="bg-white rounded-card shadow-card border border-line">
      <StickyBar>
        <div className="flex items-end justify-between gap-4 pt-3">
          <div className="flex items-end min-w-0 self-stretch">
            <div className="flex items-center self-center pb-3">{lead}</div>
            {showInnerTabs ? (
              <UnderlineTabs tabs={INNER_TABS} value={innerTab} onChange={setInnerTab} />
            ) : (
              <h2 className="text-sm font-semibold text-ink pb-3">Co-occurrence matrix</h2>
            )}
          </div>
          <div className="flex items-center gap-3 pb-2.5 flex-shrink-0">
            <SegmentedControl
              size="sm"
              options={
                [
                  {
                    value: 'all',
                    label: (
                      <>
                        All
                        <Count n={submissions.length} />
                      </>
                    ),
                  },
                  {
                    value: 'complete',
                    label: (
                      <>
                        Complete only
                        <Count n={submissions.filter((x) => x.status === 'complete').length} />
                      </>
                    ),
                  },
                ] as const
              }
              value={filter}
              onChange={setFilter}
            />
            {showInnerTabs && innerTab === 'heatmap' && (
              <Select
                size="sm"
                value={heatmapSort}
                onChange={setHeatmapSort}
                ariaLabel="Sort cards"
                className="w-[168px]"
                menuClassName="left-auto right-0"
                options={[
                  { value: 'agreement-asc', label: 'Contested first' },
                  { value: 'agreement-desc', label: 'Clearest first' },
                  { value: 'name-asc', label: 'Card name A–Z' },
                  { value: 'dominant', label: 'Dominant category' },
                ]}
              />
            )}
            <span className="w-px h-5 bg-line" />
            <ExportMenu items={exportItems} />
          </div>
        </div>
        {legend && <div className="border-t border-line py-2.5">{legend}</div>}
      </StickyBar>

      <div className="p-6">
        {!hasEnough ? (
          <div className="py-16 text-center">
            <p className="text-gray-500 text-sm">
              Aggregate analysis requires at least 2 submissions to calculate meaningful patterns.
            </p>
            {submissions.length < 2 && (
              <p className="text-gray-500 text-xs mt-1">
                {submissions.length === 0
                  ? 'No submissions yet.'
                  : '1 submission received — need at least 1 more.'}
              </p>
            )}
          </div>
        ) : isClosedOrHybrid ? (
          <>
            {innerTab === 'heatmap' && (
              <PlacementHeatmap
                cards={cards}
                categories={categories}
                filteredSubs={filteredSubs}
                sort={heatmapSort}
              />
            )}
            {innerTab === 'frequency' && (
              <CategoryFrequency categories={categories} filteredSubs={filteredSubs} />
            )}
            {innerTab === 'matrix' && <CoOccurrenceMatrix data={coData} palette={matrixPalette} />}
          </>
        ) : (
          /* Open sort: co-occurrence matrix directly, no inner tabs */
          <CoOccurrenceMatrix data={coData} palette={matrixPalette} />
        )}
      </div>
    </div>
  )
}
