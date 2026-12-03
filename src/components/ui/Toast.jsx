import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export function Toast({ toast, onClose }) {
  if (!toast) return null

  const isError = toast.type === 'error'

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 px-1"
    >
      <div
        className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md transition-all ${
          isError
            ? 'border-rose-500/40 bg-rose-50 text-rose-900 dark:bg-[#1f1014] dark:text-rose-200'
            : 'border-emerald-500/40 bg-emerald-50 text-emerald-950 dark:bg-[#0e1f18] dark:text-emerald-200'
        }`}
      >
        {isError ? (
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-500" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
        )}
        <span className="flex-1 leading-snug">{toast.message}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar notificación"
          className="rounded-lg p-1 opacity-70 transition hover:opacity-100 focus-visible:outline-2 focus-visible:outline-emerald-500"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
