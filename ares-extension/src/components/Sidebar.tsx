import { useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import type { AnalysisResult, JobDescription } from '../types'
import jsPDF from 'jspdf'

export default function Sidebar() {
  const { user } = useAuth()
  const [jd, setJd] = useState<JobDescription | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [extracting, setExtracting] = useState(false)
  const [tailoredResume, setTailoredResume] = useState('')
  const [masterCV, setMasterCV] = useState('')

  const extractJDFromCurrentPage = async () => {
    setExtracting(true)
    setError(null)
    
    try {
      // Get current active tab
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tab.id) {
        setError('Could not get current tab. Please try again.')
        setExtracting(false)
        return
      }

      console.log('[Ares] Requesting JD extraction from tab:', tab.id, tab.url)

      // Request JD extraction from content script
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'extractJD' })
      
      console.log('[Ares] Received JD extraction response:', response)
      
      if (response?.success && response?.data) {
        setJd(response.data)
        // Store extracted JD
        await chrome.storage.local.set({ currentJD: response.data })
        setError(null)
      } else {
        const errorMsg = response?.error || 'Could not extract job description. Make sure you are on a job posting page (LinkedIn, Naukri, or Indeed) and the page has fully loaded.'
        setError(errorMsg)
        setJd(null)
      }
    } catch (error) {
      console.error('[Ares] Error extracting JD:', error)
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      
      // Check if it's a common error
      if (errorMessage.includes('Could not establish connection')) {
        setError('Content script not loaded. Please refresh the LinkedIn page and try again.')
      } else if (errorMessage.includes('Receiving end does not exist')) {
        setError('Content script not found. Please refresh the LinkedIn page and try again.')
      } else {
        setError(`Failed to extract job description: ${errorMessage}`)
      }
      setJd(null)
    } finally {
      setExtracting(false)
    }
  }

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return

    // Get current JD from storage
    chrome.storage.local.get(['currentJD'], (result: { currentJD?: any }) => {
      if (result.currentJD) {
        setJd(result.currentJD)
      }
    })

    // Get master CV
    chrome.storage.local.get(['masterCV'], (result: { masterCV?: string }) => {
      if (result.masterCV) {
        setMasterCV(result.masterCV)
      }
    })

    // Auto-extract JD when popup opens on a job page
    extractJDFromCurrentPage()

    // Listen for JD extraction
    const messageListener = (message: { action?: string; data?: any }) => {
      if (message.action === 'jdExtracted') {
        setJd(message.data)
      }
    }
    chrome.runtime.onMessage.addListener(messageListener)

    return () => {
      chrome.runtime.onMessage.removeListener(messageListener)
    }
  }, [])

  const handleAnalyze = async () => {
    if (!jd || !masterCV) {
      setError('Please provide both job description and master CV')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Always use OpenAI - no API key needed (handled in backend)
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage(
          {
            action: 'callAPI',
            data: {
              jd_text: jd.description,
              master_cv: masterCV,
              user_id: user?.uid,
              model_provider: 'openai',  // Always OpenAI
            },
          },
          (response: { success?: boolean; data?: any; error?: string }) => {
            if (response?.success) {
              setAnalysis(response.data)
              setTailoredResume(response.data.tailored_resume)
            } else {
              setError(response?.error || 'Analysis failed')
            }
            setLoading(false)
          }
        )
      } else {
        setError('Chrome extension APIs not available')
        setLoading(false)
      }
    } catch (err) {
      setError('Failed to analyze resume')
      setLoading(false)
    }
  }

  const handleDownload = () => {
    if (!tailoredResume) return

    const doc = new jsPDF()
    const lines = doc.splitTextToSize(tailoredResume, 180)
    doc.text(lines, 10, 10)
    doc.save('tailored-resume.pdf')
  }

  return (
    <div className="max-w-6xl mx-auto py-6">
      <div className="bg-dark-card rounded-2xl border border-dark-border p-8 mb-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-purple-accent rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">Resume Analyzer</h2>
            <p className="text-gray-400 text-sm">AI-powered resume tailoring</p>
          </div>
        </div>
        
        <div className="mb-4 flex gap-2">
          <button
            onClick={extractJDFromCurrentPage}
            disabled={extracting}
            className="flex items-center gap-2 px-4 py-2 bg-purple-accent text-white rounded-lg hover:bg-purple-dark disabled:bg-gray-600 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg font-medium"
          >
            {extracting ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Extracting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Extract JD
              </>
            )}
          </button>
        </div>

        {/* Show error if JD extraction failed */}
        {error && !jd && (
          <div className="mb-4 p-4 bg-red-500/10 rounded-xl border border-red-500/30">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-red-300 font-medium">{error}</p>
            </div>
          </div>
        )}

        {jd ? (
          <div className="mb-4 p-4 bg-purple-card rounded-xl border border-purple-accent/30">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <h3 className="font-bold text-lg text-white">{jd.title}</h3>
                <p className="text-gray-300 font-medium">{jd.company}</p>
              </div>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs font-semibold rounded-full border border-green-500/30">Extracted</span>
            </div>
            <p className="text-sm text-gray-300 mt-2 line-clamp-3">{jd.description.substring(0, 200)}...</p>
          </div>
        ) : (
          <div className="mb-4 p-4 bg-yellow-500/10 rounded-xl border border-yellow-500/30">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-yellow-300 font-medium">
                No job description found. Click "Extract JD" button above or navigate to a job posting page.
              </p>
            </div>
          </div>
        )}

        {!masterCV && (
          <div className="mb-4 p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
            <p className="text-yellow-300">
              Please add your Master CV in the "Master CV" tab before analyzing.
            </p>
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={loading || !jd || !masterCV}
          className="w-full bg-purple-accent text-white px-6 py-3 rounded-xl hover:bg-purple-dark disabled:bg-gray-600 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold text-lg flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Analyzing...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Analyze Resume
            </>
          )}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-500/10 rounded-lg border border-red-500/30">
            <p className="text-red-300">{error}</p>
          </div>
        )}
      </div>

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Analysis Results */}
          <div className="bg-dark-card rounded-2xl border border-dark-border p-6">
            <h3 className="text-xl font-bold mb-4 text-white">Analysis Results</h3>
            
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 font-medium">Match Score</span>
                <span className="text-2xl font-bold text-purple-accent">{analysis.match_score}%</span>
              </div>
              <div className="w-full bg-dark-border rounded-full h-2">
                <div
                  className="bg-purple-accent h-2 rounded-full transition-all"
                  style={{ width: `${analysis.match_score}%` }}
                />
              </div>
            </div>

            {analysis.keyword_gaps.length > 0 && (
              <div className="mb-6">
                <h4 className="font-semibold text-gray-300 mb-2">Missing Keywords</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.keyword_gaps.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {analysis.suggestions.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-300 mb-2">Suggestions</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-300">
                  {analysis.suggestions.map((suggestion, idx) => (
                    <li key={idx}>{suggestion}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Tailored Resume Editor */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold">Tailored Resume</h3>
              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Download PDF
              </button>
            </div>
            <textarea
              value={tailoredResume}
              onChange={(e) => setTailoredResume(e.target.value)}
              className="w-full h-96 p-4 border border-gray-300 rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Tailored resume will appear here..."
            />
          </div>
        </div>
      )}
    </div>
  )
}

