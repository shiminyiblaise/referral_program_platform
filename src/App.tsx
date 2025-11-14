import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { LandingPage } from './pages/LandingPage'
import { Dashboard } from './pages/Dashboard'
import { Programs } from './pages/Programs'
import { CreateProgram } from './pages/CreateProgram'
import { ProgramDetails } from './pages/ProgramDetails'
import { DashboardSidebar } from './components/layout/DashboardSidebar'
import { DashboardHeader } from './components/layout/DashboardHeader'
import { blink } from './lib/blink'

function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <DashboardSidebar />
      <div className="flex-1 h-screen flex flex-col">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto bg-muted/30">
          {children}
        </main>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      setLoading(false)
    })
    return unsubscribe
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    blink.auth.login()
    return null
  }

  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard/programs" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Programs />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard/programs/new" element={
          <ProtectedRoute>
            <DashboardLayout>
              <CreateProgram />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        
        <Route path="/dashboard/programs/:id" element={
          <ProtectedRoute>
            <DashboardLayout>
              <ProgramDetails />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/dashboard/referrals" element={
          <ProtectedRoute>
            <DashboardLayout>
              <div className="p-6">
                <h1 className="text-3xl font-serif font-bold">All Referrals</h1>
                <p className="text-muted-foreground mt-2">Coming soon...</p>
              </div>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/dashboard/rewards" element={
          <ProtectedRoute>
            <DashboardLayout>
              <div className="p-6">
                <h1 className="text-3xl font-serif font-bold">Rewards</h1>
                <p className="text-muted-foreground mt-2">Coming soon...</p>
              </div>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/dashboard/subscription" element={
          <ProtectedRoute>
            <DashboardLayout>
              <div className="p-6">
                <h1 className="text-3xl font-serif font-bold">Subscription</h1>
                <p className="text-muted-foreground mt-2">Coming soon...</p>
              </div>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="/dashboard/settings" element={
          <ProtectedRoute>
            <DashboardLayout>
              <div className="p-6">
                <h1 className="text-3xl font-serif font-bold">Settings</h1>
                <p className="text-muted-foreground mt-2">Coming soon...</p>
              </div>
            </DashboardLayout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
