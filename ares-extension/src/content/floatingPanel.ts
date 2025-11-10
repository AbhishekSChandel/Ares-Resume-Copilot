// Floating side panel for Chrome extension
// This creates a persistent button on web pages that opens the extension UI

let floatingButton: HTMLDivElement | null = null

function createFloatingButton() {
  // Remove existing button if any
  if (floatingButton) {
    floatingButton.remove()
  }

  // Create floating button
  floatingButton = document.createElement('div')
  floatingButton.id = 'ares-floating-button'
  floatingButton.innerHTML = `
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
  `
  floatingButton.style.cssText = `
    position: fixed;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    z-index: 999999;
    transition: all 0.3s ease;
    color: white;
  `

  floatingButton.addEventListener('mouseenter', () => {
    if (floatingButton) {
      floatingButton.style.transform = 'translateY(-50%) scale(1.1)'
      floatingButton.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.6)'
    }
  })

  floatingButton.addEventListener('mouseleave', () => {
    if (floatingButton) {
      floatingButton.style.transform = 'translateY(-50%) scale(1)'
      floatingButton.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)'
    }
  })

  floatingButton.addEventListener('click', () => {
    // Open extension popup by clicking the extension icon programmatically
    // Since we can't directly open popup, we'll show a notification or highlight
    chrome.runtime.sendMessage({ action: 'openPopup' }, () => {
      // Fallback: show a message
      if (chrome.runtime.lastError) {
        // Create a temporary notification
        const notification = document.createElement('div')
        notification.textContent = 'Click the extension icon in the toolbar to open Ares Resume Co-pilot'
        notification.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 16px 24px;
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
          z-index: 9999999;
          font-weight: 500;
          max-width: 300px;
        `
        document.body.appendChild(notification)
        setTimeout(() => notification.remove(), 4000)
      }
    })
  })

  document.body.appendChild(floatingButton)
}

function removeFloatingButton() {
  if (floatingButton) {
    floatingButton.remove()
    floatingButton = null
  }
}

// Initialize floating button when content script loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createFloatingButton)
} else {
  createFloatingButton()
}

// Clean up on page unload
window.addEventListener('beforeunload', removeFloatingButton)

// Listen for messages to show/hide button
chrome.runtime.onMessage.addListener((message: { action?: string }) => {
  if (message.action === 'showFloatingButton') {
    createFloatingButton()
  } else if (message.action === 'hideFloatingButton') {
    removeFloatingButton()
  }
})

export {}

