import { useState, useEffect, useRef } from 'react'

export default function MasterCVManager() {
  const [masterCV, setMasterCV] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return

    // Load master CV from storage
    setLoading(true)
    chrome.storage.local.get(['masterCV'], (result: { masterCV?: string }) => {
      if (result.masterCV) {
        setMasterCV(result.masterCV)
      }
      setLoading(false)
    })

    // Cleanup on unmount
    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
    }
  }, [])

  // Auto-save when masterCV changes (debounced)
  useEffect(() => {
    if (masterCV && masterCV.trim().length > 0) {
      // Clear existing timeout
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
      
      // Set new timeout to auto-save after 2 seconds of no changes
      autoSaveTimeoutRef.current = setTimeout(() => {
        saveToStorage(masterCV)
      }, 2000)
    }

    return () => {
      if (autoSaveTimeoutRef.current) {
        clearTimeout(autoSaveTimeoutRef.current)
      }
    }
  }, [masterCV])

  const saveToStorage = async (content: string) => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await new Promise<void>((resolve) => {
          chrome.storage.local.set({ masterCV: content }, resolve)
        })
        console.log('[Ares] Master CV auto-saved')
      }
    } catch (error) {
      console.error('[Ares] Error auto-saving CV:', error)
    }
  }

  // TODO: Re-enable when authentication is enabled
  // const loadFromFirestore = async () => {
  //   if (!user?.uid) return
  //
  //   setLoading(true)
  //   try {
  //     const backendUrl = import.meta.env.VITE_BACKEND_URL || 'https://your-api-url.execute-api.us-east-1.amazonaws.com/prod'
  //     const response = await fetch(`${backendUrl}/api/cv/${user.uid}`, {
  //       method: 'GET',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //     })
  //
  //     if (response.ok) {
  //       const data = await response.json()
  //         if (data.master_cv) {
  //         setMasterCV(data.master_cv)
  //         // Sync to local storage
  //         if (typeof chrome !== 'undefined' && chrome.storage) {
  //           chrome.storage.local.set({ masterCV: data.master_cv })
  //         }
  //       }
  //     }
  //   } catch (error) {
  //     console.error('Error loading from Firestore:', error)
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      // Save to local storage only (authentication disabled)
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await new Promise<void>((resolve) => {
          chrome.storage.local.set({ masterCV }, resolve)
        })
        setMessage({ type: 'success', text: 'Master CV saved locally!' })
      } else {
        throw new Error('Chrome storage not available')
      }

      // TODO: Re-enable Firestore sync when authentication is enabled
      // const backendUrl = import.meta.env.VITE_BACKEND_URL || 'https://your-api-url.execute-api.us-east-1.amazonaws.com/prod'
      // const response = await fetch(`${backendUrl}/api/save-cv`, {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //   },
      //   body: JSON.stringify({
      //     user_id: user.uid,
      //     master_cv: masterCV,
      //   }),
      // })
    } catch (error) {
      console.error('Error saving CV:', error)
      setMessage({ type: 'error', text: 'Failed to save CV. Please try again.' })
    } finally {
      setSaving(false)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    setMessage(null)

    try {
      const fileName = file.name.toLowerCase()
      const fileExtension = fileName.split('.').pop()

      if (fileExtension === 'txt') {
        // Handle text files
        const reader = new FileReader()
        reader.onload = (e) => {
          const text = e.target?.result as string
          setMasterCV(text)
          setMessage({ type: 'success', text: 'Text file loaded successfully!' })
          setLoading(false)
        }
        reader.onerror = () => {
          setMessage({ type: 'error', text: 'Failed to read text file' })
          setLoading(false)
        }
        reader.readAsText(file)
      } else if (fileExtension === 'pdf') {
        // Handle PDF files - extract text using browser's built-in PDF.js
        try {
          // Use FileReader to get ArrayBuffer
          const arrayBuffer = await file.arrayBuffer()
          
          // Try to use PDF.js if available, otherwise show error
          // For now, we'll use a simple approach: show a message that PDF text extraction is limited
          // In production, you'd want to use pdfjs-dist library
          setMessage({ 
            type: 'error', 
            text: 'PDF text extraction is limited. Please convert your PDF to TXT format or paste the text directly into the text area below.' 
          })
          setLoading(false)
          
          // Alternative: Try to extract using a simple method (limited)
          // This is a fallback - for better results, install pdfjs-dist
          const text = await extractTextFromPDF(arrayBuffer)
          if (text && text.length > 50) {
            setMasterCV(text)
            setMessage({ type: 'success', text: 'PDF loaded (text extraction may be incomplete)' })
          }
        } catch (error) {
          console.error('[Ares] PDF extraction error:', error)
          setMessage({ 
            type: 'error', 
            text: 'Could not extract text from PDF. Please convert to TXT or paste text manually.' 
          })
          setLoading(false)
        }
      } else {
        setMessage({ 
          type: 'error', 
          text: `Unsupported file type: ${fileExtension}. Please use TXT or PDF files.` 
        })
        setLoading(false)
      }
    } catch (error) {
      console.error('[Ares] File upload error:', error)
      setMessage({ type: 'error', text: 'Failed to process file. Please try again.' })
      setLoading(false)
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Simple PDF text extraction (limited - for better results, use pdfjs-dist)
  const extractTextFromPDF = async (_arrayBuffer: ArrayBuffer): Promise<string> => {
    try {
      // This is a basic attempt - for production, install pdfjs-dist:
      // npm install pdfjs-dist
      // Then import and use it properly
      
      // For now, return empty string and show message to user
      return ''
    } catch (error) {
      console.error('[Ares] PDF extraction failed:', error)
      return ''
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="bg-dark-card rounded-2xl border border-dark-border p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-purple-accent rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">Master CV Manager</h2>
            <p className="text-gray-400 text-sm">Your comprehensive resume base</p>
          </div>
        </div>
        <p className="text-gray-300 mb-6">
          Upload or edit your master resume here. This will be used as the base for tailoring to job descriptions. Changes are auto-saved.
        </p>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-300 mb-3">
            Upload CV File (TXT recommended, PDF limited support)
          </label>
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.pdf"
              onChange={handleFileUpload}
              disabled={loading}
              className="block w-full text-sm text-gray-400 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-purple-accent file:text-white hover:file:bg-purple-dark file:cursor-pointer file:transition-all file:shadow-md hover:file:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="mt-2 text-xs text-gray-400">
              Note: For best results, use TXT format. PDF text extraction is limited - consider copying text from PDF and pasting below.
            </p>
          </div>
        </div>

        {loading && (
          <div className="mb-4 p-4 bg-purple-card/50 rounded-xl border border-purple-accent/30">
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-purple-accent" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-gray-300">Processing file...</span>
            </div>
          </div>
        )}

        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-semibold text-gray-300">
              Master CV Content
            </label>
            {masterCV && masterCV.trim().length > 0 && (
              <span className="text-xs text-gray-400">Auto-saved</span>
            )}
          </div>
          <textarea
            value={masterCV}
            onChange={(e) => setMasterCV(e.target.value)}
            className="w-full h-96 p-4 border-2 border-dark-border rounded-xl font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-purple-accent focus:border-transparent transition-all bg-dark-bg text-white placeholder-gray-500"
            placeholder="Paste or type your master resume here... Changes are automatically saved."
          />
        </div>

        {message && (
          <div
            className={`mb-6 p-4 rounded-xl border-2 ${
              message.type === 'success' 
                ? 'bg-green-500/10 text-green-300 border-green-500/30' 
                : 'bg-red-500/10 text-red-300 border-red-500/30'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="font-medium">{message.text}</span>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-8 py-3 bg-purple-accent text-white rounded-xl hover:bg-purple-dark disabled:bg-gray-600 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold flex items-center gap-2"
          >
            {saving ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Master CV
              </>
            )}
          </button>
        </div>

        <div className="mt-8 p-6 bg-purple-card/50 rounded-xl border border-purple-accent/30">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-purple-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h4 className="font-bold text-white">Tips:</h4>
          </div>
          <ul className="list-none text-sm text-gray-300 space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-purple-accent mt-1">•</span>
              <span>Keep your master CV comprehensive with all your skills and experiences</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-accent mt-1">•</span>
              <span>The AI will tailor this CV to match specific job descriptions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-accent mt-1">•</span>
              <span>Your CV is automatically saved and stored locally in your browser</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-purple-accent mt-1">•</span>
              <span>For PDF files, consider copying the text and pasting it directly for best results</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

