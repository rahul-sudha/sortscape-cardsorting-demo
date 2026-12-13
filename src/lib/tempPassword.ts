// No 0/O, 1/l/I: temporary passwords get read out or copied by hand.
const ALPHABET = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Unbiased random index using Web Crypto (available in Node and in browsers). */
function randomIndex(max: number): number {
  const limit = 256 - (256 % max)
  const buf = new Uint8Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return buf[0] % max
}

/** A one-time password like "k7Rp-2mXa-QwE9-t4Hn": 16 random characters, about 93 bits. */
export function generateTempPassword(): string {
  const groups: string[] = []
  for (let g = 0; g < 4; g++) {
    let group = ''
    for (let i = 0; i < 4; i++) group += ALPHABET[randomIndex(ALPHABET.length)]
    groups.push(group)
  }
  return groups.join('-')
}
