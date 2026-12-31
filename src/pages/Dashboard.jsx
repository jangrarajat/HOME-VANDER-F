import { useState, useEffect } from 'react'
import { Plus, RotateCw, TrendingUp, Clock2, GitBranch as CowIcon } from 'lucide-react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import StatCard from '@/components/StatCard'
import EntryForm from '@/components/EntryForm'
import Calendar from '@/components/Calendar'
import { milkAPI, paymentAPI } from '@/utils/api'
import { formatCurrency, formatDateShort, getShiftColor, getShiftIcon, getShiftLabel } from '@/utils/helpers'
import { toast } from 'react-hot-toast'
import Navbar from '../components/Navbar'
export default function Dashboard() {
  const navigate = useNavigate()
  const { user, updateUser } = useAuth()
  const [entries, setEntries] = useState([])
  const [payments, setPayments] = useState([])
  const [ratePerLiter, setRatePerLiter] = useState(user?.milkRate || 0)
  const [showEntryForm, setShowEntryForm] = useState(false)
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [milkRes, paymentRes] = await Promise.all([
        milkAPI.getEntries(),
        paymentAPI.getPayments()
      ])
      setEntries(milkRes.data.data || [])
      setPayments(paymentRes.data.data || [])
    } catch (error) {
      console.log(error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleAddEntry = async (entry) => {
    try {
      const response = await milkAPI.addEntry({
        date: entry.date,
        liters: entry.liters,
        shift: entry.shift,
        rate: ratePerLiter
      })
      const newEntry = response.data.data
      setEntries(prev => [newEntry, ...prev])
      setShowEntryForm(false)
      toast.success('Entry added successfully')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add entry')
    }
  }

  const handleDeleteEntry = async (id) => {
    if (!window.confirm('Do you want to delete this entry?')) return
    try {
      await milkAPI.deleteEntry(id)
      setEntries(prev => prev.filter(e => e._id !== id))
      toast.success('Entry deleted')
    } catch (error) {
      toast.error('Failed to delete entry')
    }
  }

  const handleQuickPay = () => {
    navigate('/payment')
  }

  const handleSetRate = async () => {
    const newRate = prompt('Enter new rate per liter (₹):')
    if (newRate === null) return
    const val = parseFloat(newRate)
    if (isNaN(val) || val < 0) return toast.error('Please enter a valid rate')

    try {
      await updateUser({ milkRate: val })
      setRatePerLiter(val)
      toast.success(`Rate updated to ₹${val}/liter`)
    } catch (error) {
      toast.error('Failed to update rate')
    }
  }

  const totalLiters = entries.reduce((sum, e) => sum + e.liters, 0)
  const totalDue = entries.reduce((sum, e) => sum + e.amount, 0)
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const balance = totalDue - totalPaid

  const recentEntries = entries.slice().slice(0, 5)

  // Group entries by date for calendar
  const entriesByDate = {}
  entries.forEach(e => {
    if (!entriesByDate[e.date]) entriesByDate[e.date] = []
    entriesByDate[e.date].push(e)
  })

  return (
    <div className="space-y-8">
      {/* Header */}
      <Navbar/>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'} {user?.name ? user.name : ''} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            {formatDateShort(new Date().toISOString().split('T')[0])} • Track your milk expenses
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleSetRate}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-600 transition"
          >
            <RotateCw size={16} className="mr-2" /> Set Rate
          </button>
          <button
            onClick={handleQuickPay}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-xl font-bold text-sm shadow-lg hover:shadow-emerald-200/50 hover:-translate-y-0.5 transition"
          >
            Quick Payment
          </button>
        </div>
      </motion.div>

      {/* Rate Alert */}
      {ratePerLiter <= 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/30"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400 font-bold">
              <CowIcon size={20} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 dark:text-white text-sm mb-1">Set Milk Rate First</h3>
              <p className="text-sm text-amber-700 dark:text-amber-400 mb-3">
                Please set the rate per liter before adding entries.
              </p>
              <button
                onClick={handleSetRate}
                className="px-5 py-2.5 bg-amber-600 text-white rounded-xl font-bold text-sm hover:bg-amber-700 transition shadow-md"
              >
                Set Rate
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        <StatCard
          title="Total Milk"
          value={totalLiters.toFixed(2)}
          sub="liters collected"
          icon={CowIcon}
          gradient="from-blue-500 to-blue-600"
          dotColor="bg-blue-500"
        />
        <StatCard
          title="Total Bill"
          value={formatCurrency(totalDue)}
          sub="charges generated"
          icon={TrendingUp}
          gradient="from-purple-500 to-purple-600"
          dotColor="bg-purple-500"
        />
        <StatCard
          title="Paid"
          value={formatCurrency(totalPaid)}
          sub="amount settled"
          icon={Clock2}
          gradient="from-emerald-500 to-emerald-600"
          dotColor="bg-emerald-500"
        />
        <StatCard
          title="Balance"
          value={formatCurrency(balance)}
          sub="remaining due"
          icon={RotateCw}
          gradient={balance > 0 ? 'from-orange-500 to-orange-600' : 'from-emerald-500 to-emerald-600'}
          dotColor={balance > 0 ? 'bg-orange-500' : 'bg-emerald-500'}
        />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Entry */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100 dark:bg-emerald-900/20 rounded-full blur-[80px] -mr-8 -mt-8"></div>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-1 bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-600">
                  Add New Entry
                </h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">Record today's milk collection</p>
              </div>
              <button
                onClick={() => setShowEntryForm(!showEntryForm)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold text-lg transition-all shadow-lg ${
                  showEntryForm
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-gradient-to-r from-indigo-600 to-teal-600 text-white hover:from-indigo-700 hover:to-teal-700 transform hover:scale-[1.02]'
                }`}
              >
                <Plus size={20} /> {showEntryForm ? 'Hide Form' : 'Add Entry'}
              </button>
            </div>

            {showEntryForm && (
              <EntryForm
                ratePerLiter={ratePerLiter}
                onAdd={handleAddEntry}
                onClose={() => setShowEntryForm(false)}
              />
            )}
          </div>
        </motion.div>

        {/* Mini Calendar + Recent */}
        <div className="lg:col-span-1 space-y-6">
          <Calendar entries={entries} selectedDate={selectedDate} onDateSelect={setSelectedDate} isMini />
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recent Entries</h2>
            </div>
            <div className="space-y-3">
              {recentEntries.length > 0 ? (
                recentEntries.map(entry => (
                  <div key={entry._id} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs ${getShiftColor(entry.shift)}`}>
                        {getShiftIcon(entry.shift)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-800 dark:text-white">{entry.date}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {getShiftLabel(entry.shift)} • {entry.liters} L • ₹{entry.amount.toFixed(2)}
                        </div>
                      </div>
                    </div>
                    <button onClick={() => handleDeleteEntry(entry._id)} className="text-xs text-rose-500 hover:text-rose-700 hover:underline font-medium opacity-0 group-hover:opacity-100 transition">
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400 dark:text-slate-500">
                  <div className="text-3xl mb-3">📭</div>
                  <p className="text-sm">No entries yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showEntryForm && (
        <EntryForm ratePerLiter={ratePerLiter} onAdd={handleAddEntry} onClose={() => setShowEntryForm(false)} />
      )}
    </div>
  )
}
