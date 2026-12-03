import { useMemo, useState } from 'react'
import {
  Check,
  Circle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Moon,
  Sun,
} from 'lucide-react'
import {
  evaluatePasswordRules,
  MIN_PASSWORD_LENGTH,
  validateRegisterPassword,
} from '../../lib/authValidation'

function RuleItem({ met, label }) {
  return (
    <li
      className={`flex items-center gap-2 text-xs transition-colors ${
        met
          ? 'font-medium text-emerald-700 dark:text-emerald-400'
          : 'text-slate-500 dark:text-slate-400'
      }`}
    >
      {met ? (
        <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
      ) : (
        <Circle className="h-3 w-3 shrink-0 opacity-60" />
      )}
      <span>{label}</span>
    </li>
  )
}

export function ResetPasswordScreen({
  onUpdatePassword,
  onSignOut,
  isDark,
  onToggleTheme,
}) {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const rules = useMemo(
    () => evaluatePasswordRules(password, confirmPassword),
    [password, confirmPassword]
  )

  const isValid =
    rules.minLength && rules.hasNumber && rules.hasSpecial && rules.matches

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    const check = validateRegisterPassword(password, confirmPassword)
    if (!check.valid) {
      setErrorMsg(check.error)
      return
    }

    setSaving(true)
    const { error } = await onUpdatePassword(password)
    if (error) {
      setErrorMsg(error.message || 'No se pudo actualizar tu contraseña.')
      setSaving(false)
    }
  }

  return (
    <div className="safe-area-screen relative flex min-h-dvh flex-col items-center justify-center px-4 sm:py-10">
      <div className="relative z-10 w-full max-w-md space-y-3">
        {/* Barra superior en flujo normal (nunca se superpone en móvil) */}
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="surface-card flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 shadow-sm transition hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-300 dark:hover:text-emerald-400"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Cancelar y cerrar sesión"
            className="surface-card flex h-10 w-10 items-center justify-center rounded-xl text-slate-700 shadow-sm transition hover:border-rose-500/50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-300 dark:hover:text-rose-400"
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
              Nueva Contraseña
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Define una nueva contraseña segura para recuperar tu acceso.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="recovery-password"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Nueva Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="recovery-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  className="surface-input h-11 w-full rounded-xl pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="recovery-confirm"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Repetir Nueva Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="recovery-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={MIN_PASSWORD_LENGTH}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu nueva contraseña"
                  className="surface-input h-11 w-full rounded-xl pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Ocultar confirmación' : 'Ver confirmación'}
                  className="absolute top-1/2 right-2.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <ul
              aria-live="polite"
              className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 dark:border-[#1d2b24] dark:bg-[#0c120f]"
            >
              <RuleItem
                met={rules.minLength}
                label={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres`}
              />
              <RuleItem met={rules.hasNumber} label="Contiene al menos un número (0-9)" />
              <RuleItem
                met={rules.hasSpecial}
                label="Contiene al menos un carácter especial (!@#$%&*)"
              />
              <RuleItem met={rules.matches} label="Las contraseñas coinciden" />
            </ul>

            <button
              type="submit"
              disabled={saving || !isValid}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <KeyRound className="h-4 w-4" />
              )}
              <span>{saving ? 'Guardando...' : 'Guardar Nueva Contraseña'}</span>
            </button>
          </form>
        </main>
      </div>
    </div>
  )
}
