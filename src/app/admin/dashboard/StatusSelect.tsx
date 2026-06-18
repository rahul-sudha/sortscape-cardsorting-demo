'use client'

import { useState } from 'react'

const transitions: Record<string, string[]> = {
  active: ['inactive', 'complete'],
  inactive: ['active', 'complete'],
}

const statusLabels: Record<string, string> = {
  active: 'Active',
  inactive: 'Inactive',
  complete: 'Complete',
}

export default function StatusSelect({ currentStatus }: { currentStatus: string }) {
  const [showModal, setShowModal] = useState(false)
  const [selectValue, setSelectValue] = useState('')

  const options = transitions[currentStatus] ?? []
  if (options.length === 0) return null

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value
    setSelectValue('')
    if (newStatus === 'complete') setShowModal(true)
  }

  return (
    <>
      <select
        value={selectValue}
        onChange={handleChange}
        className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 bg-white focus:outline-none focus:ring-2 focus:ring-apryse-indigo cursor-pointer"
      >
        <option value="" disabled>
          Change status
        </option>
        {options.map((s) => (
          <option key={s} value={s}>
            {statusLabels[s]}
          </option>
        ))}
      </select>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm">
            <h2 className="text-lg font-bold text-apryse-navy mb-2">Demo mode</h2>
            <p className="text-sm text-gray-500 mb-6">
              Status changes are disabled in demo mode. In the real app this would mark the study
              as complete and close it to new submissions.
            </p>
            <button
              onClick={() => setShowModal(false)}
              className="w-full bg-apryse-indigo text-white py-2.5 rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  )
}
