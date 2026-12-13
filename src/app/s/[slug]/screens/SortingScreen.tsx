'use client'

import { useState, useRef } from 'react'
import { CircleHelp, Check } from 'lucide-react'
import { createPortal } from 'react-dom'
import {
  DndContext,
  DragOverlay,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  PointerSensor,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import type { StudyData, StudyCard, StudyCategory, SortEntry } from '../types'
import BrandMark from '@/components/ui/BrandMark'
import SegmentedBar from '@/components/ui/SegmentedBar'

// ── Card rendered inside a drop zone ──────────────────────────────────────────

// Portal-based tooltip — renders at document.body so it can't be clipped by
// any scrollable/overflow-hidden ancestor.
function TooltipIcon({ text }: { text: string }) {
  const iconRef = useRef<HTMLSpanElement>(null)
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null)

  function handleMouseEnter() {
    if (!iconRef.current) return
    const r = iconRef.current.getBoundingClientRect()
    // Prefer below; if no room below use above (minus tooltip height ~40px)
    const spaceBelow = window.innerHeight - r.bottom
    const top = spaceBelow >= 48 ? r.bottom + 6 : r.top - 48
    setPos({ top, left: r.left })
  }

  return (
    <span className="ml-1 inline-flex items-center">
      <span
        ref={iconRef}
        className="text-gray-500 text-xs cursor-help select-none"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setPos(null)}
      >
        ⓘ
      </span>
      {pos &&
        createPortal(
          <div
            className="fixed w-56 bg-ink text-white text-xs rounded-md px-3 py-2 shadow-pop leading-relaxed pointer-events-none z-[9999]"
            style={{ top: pos.top, left: pos.left }}
          >
            {text}
          </div>,
          document.body
        )}
    </span>
  )
}

function DraggableCard({ card, compact = false }: { card: StudyCard; compact?: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: card.id,
  })

  return (
    <div
      ref={setNodeRef}
      className={`bg-white border rounded-md px-3 py-2.5 cursor-grab active:cursor-grabbing select-none transition-all ${
        isDragging
          ? 'opacity-0'
          : 'border-line shadow-card hover:border-gray-300 hover:-translate-y-px hover:shadow-pop'
      } ${compact ? '' : 'px-4 py-3'}`}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start gap-1">
        <p className={`font-medium text-ink leading-snug ${compact ? 'text-[13px]' : 'text-sm'}`}>
          {card.label}
        </p>
        {card.helper_display_mode === 'tooltip' && card.helper_text && (
          <TooltipIcon text={card.helper_text} />
        )}
      </div>
      {card.helper_display_mode === 'caption' && card.helper_text && (
        <p className="text-xs text-gray-500 mt-0.5 leading-snug">{card.helper_text}</p>
      )}
    </div>
  )
}

// ── Unsorted drop zone (left panel) ──────────────────────────────────────────

