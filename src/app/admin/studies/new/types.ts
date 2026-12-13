export type QuestionType = 'text' | 'yes_no' | 'dropdown'

export type Question = {
  id: string
  question_text: string
  question_type: QuestionType
  is_required: boolean
  options: string[]
}

export type Card = {
  id: string
  label: string
  helper_text: string
  helper_display_mode: 'caption' | 'tooltip'
}

export type Category = {
  id: string
  name: string
  description: string
}

export type StudyFormData = {
  name: string
  sort_type: 'closed'
  target_submissions: number
  welcome_title: string
  welcome_body: string
  welcome_closing: string
  questions: Question[]
  cards: Card[]
  categories: Category[]
  instructions: string
  post_study_questions: Question[]
  show_fallback_comment: boolean
}

export type StepProps = {
  data: StudyFormData
  update: (partial: Partial<StudyFormData>) => void
  onNext: () => void
  onBack: () => void
}
