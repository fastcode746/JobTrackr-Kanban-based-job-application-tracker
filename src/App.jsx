import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import { useAuth } from './hooks/useAuth'
import { useFetchApplications } from './hooks/useApplications'
import LoginPage from './components/auth/LoginPage'
import Header from './components/layout/Header'
import StatsBar from './components/layout/StatsBar'
import FilterBar from './components/shared/FilterBar'
import KanbanBoard from './components/board/KanbanBoard'
import ApplicationDrawer from './components/drawer/ApplicationDrawer'
import ApplicationModal from './components/modals/ApplicationModal'
import SocialFAB from './components/shared/SocialFAB'
import LoadingSpinner from './components/shared/LoadingSpinner'
import useAppStore from './store/useAppStore'
import SettingsPage from './pages/SettingsPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import TermsPage from './pages/TermsPage'
import PrivacyPage from './pages/PrivacyPage'

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
})

// Clear all cached data when the user changes so stale data from the
// previous account is never shown to the newly signed-in user.
let previousUserId = null
supabase.auth.onAuthStateChange((event, session) => {
  const currentUserId = session?.user?.id ?? null
  if (event === 'SIGNED_OUT' || (currentUserId && currentUserId !== previousUserId)) {
    queryClient.clear()
    useAppStore.getState().resetStore()
  }
  previousUserId = currentUserId
})

function BoardApp() {
  const { isLoading, isError } = useFetchApplications()
  const applications = useAppStore((s) => s.applications)
  const openDrawer = useAppStore((s) => s.openDrawer)
  const location = useLocation()

  // Open drawer for app navigated to from search on another page
  useEffect(() => {
    const id = location.state?.openAppId
    if (!id || isLoading || applications.length === 0) return
    const app = applications.find((a) => a.id === id)
    if (app) openDrawer(app)
    // Clear the state so refreshing doesn't re-open the drawer
    window.history.replaceState({}, '')
  }, [location.state?.openAppId, applications, isLoading, openDrawer])

  if (isLoading) return (
    <div className="flex-1 flex items-center justify-center py-20">
      <LoadingSpinner size="lg" className="text-teal-600" />
    </div>
  )
  if (isError) return (
    <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
      <p className="text-gray-500 dark:text-gray-400 mb-2">Could not load applications.</p>
      <button onClick={() => queryClient.invalidateQueries({ queryKey: ['applications'] })}
        className="text-sm text-teal-600 hover:underline">Try again</button>
    </div>
  )
  return (
    <>
      <StatsBar />
      <FilterBar />
      <KanbanBoard />
    </>
  )
}

function AppLayout() {
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 flex flex-col">
      <Header />
      <main className="flex flex-col pt-14 flex-1">
        <Routes>
          <Route path="/" element={<BoardApp />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <ApplicationDrawer />
      <ApplicationModal />
      <SocialFAB />
    </div>
  )
}

function AppInner() {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950">
      <LoadingSpinner size="lg" className="text-teal-600" />
    </div>
  )
  return (
    <Routes>
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="*" element={user ? <AppLayout /> : <LoginPage />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppInner />
        <Toaster position="top-right" toastOptions={{ className: 'dark:bg-gray-800 dark:text-white', duration: 3000 }} />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
