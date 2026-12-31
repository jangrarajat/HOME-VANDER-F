import { useState } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday, isSameDay } from 'date-fns'
import { getShiftColor, getShiftLabel, getShiftIcon, formatDateShort } from '@/utils/helpers'

export default function Calendar({ entries, selectedDate, onDateSelect, isMini = false }) {
  const [viewMonth, setViewMonth] = useState(new Date())
  const [expandedDate, setExpandedDate] = useState(null)

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const entriesByDate = {}
  entries.forEach(e => {
    if (!entriesByDate[e.date]) entriesByDate[e.date] = []
    entriesByDate[e.date].push(e)
  })

  const firstDay = startOfMonth(viewMonth).getDay()
  const daysInMonth = endOfMonth(viewMonth).getDate()
  const days = eachDayOfInterval({ start: startOfMonth(viewMonth), end: endOfMonth(viewMonth) })

  const prevMonth = () => setViewMonth(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const nextMonth = () => setViewMonth(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))

  const handleDateClick = (dateStr) => {
    onDateSelect(dateStr)
    setExpandedDate(dateStr)
  }

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-white/50 dark:border-slate-700/50 p-6 ${isMini ? 'p-4' : ''}`}>
      <div className={`flex items-center justify-between mb-6 ${isMini ? 'mb-4' : ''}`}>
        {isMini ? (
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">This Month</h3>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon size={20} className="text-emerald-600" />
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {monthNames[viewMonth.getMonth()]} {viewMonth.getFullYear()}
              </h2>
            </div>
            <div className="flex gap-2">
              <button onClick={prevMonth} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition">
                <ChevronLeft size={16} />
              </button>
              <button onClick={nextMonth} className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={`grid grid-cols-7 gap-1 mb-3 ${isMini ? 'mb-2' : ''}`}>
        {dayNames.map(day => (
          <div key={day} className={`text-center text-[10px] font-bold ${isMini ? 'text-slate-400' : 'text-slate-500'} py-1.5`}>
            {day}
          </div>
        ))}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="h-8" />
        ))}
        {days.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const dayEntries = entriesByDate[dateStr] || []
          const hasEntry = dayEntries.length > 0
          const isSelected = selectedDate === dateStr
          const isTodayFlag = isToday(day)

          return (
            <div
              key={dateStr}
              onClick={() => handleDateClick(dateStr)}
              className={`h-9 ${isMini ? 'h-7' : ''} flex flex-col items-center justify-center rounded-xl text-[10px] cursor-pointer transition relative ${
                isSelected
                  ? 'ring-2 ring-emerald-500 bg-emerald-50'
                  : hasEntry
                    ? 'bg-emerald-50'
                    : isTodayFlag
                      ? 'bg-blue-50 ring-1 ring-blue-400'
                      : 'bg-slate-50'
              }`}
            >
              <div className={`font-bold mb-0.5 ${hasEntry ? 'text-emerald-700' : isTodayFlag ? 'text-blue-600' : 'text-slate-600'}`}>
                {day.getDate()}
              </div>
              {dayEntries.map((entry, idx) => (
                <div
                  key={`${dateStr}-dot-${idx}`}
                  className={`w-1.5 h-1.5 rounded-full mt-0.5 ${getShiftColor(entry.shift)}`}
                  title={`${getShiftLabel(entry.shift)}: ${entry.liters}L`}
                />
              ))}
              {!hasEntry && <div className="w-1 h-1 rounded-full bg-slate-300 mt-0.5" />}
            </div>
          )
        })}
      </div>

      <p className={`text-[10px] text-slate-400 text-center mb-4 ${isMini ? 'mb-2' : ''}`}>
        🟢 Morning • 🔵 Evening • 🟣 Both • ⚪ No milk
      </p>

      {expandedDate && !isMini && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Entries on {formatDateShort(expandedDate)}</h4>
          <div className="space-y-2">
            {entriesByDate[expandedDate]?.map((entry, idx) => (
              <div key={`${expandedDate}-entry-${idx}`} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${getShiftColor(entry.shift)}`}>
                    {getShiftIcon(entry.shift)}
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-800 dark:text-white">{getShiftLabel(entry.shift)}</div>
                    <div className="text-xs text-slate-500">{entry.liters} Liters × ₹{entry.amount / entry.liters}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-slate-800 dark:text-white">₹{entry.amount.toFixed(2)}</div>
                </div>
              </div>
            ))}
            {(!entriesByDate[expandedDate] || entriesByDate[expandedDate].length === 0) && (
              <div className="text-center py-4 text-slate-400 text-sm">No entries on this date</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
