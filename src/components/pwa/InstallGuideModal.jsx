import {
  AlertCircle,
  CheckCircle2,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  X,
} from 'lucide-react'

export function InstallGuideModal({ open, platform, isIosSafari, onClose }) {
  if (!open) return null

  const isIos = platform === 'ios'
  const isAndroid = platform === 'android'

  const title = isIos
    ? 'Instalar en iPhone / iPad'
    : isAndroid
    ? 'Instalar en Android'
    : 'Instalar en PC / Escritorio'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs sm:items-center"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-md rounded-3xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Logo FinanceApp"
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-emerald-500/25"
            />
            <div>
              <h2
                id="pwa-install-title"
                className="text-base font-bold text-slate-900 dark:text-slate-50"
              >
                {title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Guárdala como app directa en tu dispositivo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar instrucciones"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isIos && !isIosSafari && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              En iOS debes abrir esta página en <strong>Safari</strong> para poder instalarla en
              tu pantalla de inicio.
            </span>
          </div>
        )}

        {isIos ? (
          <ol className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                1
              </span>
              <div className="flex-1">
                <p className="font-semibold">Toca el botón Compartir</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Share className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  En la barra inferior de Safari (cuadrado con flecha hacia arriba).
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                2
              </span>
              <div className="flex-1">
                <p className="font-semibold">
                  Selecciona &ldquo;Agregar a pantalla de inicio&rdquo;
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <PlusSquare className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Desliza el menú hacia abajo hasta encontrar esa opción.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                3
              </span>
              <div className="flex-1">
                <p className="font-semibold">Confirma en &ldquo;Agregar&rdquo;</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Aparecerá con el logo oficial en tu pantalla de inicio.
                </p>
              </div>
            </li>
          </ol>
        ) : isAndroid ? (
          <ol className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                1
              </span>
              <div className="flex-1">
                <p className="font-semibold">Abre el menú de Chrome / Edge</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <MoreVertical className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Toca los tres puntos en la esquina superior derecha.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                2
              </span>
              <div className="flex-1">
                <p className="font-semibold">
                  Toca &ldquo;Instalar aplicación&rdquo; o &ldquo;Agregar a pantalla principal&rdquo;
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Confirma la instalación para abrirla como app nativa.
                </p>
              </div>
            </li>
          </ol>
        ) : (
          <ol className="mt-5 space-y-3 text-sm text-slate-700 dark:text-slate-200">
            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                1
              </span>
              <div className="flex-1">
                <p className="font-semibold">Busca el ícono de Instalar en la barra de direcciones</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Download className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  En Chrome, Edge o Brave aparece a la derecha de la URL.
                </p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-[#1d2b24] dark:bg-[#0c120f]">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                2
              </span>
              <div className="flex-1">
                <p className="font-semibold">O usa el menú del navegador (⋮)</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <MoreVertical className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  Ve a <strong>Guardar y compartir → Instalar FinanceApp</strong>.
                </p>
              </div>
            </li>
          </ol>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-emerald-500 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-500"
        >
          Entendido
        </button>
      </div>
    </div>
  )
}
