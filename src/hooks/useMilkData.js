import { useState, useEffect } from 'react'

const STORAGE_KEY = 'milkbook_data_v2'

const initialState = {
  ratePerLiter: 0,
  entries: [],
  payments: []
}

export function useMilkData() {
  const [data, setData] = useState(initialState)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        setData(JSON.parse(saved))
      } catch (e) {
        console.log('Load error', e)
      }
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!loading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
  }, [data, loading])

  const setRate = (rate) => {
    setData(prev => ({ ...prev, ratePerLiter: rate }))
  }

  const addEntry = (entry) => {
    const newEntry = {
      id: crypto.randomUUID(),
      date: entry.date,
      liters: entry.liters,
      shift: entry.shift,
      amount: entry.liters * data.ratePerLiter,
      createdAt: new Date().toISOString()
    }
    setData(prev => ({ ...prev, entries: [...prev.entries, newEntry] }))
    return newEntry
  }

  const deleteEntry = (id) => {
    setData(prev => ({ ...prev, entries: prev.entries.filter(e => e.id !== id) }))
  }

  const addPayment = (amount) => {
    const payment = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      amount
    }
    setData(prev => ({ ...prev, payments: [...prev.payments, payment] }))
    return payment
  }

  const updateRate = (rate) => {
    setData(prev => ({ ...prev, ratePerLiter: rate }))
  }

  const clearAll = () => {
    setData(initialState)
    localStorage.removeItem(STORAGE_KEY)
  }

  const stats = {
    totalLiters: data.entries.reduce((s, e) => s + e.liters, 0),
    totalDue: data.entries.reduce((s, e) => s + e.amount, 0),
    totalPaid: data.payments.reduce((s, p) => s + p.amount, 0)
  }
  stats.balance = stats.totalDue - stats.totalPaid

  return {
    data,
    loading,
    ratePerLiter: data.ratePerLiter,
    entries: data.entries,
    payments: data.payments,
    setRate,
    addEntry,
    deleteEntry,
    addPayment,
    updateRate,
    clearAll,
    ...stats
  }
}
