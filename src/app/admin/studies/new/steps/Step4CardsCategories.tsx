'use client'

import { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, X, Upload } from 'lucide-react'
import type { StepProps, Card, Category } from '../types'
import StepFooter from '../StepFooter'

const inputCn =
  'border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-4 focus:ring-info/15 focus:border-info w-full'

function genId() {
  return Math.random().toString(36).slice(2, 10)
}

type ParsedImport = {
  cards: Card[]
  categories: Category[]
}

type TruncationWarnings = string[]

function parseImport(raw: unknown): { data: ParsedImport; warnings: TruncationWarnings } {
  const warnings: TruncationWarnings = []
  const obj = raw as Record<string, unknown>

  // Strip _instructions
  const rawCards = Array.isArray(obj.cards) ? (obj.cards as unknown[]) : []
  const rawCats = Array.isArray(obj.categories) ? (obj.categories as unknown[]) : []

  // Parse cards
  let skippedNoLabel = 0
  let truncatedLabels = 0
  let truncatedHelperText = 0
  const cards: Card[] = []

  for (const item of rawCards) {
    if (typeof item !== 'object' || item === null) continue
    const c = item as Record<string, unknown>
    const rawLabel = typeof c.label === 'string' ? c.label : ''
    if (!rawLabel.trim()) { skippedNoLabel++; continue }

    let label = rawLabel
    if (label.length > 60) { label = label.slice(0, 60); truncatedLabels++ }

    let helper_text = typeof c.helper_text === 'string' ? c.helper_text : ''
    if (helper_text.length > 100) { helper_text = helper_text.slice(0, 100); truncatedHelperText++ }

    const rawMode = c.helper_display_mode
    const helper_display_mode: 'caption' | 'tooltip' =
      rawMode === 'caption' || rawMode === 'tooltip' ? rawMode : 'caption'

    cards.push({ id: genId(), label, helper_text, helper_display_mode })
  }

  // Cap at 60 total (existing + incoming checked at apply time; here we cap the incoming)
  let removedCards = 0
  if (cards.length > 60) {
    removedCards = cards.length - 60
    cards.splice(60)
  }

  // Parse categories
  let truncatedCatNames = 0
  let truncatedCatDescs = 0
  const categories: Category[] = []

  for (const item of rawCats) {
    if (typeof item !== 'object' || item === null) continue
    const c = item as Record<string, unknown>
    const rawName = typeof c.name === 'string' ? c.name : ''
    if (!rawName.trim()) continue

    let name = rawName
    if (name.length > 60) { name = name.slice(0, 60); truncatedCatNames++ }

    let description = typeof c.description === 'string' ? c.description : ''
    if (description.length > 120) { description = description.slice(0, 120); truncatedCatDescs++ }

    categories.push({ id: genId(), name, description })
  }

  let removedCats = 0
  if (categories.length > 10) {
    removedCats = categories.length - 10
    categories.splice(10)
  }

  // Build warning messages
  if (truncatedLabels > 0)
    warnings.push(`${truncatedLabels} card label${truncatedLabels > 1 ? 's were' : ' was'} truncated to 60 characters`)
  if (truncatedHelperText > 0)
    warnings.push(`${truncatedHelperText} card helper text${truncatedHelperText > 1 ? 's were' : ' was'} truncated to 100 characters`)
  if (removedCards > 0)
    warnings.push(`${removedCards} card${removedCards > 1 ? 's' : ''} beyond the 60-card limit ${removedCards > 1 ? 'were' : 'was'} removed`)
  if (truncatedCatNames > 0)
    warnings.push(`${truncatedCatNames} category name${truncatedCatNames > 1 ? 's were' : ' was'} truncated to 60 characters`)
  if (truncatedCatDescs > 0)
    warnings.push(`${truncatedCatDescs} category description${truncatedCatDescs > 1 ? 's were' : ' was'} truncated to 120 characters`)
  if (removedCats > 0)
    warnings.push(`${removedCats} categor${removedCats > 1 ? 'ies' : 'y'} beyond the 10-category limit ${removedCats > 1 ? 'were' : 'was'} removed`)
  if (skippedNoLabel > 0)
    warnings.push(`${skippedNoLabel} card${skippedNoLabel > 1 ? 's were' : ' was'} skipped (missing label)`)

  return { data: { cards, categories }, warnings }
}

