'use client'

import { useState } from 'react'
import type { StepProps, Card, Category } from '../types'

const inputCn =
  'border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-apryse-indigo w-full'

function genId() {
  return Math.random().toString(36).slice(2, 10)
}

export default function Step4CardsCategories({ data, update, onNext, onBack }: StepProps) {
  const [errors, setErrors] = useState<Record<string, string>>({})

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
      <h2 className="text-xl font-bold text-apryse-navy mb-1">Cards & Categories</h2>
      <p className="text-sm text-gray-500 mb-6">
        Add the cards participants will sort, and the categories they sort into.
      </p>

      <div className="grid grid-cols-2 gap-6">
        {/* Cards panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-apryse-navy">Cards</h3>
            <span className={`text-xs font-medium ${data.cards.length >= 60 ? 'text-amber-500' : 'text-gray-400'}`}>
              {data.cards.length} / 60
            </span>
          </div>

          {errors.cards && <p className="text-xs text-red-500">{errors.cards}</p>}

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[420px] pr-0.5">
            {data.cards.map((card) => (
              <div key={card.id} className="border border-gray-100 rounded-lg p-3 flex flex-col gap-2">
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
                    className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-300 hover:text-red-400 transition-colors text-sm"
                  >
                    ✕
                  </button>
                </div>
                {errors[card.id] && <p className="text-xs text-red-500">{errors[card.id]}</p>}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={100}
                    value={card.helper_text}
                    onChange={(e) => updateCard(card.id, { helper_text: e.target.value })}
                    placeholder="Helper text (optional)"
                    className={inputCn}
                  />
                  <div className="flex rounded-md border border-gray-200 overflow-hidden flex-shrink-0 text-xs">
                    {(['caption', 'tooltip'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => updateCard(card.id, { helper_display_mode: mode })}
                        className={`px-2 py-1.5 font-medium transition-colors capitalize ${
                          card.helper_display_mode === mode
                            ? 'bg-apryse-indigo text-white'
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
              <p className="text-sm text-gray-400 text-center py-6">No cards yet.</p>
            )}
          </div>

          <button
            onClick={addCard}
            disabled={data.cards.length >= 60}
            className="border border-dashed border-gray-300 text-gray-500 hover:border-apryse-indigo hover:text-apryse-indigo disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Add card
          </button>
        </div>

        {/* Categories panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-apryse-navy">Categories</h3>
            <span className={`text-xs font-medium ${data.categories.length >= 10 ? 'text-amber-500' : 'text-gray-400'}`}>
              {data.categories.length} / 10
            </span>
          </div>

          {errors.categories && <p className="text-xs text-red-500">{errors.categories}</p>}

          <div className="flex flex-col gap-2 overflow-y-auto max-h-[420px] pr-0.5">
            {data.categories.map((cat) => (
              <div key={cat.id} className="border border-gray-100 rounded-lg p-3 flex flex-col gap-2">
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
                    className="flex-shrink-0 w-7 h-7 flex items-center justify-center text-gray-300 hover:text-red-400 transition-colors text-sm"
                  >
                    ✕
                  </button>
                </div>
                {errors[`cat_${cat.id}`] && (
                  <p className="text-xs text-red-500">{errors[`cat_${cat.id}`]}</p>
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
              <p className="text-sm text-gray-400 text-center py-6">No categories yet.</p>
            )}
          </div>

          <button
            onClick={addCategory}
            disabled={data.categories.length >= 10}
            className="border border-dashed border-gray-300 text-gray-500 hover:border-apryse-indigo hover:text-apryse-indigo disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Add category
          </button>
        </div>
      </div>

      <div className="flex justify-between pt-6">
        <button
          onClick={onBack}
          className="border border-gray-200 text-gray-600 px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={handleNext}
          className="bg-apryse-indigo text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-opacity-90 transition-opacity"
        >
          Next →
        </button>
      </div>
    </div>
  )
}
