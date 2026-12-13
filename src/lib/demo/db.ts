/**
 * An in-memory stand-in for the small part of the Supabase client that
 * Sortscape uses. The app's pages and actions run unchanged against it.
 *
 * Data starts from the sample data in ./seed and lives only in this server's
 * memory: changes show up while the server runs and reset when it restarts.
 * Nothing is ever sent anywhere.
 */
import { SEED } from './seed'

type Row = Record<string, unknown>
type Store = Record<string, Row[]>
// Rows are untyped, as with the real client when no generated types are used:
// lists come back as any[], single rows as any.
type DbError = { message: string; code?: string } | null
/* eslint-disable @typescript-eslint/no-explicit-any */
type ListResult = { data: any[] | null; error: DbError; count?: number | null }
type SingleResult = { data: any; error: DbError; count?: number | null }
/* eslint-enable @typescript-eslint/no-explicit-any */
type Result = ListResult | SingleResult

// Kept on globalThis so every route and action in this server shares one copy,
// including across hot reloads in development.
const globalStore = globalThis as unknown as { __sortscapeDemo?: Store }
function store(): Store {
  if (!globalStore.__sortscapeDemo) {
    globalStore.__sortscapeDemo = structuredClone(SEED)
  }
  return globalStore.__sortscapeDemo
}

const UNIQUE: Record<string, string[]> = { admin_users: ['username'], studies: ['slug'] }

class Query<R extends Result = ListResult> implements PromiseLike<R> {
  private filters: Array<(row: Row) => boolean> = []
  private sort: { column: string; ascending: boolean }[] = []
  private mode: 'select' | 'insert' | 'update' | 'delete' = 'select'
  private payload: Row[] = []
  private patch: Row = {}
  private returning = false
  private one = false
  private countOnly = false
  private withCount = false

  constructor(private table: string) {}

  select(_columns?: string, options?: { count?: 'exact'; head?: boolean }) {
    if (this.mode !== 'select') this.returning = true
    if (options?.count) this.withCount = true
    if (options?.head) this.countOnly = true
    return this
  }
  insert(values: Row | Row[]) {
    this.mode = 'insert'
    this.payload = Array.isArray(values) ? values : [values]
    return this
  }
  update(values: Row) {
    this.mode = 'update'
    this.patch = values
    return this
  }
  delete() {
    this.mode = 'delete'
    return this
  }
  eq(column: string, value: unknown) {
    this.filters.push((row) => row[column] === value)
    return this
  }
  order(column: string, options?: { ascending?: boolean }) {
    this.sort.push({ column, ascending: options?.ascending ?? true })
    return this
  }
  single(): Query<SingleResult> {
    this.one = true
    return this as unknown as Query<SingleResult>
  }

  private rows() {
    const all = store()[this.table] ?? (store()[this.table] = [])
    return all
  }
  private matches(row: Row) {
    return this.filters.every((f) => f(row))
  }

  private run(): Result {
    const all = this.rows()

    if (this.mode === 'insert') {
      const now = new Date().toISOString()
      const inserted: Row[] = []
      for (const values of this.payload) {
        for (const col of UNIQUE[this.table] ?? []) {
          if (values[col] !== undefined && all.some((r) => r[col] === values[col])) {
            return { data: null, error: { message: `duplicate key value violates unique constraint on ${col}`, code: '23505' } }
          }
        }
        const row: Row = {
          id: crypto.randomUUID(),
          created_at: now,
          ...(this.table === 'admin_users' ? { session_version: 1, must_change_password: false, password_changed_at: null } : {}),
          ...values,
        }
        all.push(row)
        inserted.push(row)
      }
      return this.shape(inserted)
    }

    if (this.mode === 'update') {
      const changed = all.filter((r) => this.matches(r))
      changed.forEach((r) => Object.assign(r, this.patch))
      return this.shape(changed)
    }

    if (this.mode === 'delete') {
      const removed = all.filter((r) => this.matches(r))
      const keep = all.filter((r) => !this.matches(r))
      all.splice(0, all.length, ...keep)
      // Deleting a study takes its content with it, like the real database.
      if (this.table === 'studies') {
        for (const s of removed) {
          for (const t of ['questions', 'cards', 'categories', 'submissions']) {
            const rows = store()[t] ?? []
            rows.splice(0, rows.length, ...rows.filter((r) => r.study_id !== s.id))
          }
        }
      }
      return this.shape(removed)
    }

    let rows = all.filter((r) => this.matches(r))
    for (const { column, ascending } of [...this.sort].reverse()) {
      rows = [...rows].sort((a, b) => {
        const x = a[column] as string | number
        const y = b[column] as string | number
        if (x === y) return 0
        if (x === null || x === undefined) return 1
        if (y === null || y === undefined) return -1
        return (x < y ? -1 : 1) * (ascending ? 1 : -1)
      })
    }
    if (this.countOnly) return { data: null, error: null, count: rows.length }
    return { ...this.shape(rows, true), count: this.withCount ? rows.length : null }
  }

  private shape(rows: Row[], isRead = false): Result {
    if (!isRead && !this.returning) return { data: null, error: null }
    const copy = structuredClone(rows)
    if (this.one) {
      return copy.length === 1
        ? { data: copy[0], error: null }
        : { data: null, error: { message: 'Row not found', code: 'PGRST116' } }
    }
    return { data: copy, error: null }
  }

  then<A = R, B = never>(
    onFulfilled?: ((value: R) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve()
      .then(() => this.run() as R)
      .then(onFulfilled, onRejected)
  }
}

/** No live updates in the demo: subscriptions are accepted and never fire. */
type Channel = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  on: (event: string, filter: Record<string, unknown>, callback: (payload: any) => void) => Channel
  subscribe: (callback?: (status: string) => void) => Channel
}
const channel: Channel = {
  on: () => channel,
  subscribe: () => channel,
}

export function createDemoClient() {
  return {
    from: (table: string) => new Query<ListResult>(table),
    channel: (name: string) => (void name, channel),
    removeChannel: (subscription: Channel) => void subscription,
  }
}
