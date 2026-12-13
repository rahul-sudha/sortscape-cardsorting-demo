/**
 * Initials avatar. The colour is derived from the name, so the same person
 * always gets the same tint across the app.
 */
const TINTS = [
  { bg: '#E7F0FE', fg: '#1F55C7' }, // info
  { bg: '#E3F5EA', fg: '#1B7A40' }, // success
  { bg: '#FFF6DB', fg: '#8A5A00' }, // warning
  { bg: '#FDECEA', fg: '#B3261E' }, // alert
  { bg: '#E8EAED', fg: '#0B1238' }, // ink
]

function initials(name: string) {
  const parts = name.replace(/[._-]+/g, ' ').trim().split(/\s+/)
  const letters = parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)
  return letters.toUpperCase()
}

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export default function Avatar({ name, size = 22 }: { name: string; size?: number }) {
  const tint = TINTS[hash(name) % TINTS.length]
  return (
    <span
      aria-hidden
      className="inline-flex items-center justify-center rounded-full font-semibold flex-shrink-0 select-none"
      style={{
        width: size,
        height: size,
        backgroundColor: tint.bg,
        color: tint.fg,
        fontSize: Math.max(9, Math.round(size * 0.42)),
        letterSpacing: '-0.01em',
      }}
    >
      {initials(name)}
    </span>
  )
}
