import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from '@/hooks/useAuth.jsx'
import { ThemeProvider } from '@/hooks/useTheme.jsx'
import Navbar from '@/components/Navbar.jsx'
import Dashboard from '@/pages/Dashboard.jsx'
import QuickPayment from '@/pages/QuickPayment.jsx'
import History from '@/pages/History.jsx'
import Settings from '@/pages/Settings.jsx'
import Login from '@/pages/Login.jsx'
import Signup from '@/pages/Signup.jsx'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin text-4xl text-emerald-500">⟳</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin text-4xl text-emerald-500">⟳</div>
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return children
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50 to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-800 text-slate-900 dark:text-white transition-colors duration-300">
           

            <main className="max-w-6xl mx-auto px-6 py-8 min-h-[calc(100vh-140px)]">
              <Toaster
                position="top-right"
                toastOptions={{
                  className: 'bg-slate-900 dark:bg-slate-800 text-white border border-white/10 dark:border-slate-700/50',
                  style: { background: '#333', color: '#fff' }
                }}
              />

              <Routes>
                {/* Auth Routes */}
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />

                {/* Protected Routes */}
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/payment" element={<ProtectedRoute><QuickPayment /></ProtectedRoute>} />
                <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
