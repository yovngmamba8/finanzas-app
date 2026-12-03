import { useState } from 'react'
import {
  Calendar,
  Check,
  Download,
  LogOut,
  MonitorDown,
  Moon,
  Pencil,
  Smartphone,
  Sun,
  X,
} from 'lucide-react'
import { MONTHS_ES } from '../../constants/finance'

export function Header({
  user,
  displayName,
  onUpdateDisplayName,
  selectedMonth,
  selectedYear,
  onChangeMonth,
  onChangeYear,
  isDark,
  onToggleTheme,
  onSignOut,
  canShowInstall,
  canDirectInstall,
  platform,
  onInstallApp,
}) {
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(displayName)
  const [savingName, setSavingName] = useState(false)

  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 7 }, (_, i) => currentYear - 2 + i)

  const startEditing = () => {
    setNameDraft(displayName)
    setEditingName(true)
  }

  const handleSaveName = async (e) => {
    e.preventDefault()
    const clean = nameDraft.trim()
    if (clean.length < 2) return
    setSavingName(true)
    const { error } = await onUpdateDisplayName(clean)
    setSavingName(false)
    if (!error) {
      setEditingName(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-[#f4f7f5]/95 backdrop-blur-md dark:border-[#1d2b24] dark:bg-[#090d0b]/95">
      <div className="safe-area-top mx-auto max-w-6xl px-4 pb-3.5 sm:px-6">
        {/* Fila superior: Marca + Saludo + Correo */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Logo FinanceApp"
                className="h-9 w-9 shrink-0 rounded-lg object-cover shadow-xs ring-1 ring-emerald-500/25"
              />
              <h1 className="truncate text-lg font-bold tracking-tight text-emerald-700 dark:text-emerald-400 sm:text-xl">
                FinanceApp
              </h1>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
              {editingName ? (
                <form
                  onSubmit={handleSaveName}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    maxLength={40}
                    autoFocus
                    aria-label="Editar nombre"
                    className="surface-input h-7 w-36 rounded-lg px-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={savingName || nameDraft.trim().length < 2}
                    aria-label="Guardar nombre"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    aria-label="Cancelar edición"
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200 text-slate-700 transition hover:bg-slate-300 dark:bg-white/10 dark:text-slate-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    Hola, {displayName}
                  </span>
                  <button
                    type="button"
                    onClick={startEditing}
                    title="Editar nombre"
                    aria-label="Editar tu nombre"
                    className="rounded-md p-1 text-slate-500 transition hover:bg-slate-200/70 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-emerald-400"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              )}

              {user?.email && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <span className="truncate text-slate-500 dark:text-slate-400">
                    {user.email}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Controles: Instalar PWA, Tema, Selector Mes/Año y Cerrar Sesión */}
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {canShowInstall && (
              <button
                type="button"
                onClick={onInstallApp}
                title={
                  canDirectInstall
                    ? 'Instalar aplicación'
                    : platform === 'ios'
                    ? 'Cómo instalar en iPhone / iPad'
                    : 'Cómo instalar la aplicación'
                }
                aria-label="Instalar aplicación"
                className="surface-card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-emerald-600 transition hover:border-emerald-500/50 hover:bg-emerald-500/10 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-emerald-400"
              >
                {canDirectInstall ? (
                  <Download className="h-4 w-4" />
                ) : platform === 'desktop' ? (
                  <MonitorDown className="h-4 w-4" />
                ) : (
                  <Smartphone className="h-4 w-4" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="surface-card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-slate-700 transition hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-200 dark:hover:text-emerald-400"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="surface-card flex h-10 flex-1 items-center gap-1.5 rounded-xl px-2.5 sm:flex-initial">
              <Calendar className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
                Mes:
              </span>
              <select
                aria-label="Seleccionar mes"
                value={selectedMonth}
                onChange={(e) => onChangeMonth(Number(e.target.value))}
                className="bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
              >
                {MONTHS_ES.map((month, idx) => (
                  <option
                    key={month}
                    value={idx}
                    className="bg-white text-slate-900 dark:bg-[#101714] dark:text-slate-100"
                  >
                    {month}
                  </option>
                ))}
              </select>
              <select
                aria-label="Seleccionar año"
                value={selectedYear}
                onChange={(e) => onChangeYear(Number(e.target.value))}
                className="bg-transparent text-sm font-medium text-slate-600 focus:outline-none dark:text-slate-300"
              >
                {years.map((yr) => (
                  <option
                    key={yr}
                    value={yr}
                    className="bg-white text-slate-900 dark:bg-[#101714] dark:text-slate-100"
                  >
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onSignOut}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="surface-card flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-amber-600 transition hover:border-rose-500/50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-amber-400 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
