import { Download, MonitorDown, Smartphone, X } from 'lucide-react'

export function InstallPromptBanner({
  platform,
  canDirectInstall,
  onInstall,
  onDismiss,
}) {
  const subtitle = canDirectInstall
    ? platform === 'desktop'
      ? 'Instálala como aplicación en tu computador'
      : 'Descárgala directo en tu teléfono'
    : platform === 'ios'
    ? 'Agrégala a tu pantalla de inicio en iPhone / iPad'
    : platform === 'android'
    ? 'Instálala desde el menú de tu navegador Android'
    : 'Instálala como app de escritorio desde tu navegador'

  const ctaLabel = canDirectInstall
    ? 'Instalar App'
    : platform === 'ios'
    ? 'Cómo instalar'
    : 'Ver cómo instalar'

  return (
    <aside
      aria-label="Instalar aplicación"
      className="surface-card flex items-center justify-between gap-3 rounded-2xl p-3.5 shadow-sm"
    >
      <div className="flex min-w-0 items-center gap-3">
        <img
          src="/logo.png"
          alt="Logo FinanceApp"
          className="h-10 w-10 shrink-0 rounded-xl object-cover ring-1 ring-emerald-500/25"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            Instala FinanceApp
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onInstall}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-500 px-3 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500"
        >
          {canDirectInstall ? (
            <Download className="h-3.5 w-3.5" />
          ) : platform === 'desktop' ? (
            <MonitorDown className="h-3.5 w-3.5" />
          ) : (
            <Smartphone className="h-3.5 w-3.5" />
          )}
          <span>{ctaLabel}</span>
        </button>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Cerrar aviso de instalación"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  )
}
