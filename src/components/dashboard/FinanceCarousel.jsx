import { useRef, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  PieChart,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { MONTHS_ES, TRANSACTION_TYPES } from '../../constants/finance'
import { formatCLP } from '../../lib/formatters'

const SLIDES = [
  { id: 'overview', label: 'Gráfico y Saldo' },
  { id: 'income', label: 'Ingresos' },
  { id: 'expense', label: 'Egresos' },
]

const INCOME_COLORS = ['#10B981', '#06B6D4', '#6366F1', '#84CC16', '#14B8A6']
const EXPENSE_COLORS = ['#F59E0B', '#F97316', '#EF4444', '#A855F7', '#EC4899']

function InteractiveDonut({
  segments,
  defaultLabel,
  defaultValue,
  defaultColorClass = 'text-slate-900 dark:text-slate-50',
  selectedKey,
  onSelectKey,
  ariaLabel,
}) {
  const size = 168
  const strokeWidth = 22
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const total = segments.reduce((acc, seg) => acc + (seg.value > 0 ? seg.value : 0), 0)

  const computedSegments = segments.reduce((acc, seg) => {
    const val = seg.value > 0 ? seg.value : 0
    const dash = total > 0 ? (val / total) * circumference : 0
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0
    acc.push({
      ...seg,
      dash,
      offset: prevOffset,
      nextOffset: prevOffset + dash,
      pct: total > 0 ? Math.round((val / total) * 100) : 0,
    })
    return acc
  }, [])

  const activeSegment = selectedKey
    ? computedSegments.find((seg) => seg.key === selectedKey) ?? null
    : null

  const centerLabel = activeSegment ? activeSegment.label : defaultLabel
  const centerValue = activeSegment ? formatCLP(activeSegment.value) : defaultValue
  const centerSub = activeSegment ? `${activeSegment.pct}% del total` : null

  return (
    <div className="flex flex-col items-center gap-3.5">
      <div className="relative flex h-42 w-42 shrink-0 items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 overflow-visible"
          role="img"
          aria-label={ariaLabel}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200 dark:text-[#1b2922]"
          />

          {total > 0 &&
            computedSegments.map((seg) => {
              if (seg.dash <= 0) return null
              const isSelected = activeSegment?.key === seg.key
              const isDimmed = Boolean(activeSegment) && !isSelected

              return (
                <circle
                  key={seg.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isSelected ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${seg.dash} ${circumference}`}
                  strokeDashoffset={-seg.offset}
                  strokeLinecap="butt"
                  opacity={isDimmed ? 0.35 : 1}
                  onClick={() => onSelectKey(isSelected ? null : seg.key)}
                  className="cursor-pointer transition-all duration-300"
                >
                  <title>
                    {seg.label}: {formatCLP(seg.value)} ({seg.pct}%)
                  </title>
                </circle>
              )
            })}
        </svg>

        {/* Centro interactivo: clic limpia la selección y vuelve al total */}
        <button
          type="button"
          onClick={() => onSelectKey(null)}
          aria-label="Mostrar total general"
          className="absolute inset-5 flex flex-col items-center justify-center rounded-full px-2 text-center focus-visible:outline-2 focus-visible:outline-emerald-500"
        >
          <span className="max-w-full truncate text-[10px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            {centerLabel}
          </span>
          <span
            className={`tabular-nums mt-0.5 max-w-full truncate text-lg font-bold tracking-tight ${
              activeSegment ? '' : defaultColorClass
            }`}
            style={activeSegment ? { color: activeSegment.color } : undefined}
          >
            {centerValue}
          </span>
          {centerSub && (
            <span className="tabular-nums mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {centerSub}
            </span>
          )}
        </button>
      </div>

      {/* Leyenda compacta: solo color + nombre de categoría (clicable) */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {computedSegments.map((seg) => {
          const isSelected = activeSegment?.key === seg.key
          return (
            <button
              key={seg.key}
              type="button"
              onClick={() => onSelectKey(isSelected ? null : seg.key)}
              aria-pressed={isSelected}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                isSelected
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-slate-900 shadow-xs dark:text-white'
                  : 'border-slate-200/80 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: seg.color }}
              />
              <span>{seg.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function FinanceCarousel({
  kpis,
  categorySummary,
  monthlyTransactions,
  selectedMonth,
  loading,
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [selectedBySlide, setSelectedBySlide] = useState({
    overview: null,
    income: null,
    expense: null,
  })
  const touchStartX = useRef(null)

  const monthName = MONTHS_ES[selectedMonth] ?? ''
  const monthUpper = monthName.toUpperCase()

  const incomeCount = monthlyTransactions.filter(
    (tx) => tx.type === TRANSACTION_TYPES.INGRESO
  ).length
  const expenseCount = monthlyTransactions.filter(
    (tx) => tx.type === TRANSACTION_TYPES.EGRESO
  ).length

  const overviewSegments = [
    {
      key: 'ingresos',
      label: 'Ingresos',
      value: loading ? 0 : kpis.totalIncome,
      color: '#10B981',
    },
    {
      key: 'egresos',
      label: 'Egresos',
      value: loading ? 0 : kpis.totalExpense,
      color: '#F59E0B',
    },
  ]

  const incomeSegments = categorySummary.ingresos.map((item, idx) => ({
    key: item.category,
    label: item.category,
    value: loading ? 0 : item.total,
    color: INCOME_COLORS[idx % INCOME_COLORS.length],
  }))

  const expenseSegments = categorySummary.egresos.map((item, idx) => ({
    key: item.category,
    label: item.category,
    value: loading ? 0 : item.total,
    color: EXPENSE_COLORS[idx % EXPENSE_COLORS.length],
  }))

  const setSlideSelection = (slideId, key) => {
    setSelectedBySlide((prev) => ({ ...prev, [slideId]: key }))
  }

  const goPrev = () =>
    setActiveIndex((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1))
  const goNext = () =>
    setActiveIndex((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1))

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    const delta = touchStartX.current - endX
    touchStartX.current = null
    if (Math.abs(delta) < 40) return
    if (delta > 0 && activeIndex < SLIDES.length - 1) {
      setActiveIndex((prev) => prev + 1)
    } else if (delta < 0 && activeIndex > 0) {
      setActiveIndex((prev) => prev - 1)
    }
  }

  return (
    <section
      aria-label="Resumen financiero en carrusel"
      className="surface-card overflow-hidden rounded-2xl p-5 sm:p-6"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Cabecera del carrusel: pestañas manuales + flechas */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Secciones del resumen financiero"
          className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-[#0a100d]"
        >
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              onClick={() => setActiveIndex(idx)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                activeIndex === idx
                  ? 'bg-emerald-500 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {slide.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Sección anterior"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-300 dark:hover:text-emerald-400"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente sección"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-500/50 hover:text-emerald-600 dark:border-[#1d2b24] dark:bg-[#0c120f] dark:text-slate-300 dark:hover:text-emerald-400"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Pista del carrusel (100% manual, sin movimiento automático) */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {/* SLIDE 1: Balance (Ingresos vs Egresos) */}
          <div className="w-full shrink-0">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <PieChart className="h-3.5 w-3.5 text-emerald-500" />
              <span>Balance ({monthUpper})</span>
            </div>
            <InteractiveDonut
              segments={overviewSegments}
              defaultLabel="Saldo Neto"
              defaultValue={loading ? '—' : formatCLP(kpis.netBalance)}
              defaultColorClass={
                kpis.netBalance < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-slate-50'
              }
              selectedKey={selectedBySlide.overview}
              onSelectKey={(key) => setSlideSelection('overview', key)}
              ariaLabel={`Balance: Ingresos ${formatCLP(kpis.totalIncome)}, Egresos ${formatCLP(kpis.totalExpense)}`}
            />
          </div>

          {/* SLIDE 2: Ingresos por categoría */}
          <div className="w-full shrink-0">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
              <span>
                Ingresos ({monthUpper}) · {incomeCount}{' '}
                {incomeCount === 1 ? 'mov.' : 'movs.'}
              </span>
            </div>
            <InteractiveDonut
              segments={incomeSegments}
              defaultLabel="Ingresos"
              defaultValue={loading ? '—' : formatCLP(kpis.totalIncome)}
              defaultColorClass="text-emerald-600 dark:text-emerald-400"
              selectedKey={selectedBySlide.income}
              onSelectKey={(key) => setSlideSelection('income', key)}
              ariaLabel={`Ingresos por categoría: total ${formatCLP(kpis.totalIncome)}`}
            />
          </div>

          {/* SLIDE 3: Egresos por categoría */}
          <div className="w-full shrink-0">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
              <TrendingDown className="h-3.5 w-3.5 text-amber-500" />
              <span>
                Egresos ({monthUpper}) · {expenseCount}{' '}
                {expenseCount === 1 ? 'mov.' : 'movs.'}
              </span>
            </div>
            <InteractiveDonut
              segments={expenseSegments}
              defaultLabel="Egresos"
              defaultValue={loading ? '—' : formatCLP(kpis.totalExpense)}
              defaultColorClass="text-amber-600 dark:text-amber-400"
              selectedKey={selectedBySlide.expense}
              onSelectKey={(key) => setSlideSelection('expense', key)}
              ariaLabel={`Egresos por categoría: total ${formatCLP(kpis.totalExpense)}`}
            />
          </div>
        </div>
      </div>

      {/* Indicadores de página (dots) */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Ir a ${slide.label}`}
            className={`h-2 rounded-full transition-all ${
              activeIndex === idx
                ? 'w-6 bg-emerald-500'
                : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700 dark:hover:bg-slate-500'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
