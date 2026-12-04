import { useState } from 'react'
import { CalendarCheck2, Check, Loader2, Sparkles, Trash2, Wallet, X } from 'lucide-react'
import { getLastChileBusinessDayOfMonth } from '../../lib/chileBusinessDays'
import { formatCLP, formatDateToDMY } from '../../lib/formatters'

export function SalaryConfigModal({ open, initialConfig, onSave, onDelete, onClose }) {
  const [enabled, setEnabled] = useState(Boolean(initialConfig?.enabled))
  const [amount, setAmount] = useState(
    initialConfig?.amount ? String(initialConfig.amount) : ''
  )
  const [payDayMode, setPayDayMode] = useState(
    initialConfig?.payDayMode || 'last_business_day'
  )
  const [payDay, setPayDay] = useState(initialConfig?.payDay || 30)
  const [description, setDescription] = useState(
    initialConfig?.description || 'Sueldo Mensual'
  )
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  if (!open) return null

  const hasSavedConfig = Boolean(initialConfig && initialConfig.amount > 0)

  const handleDelete = async () => {
    if (!onDelete) return
    setDeleting(true)
    const res = await onDelete()
    setDeleting(false)
    if (!res?.error) {
      onClose()
    }
  }

  const now = new Date()
  const previewPayDate =
    payDayMode === 'last_business_day'
      ? getLastChileBusinessDayOfMonth(now.getFullYear(), now.getMonth())
      : new Date(
          now.getFullYear(),
          now.getMonth(),
          Math.min(
            Number(payDay) || 1,
            new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
          )
        )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    const numericAmount = Number(amount)
    if (enabled && (!Number.isFinite(numericAmount) || numericAmount <= 0)) {
      setErrorMsg('Ingresa un monto mensual válido mayor a 0.')
      return
    }

    const parsedPayDay = Math.max(1, Math.min(31, Number(payDay) || 1))

    setSaving(true)
    const res = await onSave({
      enabled,
      amount: Number.isFinite(numericAmount) && numericAmount > 0 ? Math.round(numericAmount) : 0,
      payDayMode,
      payDay: parsedPayDay,
      description: description.trim() || 'Sueldo Mensual',
    })
    setSaving(false)

    if (!res?.error) {
      onClose()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="salary-config-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-md rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Wallet className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="salary-config-title"
                className="text-base font-bold text-slate-900 dark:text-slate-50"
              >
                Sueldo Automático
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Se abona solo en tu día de pago y traspasa el sobrante
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar configuración de sueldo"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {/* Switch activar / desactivar */}
          <label
            htmlFor="salary-enabled"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 dark:border-[#1d2b24] dark:bg-[#0c120f]"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Activar registro automático
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Al abrir la app en tu día de pago se registrará solo
              </p>
            </div>
            <input
              id="salary-enabled"
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="h-5 w-5 shrink-0 rounded accent-emerald-500"
            />
          </label>

          {/* Monto mensual */}
          <div>
            <label
              htmlFor="salary-amount"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              ¿Cuánto recibes de sueldo mensualmente? (CLP)
            </label>
            <input
              id="salary-amount"
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ej: 1200000"
              className="surface-input tabular-nums h-11 w-full rounded-xl px-3.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Concepto */}
          <div>
            <label
              htmlFor="salary-desc"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Descripción del ingreso
            </label>
            <input
              id="salary-desc"
              type="text"
              maxLength={60}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Sueldo Mensual"
              className="surface-input h-11 w-full rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          {/* Día de pago */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
              ¿Qué día del mes te pagan?
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]">
              <button
                type="button"
                onClick={() => setPayDayMode('last_business_day')}
                className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                  payDayMode === 'last_business_day'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Último día hábil
              </button>
              <button
                type="button"
                onClick={() => setPayDayMode('fixed_day')}
                className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                  payDayMode === 'fixed_day'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Día fijo del mes
              </button>
            </div>

            {payDayMode === 'fixed_day' && (
              <div className="mt-2.5 flex items-center gap-2">
                <label
                  htmlFor="salary-fixed-day"
                  className="text-xs text-slate-600 dark:text-slate-400"
                >
                  Día de pago:
                </label>
                <select
                  id="salary-fixed-day"
                  value={payDay}
                  onChange={(e) => setPayDay(Number(e.target.value))}
                  className="surface-input h-10 rounded-xl px-3 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:text-slate-100"
                >
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                    <option
                      key={day}
                      value={day}
                      className="bg-white text-slate-900 dark:bg-[#101714] dark:text-slate-100"
                    >
                      Día {day}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Resumen informativo */}
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-900 dark:text-emerald-300">
            <CalendarCheck2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-0.5">
              <p className="font-semibold">
                Próximo pago de este mes: {formatDateToDMY(previewPayDate)}
                {Number(amount) > 0 ? ` · ${formatCLP(amount)}` : ''}
              </p>
              <p className="flex items-center gap-1 opacity-90">
                <Sparkles className="h-3 w-3 shrink-0" />
                Si sobró dinero del mes anterior, se agregará automáticamente como
                &ldquo;Sobrante Mes Anterior&rdquo;.
              </p>
            </div>
          </div>

          {errorMsg && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || deleting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Check className="h-4 w-4 stroke-[2.5]" />
            )}
            <span>{saving ? 'Guardando...' : 'Guardar Configuración'}</span>
          </button>

          {hasSavedConfig && onDelete && (
            <div className="border-t border-slate-200/80 pt-3 dark:border-[#1d2b24]">
              {confirmDelete ? (
                <div className="flex items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2">
                  <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
                    ¿Eliminar sueldo automático?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      disabled={deleting}
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-60"
                    >
                      {deleting && <Loader2 className="h-3 w-3 animate-spin" />}
                      <span>Sí, eliminar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  disabled={saving}
                  className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar sueldo automático</span>
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
