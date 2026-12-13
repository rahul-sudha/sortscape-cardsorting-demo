import { ShieldCheck } from 'lucide-react'

/** Reminder shown wherever participants type answers. */
export default function PrivacyHint({ className = '' }: { className?: string }) {
  return (
    <p
      className={`flex gap-2.5 rounded-md bg-fog border border-line px-3.5 py-3 text-xs leading-relaxed text-gray-600 ${className}`}
    >
      <ShieldCheck className="w-4 h-4 flex-shrink-0 text-gray-500 mt-px" aria-hidden />
      <span>
        Please don&apos;t share personal details such as your name, email or age. If a question is
        required, a placeholder answer is fine.
      </span>
    </p>
  )
}
