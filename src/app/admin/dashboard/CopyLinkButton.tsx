'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'

export default function CopyLinkButton({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    const url = `${window.location.origin}/s/${slug}`
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative">
      <button
        onClick={handleCopy}
        title="Copy shareable link"
        className={`group w-7 h-7 flex items-center justify-center rounded border transition-colors ${
          copied
            ? 'border-success-line text-success-text'
            : 'border-gray-200 text-gray-400 hover:border-info hover:text-success-text'
        }`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
        ) : (
          <Link2 className="w-3.5 h-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45" />
        )}
      </button>
      {copied && (
        <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap pointer-events-none">
          Copied!
        </span>
      )}
    </div>
  )
}
