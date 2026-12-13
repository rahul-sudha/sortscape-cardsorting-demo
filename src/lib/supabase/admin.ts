// Demo build: there is no database. Every query runs against the in-memory
// sample data in src/lib/demo, so the app works without any keys.
import { createDemoClient } from '@/lib/demo/db'

export function createAdminClient() {
  return createDemoClient()
}
