import Image from 'next/image'

/** Sortscape logo mark: the Flare tile from the brand file. */
export default function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <Image
      src="/sortscape-mark.svg"
      alt=""
      width={size}
      height={size}
      className="flex-shrink-0"
      priority
    />
  )
}

/** Mark + wordmark, with an optional Beta tag set close to the name. */
export function Logo({ size = 28, beta = false }: { size?: number; beta?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <BrandMark size={size} />
      <span
        className="font-semibold text-ink tracking-[-0.02em] leading-none"
        style={{ fontSize: Math.round(size * 0.6) }}
      >
        Sortscape
      </span>
      {beta && (
        <span className="-ml-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-gray-500 bg-fog border border-line rounded-[3px] px-1 py-px leading-none self-center">
          Beta
        </span>
      )}
    </span>
  )
}
