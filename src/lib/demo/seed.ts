/**
 * Sample data for the Sortscape demo. Nothing here comes from or goes to a
 * database: it's generated from a fixed seed, so every visit shows the same
 * studies and results.
 */
import bcrypt from 'bcryptjs'

/** The password for every sample account. It's public on purpose. */
export const DEMO_PASSWORD = 'sortscape-demo'

type Row = Record<string, unknown>

// Small deterministic random generator, so the sample results never change.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(20261213)
const pick = <T,>(items: T[]) => items[Math.floor(rand() * items.length)]

const iso = (date: string) => new Date(date).toISOString()
const addSeconds = (date: string, s: number) => new Date(new Date(date).getTime() + s * 1000).toISOString()

/* ─── Members ─────────────────────────────────────────────────────────────── */

const demoHash = bcrypt.hashSync(DEMO_PASSWORD, 8)

const adminUsers: Row[] = [
  {
    id: 'user-admin',
    username: 'admin',
    full_name: 'Alex Morgan',
    password_hash: demoHash,
    is_admin: true,
    session_version: 1,
    must_change_password: false,
    password_changed_at: iso('2026-11-02T09:15:00Z'),
    created_at: iso('2026-04-01T08:00:00Z'),
  },
  {
    id: 'user-jane',
    username: 'jane.doe',
    full_name: 'Jane Doe',
    password_hash: demoHash,
    is_admin: false,
    session_version: 1,
    must_change_password: false,
    password_changed_at: null,
    created_at: iso('2026-05-12T10:30:00Z'),
  },
  {
    id: 'user-sam',
    username: 'sam.lee',
    full_name: 'Sam Lee',
    password_hash: demoHash,
    is_admin: true,
    session_version: 1,
    must_change_password: false,
    password_changed_at: iso('2026-09-18T14:00:00Z'),
    created_at: iso('2026-06-03T09:00:00Z'),
  },
  {
    id: 'user-tom',
    username: 'tom',
    full_name: 'Tom Becker',
    password_hash: demoHash,
    is_admin: false,
    session_version: 1,
    must_change_password: true,
    password_changed_at: null,
    created_at: iso('2026-12-08T11:20:00Z'),
  },
]

/* ─── Studies ─────────────────────────────────────────────────────────────── */

type CardSpec = { label: string; home: string; alt?: string; ambiguity?: number; helper?: string; mode?: 'caption' | 'tooltip' }
type QuestionSpec = { text: string; type: 'text' | 'yes_no' | 'dropdown'; required: boolean; options?: string[]; phase: 'pre' | 'post'; answers?: string[] }

type StudySpec = {
  id: string
  name: string
  slug: string
  status: 'draft' | 'active' | 'inactive' | 'complete'
  target: number
  submissions: number
  partial: number
  createdBy: string
  createdAt: string
  welcome: { title: string; body: string; closing: string }
  instructions: string
  fallbackComment: boolean
  categories: { name: string; description?: string }[]
  cards: CardSpec[]
  questions: QuestionSpec[]
  comments: string[]
}

