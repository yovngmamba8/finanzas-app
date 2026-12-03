import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Loader2,
  Trash2,
} from 'lucide-react'
import { MONTHS_ES, TRANSACTION_TYPES } from '../../constants/finance'
import { formatCLP, normalizeCategory } from '../../lib/formatters'

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: TRANSACTION_TYPES.EGRESO, label: 'Egresos' },
  { id: TRANSACTION_TYPES.INGRESO, label: 'Ingresos' },
]

export function TransactionList({
  transactions,
  selectedMonth,
  loading,
  deletingId,
  onDelete,
}) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [confirmId, setConfirmId] = useState(null)

  const monthName = MONTHS_ES[selectedMonth] ?? ''

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return transactions
    return transactions.filter((tx) => tx.type === activeFilter)
  }, [transactions, activeFilter])

  const handleDeleteClick = async (id) => {
    if (confirmId !== id) {
      setConfirmId(id)
      return
    }
    setConfirmId(null)
    await onDelete(id)
  }

  return (
    <section
      aria-labelledby="movements-title"
      className="surface-card rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="movements-title"
          className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          Registro de Movimientos ({monthName})
        </h2>

        {/* Filtros: Todos / Egresos / Ingresos */}
        <div
          role="tablist"
          aria-label="Filtrar movimientos"
          className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]"
        >
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === f.id}
              onClick={() => {
                setActiveFilter(f.id)
                setConfirmId(null)
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                activeFilter === f.id
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-12 text-slate-500 dark:border-[#1d2b24] dark:text-slate-400">
            <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            <p className="mt-2 text-sm">Cargando movimientos...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-12 text-center dark:border-[#1d2b24] dark:bg-[#0c120f]">
            <CalendarDays className="h-9 w-9 text-slate-400 dark:text-slate-500" />
            <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
              No hay registros guardados para este mes.
            </p>
            <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
              Usa el formulario de Nuevo Registro para agregar tu primera transacción.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((tx) => {
              const isIncome = tx.type === TRANSACTION_TYPES.INGRESO
              const isDeleting = deletingId === tx.id
              const isConfirming = confirmId === tx.id

              return (
                <li
                  key={tx.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 transition hover:border-emerald-500/30 dark:border-[#1d2b24] dark:bg-[#0c120f]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isIncome
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isIncome ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tx.description}
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="tabular-nums">{tx.date}</span>
                        <span>•</span>
                        <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300">
                          {normalizeCategory(tx.category)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`tabular-nums text-sm font-bold ${
                        isIncome
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {isIncome ? '+' : '-'}
                      {formatCLP(tx.amount)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDeleteClick(tx.id)}
                      onBlur={() => {
                        if (isConfirming) setConfirmId(null)
                      }}
                      disabled={isDeleting}
                      aria-label={
                        isConfirming
                          ? `Confirmar eliminación de ${tx.description}`
                          : `Eliminar ${tx.description}`
                      }
                      className={`flex h-9 items-center justify-center rounded-lg px-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                        isConfirming
                          ? 'bg-rose-500 text-white hover:bg-rose-600'
                          : 'text-slate-400 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400'
                      }`}
                    >
                      {isDeleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : isConfirming ? (
                        '¿Borrar?'
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
