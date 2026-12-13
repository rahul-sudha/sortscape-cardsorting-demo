'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// Pages already shown in this browser session. Lives in module scope, so it
// resets on a hard load or refresh and survives client-side navigation.
const seen = new Set<string>()

/**
 * True when the current page is being shown for the first time in this
 * session (first visit or after a refresh). Intro animations use it so they
 * do not replay when you navigate back to a page you have already seen.
 * Components that mount later on the same page (e.g. switching a tab) get
 * false. Reduced motion is handled in CSS.
 */
export function useIntro(): boolean {
  const path = usePathname() ?? ''
  const [intro] = useState(() => !seen.has(path))
  useEffect(() => {
    seen.add(path)
  }, [path])
  return intro
}
