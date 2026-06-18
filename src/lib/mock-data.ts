// All mock data for the Sortscape UI demo.
// Nothing here connects to any database or external service.

export type Study = {
  id: string
  name: string
  slug: string
  status: 'draft' | 'active' | 'inactive' | 'complete'
  sort_type: string
  target_submissions: number
  welcome_title: string
  welcome_body: string
  welcome_closing: string
  instructions: string
  created_at: string
  updated_at: string
}

export type Question = {
  id: string
  study_id: string
  order_index: number
  question_text: string
  question_type: 'text' | 'yes_no' | 'dropdown'
  is_required: boolean
  options: string[] | null
}

export type Card = {
  id: string
  study_id: string
  label: string
  helper_text: string | null
}

export type Category = {
  id: string
  study_id: string
  name: string
  description: string | null
  order_index: number
}

export type Submission = {
  id: string
  study_id: string
  participant_id: string
  status: 'complete' | 'partial'
  pre_study_answers: Record<string, string> | null
  card_sort_result: Array<{ card_id: string; category_id: string; sort_sequence: number }> | null
  post_sort_comment: string | null
  started_at: string
  submitted_at: string | null
  time_taken_seconds: number | null
}

// ─── Studies ─────────────────────────────────────────────────────────────────

export const STUDIES: Study[] = [
  {
    id: 'study-food-001',
    name: 'Food Categorisation',
    slug: 'food-sort',
    status: 'active',
    sort_type: 'closed',
    target_submissions: 30,
    welcome_title: 'Welcome to our food study!',
    welcome_body:
      'In this study, you will help us understand how people naturally group and organise food items.\n\nThere are no right or wrong answers — we are simply interested in your perspective.',
    welcome_closing: 'Sort based on what feels most natural to you.',
    instructions:
      "You'll see a list of food items on the left and categories on the right. Drag each item into the category you think it belongs to. You can move items between categories at any time.",
    created_at: '2026-05-10T09:00:00Z',
    updated_at: '2026-05-10T09:00:00Z',
  },
  {
    id: 'study-nav-002',
    name: 'Navigation Labels',
    slug: 'nav-labels',
    status: 'complete',
    sort_type: 'closed',
    target_submissions: 20,
    welcome_title: 'Help us improve our website navigation',
    welcome_body:
      'We are redesigning our website and want to understand how users group navigation links.\n\nYour input will directly shape how we organise the site.',
    welcome_closing: 'There are no wrong answers — sort what feels intuitive.',
    instructions:
      "Drag each navigation label into the group you think it belongs to. Don't overthink it — go with your first instinct.",
    created_at: '2026-04-01T14:30:00Z',
    updated_at: '2026-05-20T10:15:00Z',
  },
]

// ─── Questions ────────────────────────────────────────────────────────────────

export const QUESTIONS: Question[] = [
  {
    id: 'q-food-1',
    study_id: 'study-food-001',
    order_index: 0,
    question_text: 'How often do you cook at home?',
    question_type: 'dropdown',
    is_required: true,
    options: ['Every day', 'A few times a week', 'Occasionally', 'Rarely'],
  },
  {
    id: 'q-food-2',
    study_id: 'study-food-001',
    order_index: 1,
    question_text: 'Do you follow a specific diet (e.g. vegan, vegetarian, keto)?',
    question_type: 'yes_no',
    is_required: false,
    options: null,
  },
  {
    id: 'q-nav-1',
    study_id: 'study-nav-002',
    order_index: 0,
    question_text: 'What device do you primarily use to browse the web?',
    question_type: 'dropdown',
    is_required: true,
    options: ['Desktop / Laptop', 'Smartphone', 'Tablet'],
  },
]

// ─── Cards ────────────────────────────────────────────────────────────────────

