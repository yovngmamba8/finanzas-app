import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../constants/finance'
import { getBudgetPeriodForDate } from '../lib/chileBusinessDays'
import { isPastDateDMY, normalizeCategory, parseDMY } from '../lib/formatters'
import { supabase } from '../lib/supabase'

const CARRYOVER_LABEL = 'Sobrante Mes Anterior'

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
    async ({ date, description, amount, type, category, allowPastDate = false }) => {
      if (!userId) return { error: new Error('Sesión no válida') }

      if (!allowPastDate && isPastDateDMY(date)) {
        return {
          error: new Error('No se pueden registrar movimientos en días o meses anteriores.'),
        }
      }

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

      let carryover = null

      if (!insertError && data) {
        const addedRows = [data]

        // Si se registra un ingreso de Sueldo, traspasar automáticamente el sobrante positivo del mes anterior
        if (
          normalizedType === TRANSACTION_TYPES.INGRESO &&
          payload.category.toLowerCase() === 'sueldo'
        ) {
          const parsedTarget = parseDMY(date)
          if (parsedTarget?.date) {
            const targetPeriod = getBudgetPeriodForDate(parsedTarget.date)
            const prevMonth =
              targetPeriod.budgetMonthIndex === 0
                ? 11
                : targetPeriod.budgetMonthIndex - 1
            const prevYear =
              targetPeriod.budgetMonthIndex === 0
                ? targetPeriod.budgetYear - 1
                : targetPeriod.budgetYear

            const alreadyHasCarryover = transactions.some((tx) => {
              if (tx.description !== CARRYOVER_LABEL) return false
              const p = parseDMY(tx.date)
              if (!p?.date) return false
              const per = getBudgetPeriodForDate(p.date)
              return (
                per.budgetMonthIndex === targetPeriod.budgetMonthIndex &&
                per.budgetYear === targetPeriod.budgetYear
              )
            })

            if (!alreadyHasCarryover) {
              let prevIncome = 0
              let prevExpense = 0

              transactions.forEach((tx) => {
                const p = parseDMY(tx.date)
                if (!p?.date) return
                const per = getBudgetPeriodForDate(p.date)
                if (
                  per.budgetMonthIndex === prevMonth &&
                  per.budgetYear === prevYear
                ) {
                  const amt = Number(tx.amount) || 0
                  if (tx.type === TRANSACTION_TYPES.INGRESO) {
                    prevIncome += amt
                  } else {
                    prevExpense += amt
                  }
                }
              })

              const surplus = Math.round(prevIncome - prevExpense)
              if (surplus > 0) {
                const carryoverPayload = {
                  user_id: userId,
                  date,
                  description: CARRYOVER_LABEL,
                  amount: surplus,
                  type: TRANSACTION_TYPES.INGRESO,
                  category: CARRYOVER_LABEL,
                }

                const { data: carryoverData, error: carryoverErr } =
                  await supabase
                    .from('transactions')
                    .insert(carryoverPayload)
                    .select(
                      'id, date, description, amount, type, category, created_at, user_id'
                    )
                    .single()

                if (!carryoverErr && carryoverData) {
                  carryover = carryoverData
                  addedRows.unshift(carryoverData)
                }
              }
            }
          }
        }

        setTransactions((prev) => [...addedRows, ...prev])
      }
      setSubmitting(false)

      return { data, error: insertError, carryover }
    },
    [userId, transactions]
  )

  const deleteTransaction = useCallback(
    async (transactionId) => {
      if (!userId) return { error: new Error('Sesión no válida') }

      const target = transactions.find((item) => item.id === transactionId)
      if (target && isPastDateDMY(target.date)) {
        return {
          error: new Error('No se pueden eliminar movimientos de días o meses anteriores.'),
        }
      }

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
    [userId, transactions]
  )

  const monthlyTransactions = useMemo(() => {
    return activeTransactions
      .filter((tx) => {
        const parsed = parseDMY(tx.date)
        if (!parsed?.date) return false
        const period = getBudgetPeriodForDate(parsed.date)
        return (
          period.budgetMonthIndex === selectedMonth &&
          period.budgetYear === selectedYear
        )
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
