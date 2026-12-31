import { useState, useEffect } from 'react'
import { Search, Download, Trash2, Clock2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { milkAPI } from '@/utils/api'
import { exportToCSV, getShiftLabel, getShiftColor, getShiftIcon, formatDateShort } from '@/utils/helpers'
import Navbar from '../components/Navbar'

export default function History() {
  const [entries, setEntries] = useState([])
  const [search, setSearch] = useState('')
  const [shiftFilter, setShiftFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEntries()
  }, [])

  const fetchEntries = async () => {
    try {
      const response = await milkAPI.getEntries()
      setEntries(response.data.data || [])
    } catch (error) {
      toast.error('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  const filteredEntries = entries
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter(entry => {
      const matchesSearch = entry.date.toLowerCase().includes(search.toLowerCase())
      const matchesShift = shiftFilter === 'all' || entry.shift === shiftFilter
      return matchesSearch && matchesShift
    })

  const handleDelete = async (id) => {
    if (!window.confirm('Do you want to delete this entry?')) return
    try {
      await milkAPI.deleteEntry(id)
      setEntries(prev => prev.filter(e => e._id !== id))
      toast.success('Entry deleted')
    } catch (error) {
      toast.error('Failed to delete entry')
    }
  }

  const handleExport = () => {
    exportToCSV(entries)
    toast.success('Data exported to CSV')
  }

  const shifts = [
    { value: 'all', label: 'All Shifts' },
    { value: 'morning', label: 'Morning 🌅' },
    { value: 'evening', label: 'Evening 🌇' },
    { value: 'both', label: 'Both 🔄' }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin text-4xl text-emerald-500 mb-3">⟳</div>
          <p className="text-slate-500 dark:text-slate-400">Loading entries...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Navbar/>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">History</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {filteredEntries.length} of {entries.length} entries
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search size={18} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search by date..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={shiftFilter}
            onChange={e => setShiftFilter(e.target.value)}
            className="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm"
          >
            {shifts.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-indigo-600 to-teal-600 text-white rounded-xl font-medium shadow-lg hover:shadow-indigo-200/50 transition"
          >
            <Download size={18} /> Export CSV
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/50 dark:border-slate-700/50 text-left text-slate-400 dark:text-slate-500">
                <th className="pb-5 font-semibold text-slate-800 dark:text-white">Date</th>
                <th className="pb-5 font-semibold text-slate-800 dark:text-white">Shift</th>
                <th className="pb-5 font-semibold text-slate-800 dark:text-white">Liters</th>
                <th className="pb-5 font-semibold text-slate-800 dark:text-white">Rate</th>
                <th className="pb-5 font-semibold text-slate-800 dark:text-white">Amount</th>
                <th className="pb-5 font-semibold text-slate-800 dark:text-white"></th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map(entry => (
                <tr
                  key={entry._id}
                  className="border-b border-white/50 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition group"
                >
                  <td className="py-5 text-slate-700 dark:text-slate-300">{entry.date}</td>
                  <td className="py-5">
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${getShiftColor(entry.shift)}`}>
                        {getShiftIcon(entry.shift)}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400 text-xs">{getShiftLabel(entry.shift)}</span>
                    </div>
                  </td>
                  <td className="py-5 text-slate-700 dark:text-slate-300">{entry.liters}</td>
                  <td className="py-5 text-slate-500 dark:text-slate-400">₹{entry.rate}</td>
                  <td className="py-5 font-semibold text-slate-800 dark:text-white">₹{entry.amount.toFixed(2)}</td>
                  <td className="py-5">
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="text-xs text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 hover:underline font-medium opacity-0 group-hover:opacity-100 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400 dark:text-slate-500">
                    <div className="text-4xl mb-3">📭</div>
                    <p className="text-sm font-medium">No records found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