const STUDIES: StudySpec[] = [
  {
    id: 'study-settings',
    name: 'App settings menu',
    slug: 'settings',
    status: 'active',
    target: 30,
    submissions: 22,
    partial: 3,
    createdBy: 'admin',
    createdAt: '2026-11-20T09:00:00Z',
    welcome: {
      title: 'Help us organise the settings menu',
      body: "We're redesigning the settings in our app and want to understand how you'd expect them to be grouped.\n\nIt takes about 5 minutes.",
      closing: 'There are no right or wrong answers. Sort what feels natural to you.',
    },
    instructions:
      "You'll see a list of settings on the left and groups on the right. Drag each setting into the group where you'd expect to find it. You can move cards between groups at any time.",
    fallbackComment: false,
    categories: [
      { name: 'Account', description: 'Your profile and sign-in' },
      { name: 'Privacy & security' },
      { name: 'Notifications' },
      { name: 'Appearance' },
      { name: 'Billing' },
    ],
    cards: [
      { label: 'Change password', home: 'Privacy & security', alt: 'Account', ambiguity: 0.35 },
      { label: 'Profile photo', home: 'Account', alt: 'Appearance', ambiguity: 0.15 },
      { label: 'Display name', home: 'Account' },
      { label: 'Two-factor authentication', home: 'Privacy & security', alt: 'Account', ambiguity: 0.2, helper: 'A second step when you sign in, such as a code from your phone', mode: 'tooltip' },
      { label: 'Blocked users', home: 'Privacy & security', alt: 'Account', ambiguity: 0.25 },
      { label: 'Email alerts', home: 'Notifications' },
      { label: 'Push notifications', home: 'Notifications' },
      { label: 'Weekly digest', home: 'Notifications', alt: 'Account', ambiguity: 0.2 },
      { label: 'Dark mode', home: 'Appearance' },
      { label: 'Text size', home: 'Appearance' },
      { label: 'Language', home: 'Appearance', alt: 'Account', ambiguity: 0.45, helper: 'The language the app is shown in', mode: 'caption' },
      { label: 'Payment method', home: 'Billing' },
      { label: 'Invoices', home: 'Billing', alt: 'Account', ambiguity: 0.15 },
      { label: 'Subscription plan', home: 'Billing', alt: 'Account', ambiguity: 0.3 },
      { label: 'Delete account', home: 'Account', alt: 'Privacy & security', ambiguity: 0.4 },
      { label: 'Data export', home: 'Privacy & security', alt: 'Account', ambiguity: 0.45 },
    ],
    questions: [
      { text: 'How often do you change settings in apps?', type: 'dropdown', required: true, options: ['Weekly', 'Monthly', 'Rarely', 'Never'], phase: 'pre', answers: ['Weekly', 'Monthly', 'Monthly', 'Rarely', 'Rarely', 'Rarely', 'Never'] },
      { text: 'Do you use the mobile app or the website more?', type: 'dropdown', required: false, options: ['Mobile app', 'Website', 'Both equally'], phase: 'pre', answers: ['Mobile app', 'Mobile app', 'Website', 'Both equally'] },
      { text: 'How easy was it to sort the settings?', type: 'dropdown', required: true, options: ['Very easy', 'Easy', 'Neutral', 'Difficult'], phase: 'post', answers: ['Very easy', 'Easy', 'Easy', 'Neutral', 'Neutral', 'Difficult'] },
      { text: 'Were any settings hard to place? Which ones?', type: 'text', required: false, phase: 'post', answers: ['Language could go anywhere', 'Data export, not sure if privacy or account', 'Delete account', 'Change password felt like account', ''] },
    ],
    comments: [],
  },
  {
    id: 'study-nav',
    name: 'Website navigation labels',
    slug: 'nav-labels',
    status: 'complete',
    target: 20,
    submissions: 20,
    partial: 1,
    createdBy: 'jane.doe',
    createdAt: '2026-09-04T14:30:00Z',
    welcome: {
      title: 'Help us improve our website navigation',
      body: "We're redesigning our website and want to understand how people group navigation links.\n\nYour input will shape how we organise the site.",
      closing: "Go with your first instinct, don't overthink it.",
    },
    instructions: 'Drag each navigation label into the group you think it belongs to.',
    fallbackComment: true,
    categories: [{ name: 'Who we are' }, { name: 'What we do' }, { name: 'Get in touch' }],
    cards: [
      { label: 'About us', home: 'Who we are' },
      { label: 'Team', home: 'Who we are' },
      { label: 'Careers', home: 'Who we are', alt: 'Get in touch', ambiguity: 0.3 },
      { label: 'Press', home: 'Who we are', alt: 'Get in touch', ambiguity: 0.4 },
      { label: 'Our services', home: 'What we do' },
      { label: 'Case studies', home: 'What we do', alt: 'Who we are', ambiguity: 0.2 },
      { label: 'Pricing', home: 'What we do', alt: 'Get in touch', ambiguity: 0.25 },
      { label: 'Blog', home: 'What we do', alt: 'Who we are', ambiguity: 0.45 },
      { label: 'Contact', home: 'Get in touch' },
      { label: 'Support', home: 'Get in touch', alt: 'What we do', ambiguity: 0.2 },
      { label: 'Book a demo', home: 'Get in touch', alt: 'What we do', ambiguity: 0.3 },
    ],
    questions: [
      { text: 'What device do you mostly browse on?', type: 'dropdown', required: true, options: ['Laptop or desktop', 'Phone', 'Tablet'], phase: 'pre', answers: ['Laptop or desktop', 'Laptop or desktop', 'Phone', 'Phone', 'Tablet'] },
      { text: 'Have you visited our website before?', type: 'yes_no', required: false, phase: 'pre', answers: ['Yes', 'No', 'No'] },
    ],
    comments: ['Blog was the hardest one.', 'Press could be in either group.', 'Straightforward overall.', '', '', 'Not sure where Careers belongs.'],
  },
  {
    id: 'study-food',
    name: 'Grocery app categories',
    slug: 'grocery',
    status: 'inactive',
    target: 25,
    submissions: 9,
    partial: 2,
    createdBy: 'sam.lee',
    createdAt: '2026-10-11T08:45:00Z',
    welcome: {
      title: 'How would you group these groceries?',
      body: "We're reorganising the aisles in our grocery app.",
      closing: 'Sort them the way you would expect to find them.',
    },
    instructions: 'Drag each item into the aisle you would look in first.',
    fallbackComment: true,
    categories: [{ name: 'Fruit & vegetables' }, { name: 'Pantry' }, { name: 'Dairy & eggs' }, { name: 'Bakery' }],
    cards: [
      { label: 'Apples', home: 'Fruit & vegetables' },
      { label: 'Tomatoes', home: 'Fruit & vegetables', alt: 'Pantry', ambiguity: 0.15 },
      { label: 'Lentils', home: 'Pantry' },
      { label: 'Chickpeas', home: 'Pantry', alt: 'Fruit & vegetables', ambiguity: 0.25 },
      { label: 'Butter', home: 'Dairy & eggs' },
      { label: 'Oat milk', home: 'Dairy & eggs', alt: 'Pantry', ambiguity: 0.5 },
      { label: 'Croissants', home: 'Bakery' },
      { label: 'Tortillas', home: 'Bakery', alt: 'Pantry', ambiguity: 0.45 },
      { label: 'Eggs', home: 'Dairy & eggs' },
    ],
    questions: [
      { text: 'How often do you shop for groceries online?', type: 'dropdown', required: true, options: ['Every week', 'Every month', 'Rarely'], phase: 'pre', answers: ['Every week', 'Every month', 'Rarely', 'Rarely'] },
    ],
    comments: ['Oat milk is tricky.', '', 'Tortillas felt like pantry to me.'],
  },
  {
    id: 'study-onboarding',
    name: 'Onboarding checklist',
    slug: 'onboarding',
    status: 'draft',
    target: 15,
    submissions: 0,
    partial: 0,
    createdBy: 'admin',
    createdAt: '2026-12-10T16:10:00Z',
    welcome: { title: 'Help us shape our onboarding', body: 'A short card sort about getting started.', closing: '' },
    instructions: 'Group the tasks the way you would expect to complete them.',
    fallbackComment: true,
    categories: [{ name: 'First day' }, { name: 'First week' }, { name: 'Later' }],
    cards: [
      { label: 'Invite teammates', home: 'First week' },
      { label: 'Connect calendar', home: 'First day' },
      { label: 'Set up billing', home: 'Later' },
      { label: 'Import contacts', home: 'First week' },
    ],
    questions: [],
    comments: [],
  },
  {
    id: 'study-help',
    name: 'Help centre topics',
    slug: 'help-topics',
    status: 'active',
    target: 12,
    submissions: 5,
    partial: 0,
    createdBy: 'jane.doe',
    createdAt: '2026-12-01T11:00:00Z',
    welcome: { title: 'Where would you look for help?', body: 'We want our help centre to match how you think.', closing: '' },
    instructions: 'Drag each help article into the section you would check first.',
    fallbackComment: true,
    categories: [{ name: 'Getting started' }, { name: 'Troubleshooting' }, { name: 'Account & billing' }],
    cards: [
      { label: 'Reset your password', home: 'Account & billing', alt: 'Troubleshooting', ambiguity: 0.4 },
      { label: 'Create your first project', home: 'Getting started' },
      { label: 'App won’t load', home: 'Troubleshooting' },
      { label: 'Update payment details', home: 'Account & billing' },
      { label: 'Invite your team', home: 'Getting started', alt: 'Account & billing', ambiguity: 0.25 },
      { label: 'Sync errors', home: 'Troubleshooting' },
    ],
    questions: [],
    comments: ['', 'Easy one.'],
  },
]

