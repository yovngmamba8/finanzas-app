import { TrendingDown, TrendingUp, Wallet } from 'lucide-react'
import { MONTHS_ES } from '../../constants/finance'
import { formatCLP } from '../../lib/formatters'

export function KpiCards({ kpis, selectedMonth, loading }) {
  const monthUpper = MONTHS_ES[selectedMonth]?.toUpperCase() ?? ''
  const isNegativeNet = kpis.netBalance < 0

  return (
    <section aria-label="Indicadores del mes" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {/* Saldo Neto */}
      <article className="surface-card rounded-2xl p-5 transition hover:border-emerald-500/40">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            SALDO NETO ({monthUpper})
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-white/5 dark:text-slate-300">
            <Wallet className="h-4 w-4" />
          </span>
        </div>
        <p
          className={`tabular-nums mt-2.5 text-3xl font-bold tracking-tight ${
            isNegativeNet
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-900 dark:text-slate-50'
          }`}
        >
          {loading ? '—' : formatCLP(kpis.netBalance)}
        </p>
      </article>

      {/* Ingresos Totales */}
      <article className="surface-card rounded-2xl p-5 transition hover:border-emerald-500/40">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            INGRESOS TOTALES
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-4 w-4" />
          </span>
        </div>
        <p className="tabular-nums mt-2.5 text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
          {loading ? '—' : formatCLP(kpis.totalIncome)}
        </p>
      </article>

      {/* Egresos Totales */}
      <article className="surface-card rounded-2xl p-5 transition hover:border-amber-500/40">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            EGRESOS TOTALES
          </p>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <TrendingDown className="h-4 w-4" />
          </span>
        </div>
        <p className="tabular-nums mt-2.5 text-3xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
          {loading ? '—' : formatCLP(kpis.totalExpense)}
        </p>
      </article>
    </section>
  )
}