export const CARDS: Card[] = [
  // Food study
  { id: 'card-apple', study_id: 'study-food-001', label: 'Apple', helper_text: null },
  { id: 'card-banana', study_id: 'study-food-001', label: 'Banana', helper_text: null },
  { id: 'card-mango', study_id: 'study-food-001', label: 'Mango', helper_text: null },
  { id: 'card-strawberry', study_id: 'study-food-001', label: 'Strawberry', helper_text: null },
  { id: 'card-broccoli', study_id: 'study-food-001', label: 'Broccoli', helper_text: null },
  { id: 'card-spinach', study_id: 'study-food-001', label: 'Spinach', helper_text: null },
  { id: 'card-carrot', study_id: 'study-food-001', label: 'Carrot', helper_text: null },
  { id: 'card-tomato', study_id: 'study-food-001', label: 'Tomato', helper_text: null },
  { id: 'card-lentils', study_id: 'study-food-001', label: 'Lentils', helper_text: null },
  { id: 'card-chickpeas', study_id: 'study-food-001', label: 'Chickpeas', helper_text: null },
  { id: 'card-kidney-beans', study_id: 'study-food-001', label: 'Kidney Beans', helper_text: null },
  { id: 'card-peas', study_id: 'study-food-001', label: 'Peas', helper_text: null },
  // Nav study
  { id: 'card-home', study_id: 'study-nav-002', label: 'Home', helper_text: null },
  { id: 'card-about', study_id: 'study-nav-002', label: 'About Us', helper_text: null },
  { id: 'card-services', study_id: 'study-nav-002', label: 'Our Services', helper_text: null },
  { id: 'card-blog', study_id: 'study-nav-002', label: 'Blog', helper_text: null },
  { id: 'card-contact', study_id: 'study-nav-002', label: 'Contact', helper_text: null },
  { id: 'card-portfolio', study_id: 'study-nav-002', label: 'Portfolio', helper_text: null },
  { id: 'card-team', study_id: 'study-nav-002', label: 'Team', helper_text: null },
  { id: 'card-careers', study_id: 'study-nav-002', label: 'Careers', helper_text: null },
  { id: 'card-press', study_id: 'study-nav-002', label: 'Press', helper_text: null },
  { id: 'card-support', study_id: 'study-nav-002', label: 'Support', helper_text: null },
]

// ─── Categories ───────────────────────────────────────────────────────────────

export const CATEGORIES: Category[] = [
  // Food study
  { id: 'cat-fruits', study_id: 'study-food-001', name: 'Fruits', description: null, order_index: 0 },
  { id: 'cat-veg', study_id: 'study-food-001', name: 'Vegetables', description: null, order_index: 1 },
  { id: 'cat-pulses', study_id: 'study-food-001', name: 'Pulses', description: null, order_index: 2 },
  // Nav study
  { id: 'cat-who', study_id: 'study-nav-002', name: 'Who We Are', description: null, order_index: 0 },
  { id: 'cat-what', study_id: 'study-nav-002', name: 'What We Do', description: null, order_index: 1 },
  { id: 'cat-touch', study_id: 'study-nav-002', name: 'Get in Touch', description: null, order_index: 2 },
]

// ─── Submissions ──────────────────────────────────────────────────────────────

