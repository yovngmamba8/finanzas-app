import { useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  TRANSACTION_TYPES,
} from '../../constants/finance'
import { resolveChileBusinessDate } from '../../lib/chileBusinessDays'
import { formatCLP, formatDateToISO } from '../../lib/formatters'

const ITEMS_PER_PAGE = 4

function chunkTemplates(items, size) {
  const pages = []
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size))
  }
  return pages
}

function buildFrequentSuggestions(transactions) {
  const map = new Map()

  for (const tx of transactions) {
    const cleanDesc = (tx.description ?? '').trim()
    if (!cleanDesc) continue
    const key = cleanDesc.toLowerCase()
    const existing = map.get(key)
    if (existing) {
      existing.count += 1
    } else {
      map.set(key, {
        description: cleanDesc,
        amount: Number(tx.amount) || 0,
        type:
          tx.type === TRANSACTION_TYPES.INGRESO
            ? TRANSACTION_TYPES.INGRESO
            : TRANSACTION_TYPES.EGRESO,
        category: tx.category?.trim() || 'Otros',
        count: 1,
      })
    }
  }

  return Array.from(map.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
}

export function QuickTemplates({
  templates,
  transactions,
  onSaveTemplates,
  onQuickAdd,
}) {
  const carouselRef = useRef(null)
  const [activePage, setActivePage] = useState(0)
  const [addingId, setAddingId] = useState(null)
  const [removingId, setRemovingId] = useState(null)
  const [templateToDelete, setTemplateToDelete] = useState(null)

  // Estado del modal de creación
  const [modalOpen, setModalOpen] = useState(false)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [type, setType] = useState(TRANSACTION_TYPES.EGRESO)
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [formError, setFormError] = useState('')

  const pages = useMemo(
    () => chunkTemplates(templates, ITEMS_PER_PAGE),
    [templates]
  )

  const suggestions = useMemo(
    () => buildFrequentSuggestions(transactions),
    [transactions]
  )

  const categoriesForType =
    type === TRANSACTION_TYPES.INGRESO ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  const safeActivePage = Math.min(activePage, Math.max(0, pages.length - 1))

  const scrollToPage = (pageIndex) => {
    const container = carouselRef.current
    if (!container) return
    const bounded = Math.max(0, Math.min(pageIndex, pages.length - 1))
    container.scrollTo({
      left: bounded * container.clientWidth,
      behavior: 'smooth',
    })
    setActivePage(bounded)
  }

  const handleScroll = () => {
    const container = carouselRef.current
    if (!container || container.clientWidth === 0) return
    const nextPage = Math.round(container.scrollLeft / container.clientWidth)
    if (nextPage !== activePage) {
      setActivePage(nextPage)
    }
  }

  const openModal = () => {
    setType(TRANSACTION_TYPES.EGRESO)
    setCategory(EXPENSE_CATEGORIES[0])
    setDescription('')
    setAmount('')
    setFormError('')
    setModalOpen(true)
  }

  const handleTypeChange = (nextType) => {
    setType(nextType)
    const nextCats =
      nextType === TRANSACTION_TYPES.INGRESO
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES
    if (!nextCats.includes(category)) {
      setCategory(nextCats[0])
    }
  }

  const applySuggestion = (sug) => {
    setType(sug.type)
    const validCats =
      sug.type === TRANSACTION_TYPES.INGRESO
        ? INCOME_CATEGORIES
        : EXPENSE_CATEGORIES
    setCategory(validCats.includes(sug.category) ? sug.category : validCats[0])
    setDescription(sug.description)
    setAmount(sug.amount > 0 ? String(Math.round(sug.amount)) : '')
    setFormError('')
  }

  const handleCreateTemplate = async (e) => {
    e.preventDefault()
    setFormError('')

    const cleanDesc = description.trim()
    const numericAmount = Number(amount)

    if (!cleanDesc) {
      setFormError('Ingresa un concepto para este acceso rápido.')
      return
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormError('Ingresa un monto válido mayor a 0.')
      return
    }

    const newTemplate = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `qt-${Date.now()}`,
      description: cleanDesc,
      amount: Math.round(numericAmount),
      type,
      category,
    }

    setSavingTemplate(true)
    const nextTemplates = [...templates, newTemplate]
    const res = await onSaveTemplates(nextTemplates)
    setSavingTemplate(false)

    if (!res?.error) {
      setModalOpen(false)
      const targetPage = Math.floor((nextTemplates.length - 1) / ITEMS_PER_PAGE)
      setTimeout(() => scrollToPage(targetPage), 80)
    }
  }

  const handleConfirmDeleteTemplate = async () => {
    if (!templateToDelete) return
    const targetId = templateToDelete.id
    setRemovingId(targetId)
    const nextTemplates = templates.filter((item) => item.id !== targetId)
    await onSaveTemplates(nextTemplates)
    setRemovingId(null)
    setTemplateToDelete(null)
  }

  const handleOneTapAdd = async (tpl) => {
    setAddingId(tpl.id)
    const todayISO = formatDateToISO(new Date())
    const businessDateInfo = resolveChileBusinessDate(todayISO)

    await onQuickAdd(
      {
        date: businessDateInfo.formattedDate,
        description: tpl.description,
        amount: Number(tpl.amount),
        type: tpl.type,
        category: tpl.category,
      },
      businessDateInfo
    )
    setAddingId(null)
  }

  return (
    <section
      aria-labelledby="quick-templates-title"
      className="surface-card rounded-2xl p-5 sm:p-6"
    >
      {/* Cabecera de sección */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Zap className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="quick-templates-title"
              className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-slate-50"
            >
              Accesos Rápidos
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Registro en 1 toque con la fecha de hoy
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {pages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => scrollToPage(safeActivePage - 1)}
                disabled={safeActivePage === 0}
                aria-label="Página anterior de accesos rápidos"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 disabled:opacity-35 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToPage(safeActivePage + 1)}
                disabled={safeActivePage >= pages.length - 1}
                aria-label="Página siguiente de accesos rápidos"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 disabled:opacity-35 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-300 dark:hover:text-emerald-400"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {templates.length > 0 && (
            <button
              type="button"
              onClick={openModal}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-emerald-300"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Nuevo</span>
            </button>
          )}
        </div>
      </div>

      {/* Vista vacía o Carrusel paginado de 2x2 (máx 4 tarjetas por vista) */}
      {templates.length === 0 ? (
        <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-8 text-center dark:border-[#1d2b24] dark:bg-[#0c120f]">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Zap className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
            ¿Tienes gastos o ingresos recurrentes?
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
            Guarda tus movimientos frecuentes (arriendo, café, pasajes, sueldo) y regístralos en un
            solo toque.
          </p>
          <button
            type="button"
            onClick={openModal}
            className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-xs font-semibold text-slate-950 shadow-sm shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Crear acceso rápido</span>
          </button>
        </div>
      ) : (
        <>
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="mt-4 flex snap-x snap-mandatory items-start overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {pages.map((pageItems, pageIdx) => (
              <div
                key={`page-${pageIdx}`}
                className="grid w-full shrink-0 snap-start grid-cols-2 content-start items-start gap-3"
              >
                {pageItems.map((tpl) => {
                  const isIncome = tpl.type === TRANSACTION_TYPES.INGRESO
                  const isAdding = addingId === tpl.id
                  const isRemoving = removingId === tpl.id

                  return (
                    <article
                      key={tpl.id}
                      className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 transition hover:border-emerald-500/40 dark:border-[#1d2b24] dark:bg-[#0c120f]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              isIncome
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {tpl.category || 'Otros'}
                          </span>

                          <button
                            type="button"
                            onClick={() => setTemplateToDelete(tpl)}
                            disabled={isRemoving}
                            aria-label={`Eliminar acceso rápido ${tpl.description}`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
                          >
                            {isRemoving ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>

                        <p className="mt-2 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {tpl.description}
                        </p>
                        <p
                          className={`tabular-nums mt-0.5 text-base font-bold ${
                            isIncome
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {isIncome ? '+' : '-'}
                          {formatCLP(tpl.amount)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOneTapAdd(tpl)}
                        disabled={isAdding}
                        className="mt-3 flex h-9 w-full items-center justify-center gap-1 rounded-lg bg-emerald-500 px-2.5 text-xs font-semibold text-slate-950 shadow-xs transition hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:opacity-60"
                      >
                        {isAdding ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                        )}
                        <span>{isAdding ? 'Agregando...' : 'Agregar'}</span>
                      </button>
                    </article>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Indicadores de página (dots) */}
          {pages.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              {pages.map((_, idx) => (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  onClick={() => scrollToPage(idx)}
                  aria-label={`Ir a página ${idx + 1} de accesos rápidos`}
                  className={`h-2 rounded-full transition-all ${
                    safeActivePage === idx
                      ? 'w-6 bg-emerald-500'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
                  }`}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal de confirmación para eliminar acceso rápido */}
      {templateToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-template-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => {
            if (!removingId) setTemplateToDelete(null)
          }}
        >
          <div
            className="surface-card w-full max-w-sm rounded-3xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h3
                  id="delete-template-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-50"
                >
                  ¿Estás seguro de eliminar?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Se eliminará el acceso rápido{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {templateToDelete.description}
                  </strong>{' '}
                  ({formatCLP(templateToDelete.amount)}). Los movimientos ya registrados no se
                  verán afectados.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTemplateToDelete(null)}
                disabled={Boolean(removingId)}
                className="flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-200 dark:hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTemplate}
                disabled={Boolean(removingId)}
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-rose-500 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-600 disabled:opacity-60"
              >
                {removingId ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                <span>{removingId ? 'Eliminando...' : 'Sí, eliminar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para crear acceso rápido */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-template-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="surface-card w-full max-w-md rounded-3xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3
                  id="quick-template-modal-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-50"
                >
                  Nuevo Acceso Rápido
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Se sincroniza con tu cuenta para registrarlo en 1 toque.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar modal"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Sugerencias automáticas desde el historial (máx 3 chips) */}
            {suggestions.length > 0 && (
              <div className="mt-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Frecuentes en tu historial</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((sug) => (
                    <button
                      key={`${sug.description}-${sug.type}`}
                      type="button"
                      onClick={() => applySuggestion(sug)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-800 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      <span className="max-w-32 truncate">{sug.description}</span>
                      <span className="tabular-nums opacity-75">
                        {formatCLP(sug.amount)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleCreateTemplate} className="mt-4 space-y-3.5" noValidate>
              {/* Tipo */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]">
                <button
                  type="button"
                  onClick={() => handleTypeChange(TRANSACTION_TYPES.EGRESO)}
                  className={`h-9 rounded-lg text-xs font-semibold transition ${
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
                  className={`h-9 rounded-lg text-xs font-semibold transition ${
                    type === TRANSACTION_TYPES.INGRESO
                      ? 'bg-emerald-500 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  Ingreso
                </button>
              </div>

              {/* Categoría */}
              <div>
                <label
                  htmlFor="qt-category"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Categoría
                </label>
                <select
                  id="qt-category"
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
                  htmlFor="qt-description"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Concepto
                </label>
                <input
                  id="qt-description"
                  type="text"
                  maxLength={80}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ej: Café, Metro, Arriendo, Sueldo"
                  className="surface-input h-11 w-full rounded-xl px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              {/* Monto */}
              <div>
                <label
                  htmlFor="qt-amount"
                  className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
                >
                  Monto (CLP)
                </label>
                <input
                  id="qt-amount"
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

              {formError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
                >
                  {formError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingTemplate}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:opacity-60"
              >
                {savingTemplate ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                )}
                <span>{savingTemplate ? 'Guardando...' : 'Guardar Acceso Rápido'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