export default function Step4CardsCategories({ data, update, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [importError, setImportError] = useState('')
  const [pendingImport, setPendingImport] = useState<ParsedImport | null>(null)
  const [truncationWarnings, setTruncationWarnings] = useState<TruncationWarnings>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Cards
  function addCard() {
    if (data.cards.length >= 60) return
    update({
      cards: [
        ...data.cards,
        { id: genId(), label: '', helper_text: '', helper_display_mode: 'caption' },
      ],
    })
  }

  function removeCard(id: string) {
    update({ cards: data.cards.filter((c) => c.id !== id) })
    setErrors((p) => { const n = { ...p }; delete n[id]; return n })
  }

  function updateCard(id: string, partial: Partial<Card>) {
    update({ cards: data.cards.map((c) => (c.id === id ? { ...c, ...partial } : c)) })
    if (partial.label !== undefined) setErrors((p) => ({ ...p, [id]: '' }))
  }

  // Categories
  function addCategory() {
    if (data.categories.length >= 10) return
    update({
      categories: [
        ...data.categories,
        { id: genId(), name: '', description: '' },
      ],
    })
  }

  function removeCategory(id: string) {
    update({ categories: data.categories.filter((c) => c.id !== id) })
    setErrors((p) => { const n = { ...p }; delete n[`cat_${id}`]; return n })
  }

  function updateCategory(id: string, partial: Partial<Category>) {
    update({ categories: data.categories.map((c) => (c.id === id ? { ...c, ...partial } : c)) })
    if (partial.name !== undefined) setErrors((p) => ({ ...p, [`cat_${id}`]: '' }))
  }

  // JSON import
  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!fileInputRef.current) return
    fileInputRef.current.value = ''
    if (!file) return

    setImportError('')
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      let parsed: unknown
      try {
        parsed = JSON.parse(text)
      } catch {
        setImportError("This file isn't valid JSON. Please check the format and try again.")
        return
      }

      if (typeof parsed !== 'object' || parsed === null) {
        setImportError("This file isn't valid JSON. Please check the format and try again.")
        return
      }

      const obj = parsed as Record<string, unknown>
      const hasCards = Array.isArray(obj.cards)
      const hasCats = Array.isArray(obj.categories)
      if (!hasCards && !hasCats) {
        setImportError('The JSON must include a cards array, a categories array, or both.')
        return
      }

      const { data: imported, warnings } = parseImport(parsed)

      if (warnings.length > 0) {
        setPendingImport(imported)
        setTruncationWarnings(warnings)
      } else {
        applyImport(imported)
      }
    }
    reader.readAsText(file)
  }

  function applyImport(imported: ParsedImport) {
    const newCards = [...data.cards, ...imported.cards].slice(0, 60)
    const newCats = [...data.categories, ...imported.categories].slice(0, 10)
    update({ cards: newCards, categories: newCats })
  }

  function confirmImport() {
    if (pendingImport) applyImport(pendingImport)
    setPendingImport(null)
    setTruncationWarnings([])
  }

  function cancelImport() {
    setPendingImport(null)
    setTruncationWarnings([])
  }

  function validate() {
    const e: Record<string, string> = {}
    data.cards.forEach((c) => { if (!c.label.trim()) e[c.id] = 'Label required' })
    data.categories.forEach((c) => { if (!c.name.trim()) e[`cat_${c.id}`] = 'Name required' })
    if (data.cards.length === 0) e.cards = 'Add at least one card'
    if (data.categories.length === 0) e.categories = 'Add at least one category'
    return e
  }

  function handleNext() {
    const e = validate()
    if (Object.keys(e).length > 0) { setErrors(e); return }
    onNext()
  }

  return (
    <div>
      <h2 className="text-lg font-semibold tracking-tight text-ink mb-1">Cards & Categories</h2>
      <p className="text-sm text-gray-500 mb-4">
        Add the cards participants will sort, and the categories they sort into.
      </p>

      {/* JSON import helper bar */}
      <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-lg px-4 py-3 mb-2 shadow-card">
        <Upload className="w-5 h-5 text-gray-500 flex-shrink-0" strokeWidth={1.75} />

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-ink leading-tight">Import from JSON</p>
          <p className="text-xs text-gray-500 mt-0.5">
            Upload a JSON file to add cards and categories quickly.{' '}
            <a
              href="/sample-cards-categories.json"
              download="sample-cards-categories.json"
              className="text-success-text underline hover:opacity-75 transition-opacity"
            >
              Download sample file
            </a>
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-shrink-0 border border-gray-200 text-gray-600 text-sm font-medium px-3 py-1.5 rounded-md hover:bg-gray-50 transition-colors"
        >
          Choose file
        </button>
      </div>

      {/* Inline import error */}
      {importError && (
        <p className="text-xs text-alert-text mb-4 px-1">{importError}</p>
      )}

      <div className={`grid grid-cols-2 gap-6 ${importError ? '' : 'mt-4'}`}>
        {/* Cards panel */}
        <div className="bg-white rounded-card shadow-card border border-line p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink">Cards</h3>
            <span className={`text-xs font-medium ${data.cards.length >= 60 ? 'text-warning-text' : 'text-gray-500'}`}>
              {data.cards.length} / 60
            </span>
          </div>

          {errors.cards && <p className="text-xs text-alert-text">{errors.cards}</p>}

          <div data-lenis-prevent className="flex flex-col gap-2 overflow-y-auto max-h-[420px] pr-0.5">
            {data.cards.map((card) => (
              <div key={card.id} className="border border-gray-100 rounded-md p-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={60}
                    value={card.label}
                    onChange={(e) => updateCard(card.id, { label: e.target.value })}
                    placeholder="Card label *"
                    className={inputCn}
                  />
                  <button
                    onClick={() => removeCard(card.id)}
                    className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-alert-text transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {errors[card.id] && <p className="text-xs text-alert-text">{errors[card.id]}</p>}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={100}
                    value={card.helper_text}
                    onChange={(e) => updateCard(card.id, { helper_text: e.target.value })}
                    placeholder="Helper text (optional)"
                    className={inputCn}
                  />
                  <div className="flex rounded border border-gray-200 overflow-hidden flex-shrink-0 text-xs">
                    {(['caption', 'tooltip'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => updateCard(card.id, { helper_display_mode: mode })}
                        className={`px-2 py-1.5 font-medium transition-colors capitalize ${
                          card.helper_display_mode === mode
                            ? 'bg-ink text-white'
                            : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            {data.cards.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-6">No cards yet.</p>
            )}
          </div>

          <button
            onClick={addCard}
            disabled={data.cards.length >= 60}
            className="border border-dashed border-gray-300 text-gray-500 hover:border-info hover:text-success-text disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            + Add card
          </button>
        </div>

        {/* Categories panel */}
        <div className="bg-white rounded-card shadow-card border border-line p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink">Categories</h3>
            <span className={`text-xs font-medium ${data.categories.length >= 10 ? 'text-warning-text' : 'text-gray-500'}`}>
              {data.categories.length} / 10
            </span>
          </div>

          {errors.categories && <p className="text-xs text-alert-text">{errors.categories}</p>}

          <div data-lenis-prevent className="flex flex-col gap-2 overflow-y-auto max-h-[420px] pr-0.5">
            {data.categories.map((cat) => (
              <div key={cat.id} className="border border-gray-100 rounded-md p-3 flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={60}
                    value={cat.name}
                    onChange={(e) => updateCategory(cat.id, { name: e.target.value })}
                    placeholder="Category name *"
                    className={inputCn}
                  />
                  <button
                    onClick={() => removeCategory(cat.id)}
                    className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-400 hover:text-alert-text transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {errors[`cat_${cat.id}`] && (
                  <p className="text-xs text-alert-text">{errors[`cat_${cat.id}`]}</p>
                )}
                <input
                  type="text"
                  maxLength={120}
                  value={cat.description}
                  onChange={(e) => updateCategory(cat.id, { description: e.target.value })}
                  placeholder="Description (optional)"
                  className={inputCn}
                />
              </div>
            ))}

            {data.categories.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-6">No categories yet.</p>
            )}
          </div>

          <button
            onClick={addCategory}
            disabled={data.categories.length >= 10}
            className="border border-dashed border-gray-300 text-gray-500 hover:border-info hover:text-success-text disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            + Add category
          </button>
        </div>
      </div>

      <StepFooter>
        <button
          onClick={onBack}
          className="group bg-white border border-gray-200 text-gray-600 px-6 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 ease-out group-hover:-translate-x-[3px]" /> Back
        </button>
        <button
          onClick={handleNext}
          className="group bg-ink text-white px-6 py-2.5 rounded-md text-sm font-medium hover:bg-ink-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
        >
          Next <ArrowRight className="w-4 h-4 transition-transform duration-200 ease-out group-hover:translate-x-[3px]" />
        </button>
      </StepFooter>

      {/* Truncation warning modal */}
      {truncationWarnings.length > 0 && (
        <div className="fixed inset-0 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-[10px] shadow-pop p-8 w-full max-w-md">
            <h2 className="text-lg font-semibold tracking-tight text-ink mb-3">Some content was adjusted</h2>
            <ul className="flex flex-col gap-1.5 mb-4">
              {truncationWarnings.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="mt-0.5 text-warning-text flex-shrink-0">•</span>
                  <span>{w.charAt(0).toUpperCase() + w.slice(1)}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-gray-500 mb-6">
              You can continue with the adjusted content, or cancel and correct your JSON file
              before re-uploading.
            </p>
            <div className="flex flex-col gap-3">
              <button
                onClick={confirmImport}
                className="w-full bg-ink text-white py-2.5 rounded-md text-sm font-semibold hover:bg-ink-2 transition-colors"
              >
                Continue anyway
              </button>
              <button
                onClick={cancelImport}
                className="w-full border border-gray-200 text-gray-600 py-2.5 rounded-md text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