export const SUBMISSIONS: Submission[] = [
  // ── Food study submissions ──────────────────────────────────────────────────
  {
    id: 'sub-f-001',
    study_id: 'study-food-001',
    participant_id: 'P-1001',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'Every day', 'q-food-2': 'No' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-strawberry', category_id: 'cat-fruits', sort_sequence: 4 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-tomato', category_id: 'cat-veg', sort_sequence: 8 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 9 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-peas', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: 'Pretty straightforward — though tomato was tricky!',
    started_at: '2026-06-01T10:00:00Z',
    submitted_at: '2026-06-01T10:04:20Z',
    time_taken_seconds: 260,
  },
  {
    id: 'sub-f-002',
    study_id: 'study-food-001',
    participant_id: 'P-1002',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'A few times a week', 'q-food-2': 'Yes' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-strawberry', category_id: 'cat-fruits', sort_sequence: 4 },
      { card_id: 'card-tomato', category_id: 'cat-fruits', sort_sequence: 5 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 8 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 9 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-peas', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: 'I put tomato with fruits because it technically is one.',
    started_at: '2026-06-02T14:00:00Z',
    submitted_at: '2026-06-02T14:03:45Z',
    time_taken_seconds: 225,
  },
  {
    id: 'sub-f-003',
    study_id: 'study-food-001',
    participant_id: 'P-1003',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'Every day', 'q-food-2': 'Yes' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-strawberry', category_id: 'cat-fruits', sort_sequence: 4 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-tomato', category_id: 'cat-veg', sort_sequence: 8 },
      { card_id: 'card-peas', category_id: 'cat-veg', sort_sequence: 9 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: 'I consider peas a vegetable since that is how I use them in cooking.',
    started_at: '2026-06-03T09:00:00Z',
    submitted_at: '2026-06-03T09:05:10Z',
    time_taken_seconds: 310,
  },
  {
    id: 'sub-f-004',
    study_id: 'study-food-001',
    participant_id: 'P-1004',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'Every day', 'q-food-2': 'No' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-strawberry', category_id: 'cat-fruits', sort_sequence: 4 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-tomato', category_id: 'cat-veg', sort_sequence: 8 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 9 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-peas', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: null,
    started_at: '2026-06-04T11:00:00Z',
    submitted_at: '2026-06-04T11:02:55Z',
    time_taken_seconds: 175,
  },
  {
    id: 'sub-f-005',
    study_id: 'study-food-001',
    participant_id: 'P-1005',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'Rarely', 'q-food-2': 'No' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 4 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-strawberry', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 8 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 9 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-peas', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-tomato', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: 'Not really sure where tomato and strawberry go — I just put them somewhere.',
    started_at: '2026-06-05T16:00:00Z',
    submitted_at: '2026-06-05T16:06:30Z',
    time_taken_seconds: 390,
  },
  {
    id: 'sub-f-006',
    study_id: 'study-food-001',
    participant_id: 'P-1006',
    status: 'complete',
    pre_study_answers: { 'q-food-1': 'A few times a week', 'q-food-2': 'No' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-strawberry', category_id: 'cat-fruits', sort_sequence: 4 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 6 },
      { card_id: 'card-carrot', category_id: 'cat-veg', sort_sequence: 7 },
      { card_id: 'card-tomato', category_id: 'cat-veg', sort_sequence: 8 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 9 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 10 },
      { card_id: 'card-kidney-beans', category_id: 'cat-pulses', sort_sequence: 11 },
      { card_id: 'card-peas', category_id: 'cat-pulses', sort_sequence: 12 },
    ],
    post_sort_comment: null,
    started_at: '2026-06-06T09:30:00Z',
    submitted_at: '2026-06-06T09:32:45Z',
    time_taken_seconds: 165,
  },
  {
    id: 'sub-f-007',
    study_id: 'study-food-001',
    participant_id: 'P-1007',
    status: 'partial',
    pre_study_answers: { 'q-food-1': 'Occasionally', 'q-food-2': 'No' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-mango', category_id: 'cat-fruits', sort_sequence: 3 },
      { card_id: 'card-broccoli', category_id: 'cat-veg', sort_sequence: 4 },
      { card_id: 'card-spinach', category_id: 'cat-veg', sort_sequence: 5 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 6 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 7 },
    ],
    post_sort_comment: "Ran out of time, couldn't finish.",
    started_at: '2026-06-07T13:00:00Z',
    submitted_at: '2026-06-07T13:02:05Z',
    time_taken_seconds: 125,
  },
  {
    id: 'sub-f-008',
    study_id: 'study-food-001',
    participant_id: 'P-1008',
    status: 'partial',
    pre_study_answers: { 'q-food-1': 'Rarely', 'q-food-2': 'Yes' },
    card_sort_result: [
      { card_id: 'card-apple', category_id: 'cat-fruits', sort_sequence: 1 },
      { card_id: 'card-banana', category_id: 'cat-fruits', sort_sequence: 2 },
      { card_id: 'card-lentils', category_id: 'cat-pulses', sort_sequence: 3 },
      { card_id: 'card-chickpeas', category_id: 'cat-pulses', sort_sequence: 4 },
    ],
    post_sort_comment: null,
    started_at: '2026-06-08T10:00:00Z',
    submitted_at: '2026-06-08T10:01:30Z',
    time_taken_seconds: 90,
  },
  // ── Nav study submissions ───────────────────────────────────────────────────
  {
    id: 'sub-n-001',
    study_id: 'study-nav-002',
    participant_id: 'P-2001',
    status: 'complete',
    pre_study_answers: { 'q-nav-1': 'Desktop / Laptop' },
    card_sort_result: [
      { card_id: 'card-home', category_id: 'cat-who', sort_sequence: 1 },
      { card_id: 'card-about', category_id: 'cat-who', sort_sequence: 2 },
      { card_id: 'card-team', category_id: 'cat-who', sort_sequence: 3 },
      { card_id: 'card-careers', category_id: 'cat-who', sort_sequence: 4 },
      { card_id: 'card-services', category_id: 'cat-what', sort_sequence: 5 },
      { card_id: 'card-portfolio', category_id: 'cat-what', sort_sequence: 6 },
      { card_id: 'card-blog', category_id: 'cat-what', sort_sequence: 7 },
      { card_id: 'card-contact', category_id: 'cat-touch', sort_sequence: 8 },
      { card_id: 'card-support', category_id: 'cat-touch', sort_sequence: 9 },
      { card_id: 'card-press', category_id: 'cat-touch', sort_sequence: 10 },
    ],
    post_sort_comment: 'Clear categories once I thought about it.',
    started_at: '2026-04-05T10:00:00Z',
    submitted_at: '2026-04-05T10:04:40Z',
    time_taken_seconds: 280,
  },
  {
    id: 'sub-n-002',
    study_id: 'study-nav-002',
    participant_id: 'P-2002',
    status: 'complete',
    pre_study_answers: { 'q-nav-1': 'Smartphone' },
    card_sort_result: [
      { card_id: 'card-about', category_id: 'cat-who', sort_sequence: 1 },
      { card_id: 'card-team', category_id: 'cat-who', sort_sequence: 2 },
      { card_id: 'card-press', category_id: 'cat-who', sort_sequence: 3 },
      { card_id: 'card-home', category_id: 'cat-what', sort_sequence: 4 },
      { card_id: 'card-services', category_id: 'cat-what', sort_sequence: 5 },
      { card_id: 'card-portfolio', category_id: 'cat-what', sort_sequence: 6 },
      { card_id: 'card-blog', category_id: 'cat-what', sort_sequence: 7 },
      { card_id: 'card-contact', category_id: 'cat-touch', sort_sequence: 8 },
      { card_id: 'card-support', category_id: 'cat-touch', sort_sequence: 9 },
      { card_id: 'card-careers', category_id: 'cat-touch', sort_sequence: 10 },
    ],
    post_sort_comment: null,
    started_at: '2026-04-06T11:00:00Z',
    submitted_at: '2026-04-06T11:03:20Z',
    time_taken_seconds: 200,
  },
  {
    id: 'sub-n-003',
    study_id: 'study-nav-002',
    participant_id: 'P-2003',
    status: 'complete',
    pre_study_answers: { 'q-nav-1': 'Desktop / Laptop' },
    card_sort_result: [
      { card_id: 'card-about', category_id: 'cat-who', sort_sequence: 1 },
      { card_id: 'card-team', category_id: 'cat-who', sort_sequence: 2 },
      { card_id: 'card-careers', category_id: 'cat-who', sort_sequence: 3 },
      { card_id: 'card-home', category_id: 'cat-what', sort_sequence: 4 },
      { card_id: 'card-services', category_id: 'cat-what', sort_sequence: 5 },
      { card_id: 'card-portfolio', category_id: 'cat-what', sort_sequence: 6 },
      { card_id: 'card-blog', category_id: 'cat-what', sort_sequence: 7 },
      { card_id: 'card-press', category_id: 'cat-what', sort_sequence: 8 },
      { card_id: 'card-contact', category_id: 'cat-touch', sort_sequence: 9 },
      { card_id: 'card-support', category_id: 'cat-touch', sort_sequence: 10 },
    ],
    post_sort_comment: 'Put press under What We Do since it is content.',
    started_at: '2026-04-07T09:00:00Z',
    submitted_at: '2026-04-07T09:04:00Z',
    time_taken_seconds: 240,
  },
  {
    id: 'sub-n-004',
    study_id: 'study-nav-002',
    participant_id: 'P-2004',
    status: 'complete',
    pre_study_answers: { 'q-nav-1': 'Tablet' },
    card_sort_result: [
      { card_id: 'card-home', category_id: 'cat-who', sort_sequence: 1 },
      { card_id: 'card-about', category_id: 'cat-who', sort_sequence: 2 },
      { card_id: 'card-team', category_id: 'cat-who', sort_sequence: 3 },
      { card_id: 'card-careers', category_id: 'cat-who', sort_sequence: 4 },
      { card_id: 'card-services', category_id: 'cat-what', sort_sequence: 5 },
      { card_id: 'card-portfolio', category_id: 'cat-what', sort_sequence: 6 },
      { card_id: 'card-blog', category_id: 'cat-what', sort_sequence: 7 },
      { card_id: 'card-contact', category_id: 'cat-touch', sort_sequence: 8 },
      { card_id: 'card-support', category_id: 'cat-touch', sort_sequence: 9 },
      { card_id: 'card-press', category_id: 'cat-touch', sort_sequence: 10 },
    ],
    post_sort_comment: null,
    started_at: '2026-04-08T15:00:00Z',
    submitted_at: '2026-04-08T15:02:45Z',
    time_taken_seconds: 165,
  },
  {
    id: 'sub-n-005',
    study_id: 'study-nav-002',
    participant_id: 'P-2005',
    status: 'partial',
    pre_study_answers: { 'q-nav-1': 'Smartphone' },
    card_sort_result: [
      { card_id: 'card-about', category_id: 'cat-who', sort_sequence: 1 },
      { card_id: 'card-team', category_id: 'cat-who', sort_sequence: 2 },
      { card_id: 'card-services', category_id: 'cat-what', sort_sequence: 3 },
      { card_id: 'card-portfolio', category_id: 'cat-what', sort_sequence: 4 },
    ],
    post_sort_comment: null,
    started_at: '2026-04-09T12:00:00Z',
    submitted_at: '2026-04-09T12:02:10Z',
    time_taken_seconds: 130,
  },
]

// ─── Lookup helpers ───────────────────────────────────────────────────────────

export function getStudyBySlug(slug: string) {
  return STUDIES.find((s) => s.slug === slug) ?? null
}

export function getStudyById(id: string) {
  return STUDIES.find((s) => s.id === id) ?? null
}

export function getQuestionsByStudy(studyId: string) {
  return QUESTIONS.filter((q) => q.study_id === studyId).sort((a, b) => a.order_index - b.order_index)
}

export function getCardsByStudy(studyId: string) {
  return CARDS.filter((c) => c.study_id === studyId)
}

export function getCategoriesByStudy(studyId: string) {
  return CATEGORIES.filter((c) => c.study_id === studyId).sort((a, b) => a.order_index - b.order_index)
}

export function getSubmissionsByStudy(studyId: string) {
  return SUBMISSIONS.filter((s) => s.study_id === studyId).sort(
    (a, b) => new Date(b.submitted_at ?? 0).getTime() - new Date(a.submitted_at ?? 0).getTime(),
  )
}

export function getSubmissionById(id: string) {
  return SUBMISSIONS.find((s) => s.id === id) ?? null
}

export function getSubmissionCountMap(): Record<string, number> {
  return SUBMISSIONS.reduce<Record<string, number>>((acc, s) => {
    acc[s.study_id] = (acc[s.study_id] ?? 0) + 1
    return acc
  }, {})
}
