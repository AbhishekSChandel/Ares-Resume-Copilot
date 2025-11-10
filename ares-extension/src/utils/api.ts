/**
 * API utility functions for communicating with backend
 */

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://your-api-url.execute-api.us-east-1.amazonaws.com/prod'

export interface AnalyzeRequest {
  jd_text: string
  master_cv?: string
  user_id: string
  api_key?: string
  model_provider: 'openai' | 'gemini' | 'free'
}

export interface AnalyzeResponse {
  match_score: number
  keyword_gaps: string[]
  tailored_resume: string
  suggestions: string[]
}

export async function analyzeResume(
  request: AnalyzeRequest,
  authToken?: string
): Promise<AnalyzeResponse> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  const response = await fetch(`${BACKEND_URL}/api/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail || 'Failed to analyze resume')
  }

  return response.json()
}

export async function saveMasterCV(
  user_id: string,
  master_cv: string,
  authToken?: string
): Promise<{ success: boolean; message: string }> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  const response = await fetch(`${BACKEND_URL}/api/save-cv`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ user_id, master_cv }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail || 'Failed to save CV')
  }

  return response.json()
}

export async function getMasterCV(
  user_id: string,
  authToken?: string
): Promise<{ user_id: string; master_cv?: string }> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }

  const response = await fetch(`${BACKEND_URL}/api/cv/${user_id}`, {
    method: 'GET',
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail || 'Failed to get CV')
  }

  return response.json()
}

