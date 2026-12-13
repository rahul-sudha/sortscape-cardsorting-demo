'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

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
      className="group flex-shrink-0 border border-gray-200 text-gray-600 hover:border-info hover:text-success-text px-4 py-2.5 rounded-md text-sm font-medium transition-colors"
    >
      {copied ? (
        <><Check className="w-4 h-4 inline-block mr-1" strokeWidth={2.5} />Copied!</>
      ) : (
        <><Copy className="w-4 h-4 inline-block mr-1 transition-transform duration-200 ease-out group-hover:-rotate-6 group-hover:scale-110" />Copy link</>
      )}
    </button>
  )
}
