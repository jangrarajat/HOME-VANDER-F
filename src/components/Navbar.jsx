import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Milk, CreditCard, History, Settings, Moon, Sun, Menu, X, LogOut, User as UserIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '@/hooks/useTheme.jsx'
import { useAuth } from '@/hooks/useAuth.jsx'

const NAV_ITEMS = [
  { key: '/', label: 'Dashboard', icon: Milk },
  { key: '/payment', label: 'Quick Payment', icon: CreditCard },
  { key: '/history', label: 'History', icon: History },
  { key: '/settings', label: 'Settings', icon: Settings }
]

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { toggleTheme, theme } = useTheme()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-white/50 dark:border-slate-800/50">
      <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-200/50">
            <Milk size={24} />
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">MilkBook</span>
            <div className="text-[10px] text-emerald-500 dark:text-emerald-400 font-medium mt-0.5">
              Milk Expense Tracker
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex gap-1 overflow-hidden bg-slate-100/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl px-1 border border-white/50 dark:border-slate-700/50">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = location.pathname === item.key || (item.key !== '/' && location.pathname.startsWith(item.key))
            return (
              <Link
                key={item.key}
                to={item.key}
                className={`px-5 py-2.5 text-sm font-medium transition-all rounded-xl flex items-center gap-2 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white/50 dark:hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon size={18} /> {item.label}
              </Link>
            )
          })}
        </div>

        {/* Right controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                <UserIcon size={18} />
                <span className="hidden md:inline text-sm font-medium text-slate-800 dark:text-slate-200">{user.name}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </button>

              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-white/50 dark:border-slate-700/50 py-2 z-50"
                >
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 mb-2">
                    <div className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition"
                  >
                    <LogOut size={18} /> Sign Out
                  </button>
                </motion.div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all font-medium text-sm"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-emerald-200/50 transition"
              >
                Sign Up
              </Link>
            </>
          )}

          <button
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="md:hidden p-2.5 rounded-lg text-slate-600 dark:text-slate-400"
            aria-label="Menu"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="md:hidden bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-white/50 dark:border-slate-800/50"
        >
          <div className="px-6 py-4 flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.key || (item.key !== '/' && location.pathname.startsWith(item.key))
              return (
                <Link
                  key={item.key}
                  to={item.key}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-5 py-3 text-sm font-medium transition-all rounded-xl flex items-center gap-3 ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={18} /> {item.label}
                </Link>
              )
            })}

            {user ? (
              <>
                <div className="pt-4 pb-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3 px-5 py-3">
                    <UserIcon size={18} className="text-slate-400" />
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-white">{user.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{user.email}</div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-3 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/10 rounded-xl transition"
                >
                  <LogOut size={18} /> Sign Out
                </button>
                <button
                  onClick={toggleTheme}
                  className="w-full flex items-center gap-3 px-5 py-3 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                  <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="px-5 py-3 text-sm font-medium rounded-xl flex items-center gap-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                  <UserIcon size={18} className="mr-2" /> Sign In
                </Link>
                <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="px-5 py-3 text-sm font-bold text-white bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl shadow-lg transition">
                  <UserIcon size={18} className="mr-2" /> Sign Up
                </Link>
              </>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  )
}
