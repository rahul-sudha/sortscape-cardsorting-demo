'use client'

import { useState, useRef } from 'react'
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
import { CSS } from '@dnd-kit/utilities'
import type { StudyData, StudyCard, StudyCategory, SortEntry } from '../types'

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
        className="text-gray-400 text-xs cursor-help select-none"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={() => setPos(null)}
      >
        ⓘ
      </span>
      {pos &&
        createPortal(
          <div
            className="fixed w-52 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 shadow-xl leading-relaxed pointer-events-none z-[9999]"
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
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: card.id,
  })

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform) }}
      className={`bg-white border rounded-lg px-3 py-2.5 cursor-grab active:cursor-grabbing select-none transition-shadow ${
        isDragging
          ? 'opacity-0'
          : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
      } ${compact ? '' : 'px-4 py-3'}`}
      {...listeners}
      {...attributes}
    >
      <div className="flex items-start gap-1">
        <p className={`font-medium text-apryse-navy leading-snug ${compact ? 'text-xs' : 'text-sm'}`}>
          {card.label}
        </p>
        {card.helper_display_mode === 'tooltip' && card.helper_text && (
          <TooltipIcon text={card.helper_text} />
        )}
      </div>
      {card.helper_display_mode === 'caption' && card.helper_text && (
        <p className="text-xs text-gray-400 mt-0.5 leading-snug">{card.helper_text}</p>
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
      className={`flex flex-col gap-2 min-h-[120px] rounded-xl p-2 transition-colors ${
        isOver ? 'bg-indigo-50' : 'bg-transparent'
      }`}
    >
      {cards.map((c) => (
        <DraggableCard key={c.id} card={c} />
      ))}
      {cards.length === 0 && (
        <div className="flex items-center justify-center h-20 border-2 border-dashed border-gray-100 rounded-xl">
          <p className="text-xs text-gray-300">All cards sorted!</p>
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
      className={`min-h-[130px] rounded-xl border-2 p-4 flex flex-col gap-3 transition-colors ${
        isOver
          ? 'border-apryse-indigo bg-indigo-50'
          : 'border-dashed border-gray-200 bg-white'
      }`}
    >
      <div>
        <h3 className="font-semibold text-sm text-apryse-navy">{category.name}</h3>
        {category.description && (
          <p className="text-xs text-gray-400 mt-0.5 leading-snug">{category.description}</p>
        )}
        <p className="text-xs text-gray-400 mt-1">
          {cards.length} {cards.length === 1 ? 'card' : 'cards'}
        </p>
      </div>

      {cards.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          {cards.map((c) => (
            <DraggableCard key={c.id} card={c} compact />
          ))}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-xs text-gray-300">Drop cards here</p>
        </div>
      )}
    </div>
  )
}

// ── Overlay card (follows cursor during drag) ─────────────────────────────────

function OverlayCard({ card }: { card: StudyCard }) {
  return (
    <div className="bg-white border border-apryse-indigo rounded-lg px-4 py-3 shadow-xl rotate-1 cursor-grabbing select-none">
      <p className="text-sm font-medium text-apryse-navy">{card.label}</p>
      {card.helper_display_mode === 'caption' && card.helper_text && (
        <p className="text-xs text-gray-400 mt-0.5">{card.helper_text}</p>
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
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm">
        <h2 className="text-lg font-bold text-apryse-navy mb-2">{title}</h2>
        <p className="text-sm text-gray-500 mb-6">{body}</p>
        <div className="flex flex-col gap-3">
          <button
            onClick={onConfirm}
            className="w-full bg-apryse-indigo text-white py-2.5 rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition-colors"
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
    <div className="h-screen flex flex-col overflow-hidden bg-apryse-gray">
      {/* Top bar */}
      <header className="bg-apryse-navy h-14 flex items-center justify-between px-6 flex-shrink-0 gap-4">
        <span className="text-white font-semibold text-sm truncate">{study.name}</span>
        <div className="flex items-center gap-3 flex-shrink-0">
          {study.instructions && (
            <button
              onClick={() => setShowInstructions(true)}
              className="text-white/70 hover:text-white text-sm transition-colors"
            >
              Instructions
            </button>
          )}
          <button
            onClick={handleDoneClick}
            className="bg-apryse-indigo text-white text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90 transition-opacity"
          >
            I&apos;m done →
          </button>
        </div>
      </header>

      {/* Drag context wraps everything below the top bar */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left: unsorted pile */}
          <div className="w-full md:w-72 bg-white border-b md:border-b-0 md:border-r border-gray-200 flex flex-col overflow-hidden flex-shrink-0">
            <div className="px-4 pt-4 pb-2 flex-shrink-0">
              <h2 className="font-semibold text-apryse-navy text-sm">Cards to sort</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {unsortedCards.length} remaining
              </p>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <UnsortedDropZone cards={unsortedCards} />
            </div>
          </div>

          {/* Right: categories — flex-wrap so cards stay compact and left-aligned */}
          <div className="overflow-y-auto p-5 max-w-[700px]">
            <div className="flex flex-wrap gap-4 content-start">
              {categories.map((cat) => (
                <div key={cat.id} className="w-[300px] flex-none">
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
            <h2 className="text-lg font-bold text-apryse-navy mb-4">Instructions</h2>
            <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
              {study.instructions}
            </p>
            <button
              onClick={() => setShowInstructions(false)}
              className="mt-6 w-full bg-apryse-indigo text-white py-2.5 rounded-xl font-semibold hover:opacity-90 transition-opacity"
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
