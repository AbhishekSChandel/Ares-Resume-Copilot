/// <reference types="chrome-types" />

declare global {
  interface Window {
    chrome?: typeof chrome
  }
  
  const chrome: typeof chrome
}

export {}
