import { useState } from 'react'
import { ArrowRight, Loader2, LogOut, Moon, Sun, User } from 'lucide-react'

export function OnboardingName({
  user,
  onSaveName,
  onSignOut,
  isDark,
  onToggleTheme,
}) {
  const suggested =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    ''

  const [name, setName] = useState(suggested)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const clean = name.trim()
    if (clean.length < 2) {
      setErrorMsg('Ingresa al menos 2 caracteres para tu nombre o apodo.')
      return
    }
    setErrorMsg('')
    setSaving(true)
    const { error } = await onSaveName(clean)
    if (error) {
      setErrorMsg(error.message || 'No se pudo guardar tu nombre. Intenta nuevamente.')
      setSaving(false)
    }
  }

  return (
    <div className="safe-area-screen relative flex min-h-dvh flex-col items-center justify-center px-4 sm:py-10">
      <div className="w-full max-w-md space-y-3">
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="surface-card flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-300 dark:hover:text-emerald-400"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Cerrar sesión"
            className="surface-card flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 transition hover:border-rose-500/50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-300 dark:hover:text-rose-400"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>

        <main className="surface-card w-full rounded-3xl p-6 shadow-2xl sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src="/logo.png"
            alt="Logo FinanceApp"
            className="mb-4 h-20 w-20 rounded-2xl object-cover shadow-lg shadow-emerald-500/15 ring-1 ring-emerald-500/25"
          />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            ¡Bienvenido!
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            ¿Cómo te gustaría que te saludemos en tu portal financiero?
          </p>
          {user?.email && (
            <span className="mt-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-white/5 dark:text-slate-400">
              {user.email}
            </span>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="onboarding-name"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Tu nombre o apodo
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="onboarding-name"
                type="text"
                autoFocus
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Ariel"
                className="surface-input h-12 w-full rounded-xl pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Continuar al Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
        </main>
      </div>
    </div>
  )
}
