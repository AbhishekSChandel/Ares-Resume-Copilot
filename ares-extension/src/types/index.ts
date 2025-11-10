export interface JobDescription {
  title: string
  company: string
  description: string
  url: string
}

export interface AnalysisResult {
  match_score: number
  keyword_gaps: string[]
  tailored_resume: string
  suggestions: string[]
}

export interface User {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

export type ModelProvider = 'openai' | 'gemini' | 'free'

export interface APIKeySettings {
  provider: ModelProvider
  apiKey?: string
  useFreeModel: boolean
}

