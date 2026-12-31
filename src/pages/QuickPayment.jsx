import { useState, useEffect } from 'react'
import { CreditCard, Wallet, History as HistoryIcon, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { milkAPI, paymentAPI } from '@/utils/api'
import { formatCurrency } from '@/utils/helpers'
import Navbar from '../components/Navbar'

export default function QuickPayment() {
  const [balance, setBalance] = useState(0)
  const [totalLiters, setTotalLiters] = useState(0)
  const [totalDue, setTotalDue] = useState(0)
  const [totalPaid, setTotalPaid] = useState(0)
  const [payments, setPayments] = useState([])
  const [payInput, setPayInput] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const [milkRes, paymentRes] = await Promise.all([
        milkAPI.getStats(),
        paymentAPI.getPayments()
      ])
      setTotalLiters(milkRes.data.data.totalLiters || 0)
      setTotalDue(milkRes.data.data.totalDue || 0)
      setTotalPaid(paymentRes.data.totalPaid || 0)
      setPayments(paymentRes.data.data || [])
      setBalance((milkRes.data.data.totalDue || 0) - (paymentRes.data.totalPaid || 0))
    } catch (error) {
      toast.error('Failed to load stats')
    }
  }

  const handlePay = async (e) => {
    e.preventDefault()
    const amt = parseFloat(payInput)
    if (isNaN(amt) || amt <= 0) {
      return toast.error('Enter a valid amount')
    }
    if (amt > balance && balance > 0) {
      return toast.error('Amount exceeds balance due')
    }

    setLoading(true)
    try {
      await paymentAPI.addPayment({ date: new Date().toISOString().split('T')[0], amount: amt })
      setPayInput('')
      setLoading(false)
      await fetchStats()
      toast.success(`Payment of ₹${amt.toFixed(2)} recorded`)
    } catch (error) {
      setLoading(false)
      toast.error(error.response?.data?.message || 'Payment failed')
    }
  }

  return (
    <div className="space-y-8">
      <Navbar/>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white shadow-2xl shadow-emerald-200/50 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-[100px] -mr-16 -mt-16"></div>
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl font-bold mb-1">Quick Payment</h2>
            <p className="text-emerald-100/90 text-sm">Settle your milk bill instantly</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold">₹{balance.toFixed(2)}</div>
            <div className="text-emerald-100/80 text-sm font-medium uppercase tracking-wider">
              Balance Due
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Payment Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-8">
            <div className="flex items-center gap-3 mb-6">
              <CreditCard size={24} className="text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Make Payment</h3>
            </div>
            <form onSubmit={handlePay} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
                  Payment Amount (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-4 text-slate-400 dark:text-slate-500">₹</span>
                  <input
                    type="number"
                    step="1"
                    placeholder="0"
                    value={payInput}
                    onChange={e => setPayInput(e.target.value)}
                    className="w-full pl-12 pr-5 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-3 focus:ring-indigo-500 outline-none text-xl bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm"
                  />
                </div>
                <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Max payable: {formatCurrency(balance)}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-indigo-600 to-teal-600 text-white rounded-2xl font-bold text-lg hover:from-indigo-700 hover:to-teal-700 transition shadow-xl hover:shadow-2xl hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {loading ? <span className="animate-spin">⟳</span> : <ArrowRight size={20} />} Pay Now
                </button>
              </div>
            </form>
            <p className="mt-5 text-xs text-slate-400 dark:text-slate-500 text-center border-t border-slate-100 dark:border-slate-700 pt-4">
              After payment, your balance will be reduced.<br />
              When full bill is cleared, settlement becomes 0.
            </p>
          </div>
        </motion.div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-7">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-6">
              Bill Summary
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Total Milk</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-white">{totalLiters.toFixed(2)} L</span>
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Total Bill</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-white">{formatCurrency(totalDue)}</span>
              </div>
              <div className="flex justify-between items-center p-4 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                <span className="text-sm text-slate-500 dark:text-slate-400">Total Paid</span>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalPaid)}</span>
              </div>
              <div className="pt-4 border-t border-white/20 dark:border-slate-700">
                <div className="flex justify-between items-center p-4 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30">
                  <span className="text-sm text-amber-700 dark:text-amber-400 font-medium">Balance Due</span>
                  <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{formatCurrency(balance)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History */}
          <div className="mt-8">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Recent Payments</h3>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-bold">
                {payments.length} payments
              </span>
            </div>
            <div className="space-y-3">
              {payments
                .slice()
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(payment => (
                  <div key={payment._id} className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                    <div>
                      <div className="font-semibold text-slate-800 dark:text-white">{payment.date}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Payment settled</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">- {formatCurrency(payment.amount)}</div>
                    </div>
                  </div>
                ))}
              {payments.length === 0 && (
                <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-sm">
                  <div className="text-3xl mb-3">💳</div>
                  <p>No payments yet</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
