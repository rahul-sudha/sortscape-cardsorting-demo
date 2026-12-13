export type StudyQuestion = {
  id: string
  order_index: number
  question_text: string
  question_type: 'text' | 'yes_no' | 'dropdown'
  is_required: boolean
  options: string[] | null
}

export type StudyCard = {
  id: string
  label: string
  helper_text: string | null
  helper_display_mode: 'caption' | 'tooltip'
}

export type StudyCategory = {
  id: string
  name: string
  description: string | null
  order_index: number
}

export type StudyData = {
  id: string
  name: string
  slug: string
  welcome_title: string | null
  welcome_body: string | null
  welcome_closing: string | null
  instructions: string | null
  questions: StudyQuestion[]
  post_questions: StudyQuestion[]
  show_fallback_comment: boolean
  cards: StudyCard[]
  categories: StudyCategory[]
}

export type Screen = 'welcome' | 'questions' | 'sorting' | 'post-questions' | 'comment' | 'thanks'

export type SortEntry = {
  categoryId: string | null
  sequence: number
}

export type Progress = {
  participantId: string
  screen: Screen
  answers: Record<string, string>
  postAnswers: Record<string, string>
  cardOrder: string[]
  sortMap: Record<string, SortEntry>
  sequenceCounter: number
  startedAt: string
}
