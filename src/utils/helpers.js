import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from 'date-fns'

export const formatDate = (dateStr) => {
  return format(parseISO(dateStr), 'dd MMM yyyy')
}

export const formatDateShort = (dateStr) => {
  return format(parseISO(dateStr), 'MMM dd')
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount)
}

export const getShiftLabel = (shift) => {
  const labels = {
    morning: 'Morning',
    evening: 'Evening',
    both: 'Both'
  }
  return labels[shift] || shift
}

export const getShiftIcon = (shift) => {
  const icons = {
    morning: '🌅',
    evening: '🌇',
    both: '🔄'
  }
  return icons[shift] || '🥛'
}

export const getShiftColor = (shift) => {
  const colors = {
    morning: 'bg-emerald-500',
    evening: 'bg-blue-500',
    both: 'bg-violet-500'
  }
  return colors[shift] || 'bg-slate-500'
}

export const getDaysInMonth = (year, month) => {
  const start = startOfMonth(new Date(year, month))
  const end = endOfMonth(new Date(year, month))
  return eachDayOfInterval({ start, end })
}

export const groupEntriesByDate = (entries) => {
  const grouped = {}
  entries.forEach(entry => {
    if (!grouped[entry.date]) grouped[entry.date] = []
    grouped[entry.date].push(entry)
  })
  return grouped
}

export const calculateStats = (entries, payments, ratePerLiter) => {
  const totalLiters = entries.reduce((sum, e) => sum + e.liters, 0)
  const totalDue = entries.reduce((sum, e) => sum + e.amount, 0)
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const balance = totalDue - totalPaid
  return { totalLiters, totalDue, totalPaid, balance }
}

export const exportToCSV = (entries, filename = 'milk-entries') => {
  const headers = ['Date', 'Time', 'Liters', 'Rate (₹)', 'Amount (₹)']
  const rows = entries.map(entry => [
    entry.date,
    getShiftLabel(entry.shift),
    entry.liters,
    entry.amount / entry.liters,
    entry.amount
  ])

  let csv = headers.join(',') + '\n'
  rows.forEach(row => {
    csv += row.join(',') + '\n'
  })

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)
}
