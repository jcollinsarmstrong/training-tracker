export type TrainingStatus = 'not_started' | 'in_progress' | 'completed'

export type TrainingCategory =
  | 'data_engineering'
  | 'ml'
  | 'ai_tools'
  | 'ai_architecture'
  | 'ai_leadership'
  | 'cloud'
  | 'other'

export interface Training {
  id: string
  name: string
  provider: string
  url: string | null
  status: TrainingStatus
  progress_percent: number
  target_date: string | null
  hours_logged: number
  notes: string | null
  category: TrainingCategory | null
  created_at: string
  updated_at: string
}

export interface TrainingFormData {
  name: string
  provider: string
  url: string
  status: TrainingStatus
  progress_percent: number
  target_date: string
  category: TrainingCategory
  notes: string
}

export interface Recommendation {
  name: string
  provider: string
  url: string
  description: string
  category: TrainingCategory
  reasoning: string
}

export interface StatsData {
  total: number
  completed: number
  inProgress: number
  notStarted: number
  totalHours: number
}
