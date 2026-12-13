// Demo build: the browser never talks to a database. Live-update subscriptions
// are accepted and simply never fire.
import { createDemoClient } from '@/lib/demo/db'

export function createClient() {
  return createDemoClient()
}
