import { UNCATEGORIZED_LABEL } from '../constants/finance'

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
})

export function formatCLP(value) {
  const numeric = Number(value) || 0
  return clpFormatter.format(Math.round(numeric))
}

export function formatDateToDMY(date) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export function formatDateToISO(date) {
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${year}-${month}-${day}`
}

export function parseISOToLocalDate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string') return null
  const parts = isoStr.split('-').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  const [year, month, day] = parts
  return new Date(year, month - 1, day)
}

export function parseDMY(dmyStr) {
  if (!dmyStr || typeof dmyStr !== 'string') return null
  const parts = dmyStr.trim().split('/').map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null
  const [day, month, year] = parts
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return {
    day,
    month: month - 1,
    year,
    date: new Date(year, month - 1, day),
  }
}

export function normalizeCategory(category) {
  if (!category || typeof category !== 'string' || !category.trim()) {
    return UNCATEGORIZED_LABEL
  }
  return category.trim()
}

export function getTodayStart() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function isPastMonth(monthIndex, year) {
  const now = new Date()
  if (year < now.getFullYear()) return true
  if (year === now.getFullYear() && monthIndex < now.getMonth()) return true
  return false
}

export function isPastDateDMY(dmyStr) {
  const parsed = parseDMY(dmyStr)
  if (!parsed?.date) return false
  return parsed.date.getTime() < getTodayStart().getTime()
}

export function isPastDateISO(isoStr) {
  const local = parseISOToLocalDate(isoStr)
  if (!local) return false
  return local.getTime() < getTodayStart().getTime()
}
