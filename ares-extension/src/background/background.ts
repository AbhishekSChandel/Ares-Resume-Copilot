// Background service worker for Chrome Extension

interface Message {
  action: string
  data?: any
  tabId?: number
}

// Handle openPopup message from floating button
// Note: openPopup() only works in response to user action, so we can't call it from a message handler
// The floating button will show a notification instead

// Handle messages from content script, popup, and other parts
chrome.runtime.onMessage.addListener((message: Message, _sender: chrome.runtime.MessageSender, sendResponse: (response?: any) => void) => {
  if (message.action === 'openPopup') {
    // Already handled above, but keep for compatibility
    return false
  }
  if (message.action === 'getJD') {
    chrome.storage.local.get(['currentJD'], (result: { currentJD?: any }) => {
      sendResponse({ success: true, data: result.currentJD })
    })
    return true // Keep channel open
  }

  if (message.action === 'saveMasterCV') {
    chrome.storage.local.set({ masterCV: message.data }, () => {
      sendResponse({ success: true })
    })
    return true
  }

  if (message.action === 'getMasterCV') {
    chrome.storage.local.get(['masterCV'], (result: { masterCV?: string }) => {
      sendResponse({ success: true, data: result.masterCV || '' })
    })
    return true
  }

  if (message.action === 'callAPI') {
    // Forward API call to backend
    callBackendAPI(message.data)
      .then((response) => {
        sendResponse({ success: true, data: response })
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message })
      })
    return true
  }
})

// API call helper
async function callBackendAPI(payload: any): Promise<any> {
  // Try localhost first, then fallback to placeholder
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
  
  console.log('[Ares] Calling backend API:', backendUrl)
  
  // Get auth token if available
  const authToken = await new Promise<string | null>((resolve) => {
    chrome.storage.local.get(['authToken'], (result: { authToken?: string }) => {
      resolve(result.authToken || null)
    })
  })
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  }
  
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`
  }
  
  const response = await fetch(`${backendUrl}/api/analyze`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: response.statusText }))
    throw new Error(error.detail || `API call failed: ${response.statusText}`)
  }

  return response.json()
}

// Initialize
console.log('Ares Resume Co-pilot background service worker loaded')

