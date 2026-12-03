import { MONTHS_ES } from '../constants/finance'
import { formatDateToDMY, formatDateToISO, parseISOToLocalDate } from './formatters'

/**
 * Calcula la fecha del Domingo de Pascua (algoritmo gregoriano) para un año dado.
 */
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
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

/**
 * Aplica la regla chilena de feriados trasladables al lunes (Ley 19.668):
 * Martes/Miércoles/Jueves -> lunes anterior; Viernes -> lunes siguiente.
 */
function toMovableMonday(year, monthIndex, day) {
  const date = new Date(year, monthIndex, day)
  const dow = date.getDay() // 0=Dom, 1=Lun, ..., 6=Sab
  if (dow === 2) date.setDate(date.getDate() - 1)
  else if (dow === 3) date.setDate(date.getDate() - 2)
  else if (dow === 4) date.setDate(date.getDate() - 3)
  else if (dow === 5) date.setDate(date.getDate() + 3)
  return date
}

const holidaysCache = new Map()

/**
 * Retorna un Map<'YYYY-MM-DD', string> con los feriados legales y bancarios de Chile para un año.
 */
export function getChileHolidays(year) {
  if (holidaysCache.has(year)) return holidaysCache.get(year)

  const holidays = new Map()
  const add = (date, name) => {
    holidays.set(formatDateToISO(date), name)
  }

  // Feriados fijos
  add(new Date(year, 0, 1), 'Año Nuevo')
  add(new Date(year, 4, 1), 'Día del Trabajo')
  add(new Date(year, 4, 21), 'Día de las Glorias Navales')
  add(new Date(year, 6, 16), 'Día de la Virgen del Carmen')
  add(new Date(year, 7, 15), 'Asunción de la Virgen')
  add(new Date(year, 8, 18), 'Independencia Nacional')
  add(new Date(year, 8, 19), 'Día de las Glorias del Ejército')
  add(new Date(year, 10, 1), 'Día de Todos los Santos')
  add(new Date(year, 11, 8), 'Inmaculada Concepción')
  add(new Date(year, 11, 25), 'Navidad')
  add(new Date(year, 11, 31), 'Feriado Bancario')

  // Semana Santa
  const easter = getEasterSunday(year)
  const goodFriday = new Date(easter)
  goodFriday.setDate(easter.getDate() - 2)
  const holySaturday = new Date(easter)
  holySaturday.setDate(easter.getDate() - 1)
  add(goodFriday, 'Viernes Santo')
  add(holySaturday, 'Sábado Santo')

  // Día Nacional de los Pueblos Indígenas (solsticio de invierno: 20 o 21 de junio)
  const indigenousDay = year % 4 === 0 ? 20 : 21
  add(new Date(year, 5, indigenousDay), 'Día Nacional de los Pueblos Indígenas')

  // Feriados trasladables (Ley 19.668)
  add(toMovableMonday(year, 5, 29), 'San Pedro y San Pablo')
  add(toMovableMonday(year, 9, 12), 'Encuentro de Dos Mundos')

  // Día de las Iglesias Evangélicas y Protestantes (31 oct; si cae martes -> viernes anterior, si miércoles -> viernes siguiente)
  const evang = new Date(year, 9, 31)
  const evangDow = evang.getDay()
  if (evangDow === 2) evang.setDate(evang.getDate() - 4)
  else if (evangDow === 3) evang.setDate(evang.getDate() + 2)
  add(evang, 'Día de las Iglesias Evangélicas')

  // Feriado adicional de Fiestas Patrias (Ley 20.215: 17 sep si 18 cae martes; 20 sep si 19 cae jueves)
  const sep18Dow = new Date(year, 8, 18).getDay()
  if (sep18Dow === 2) {
    add(new Date(year, 8, 17), 'Fiestas Patrias')
  } else if (sep18Dow === 3) {
    add(new Date(year, 8, 20), 'Fiestas Patrias')
  }

  holidaysCache.set(year, holidays)
  return holidays
}

/**
 * Determina si una fecha es no hábil bancario en Chile y retorna la razón (o null si es hábil).
 */
export function getNonBusinessDayReason(date) {
  const dow = date.getDay()
  const holidays = getChileHolidays(date.getFullYear())
  const iso = formatDateToISO(date)

  if (holidays.has(iso)) {
    return `Feriado en Chile (${holidays.get(iso)})`
  }
  if (dow === 6) return 'Sábado (día no hábil bancario)'
  if (dow === 0) return 'Domingo (día no hábil bancario)'
  return null
}

/**
 * Calcula la fecha efectiva de contabilización bancaria en Chile a partir de un string "YYYY-MM-DD".
 * Si cae en fin de semana o feriado, avanza al siguiente día hábil bancario.
 */
export function resolveChileBusinessDate(isoDateStr) {
  const inputDate = parseISOToLocalDate(isoDateStr) || new Date()
  const effectiveDate = new Date(
    inputDate.getFullYear(),
    inputDate.getMonth(),
    inputDate.getDate()
  )

  const initialReason = getNonBusinessDayReason(effectiveDate)
  let wasAdjusted = false

  while (getNonBusinessDayReason(effectiveDate) !== null) {
    wasAdjusted = true
    effectiveDate.setDate(effectiveDate.getDate() + 1)
  }

  const budgetMonthIndex = effectiveDate.getMonth()
  const budgetYear = effectiveDate.getFullYear()
  const crossesMonth =
    effectiveDate.getMonth() !== inputDate.getMonth() ||
    effectiveDate.getFullYear() !== inputDate.getFullYear()

  return {
    inputDate,
    effectiveDate,
    inputISO: formatDateToISO(inputDate),
    effectiveISO: formatDateToISO(effectiveDate),
    formattedDate: formatDateToDMY(effectiveDate),
    wasAdjusted,
    reason: initialReason,
    budgetMonthIndex,
    budgetMonthName: MONTHS_ES[budgetMonthIndex],
    budgetYear,
    crossesMonth,
  }
}