/* ─── Build the tables ────────────────────────────────────────────────────── */

const studies: Row[] = []
const questions: Row[] = []
const cards: Row[] = []
const categories: Row[] = []
const submissions: Row[] = []

let participant = 4810

for (const s of STUDIES) {
  studies.push({
    id: s.id,
    name: s.name,
    slug: s.slug,
    status: s.status,
    sort_type: 'closed',
    target_submissions: s.target,
    welcome_title: s.welcome.title,
    welcome_body: s.welcome.body,
    welcome_closing: s.welcome.closing,
    instructions: s.instructions,
    show_fallback_comment: s.fallbackComment,
    created_by: s.createdBy,
    created_at: iso(s.createdAt),
    updated_at: iso(s.createdAt),
  })

  const catIds: Record<string, string> = {}
  s.categories.forEach((c, i) => {
    const id = `${s.id}-cat-${i}`
    catIds[c.name] = id
    categories.push({ id, study_id: s.id, name: c.name, description: c.description ?? null, order_index: i })
  })

  const cardRows = s.cards.map((c, i) => ({
    id: `${s.id}-card-${i}`,
    study_id: s.id,
    label: c.label,
    helper_text: c.helper ?? null,
    helper_display_mode: c.mode ?? 'caption',
    created_at: addSeconds(s.createdAt, i),
  }))
  cards.push(...cardRows)

  const questionRows = s.questions.map((q, i) => ({
    id: `${s.id}-q-${i}`,
    study_id: s.id,
    order_index: s.questions.filter((o, j) => j < i && o.phase === q.phase).length,
    phase: q.phase,
    question_text: q.text,
    question_type: q.type,
    is_required: q.required,
    options: q.options ?? null,
    spec: q,
  }))
  questions.push(
    ...questionRows.map((q) => {
      const row: Row = { ...q }
      delete row.spec
      return row
    }),
  )

  // Submissions: most cards land in their "home" group, ambiguous ones split.
  for (let n = 0; n < s.submissions; n++) {
    participant += 1 + Math.floor(rand() * 7)
    const partial = n < s.partial
    const startDay = new Date(new Date(s.createdAt).getTime() + (n + 1) * 86_400_000 * (0.4 + rand()))
    const started = startDay.toISOString()
    const duration = 120 + Math.floor(rand() * 420)

    const order = [...cardRows].sort(() => rand() - 0.5)
    const placed = partial ? order.slice(0, Math.max(2, Math.floor(order.length * (0.4 + rand() * 0.3)))) : order
    const sortResult = placed.map((card, i) => {
      const spec = s.cards[cardRows.indexOf(card)]
      const r = rand()
      let target = spec.home
      if (spec.alt && r < (spec.ambiguity ?? 0)) target = spec.alt
      else if (r > 0.97) target = pick(s.categories).name
      return { card_id: card.id, category_id: catIds[target], sort_sequence: i + 1 }
    })

    const pre: Record<string, string> = {}
    const post: Record<string, string> = {}
    questionRows.forEach((q) => {
      if (!q.spec.answers || (!q.spec.required && rand() < 0.25)) return
      const answer = pick(q.spec.answers)
      if (!answer) return
      ;(q.phase === 'pre' ? pre : post)[q.id] = answer
    })

    submissions.push({
      id: `${s.id}-sub-${n}`,
      study_id: s.id,
      participant_id: `P-${participant}`,
      status: partial ? 'partial' : 'complete',
      pre_study_answers: pre,
      post_study_answers: partial || Object.keys(post).length === 0 ? null : post,
      card_sort_result: sortResult,
      post_sort_comment: s.fallbackComment && !partial ? pick(s.comments.length ? s.comments : ['']) || null : null,
      started_at: started,
      submitted_at: addSeconds(started, partial ? Math.floor(duration / 2) : duration),
      time_taken_seconds: partial ? Math.floor(duration / 2) : duration,
    })
  }
}

export const SEED: Record<string, Row[]> = {
  admin_users: adminUsers,
  studies,
  questions,
  cards,
  categories,
  submissions,
}
