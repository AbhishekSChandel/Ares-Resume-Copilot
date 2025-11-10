// Content script for extracting job descriptions from job boards
// Import floating panel
import './floatingPanel'

interface JobDescription {
  title: string
  company: string
  description: string
  url: string
}

function extractLinkedInJD(): JobDescription | null {
  try {
    console.log('[Ares] Attempting LinkedIn JD extraction...')
    
    // Check if we're on a job posting page (URL pattern)
    const url = window.location.href
    if (!url.includes('/jobs/view/') && !url.includes('/jobs/collections/')) {
      console.log('[Ares] Not on a LinkedIn job posting page')
      return null
    }
    
    // Multiple selector attempts for LinkedIn (they change frequently)
    const titleSelectors = [
      '.job-details-jobs-unified-top-card__job-title',
      'h1.job-details-jobs-unified-top-card__job-title',
      '.jobs-details-top-card__job-title h1',
      'h1[class*="job-title"]',
      'h1.jobs-details-top-card__job-title',
      'h1[data-test-id="job-title"]',
      'h1'
    ]
    
    const companySelectors = [
      '.job-details-jobs-unified-top-card__company-name a',
      '.job-details-jobs-unified-top-card__primary-description-without-tagline a',
      '.jobs-details-top-card__company-name a',
      'a[class*="company"]',
      '.jobs-details-top-card__company-name',
      '[data-test-id="job-company"]'
    ]
    
    const descriptionSelectors = [
      '.description__text',
      '.show-more-less-html__markup',
      '.jobs-description__text',
      '.jobs-description-content__text',
      '[data-test-id="job-description"]',
      '#job-details',
      '.jobs-box__html-content',
      '.jobs-description-content__text',
      '.jobs-box__html-content',
      'div[class*="description"]',
      'section[class*="description"]'
    ]

    // Try to find title
    let titleElement: Element | null = null
    for (const selector of titleSelectors) {
      titleElement = document.querySelector(selector)
      if (titleElement) {
        console.log('[Ares] Found title with selector:', selector)
        break
      }
    }

    // Try to find company
    let companyElement: Element | null = null
    for (const selector of companySelectors) {
      companyElement = document.querySelector(selector)
      if (companyElement) {
        console.log('[Ares] Found company with selector:', selector)
        break
      }
    }

    // Try to find description (most important) - try multiple approaches
    let descriptionElement: Element | null = null
    for (const selector of descriptionSelectors) {
      descriptionElement = document.querySelector(selector)
      if (descriptionElement) {
        console.log('[Ares] Found description with selector:', selector)
        break
      }
    }

    // If still not found, try to find by text content patterns
    if (!descriptionElement) {
      const allDivs = document.querySelectorAll('div, section, article')
      for (const div of Array.from(allDivs)) {
        const text = div.textContent || ''
        if (text.length > 500 && (
          text.toLowerCase().includes('responsibilities') ||
          text.toLowerCase().includes('requirements') ||
          text.toLowerCase().includes('qualifications') ||
          text.toLowerCase().includes('job description')
        )) {
          descriptionElement = div
          console.log('[Ares] Found description by content pattern')
          break
        }
      }
    }

    if (!descriptionElement) {
      console.warn('[Ares] LinkedIn JD: Description element not found. Available elements:', {
        title: titleElement?.textContent?.substring(0, 50) || 'Not found',
        company: companyElement?.textContent?.substring(0, 50) || 'Not found',
        url: window.location.href,
        pageTitle: document.title
      })
      return null
    }

    const title = titleElement?.textContent?.trim() || 'Unknown Title'
    const company = companyElement?.textContent?.trim() || 'Unknown Company'
    // Get text content, fallback to innerHTML if needed
    let description = descriptionElement.textContent?.trim() || ''
    if (!description || description.length < 50) {
      description = descriptionElement.innerHTML || ''
      // Clean HTML tags if needed
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = description
      description = tempDiv.textContent?.trim() || description
    }

    if (!description || description.length < 50) {
      console.warn('[Ares] LinkedIn JD: Description too short or empty')
      return null
    }

    console.log('[Ares] LinkedIn JD extracted successfully:', { 
      title, 
      company, 
      descriptionLength: description.length 
    })

    return { title, company, description, url }
  } catch (error) {
    console.error('[Ares] Error extracting LinkedIn JD:', error)
    return null
  }
}

