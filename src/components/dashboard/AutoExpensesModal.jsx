import { useState } from 'react'
import { Loader2, Plus, Repeat, Trash2, X } from 'lucide-react'
import { EXPENSE_CATEGORIES } from '../../constants/finance'
import { formatCLP } from '../../lib/formatters'

export function AutoExpensesModal({ open, expenses, onSave, onClose }) {
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [payDay, setPayDay] = useState(1)
  const [saving, setSaving] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  if (!open) return null

  const totalActive = expenses
    .filter((item) => item.enabled)
    .reduce((acc, item) => acc + (Number(item.amount) || 0), 0)

  const handleAdd = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    const cleanDesc = description.trim()
    const numericAmount = Number(amount)

    if (!cleanDesc) {
      setErrorMsg('Ingresa el nombre de la suscripción o pago fijo.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Ingresa un monto mensual válido mayor a 0.')
      return
    }

    const newItem = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `ae-${Date.now()}`,
      description: cleanDesc,
      category,
      amount: Math.round(numericAmount),
      payDay: Math.max(1, Math.min(31, Number(payDay) || 1)),
      enabled: true,
    }

    setSaving(true)
    const res = await onSave([...expenses, newItem])
    setSaving(false)

    if (!res?.error) {
      setDescription('')
      setAmount('')
      setPayDay(1)
    }
  }

  const handleToggle = async (id) => {
    setSaving(true)
    const next = expenses.map((item) =>
      item.id === id ? { ...item, enabled: !item.enabled } : item
    )
    await onSave(next)
    setSaving(false)
  }

  const handleDelete = async (id) => {
    setSaving(true)
    const next = expenses.filter((item) => item.id !== id)
    await onSave(next)
    setConfirmDeleteId(null)
    setSaving(false)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auto-expenses-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <div
        className="surface-card flex max-h-[90dvh] w-full max-w-md flex-col rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Repeat className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="auto-expenses-title"
                className="text-base font-bold text-slate-900 dark:text-slate-50"
              >
                Pagos Fijos Automáticos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Suscripciones y cargos que se debitan cada mes
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar pagos fijos"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto pr-0.5">
          {/* Lista de pagos fijos actuales */}
          {expenses.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Configurados ({expenses.length})
                </span>
                <span className="tabular-nums font-bold text-amber-600 dark:text-amber-400">
                  Total activo: -{formatCLP(totalActive)}/mes
                </span>
              </div>

              <ul className="space-y-2">
                {expenses.map((item) => {
                  const isConfirming = confirmDeleteId === item.id
                  return (
                    <li
                      key={item.id}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                        item.enabled
                          ? 'border-slate-200/80 bg-slate-50/70 dark:border-[#1d2b24] dark:bg-[#0c120f]'
                          : 'border-slate-200/50 bg-slate-100/50 opacity-60 dark:border-[#1d2b24]/60 dark:bg-[#0a0f0d]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={Boolean(item.enabled)}
                          onChange={() => handleToggle(item.id)}
                          disabled={saving}
                          aria-label={`Activar ${item.description}`}
                          className="h-4 w-4 shrink-0 rounded accent-emerald-500"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {item.description}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Día {item.payDay} · {item.category}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="tabular-nums text-xs font-bold text-amber-600 dark:text-amber-400">
                          -{formatCLP(item.amount)}
                        </span>

                        {isConfirming ? (
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            disabled={saving}
                            className="rounded-lg bg-rose-500 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-600"
                          >
                            ¿Borrar?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            disabled={saving}
                            aria-label={`Eliminar ${item.description}`}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {/* Formulario para agregar nuevo pago fijo */}
          <form
            onSubmit={handleAdd}
            className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-3.5 dark:border-[#1d2b24] dark:bg-[#0c120f]"
            noValidate
          >
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Agregar nueva suscripción o cargo fijo
            </p>

            <div>
              <label
                htmlFor="ae-desc"
                className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400"
              >
                Nombre (Ej: Spotify, Netflix, Internet)
              </label>
              <input
                id="ae-desc"
                type="text"
                maxLength={60}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Spotify Premium"
                className="surface-input h-10 w-full rounded-xl px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="ae-amount"
                  className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                >
                  Monto (CLP)
                </label>
                <input
                  id="ae-amount"
                  type="number"
                  inputMode="numeric"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="surface-input tabular-nums h-10 w-full rounded-xl px-3 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label
                  htmlFor="ae-day"
                  className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400"
                >
                  Día de cobro
                </label>
                <select
                  id="ae-day"
                  value={payDay}
                  onChange={(e) => setPayDay(Number(e.target.value))}
                  className="surface-input h-10 w-full rounded-xl px-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none dark:text-slate-100"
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
            </div>

            <div>
              <label
                htmlFor="ae-category"
                className="mb-1 block text-[11px] font-medium text-slate-600 dark:text-slate-400"
              >
                Categoría
              </label>
              <select
                id="ae-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="surface-input h-10 w-full rounded-xl px-3 text-sm font-medium text-slate-900 focus:border-emerald-500 focus:outline-none dark:text-slate-100"
              >
                {EXPENSE_CATEGORIES.map((cat) => (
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
              disabled={saving}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4 stroke-[2.5]" />
              )}
              <span>{saving ? 'Guardando...' : 'Agregar Pago Fijo'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
