import { useMemo, useState } from 'react'
import { CalendarClock, Info, Loader2, Lock, Plus, RotateCcw } from 'lucide-react'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../../constants/finance'
import { resolveChileBusinessDate } from '../../lib/chileBusinessDays'
import { formatDateToISO, isPastDateISO } from '../../lib/formatters'

export function TransactionForm({
  onAddTransaction,
  submitting,
  isPastSelectedMonth,
  onGoToCurrentMonth,
}) {
  const todayISO = formatDateToISO(new Date())
  const [type, setType] = useState(TRANSACTION_TYPES.EGRESO)
  const [dateISO, setDateISO] = useState(() => formatDateToISO(new Date()))
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [validationError, setValidationError] = useState('')

  const categoriesForType =
    type === TRANSACTION_TYPES.INGRESO ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const businessDateInfo = useMemo(
    () => resolveChileBusinessDate(dateISO),
    [dateISO]
  )

  const handleTypeChange = (nextType) => {
    setType(nextType)
    const nextCategories =
      nextType === TRANSACTION_TYPES.INGRESO
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES
    if (!nextCategories.includes(category)) {
      setCategory(nextCategories[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidationError('')

    if (isPastSelectedMonth || isPastDateISO(dateISO)) {
      setValidationError(
        'No se pueden registrar movimientos en días o meses anteriores.'
      )
      return
    }

    const numericAmount = Number(amount)
    if (!description.trim()) {
      setValidationError('Ingresa un concepto o descripción del movimiento.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setValidationError('Ingresa un monto válido mayor a 0.')
      return
    }

    const result = await onAddTransaction(
      {
        date: businessDateInfo.formattedDate,
        description: description.trim(),
        amount: numericAmount,
        type,
        category,
      },
      businessDateInfo
    )

    if (!result?.error) {
      setDescription('')
      setAmount('')
    }
  }

  return (
    <section
      aria-labelledby="new-transaction-title"
      className="surface-card overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <h2
        id="new-transaction-title"
        className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50"
      >
        Nuevo Registro
      </h2>

      {isPastSelectedMonth ? (
        <div className="mt-4 space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">Mes anterior en modo solo lectura</p>
              <p className="mt-1 text-xs leading-relaxed opacity-90">
                Puedes consultar todos los movimientos y gráficos de meses anteriores, pero no
                agregar ni modificar registros pasados.
              </p>
            </div>
          </div>
          {onGoToCurrentMonth && (
            <button
              type="button"
              onClick={onGoToCurrentMonth}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-3.5 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Volver al mes actual</span>
            </button>
          )}
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        {/* Toggle Tipo de Transacción */}
        <div>
          <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Tipo de Transacción
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]">
            <button
              type="button"
              onClick={() => handleTypeChange(TRANSACTION_TYPES.EGRESO)}
              className={`h-10 rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                type === TRANSACTION_TYPES.EGRESO
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Egreso
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange(TRANSACTION_TYPES.INGRESO)}
              className={`h-10 rounded-lg text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                type === TRANSACTION_TYPES.INGRESO
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Ingreso
            </button>
          </div>
        </div>

        {/* Selector de Fecha + Aviso de Día Hábil Bancario Chile */}
        <div>
          <label
            htmlFor="tx-date"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Fecha
          </label>
          <input
            id="tx-date"
            type="date"
            required
            min={todayISO}
            value={dateISO}
            onChange={(e) => setDateISO(e.target.value)}
            className="surface-input box-border block h-11 w-full min-w-0 max-w-full rounded-xl px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100"
          />

          <div
            className={`mt-2 flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${
              businessDateInfo.crossesMonth
                ? 'border-sky-500/30 bg-sky-50 text-sky-900 dark:bg-[#0e2030] dark:text-sky-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-[#1d2b24] dark:bg-[#0d1411] dark:text-slate-400'
            }`}
          >
            {businessDateInfo.crossesMonth ? (
              <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-sky-500 dark:text-sky-400" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <div>
              <p className="font-semibold">
                Contabiliza para el presupuesto de {businessDateInfo.budgetMonthName}{' '}
                {businessDateInfo.budgetYear}
              </p>
              {businessDateInfo.crossesMonth ? (
                <p className="mt-0.5 opacity-90">
                  Se guarda con su fecha real{' '}
                  <span className="tabular-nums font-semibold">
                    {businessDateInfo.formattedDate}
                  </span>{' '}
                  (cierre de mes desde el día {businessDateInfo.lastBusinessDay}).
                </p>
              ) : (
                <p className="mt-0.5 opacity-80">
                  Se registrará con fecha{' '}
                  <span className="tabular-nums font-medium">
                    {businessDateInfo.formattedDate}
                  </span>
                  .
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Categoría */}
        <div>
          <label
            htmlFor="tx-category"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Categoría
          </label>
          <select
            id="tx-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="surface-input h-11 w-full rounded-xl px-3.5 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100"
          >
            {categoriesForType.map((cat) => (
              <option
                key={cat}
                value={cat}
                className="bg-white text-slate-900 dark:bg-[#101714] dark:text-slate-100"
              >
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Concepto */}
        <div>
          <label
            htmlFor="tx-description"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Concepto (Ej: Uber, Comida, Sueldo)
          </label>
          <input
            id="tx-description"
            type="text"
            required
            maxLength={120}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descripción del movimiento"
            className="surface-input h-11 w-full rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Monto */}
        <div>
          <label
            htmlFor="tx-amount"
            className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
          >
            Monto *
          </label>
          <input
            id="tx-amount"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="surface-input tabular-nums h-11 w-full rounded-xl px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
          />
        </div>

        {validationError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            {validationError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-60"
        >
          {submitting ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Plus className="h-5 w-5 stroke-[2.5]" />
          )}
          <span>{submitting ? 'Guardando...' : 'Agregar Transacción'}</span>
        </button>
      </form>
      )}
    </section>
  )
}
