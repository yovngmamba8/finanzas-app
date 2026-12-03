export const ALLOWED_EMAIL_DOMAINS = [
  'gmail.com',
  'gmail.cl',
  'hotmail.com',
  'hotmail.cl',
]

export const MIN_PASSWORD_LENGTH = 8

const BASIC_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(rawEmail) {
  const email = (rawEmail ?? '').trim().toLowerCase()

  if (!email) {
    return { valid: false, error: 'Ingresa tu correo electrónico.' }
  }

  if (!BASIC_EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'El formato del correo electrónico no es válido.' }
  }

  const domain = email.split('@')[1]
  const hasAllowedExtension = domain.endsWith('.com') || domain.endsWith('.cl')

  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: 'Solo se permiten correos con extensión .com o .cl.',
    }
  }

  if (!ALLOWED_EMAIL_DOMAINS.includes(domain)) {
    return {
      valid: false,
      error: 'Solo se permiten correos de Gmail o Hotmail (.com o .cl).',
    }
  }

  return { valid: true, error: '' }
}

export function evaluatePasswordRules(password = '', confirmPassword = '') {
  return {
    minLength: password.length >= MIN_PASSWORD_LENGTH,
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z0-9\s]/.test(password),
    matches: confirmPassword.length > 0 && password === confirmPassword,
  }
}

export function validateLoginPassword(password = '') {
  if (!password) {
    return { valid: false, error: 'Ingresa tu contraseña.' }
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return {
      valid: false,
      error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    }
  }
  return { valid: true, error: '' }
}

export function validateRegisterPassword(password = '', confirmPassword = '') {
  const rules = evaluatePasswordRules(password, confirmPassword)

  if (!rules.minLength) {
    return {
      valid: false,
      error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`,
    }
  }
  if (!rules.hasNumber) {
    return {
      valid: false,
      error: 'La contraseña debe incluir al menos un número.',
    }
  }
  if (!rules.hasSpecial) {
    return {
      valid: false,
      error: 'La contraseña debe incluir al menos un carácter especial (ej: !@#$%&*).',
    }
  }
  if (!confirmPassword) {
    return {
      valid: false,
      error: 'Repite tu contraseña para confirmarla.',
    }
  }
  if (!rules.matches) {
    return {
      valid: false,
      error: 'Las contraseñas no coinciden.',
    }
  }

  return { valid: true, error: '' }
}
