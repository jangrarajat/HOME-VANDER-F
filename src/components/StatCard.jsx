import { motion } from 'framer-motion'

export default function StatCard({ title, value, sub, icon: Icon, gradient, dotColor }) {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className={`relative rounded-3xl p-6 bg-white/80 dark:bg-slate-800/80 backdrop-blur border border-white/50 dark:border-slate-700/50 shadow-xl overflow-hidden`}
    >
      <div className="absolute top-0 right-0 w-20 h-20 rounded-full ${dotColor} blur-[60px] opacity-60"></div>
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md" style={{ background: `linear-gradient(135deg, ${gradient})` }}>
            <Icon size={20} />
          </div>
        </div>
        <div className="text-3xl font-bold text-slate-800 dark:text-white mb-1">{value}</div>
        <div className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">{title}</div>
        <div className="text-[10px] text-slate-300 dark:text-slate-600 mt-0.5">{sub}</div>
      </div>
    </motion.div>
  )
}
