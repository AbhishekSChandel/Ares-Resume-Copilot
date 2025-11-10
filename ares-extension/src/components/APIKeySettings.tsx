import { useState, useEffect } from 'react'
import type { APIKeySettings, ModelProvider } from '../types'

export default function APIKeySettings() {
  const [settings, setSettings] = useState<APIKeySettings>({
    provider: 'free',
    useFreeModel: true,
  })
  const [apiKey, setApiKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (typeof chrome === 'undefined' || !chrome.storage) return

    // Load settings from storage
    chrome.storage.local.get(['apiSettings'], (result: { apiSettings?: any }) => {
      if (result.apiSettings) {
        setSettings(result.apiSettings)
        if (result.apiSettings.apiKey) {
          setApiKey(result.apiSettings.apiKey)
        }
      }
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage(null)

    try {
      const newSettings: APIKeySettings = {
        provider: settings.provider,
        useFreeModel: settings.useFreeModel,
        apiKey: settings.useFreeModel ? undefined : apiKey,
      }

      if (typeof chrome !== 'undefined' && chrome.storage) {
        await new Promise<void>((resolve) => {
          chrome.storage.local.set({ apiSettings: newSettings }, resolve)
        })
      }
      setMessage({ type: 'success', text: 'Settings saved successfully!' })
    } catch (error) {
      console.error('Error saving settings:', error)
      setMessage({ type: 'error', text: 'Failed to save settings' })
    } finally {
      setSaving(false)
    }
  }

  const handleProviderChange = (provider: ModelProvider) => {
    setSettings({
      ...settings,
      provider,
      useFreeModel: provider === 'free',
    })
  }

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="bg-dark-card rounded-2xl border border-dark-border p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-purple-accent rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-white">API Key Settings</h2>
            <p className="text-gray-400 text-sm">Configure your AI model provider</p>
          </div>
        </div>
        <p className="text-gray-300 mb-6">
          Configure your AI model provider. You can use your own API keys or use the free model.
        </p>

        <div className="space-y-6">
          {/* Provider Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              AI Model Provider
            </label>
            <div className="space-y-3">
              <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                settings.provider === 'free' 
                  ? 'border-purple-accent bg-purple-card' 
                  : 'border-dark-border hover:border-purple-accent/50 bg-dark-bg'
              }`}>
                <input
                  type="radio"
                  name="provider"
                  value="free"
                  checked={settings.provider === 'free'}
                  onChange={() => handleProviderChange('free')}
                  className="mr-4 w-5 h-5 text-purple-accent"
                />
                <div className="flex-1">
                  <div className="font-semibold text-white">Free Model (Hugging Face / Gemini Free Tier)</div>
                  <div className="text-sm text-gray-400 mt-1">No API key required, rate limited</div>
                </div>
              </label>

              <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                settings.provider === 'openai' 
                  ? 'border-purple-accent bg-purple-card' 
                  : 'border-dark-border hover:border-purple-accent/50 bg-dark-bg'
              }`}>
                <input
                  type="radio"
                  name="provider"
                  value="openai"
                  checked={settings.provider === 'openai'}
                  onChange={() => handleProviderChange('openai')}
                  className="mr-4 w-5 h-5 text-purple-accent"
                />
                <div className="flex-1">
                  <div className="font-semibold text-white">OpenAI (GPT-4 / GPT-3.5)</div>
                  <div className="text-sm text-gray-400 mt-1">Requires OpenAI API key</div>
                </div>
              </label>

              <label className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                settings.provider === 'gemini' 
                  ? 'border-purple-accent bg-purple-card' 
                  : 'border-dark-border hover:border-purple-accent/50 bg-dark-bg'
              }`}>
                <input
                  type="radio"
                  name="provider"
                  value="gemini"
                  checked={settings.provider === 'gemini'}
                  onChange={() => handleProviderChange('gemini')}
                  className="mr-4 w-5 h-5 text-purple-accent"
                />
                <div className="flex-1">
                  <div className="font-semibold text-white">Google Gemini (Gemini 2.0 / 1.5 Pro)</div>
                  <div className="text-sm text-gray-400 mt-1">Requires Google Gemini API key</div>
                </div>
              </label>
            </div>
          </div>

          {/* API Key Input */}
          {!settings.useFreeModel && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                API Key
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={`Enter your ${settings.provider === 'openai' ? 'OpenAI' : 'Gemini'} API key`}
                className="w-full px-4 py-3 border-2 border-dark-border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-accent focus:border-transparent transition-all bg-dark-bg text-white placeholder-gray-500"
              />
              <p className="mt-2 text-sm text-gray-400">
                Your API key is stored locally and never shared with our servers.
              </p>
            </div>
          )}

          {message && (
            <div
              className={`p-4 rounded-xl border-2 ${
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

          <button
            onClick={handleSave}
            disabled={saving || (!settings.useFreeModel && !apiKey)}
            className="w-full px-6 py-3 bg-purple-accent text-white rounded-xl hover:bg-purple-dark disabled:bg-gray-600 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold flex items-center justify-center gap-2"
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
                Save Settings
              </>
            )}
          </button>
        </div>

        <div className="mt-8 p-6 bg-yellow-500/10 rounded-xl border border-yellow-500/30">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <h4 className="font-bold text-yellow-300">Security Note:</h4>
          </div>
          <p className="text-sm text-yellow-200">
            API keys are stored locally in your browser and are only sent to the AI provider's API.
            We never store or have access to your API keys. Make sure to keep your API keys secure.
          </p>
        </div>
      </div>
    </div>
  )
}

