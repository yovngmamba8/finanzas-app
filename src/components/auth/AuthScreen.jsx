import { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserPlus,
} from 'lucide-react'
import { getRememberSession, setRememberSession } from '../../lib/supabase'

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.28a12 12 0 0 0 0 10.76l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.09c.95-2.84 3.6-4.95 6.72-4.95Z"
      />
    </svg>
  )
}

export function AuthScreen({
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  isDark,
  onToggleTheme,
}) {
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [mode, setMode] = useState('login') // 'login' | 'register' | 'reset'
  const [rememberMe, setRememberMe] = useState(() => getRememberSession())
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  const handleToggleRemember = (checked) => {
    setRememberMe(checked)
    setRememberSession(checked)
  }

  const handleGoogle = async () => {
    setErrorMsg('')
    setInfoMsg('')
    setRememberSession(rememberMe)
    setGoogleLoading(true)
    const { error } = await onGoogleSignIn()
    if (error) {
      setErrorMsg(error.message || 'No se pudo iniciar sesión con Google.')
      setGoogleLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (!email.trim()) {
      setErrorMsg('Ingresa tu correo electrónico.')
      return
    }
    if (mode !== 'reset' && password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setRememberSession(rememberMe)
    setSubmitting(true)

    if (mode === 'login') {
      const { error } = await onEmailSignIn(email, password)
      if (error) {
        setErrorMsg('Credenciales inválidas o usuario no confirmado.')
      }
    } else if (mode === 'register') {
      const { data, error } = await onEmailSignUp(email, password)
      if (error) {
        setErrorMsg(error.message || 'No se pudo crear la cuenta.')
      } else if (!data?.session) {
        setInfoMsg('Cuenta creada. Revisa tu correo para confirmar tu acceso.')
        setMode('login')
      }
    } else if (mode === 'reset') {
      const { error } = await onResetPassword(email)
      if (error) {
        setErrorMsg(error.message || 'No se pudo enviar el correo de recuperación.')
      } else {
        setInfoMsg('Te enviamos un enlace para restablecer tu contraseña.')
      }
    }

    setSubmitting(false)
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      {/* Glow ambiental sutil en dark mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-500/15" />
      </div>

      {/* Toggle de tema accesible */}
      <div className="fixed top-4 right-4 z-10">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="surface-card flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 shadow-sm transition hover:border-emerald-500/50 hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-300 dark:hover:text-emerald-400"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>

      <main className="surface-card relative z-10 w-full max-w-md rounded-3xl p-6 shadow-2xl sm:p-8">
        {/* Marca */}
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/logo.png"
            alt="Logo Finanzas Personales"
            className="mb-4 h-20 w-20 rounded-2xl object-cover shadow-lg shadow-emerald-500/15 ring-1 ring-emerald-500/25"
          />
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Finanzas Personales
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Accede a tu portal financiero inteligente
          </p>
        </div>

        {/* Mensajes */}
        {errorMsg && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-300"
          >
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div
            role="status"
            className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-800 dark:text-emerald-300"
          >
            {infoMsg}
          </div>
        )}

        {/* Opción Mantener sesión iniciada (aplica a Google OAuth y Correo) */}
        <label
          htmlFor="remember-session"
          className="mb-4 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5 transition hover:border-emerald-500/40 dark:border-[#1d2b24] dark:bg-[#0c120f]"
        >
          <input
            id="remember-session"
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => handleToggleRemember(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-emerald-500 focus:ring-2 focus:ring-emerald-500/30 dark:border-slate-600"
          />
          <span className="text-xs leading-snug">
            <span className="block font-semibold text-slate-800 dark:text-slate-100">
              Mantener sesión iniciada
            </span>
            <span className="mt-0.5 block text-slate-500 dark:text-slate-400">
              {rememberMe
                ? 'Seguirás conectado aunque cierres la app.'
                : 'La sesión se cerrará automáticamente al cerrar la pestaña o app.'}
            </span>
          </span>
        </label>

        {/* Botón principal destacado: Google OAuth */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading || submitting}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:opacity-60"
        >
          {googleLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-xs">
              <GoogleIcon />
            </span>
          )}
          <span>{googleLoading ? 'Conectando con Google...' : 'Continuar con Google'}</span>
        </button>

        {/* Desplegable secundario: Correo y contraseña */}
        <div className="mt-5 border-t border-slate-200 pt-4 dark:border-[#1d2b24]">
          <button
            type="button"
            onClick={() => {
              setShowEmailForm((prev) => !prev)
              setErrorMsg('')
              setInfoMsg('')
            }}
            aria-expanded={showEmailForm}
            className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-500 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-slate-200"
          >
            <span className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Otras opciones (Correo y contraseña)
            </span>
            {showEmailForm ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showEmailForm && (
            <div className="mt-4 space-y-4">
              {/* Selector de modo */}
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]">
                {[
                  { id: 'login', label: 'Ingresar' },
                  { id: 'register', label: 'Registrarse' },
                  { id: 'reset', label: 'Recuperar' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id)
                      setErrorMsg('')
                      setInfoMsg('')
                    }}
                    className={`rounded-lg py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                      mode === tab.id
                        ? 'bg-emerald-500 text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Correo Electrónico
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="surface-input h-11 w-full rounded-xl pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                {mode !== 'reset' && (
                  <div>
                    <label
                      htmlFor="auth-password"
                      className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Contraseña
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="auth-password"
                        type="password"
                        autoComplete={
                          mode === 'register' ? 'new-password' : 'current-password'
                        }
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="surface-input h-11 w-full rounded-xl pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting || googleLoading}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-emerald-500 disabled:opacity-60 dark:text-emerald-300"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : mode === 'login' ? (
                    <LogIn className="h-4 w-4" />
                  ) : mode === 'register' ? (
                    <UserPlus className="h-4 w-4" />
                  ) : (
                    <KeyRound className="h-4 w-4" />
                  )}
                  <span>
                    {mode === 'login'
                      ? 'Ingresar con Correo'
                      : mode === 'register'
                      ? 'Crear Cuenta'
                      : 'Enviar Enlace de Recuperación'}
                  </span>
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Sello de seguridad */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400/90">
          <ShieldCheck className="h-4 w-4" />
          <span>Acceso Seguro con Supabase Auth</span>
        </div>
      </main>
    </div>
  )
}
