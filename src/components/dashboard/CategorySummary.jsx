import { MONTHS_ES } from '../../constants/finance'
import { formatCLP } from '../../lib/formatters'

function CategoryGroup({ title, items, totalAmount, accent }) {
  const isEmerald = accent === 'emerald'

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${
            isEmerald ? 'bg-emerald-500' : 'bg-amber-500'
          }`}
        />
        <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-300">
          {title}
        </h3>
      </div>

      <div className="space-y-2">
        {items.map(({ category, total }) => {
          const pct = totalAmount > 0 ? Math.min(100, (total / totalAmount) * 100) : 0

          return (
            <div
              key={category}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-[#1d2b24] dark:bg-[#0c120f]"
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {category}
                </span>
                <span
                  className={`tabular-nums font-semibold ${
                    total > 0
                      ? isEmerald
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {formatCLP(total)}
                </span>
              </div>

              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/5">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isEmerald ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function CategorySummary({ categorySummary, kpis, selectedMonth }) {
  const monthName = MONTHS_ES[selectedMonth] ?? ''

  return (
    <section
      aria-labelledby="category-summary-title"
      className="surface-card rounded-2xl p-5 sm:p-6"
    >
      <h2
        id="category-summary-title"
        className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
      >
        Resumen por Categorías ({monthName})
      </h2>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <CategoryGroup
          title="Ingresos"
          items={categorySummary.ingresos}
          totalAmount={kpis.totalIncome}
          accent="emerald"
        />
        <CategoryGroup
          title="Egresos"
          items={categorySummary.egresos}
          totalAmount={kpis.totalExpense}
          accent="amber"
        />
      </div>
    </section>
  )
}
