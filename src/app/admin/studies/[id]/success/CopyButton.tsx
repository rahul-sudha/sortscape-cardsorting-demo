'use client'

import { useState } from 'react'

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleCopy}
      className="flex-shrink-0 border border-gray-200 text-gray-600 hover:border-apryse-indigo hover:text-apryse-indigo px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
    >
      {copied ? '✓ Copied!' : 'Copy link'}
    </button>
  )
}
