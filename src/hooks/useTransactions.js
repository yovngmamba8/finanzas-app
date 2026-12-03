import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../constants/finance'
import { normalizeCategory, parseDMY } from '../lib/formatters'
import { supabase } from '../lib/supabase'

export function useTransactions(userId, selectedMonth, selectedYear) {
  const [transactions, setTransactions] = useState([])
  const [loadedUserId, setLoadedUserId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [error, setError] = useState(null)

  const loading = Boolean(userId) && loadedUserId !== userId

  useEffect(() => {
    if (!userId) return undefined
    let active = true

    supabase
      .from('transactions')
      .select('id, date, description, amount, type, category, created_at, user_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (!active) return
        if (fetchError) {
          setError(fetchError.message)
        } else {
          setError(null)
          setTransactions(data ?? [])
        }
        setLoadedUserId(userId)
      })

    return () => {
      active = false
    }
  }, [userId])

  const activeTransactions = useMemo(
    () => (userId ? transactions : []),
    [userId, transactions]
  )

  const addTransaction = useCallback(
    async ({ date, description, amount, type, category }) => {
      if (!userId) return { error: new Error('Sesión no válida') }

      setSubmitting(true)
      const normalizedType =
        type === TRANSACTION_TYPES.INGRESO
          ? TRANSACTION_TYPES.INGRESO
          : TRANSACTION_TYPES.EGRESO

      const payload = {
        user_id: userId,
        date,
        description: description.trim(),
        amount: Number(amount),
        type: normalizedType,
        category: category?.trim() || 'Otros',
      }

      const { data, error: insertError } = await supabase
        .from('transactions')
        .insert(payload)
        .select('id, date, description, amount, type, category, created_at, user_id')
        .single()

      if (!insertError && data) {
        setTransactions((prev) => [data, ...prev])
      }
      setSubmitting(false)

      return { data, error: insertError }
    },
    [userId]
  )

  const deleteTransaction = useCallback(
    async (transactionId) => {
      if (!userId) return { error: new Error('Sesión no válida') }

      setDeletingId(transactionId)
      const { error: deleteError } = await supabase
        .from('transactions')
        .delete()
        .eq('id', transactionId)
        .eq('user_id', userId)

      if (!deleteError) {
        setTransactions((prev) => prev.filter((item) => item.id !== transactionId))
      }
      setDeletingId(null)

      return { error: deleteError }
    },
    [userId]
  )

  const monthlyTransactions = useMemo(() => {
    return activeTransactions
      .filter((tx) => {
        const parsed = parseDMY(tx.date)
        if (!parsed) return false
        return parsed.month === selectedMonth && parsed.year === selectedYear
      })
      .sort((a, b) => {
        const pa = parseDMY(a.date)
        const pb = parseDMY(b.date)
        const diffDate = (pb?.date?.getTime() ?? 0) - (pa?.date?.getTime() ?? 0)
        if (diffDate !== 0) return diffDate
        return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime()
      })
  }, [activeTransactions, selectedMonth, selectedYear])

  const kpis = useMemo(() => {
    let totalIncome = 0
    let totalExpense = 0

    monthlyTransactions.forEach((tx) => {
      const amount = Number(tx.amount) || 0
      if (tx.type === TRANSACTION_TYPES.INGRESO) {
        totalIncome += amount
      } else {
        totalExpense += amount
      }
    })

    return {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
    }
  }, [monthlyTransactions])

  const categorySummary = useMemo(() => {
    const incomeTotals = new Map(INCOME_CATEGORIES.map((cat) => [cat, 0]))
    const expenseTotals = new Map(EXPENSE_CATEGORIES.map((cat) => [cat, 0]))

    monthlyTransactions.forEach((tx) => {
      const amount = Number(tx.amount) || 0
      const label = normalizeCategory(tx.category)

      if (tx.type === TRANSACTION_TYPES.INGRESO) {
        incomeTotals.set(label, (incomeTotals.get(label) ?? 0) + amount)
      } else {
        expenseTotals.set(label, (expenseTotals.get(label) ?? 0) + amount)
      }
    })

    const toArray = (map) =>
      Array.from(map.entries()).map(([category, total]) => ({
        category,
        total,
      }))

    return {
      ingresos: toArray(incomeTotals),
      egresos: toArray(expenseTotals),
    }
  }, [monthlyTransactions])

  return {
    transactions: activeTransactions,
    monthlyTransactions,
    kpis,
    categorySummary,
    loading,
    submitting,
    deletingId,
    error,
    addTransaction,
    deleteTransaction,
  }
}
