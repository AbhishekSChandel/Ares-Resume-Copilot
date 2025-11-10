import { useState } from 'react'
import { AuthProvider, useAuth } from '../components/AuthContext'
import Sidebar from '../components/Sidebar'
import MasterCVManager from '../components/MasterCVManager'

function AppContent() {
  const { loading } = useAuth()
  const [activeTab, setActiveTab] = useState<'sidebar' | 'cv'>('sidebar')

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-dark-bg">
        <div className="text-lg text-white">Loading...</div>
      </div>
    )
  }

  return (
    <div className="w-full min-h-screen bg-dark-bg">
      <nav className="bg-dark-card border-b border-dark-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-purple-accent rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">
                Ares Resume Co-pilot
              </h1>
            </div>
            <div className="flex space-x-1 bg-dark-border p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('sidebar')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'sidebar'
                    ? 'bg-purple-accent text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Analyzer
              </button>
              <button
                onClick={() => setActiveTab('cv')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'cv'
                    ? 'bg-purple-accent text-white shadow-sm'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Master CV
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'sidebar' && <Sidebar />}
        {activeTab === 'cv' && <MasterCVManager />}
      </main>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App

