import { MONTHS_ES } from '../constants/finance'
import { formatDateToDMY, parseISOToLocalDate } from './formatters'

// Algoritmo anónimo gregoriano para calcular Domingo de Pascua
function getEasterSunday(year) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month, day)
}

function addDays(date, days) {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  next.setDate(next.getDate() + days)
  return next
}

function toKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

// Aplica regla de traslado a lunes para feriados móviles en Chile (Ley 19.668)
function applyChileMondayRule(date) {
  const dow = date.getDay()
  if (dow === 2) return addDays(date, -1) // Martes -> Lunes anterior
  if (dow === 3) return addDays(date, -2) // Miércoles -> Lunes anterior
  if (dow === 4) return addDays(date, -3) // Jueves -> Lunes anterior
  if (dow === 5) return addDays(date, 3) // Viernes -> Lunes siguiente
  return date
}

// Feriados legales y bancarios de Chile para un año dado
export function getChileHolidaysMap(year) {
  const map = new Map()
  const set = (date, name) => map.set(toKey(date), name)

  // Feriados fijos
  set(new Date(year, 0, 1), 'Año Nuevo')
  set(new Date(year, 4, 1), 'Día Internacional del Trabajo')
  set(new Date(year, 4, 21), 'Día de las Glorias Navales')
  set(new Date(year, 5, 20), 'Día Nacional de los Pueblos Indígenas')
  set(new Date(year, 6, 16), 'Día de la Virgen del Carmen')
  set(new Date(year, 7, 15), 'Asunción de la Virgen')
  set(new Date(year, 8, 18), 'Independencia Nacional')
  set(new Date(year, 8, 19), 'Día de las Glorias del Ejército')
  set(new Date(year, 10, 1), 'Día de Todos los Santos')
  set(new Date(year, 11, 8), 'Inmaculada Concepción')
  set(new Date(year, 11, 25), 'Navidad')
  set(new Date(year, 11, 31), 'Feriado Bancario')

  // Semana Santa
  const easter = getEasterSunday(year)
  set(addDays(easter, -2), 'Viernes Santo')
  set(addDays(easter, -1), 'Sábado Santo')

  // Feriados con regla de traslado (San Pedro y San Pablo / Encuentro de Dos Mundos)
  set(applyChileMondayRule(new Date(year, 5, 29)), 'San Pedro y San Pablo')
  set(applyChileMondayRule(new Date(year, 9, 12)), 'Encuentro de Dos Mundos')

  // Día de las Iglesias Evangélicas y Protestantes (31 oct -> regla especial martes/miércoles)
  const oct31 = new Date(year, 9, 31)
  if (oct31.getDay() === 2) {
    set(new Date(year, 9, 27), 'Día de las Iglesias Evangélicas')
  } else if (oct31.getDay() === 3) {
    set(new Date(year, 10, 2), 'Día de las Iglesias Evangélicas')
  } else {
    set(oct31, 'Día de las Iglesias Evangélicas')
  }

  // Feriado adicional Fiestas Patrias (17 o 20 sep cuando 18-19 caen en mar-mié o mié-jue)
  const sep18Dow = new Date(year, 8, 18).getDay()
  if (sep18Dow === 2) set(new Date(year, 8, 17), 'Fiestas Patrias')
  if (sep18Dow === 3) set(new Date(year, 8, 20), 'Fiestas Patrias')

  return map
}

export function isChileNonBusinessDay(date) {
  const dow = date.getDay()
  if (dow === 0 || dow === 6) return true
  const holidays = getChileHolidaysMap(date.getFullYear())
  return holidays.has(toKey(date))
}

/**
 * Calcula el último día hábil bancario de un mes en Chile.
 * Ej: en Mayo 2026 (30 sáb, 31 dom), retorna viernes 29/05/2026.
 */
export function getLastChileBusinessDayOfMonth(year, monthIndex) {
  let cursor = new Date(year, monthIndex + 1, 0)
  while (isChileNonBusinessDay(cursor)) {
    cursor = addDays(cursor, -1)
  }
  return cursor
}

/**
 * Determina a qué mes presupuestario pertenece una fecha dada:
 * - Si cae desde el último día hábil bancario del mes en adelante (ej. pago del 29, 30 o 31),
 *   se contabiliza en el presupuesto del MES SIGUIENTE, conservando su fecha real.
 * - En cualquier otro día del mes (incluidos fines de semana normales), contabiliza en su mismo mes.
 */
export function getBudgetPeriodForDate(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const lastBizDay = getLastChileBusinessDayOfMonth(year, month)

  if (date.getDate() >= lastBizDay.getDate()) {
    const nextMonthDate = new Date(year, month + 1, 1)
    return {
      budgetMonthIndex: nextMonthDate.getMonth(),
      budgetMonthName: MONTHS_ES[nextMonthDate.getMonth()],
      budgetYear: nextMonthDate.getFullYear(),
      crossesMonth: true,
      lastBusinessDay: lastBizDay.getDate(),
    }
  }

  return {
    budgetMonthIndex: month,
    budgetMonthName: MONTHS_ES[month],
    budgetYear: year,
    crossesMonth: false,
    lastBusinessDay: lastBizDay.getDate(),
  }
}

/**
 * Mantiene SIEMPRE la fecha real seleccionada ("DD/MM/YYYY"), sin moverla al día siguiente,
 * e informa el mes presupuestario donde se contabilizará.
 */
export function resolveChileBusinessDate(isoDateStr) {
  const inputDate = parseISOToLocalDate(isoDateStr) ?? new Date()
  const period = getBudgetPeriodForDate(inputDate)

  return {
    inputDate,
    formattedDate: formatDateToDMY(inputDate),
    ...period,
  }
}