function extractNaukriJD(): JobDescription | null {
  try {
    console.log('[Ares] Attempting Naukri JD extraction...')
    
    // Check if we're on a job posting page
    const url = window.location.href
    if (!url.includes('/job-details/') && !url.includes('/viewjob/')) {
      console.log('[Ares] Not on a Naukri job posting page')
      return null
    }
    
    // Multiple selector attempts for Naukri
    const titleSelectors = [
      '.jd-header-title',
      'h1[itemprop="title"]',
      'h1.jd-header-title',
      'h1[class*="title"]',
      'h1'
    ]
    
    const companySelectors = [
      '.jd-header-comp-name',
      '[itemprop="hiringOrganization"]',
      '.jd-header-comp-name a',
      'a[class*="comp-name"]',
      '.comp-name'
    ]
    
    const descriptionSelectors = [
      '#jd-description',
      '.jd-desc',
      '[itemprop="description"]',
      '.jd-desc-text',
      '.job-description',
      '[class*="jd-desc"]',
      '[class*="description"]'
    ]

    // Try to find title
    let titleElement: Element | null = null
    for (const selector of titleSelectors) {
      titleElement = document.querySelector(selector)
      if (titleElement) {
        console.log('[Ares] Found Naukri title with selector:', selector)
        break
      }
    }

    // Try to find company
    let companyElement: Element | null = null
    for (const selector of companySelectors) {
      companyElement = document.querySelector(selector)
      if (companyElement) {
        console.log('[Ares] Found Naukri company with selector:', selector)
        break
      }
    }

    // Try to find description
    let descriptionElement: Element | null = null
    for (const selector of descriptionSelectors) {
      descriptionElement = document.querySelector(selector)
      if (descriptionElement) {
        console.log('[Ares] Found Naukri description with selector:', selector)
        break
      }
    }

    if (!descriptionElement) {
      console.warn('[Ares] Naukri JD: Description element not found')
      return null
    }

    const title = titleElement?.textContent?.trim() || 'Unknown Title'
    const company = companyElement?.textContent?.trim() || 'Unknown Company'
    let description = descriptionElement.textContent?.trim() || ''
    if (!description || description.length < 50) {
      description = descriptionElement.innerHTML || ''
      const tempDiv = document.createElement('div')
      tempDiv.innerHTML = description
      description = tempDiv.textContent?.trim() || description
    }

    if (!description || description.length < 50) {
      console.warn('[Ares] Naukri JD: Description too short or empty')
      return null
    }

    console.log('[Ares] Naukri JD extracted successfully:', { 
      title, 
      company, 
      descriptionLength: description.length 
    })

    return { title, company, description, url }
  } catch (error) {
    console.error('[Ares] Error extracting Naukri JD:', error)
    return null
  }
}

function extractGenericJD(): JobDescription | null {
  try {
    // Generic fallback: look for common patterns
    const titleElement = document.querySelector('h1, .job-title, [class*="title"], [class*="Title"]')
    const companyElement = document.querySelector('[class*="company"], [class*="Company"], [class*="employer"]')
    
    // Try to find main content area
    const mainContent = document.querySelector('main, article, [role="main"], .content, [class*="description"], [class*="Description"]')
    
    if (!mainContent) {
      return null
    }

    const title = titleElement?.textContent?.trim() || 'Unknown Title'
    const company = companyElement?.textContent?.trim() || 'Unknown Company'
    const description = mainContent.textContent?.trim() || mainContent.innerHTML || ''
    const url = window.location.href

    return { title, company, description, url }
  } catch (error) {
    console.error('[Ares] Error extracting generic JD:', error)
    return null
  }
}

function extractJobDescription(): JobDescription | null {
  const hostname = window.location.hostname.toLowerCase()
  console.log('[Ares] Extracting JD from:', hostname)

  if (hostname.includes('linkedin.com')) {
    return extractLinkedInJD()
  } else if (hostname.includes('naukri.com')) {
    return extractNaukriJD()
  } else {
    // Try generic extraction
    return extractGenericJD()
  }
}

// Listen for messages from popup/background
chrome.runtime.onMessage.addListener((
  request: { action?: string },
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: { success: boolean; data?: JobDescription | null; error?: string }) => void
) => {
  console.log('[Ares] Content script received message:', request.action)
  
  if (request.action === 'extractJD') {
    try {
      const jd = extractJobDescription()
      const response: { success: boolean; data?: JobDescription | null; error?: string } = { 
        success: !!jd, 
        data: jd 
      }
      if (!jd) {
        response.error = 'Could not extract job description from this page. Make sure you are on a job posting page.'
      }
      console.log('[Ares] Sending JD extraction response:', response)
      sendResponse(response)
      return true // Keep channel open for async response
    } catch (error) {
      console.error('[Ares] Error in extractJD handler:', error)
      sendResponse({ 
        success: false, 
        data: null, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      })
      return true
    }
  }
  return false
})

console.log('[Ares] Content script loaded on:', window.location.href)

