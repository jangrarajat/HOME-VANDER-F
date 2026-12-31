import { useState } from 'react'
import { Calendar, Droplets, Clock2, Save } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'

export default function EntryForm({ ratePerLiter, onAdd, onClose, defaultLiters = '1' }) {
  const [dateInput, setDateInput] = useState(new Date().toISOString().split('T')[0])
  const [litersInput, setLitersInput] = useState(defaultLiters)
  const [shiftInput, setShiftInput] = useState('morning')

  const handleSubmit = (e) => {
    e.preventDefault()
    const liters = parseFloat(litersInput)
    const rate = ratePerLiter

    if (isNaN(liters) || liters <= 0) {
      return toast.error('Please enter valid liters')
    }
    if (rate <= 0) {
      return toast.error('Please set the milk rate first in Settings')
    }

    onAdd({ date: dateInput, liters, shift: shiftInput })
    setLitersInput(defaultLiters)
    onClose()
    toast.success('Entry added successfully')
  }

  const shifts = [
    { value: 'morning', label: 'Morning', icon: '🌅' },
    { value: 'evening', label: 'Evening', icon: '🌇' },
    { value: 'both', label: 'Both', icon: '🔄' }
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={e => e.stopPropagation()}
      />
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-lg bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-white/50 dark:border-slate-700/50 p-7"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Add New Entry</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition">
            <span className="sr-only">Close</span>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Date
            </label>
            <div className="relative">
              <Calendar size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="date"
                value={dateInput}
                onChange={e => setDateInput(e.target.value)}
                className="w-full pl-9 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Liters
              </label>
              <div className="relative">
                <Droplets size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="number"
                  step="0.1"
                  placeholder="1"
                  value={litersInput}
                  onChange={e => setLitersInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
                Time
              </label>
              <div className="relative">
                <Clock2 size={18} className="absolute left-3 top-3 text-slate-400" />
                <select
                  value={shiftInput}
                  onChange={e => setShiftInput(e.target.value)}
                  className="w-full pl-9 pr-4 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-emerald-500 outline-none text-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                >
                  {shifts.map(s => (
                    <option key={s.value} value={s.value}>
                      {s.icon} {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
              <span>Rate per liter</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">₹{ratePerLiter}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-800 dark:text-slate-200">
              <span>Estimated Amount</span>
              <span>₹{(parseFloat(litersInput) || 0) * ratePerLiter}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl font-bold text-lg hover:from-emerald-700 hover:to-teal-700 transition shadow-xl hover:shadow-2xl hover:-translate-y-0.5 flex items-center justify-center gap-2"
          >
            <Save size={18} /> Save Entry
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}
