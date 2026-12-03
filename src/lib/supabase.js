import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Faltan variables de entorno VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en .env'
  )
}

const REMEMBER_KEY = 'finanzas-remember-session'

export function getRememberSession() {
  try {
    return window.localStorage.getItem(REMEMBER_KEY) !== 'false'
  } catch {
    return true
  }
}

export function setRememberSession(remember) {
  try {
    window.localStorage.setItem(REMEMBER_KEY, remember ? 'true' : 'false')
  } catch {
    // Ignorar en entornos sin acceso a storage
  }
}

const dynamicAuthStorage = {
  getItem(key) {
    try {
      if (getRememberSession()) {
        return (
          window.localStorage.getItem(key) ?? window.sessionStorage.getItem(key)
        )
      }
      return window.sessionStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem(key, value) {
    try {
      if (getRememberSession()) {
        window.localStorage.setItem(key, value)
        window.sessionStorage.removeItem(key)
      } else {
        window.sessionStorage.setItem(key, value)
        window.localStorage.removeItem(key)
      }
    } catch {
      // Ignorar errores de cuota o modo privado estricto
    }
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key)
      window.sessionStorage.removeItem(key)
    } catch {
      // Ignorar
    }
  },
}

export const supabase = createClient(supabaseUrl ?? '', supabaseAnonKey ?? '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: dynamicAuthStorage,
  },
})