function UnsortedDropZone({ cards }: { cards: StudyCard[] }) {
  const { isOver, setNodeRef } = useDroppable({ id: 'unsorted' })

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-2 min-h-[120px] rounded-lg p-2 transition-colors ${
        isOver ? 'bg-info-tint' : 'bg-transparent'
      }`}
    >
      {cards.map((c) => (
        <DraggableCard key={c.id} card={c} />
      ))}
      {cards.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-1.5 h-24 border border-dashed border-success-line bg-success-tint rounded-lg">
          <Check className="w-4 h-4 text-success-text" strokeWidth={2.5} />
          <p className="text-xs font-medium text-success-text">All cards sorted</p>
        </div>
      )}
    </div>
  )
}

// ── Category drop zone ────────────────────────────────────────────────────────

function CategoryDropZone({
  category,
  cards,
}: {
  category: StudyCategory
  cards: StudyCard[]
}) {
  const { isOver, setNodeRef } = useDroppable({ id: category.id })

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[130px] rounded-card border p-4 flex flex-col gap-3 transition-all ${
        isOver
          ? 'border-info bg-info-tint ring-4 ring-info/10'
          : cards.length > 0
          ? 'border-line bg-white shadow-card'
          : 'border-dashed border-gray-300 bg-white/60'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-sm text-ink">{category.name}</h3>
          <span className="num text-[11px] text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 flex-shrink-0">
            {cards.length}
          </span>
        </div>
        {category.description && (
          <p className="text-xs text-gray-500 mt-1 leading-snug">{category.description}</p>
        )}
      </div>

      {cards.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {cards.map((c) => (
            <DraggableCard key={c.id} card={c} compact />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-gray-400">Drop cards here</p>
        </div>
      )}
    </div>
  )
}

// ── Overlay card (follows cursor during drag) ─────────────────────────────────

function OverlayCard({ card }: { card: StudyCard }) {
  return (
    <div className="bg-white border border-info rounded-md px-4 py-3 shadow-pop ring-4 ring-info/10 rotate-1 cursor-grabbing select-none">
      <p className="text-sm font-medium text-ink">{card.label}</p>
      {card.helper_display_mode === 'caption' && card.helper_text && (
        <p className="text-xs text-gray-500 mt-0.5">{card.helper_text}</p>
      )}
    </div>
  )
}

// ── Modal ──────────────────────────────────────────────────────────────────────

function Modal({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-sm">
        <h2 className="text-lg font-semibold tracking-tight text-ink mb-2">{title}</h2>
        <p className="text-sm text-gray-500 mb-6">{body}</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold hover:bg-ink-2 transition-colors"
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Go back
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main SortingScreen ────────────────────────────────────────────────────────

export default function SortingScreen({
  study,
  cardOrder,
  sortMap,
  sequenceCounter,
  onUpdate,
  onComplete,
}: {
  study: StudyData
  cardOrder: string[]
  sortMap: Record<string, SortEntry>
  sequenceCounter: number
  onUpdate: (sortMap: Record<string, SortEntry>, counter: number) => void
  onComplete: (sortMap: Record<string, SortEntry>, counter: number) => void
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const [activeCardId, setActiveCardId] = useState<string | null>(null)
  const [showInstructions, setShowInstructions] = useState(false)
  const [modal, setModal] = useState<'none' | 'partial' | 'confirm'>('none')

  const { cards, categories } = study

  const orderedCards = (ids: string[]) =>
    ids.map((id) => cards.find((c) => c.id === id)).filter((c): c is StudyCard => !!c)

  const unsortedCards = orderedCards(
    cardOrder.filter((id) => !sortMap[id] || sortMap[id].categoryId === null)
  )

  const cardsInCategory = (catId: string) =>
    orderedCards(cardOrder.filter((id) => sortMap[id]?.categoryId === catId))

  const sortedCount = cards.length - unsortedCards.length

  const activeCard = activeCardId ? cards.find((c) => c.id === activeCardId) ?? null : null

  function handleDragStart(event: DragStartEvent) {
    setActiveCardId(event.active.id as string)
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveCardId(null)
    const { active, over } = event
    if (!over) return

    const cardId = active.id as string
    const targetId = over.id as string
    const current = sortMap[cardId]

    if (targetId === 'unsorted') {
      if (!current || current.categoryId === null) return
      onUpdate({ ...sortMap, [cardId]: { ...current, categoryId: null } }, sequenceCounter)
    } else {
      if (current?.categoryId === targetId) return
      const newCounter = sequenceCounter + 1
      onUpdate(
        { ...sortMap, [cardId]: { categoryId: targetId, sequence: newCounter } },
        newCounter
      )
    }
  }

  function handleDoneClick() {
    setModal(unsortedCards.length > 0 ? 'partial' : 'confirm')
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-canvas">
      {/* Top bar */}
      <header className="bg-white border-b border-line h-16 flex items-center justify-between px-6 flex-shrink-0 gap-6">
        <div className="flex items-center min-w-0 gap-3">
          <BrandMark size={26} />
          <span className="text-ink font-semibold text-sm truncate">{study.name}</span>
          {study.instructions && (
            <button
              onClick={() => setShowInstructions(true)}
              className="group ml-2 flex-shrink-0 text-gray-600 hover:text-ink text-sm transition-colors inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-line hover:bg-gray-50"
            >
              <CircleHelp className="w-4 h-4 transition-transform duration-300 ease-out group-hover:rotate-12" /> Instructions
            </button>
          )}
        </div>
        <div className="flex items-center gap-5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <SegmentedBar
              value={sortedCount}
              max={Math.max(1, cards.length)}
              height={16}
              tone={sortedCount === cards.length && cards.length > 0 ? 'success' : 'info'}
              className="w-[180px]"
              label={`${sortedCount} of ${cards.length} cards sorted`}
            />
            <span className="text-xs text-gray-500 whitespace-nowrap">
              <span className="num text-ink">{sortedCount}</span>/{cards.length} sorted
            </span>
          </div>
          <button
            onClick={handleDoneClick}
            className="group bg-ink text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-ink-2 transition-colors inline-flex items-center gap-2"
          >
            I&apos;m done <Check className="w-4 h-4 transition-transform duration-200 ease-out group-hover:scale-125" />
          </button>
        </div>
      </header>

      {/* Drag context wraps everything below the top bar */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left: unsorted pile */}
          <div className="w-full md:w-80 bg-white border-b md:border-b-0 md:border-r border-line flex flex-col overflow-hidden flex-shrink-0">
            <div className="px-5 pt-5 pb-3 flex-shrink-0 flex items-baseline justify-between">
              <h2 className="font-semibold text-ink text-sm">Cards to sort</h2>
              <p className="text-xs text-gray-500">
                <span className="num text-ink">{unsortedCards.length}</span> remaining
              </p>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <UnsortedDropZone cards={unsortedCards} />
            </div>
          </div>

          {/* Right: categories — two masonry columns, no row-height gaps */}
          <div className="overflow-y-auto p-6 flex-1">
            <div className="columns-2 xl:columns-3 gap-4 max-w-[1200px]">
              {categories.map((cat) => (
                <div key={cat.id} className="break-inside-avoid mb-4">
                  <CategoryDropZone
                    category={cat}
                    cards={cardsInCategory(cat.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <DragOverlay>
          {activeCard && <OverlayCard card={activeCard} />}
        </DragOverlay>
      </DndContext>

      {/* Instructions modal */}
      {showInstructions && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-md">
            <h2 className="text-lg font-semibold tracking-tight text-ink mb-4">Instructions</h2>
            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {study.instructions}
            </p>
            <button
              onClick={() => setShowInstructions(false)}
              className="mt-6 w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold hover:bg-ink-2 transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Unsorted cards warning */}
      {modal === 'partial' && (
        <Modal
          title="Some cards unsorted"
          body={`You have ${unsortedCards.length} card${unsortedCards.length !== 1 ? 's' : ''} still unsorted. Submit anyway?`}
          confirmLabel="Submit anyway"
          onConfirm={() => onComplete(sortMap, sequenceCounter)}
          onCancel={() => setModal('none')}
        />
      )}

      {/* All sorted confirmation */}
      {modal === 'confirm' && (
        <Modal
          title="Ready to submit?"
          body="All cards have been sorted. Ready to submit your responses?"
          confirmLabel="Submit"
          onConfirm={() => onComplete(sortMap, sequenceCounter)}
          onCancel={() => setModal('none')}
        />
      )}
    </div>
  )
}
