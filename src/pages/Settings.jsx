import { useState, useEffect } from 'react'
import { GitBranch, User, Trash2, Download, Upload, ShieldCheck, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { useAuth } from '@/hooks/useAuth.jsx'
import { useTheme } from '@/hooks/useTheme.jsx'
import { useNavigate } from 'react-router-dom'
import { exportToCSV } from '@/utils/helpers'
import { milkAPI, paymentAPI } from '@/utils/api'
import Navbar from '../components/Navbar'

export default function Settings() {
  const { user, updateUser, logout, isAuthenticated } = useAuth()
  const { toggleTheme, theme } = useTheme()
  const navigate = useNavigate()
  const [rateInput, setRateInput] = useState(user?.milkRate?.toString() || '0')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      setRateInput(user.milkRate?.toString() || '0')
    }
  }, [user])

  const handleThemeToggle = () => {
    toggleTheme()
    toast.success(`${theme === 'dark' ? 'Light' : 'Dark'} mode enabled`)
  }

  const handleRateChange = (e) => {
    setRateInput(e.target.value)
  }

  const handleSaveRate = async (e) => {
    e.preventDefault()
    const val = parseFloat(rateInput)
    if (isNaN(val) || val < 0) return toast.error('Enter a valid rate')

    setLoading(true)
    try {
      await updateUser({ milkRate: val })
      toast.success(`Rate updated to ₹${val}/liter`)
    } catch (error) {
      toast.error('Failed to update rate')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    try {
      exportToCSV([...user?.entries || []])
      toast.success('Data exported to CSV')
    } catch (error) {
      toast.error('Export failed')
    }
  }

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const data = JSON.parse(event.target.result)
        if (data.entries) {
          for (const entry of data.entries) {
            try {
              await milkAPI.addEntry({
                date: entry.date,
                liters: entry.liters,
                shift: entry.shift,
                rate: entry.rate
              })
            } catch (err) {
              // skip if fails
            }
          }
        }
        if (data.payments) {
          for (const payment of data.payments) {
            try {
              await paymentAPI.addPayment({
                date: payment.date,
                amount: payment.amount,
                note: payment.note || ''
              })
            } catch (err) {
              // skip if fails
            }
          }
        }
        toast.success('Data imported successfully')
        window.location.reload()
      } catch {
        toast.error('Invalid file format')
      }
    }
    reader.readAsText(file)
  }

  const handleReset = async () => {
    if (!window.confirm('Are you sure? This will delete all your data permanently.')) return
    await logout()
    navigate('/login')
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (!isAuthenticated) {
    return <div className="text-center p-10">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <Navbar/>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Manage your MilkBook preferences</p>
      </motion.div>

      {/* Profile */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <User size={24} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Profile</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
              Full Name
            </label>
            <input
              type="text"
              value={user?.name || ''}
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              disabled
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
              Email
            </label>
            <input
              type="email"
              value={user?.email || ''}
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              disabled
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
              Phone
            </label>
            <input
              type="tel"
              value={user?.phone || ''}
              placeholder="Optional"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
              Address
            </label>
            <input
              type="text"
              value={user?.address || ''}
              placeholder="Optional"
              className="w-full px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </motion.div>

      {/* Milk Rate */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <GitBranch size={24} className="text-emerald-600 dark:text-emerald-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Milk Rate Configuration</h2>
        </div>
        <form onSubmit={handleSaveRate} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
              Rate per Liter (₹)
            </label>
            <div className="flex gap-3">
              <input
                type="number"
                step="0.5"
                value={rateInput}
                onChange={handleRateChange}
                className="flex-1 px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              />
              <button type="submit" disabled={loading} className="px-6 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-emerald-200/50 transition disabled:opacity-70">
                {loading ? '...' : 'Save'}
              </button>
            </div>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Changing the rate will not affect past entries.
          </p>
        </form>
      </motion.div>

      {/* Appearance */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck size={24} className="text-indigo-600 dark:text-indigo-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Appearance</h2>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-slate-400" />
            <div>
              <div className="text-sm font-medium text-slate-800 dark:text-white">Dark Mode</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Switch between light and dark theme</div>
            </div>
          </div>
          <button
            onClick={handleThemeToggle}
            className="relative w-12 h-6 rounded-full bg-slate-200 dark:bg-slate-600 transition-colors focus:outline-none"
            aria-pressed={theme === 'dark'}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${theme === 'dark' ? 'translate-x-6' : 'translate-x-1'}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </motion.div>

      {/* Data Management */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <ShieldCheck size={24} className="text-purple-600 dark:text-purple-400" />
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Data Management</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={handleExport}
            className="flex items-center gap-3 px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600 transition"
          >
            <Download size={20} />
            <span className="text-sm font-medium">Export Data</span>
          </button>
          <div className="relative group">
            <label className="flex items-center gap-3 px-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600 transition cursor-pointer">
              <Upload size={20} />
              <span className="text-sm font-medium">Import Data</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </label>
          </div>
          <button
            onClick={handleReset}
            className="flex items-center gap-3 px-5 py-4 rounded-2xl border border-rose-200 dark:border-rose-900/30 bg-rose-50 dark:bg-rose-900/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/20 transition"
          >
            <Trash2 size={20} />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
        <p className="mt-4 text-xs text-slate-400 dark:text-slate-500">
          Your data is stored in MongoDB Atlas cloud. Export regularly to keep backups.
        </p>
      </motion.div>

      {/* Info */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8"
      >
        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">About MilkBook</h3>
        <div className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
          <p><span className="font-bold text-slate-800 dark:text-white">Version:</span> 2.0.0</p>
          <p><span className="font-bold text-slate-800 dark:text-white">User:</span> {user?.name}</p>
          <p><span className="font-bold text-slate-800 dark:text-white">Email:</span> {user?.email}</p>
          <p><span className="font-bold text-slate-800 dark:text-white">Storage:</span> MongoDB Atlas Cloud</p>
        </div>
      </motion.div>
    </div>
  )
}
