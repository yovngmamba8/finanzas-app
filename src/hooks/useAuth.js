import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isRecoveryMode, setIsRecoveryMode] = useState(false)

  useEffect(() => {
    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return
        setSession(data.session ?? null)
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true)
      } else if (event === 'SIGNED_OUT') {
        setIsRecoveryMode(false)
      }
      setSession(nextSession ?? null)
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        queryParams: {
          prompt: 'select_account',
        },
      },
    })
    return { error }
  }, [])

  const signInWithEmail = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    })
    return { data, error }
  }, [])

  const signUpWithEmail = useCallback(async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        emailRedirectTo: window.location.origin,
      },
    })
    return { data, error }
  }, [])

  const resendConfirmationEmail = useCallback(async (email) => {
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: window.location.origin,
      },
    })
    return { data, error }
  }, [])

  const resetPassword = useCallback(async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: window.location.origin,
      }
    )
    return { data, error }
  }, [])

  const updatePassword = useCallback(async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (!error) {
      setIsRecoveryMode(false)
      if (data?.user) {
        setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
      }
    }
    return { data, error }
  }, [])

  const updateDisplayName = useCallback(async (displayName) => {
    const cleanName = displayName.trim()
    const { data, error } = await supabase.auth.updateUser({
      data: { display_name: cleanName },
    })
    if (!error && data?.user) {
      setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
    }
    return { data, error }
  }, [])

  const updateQuickTemplates = useCallback(async (quickTemplates) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { quick_templates: quickTemplates },
    })
    if (!error && data?.user) {
      setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
    }
    return { data, error }
  }, [])

  const updateSalaryConfig = useCallback(async (salaryConfig) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { salary_config: salaryConfig },
    })
    if (!error && data?.user) {
      setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
    }
    return { data, error }
  }, [])

  const updateAutoExpenses = useCallback(async (autoExpenses) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { auto_expenses: autoExpenses },
    })
    if (!error && data?.user) {
      setSession((prev) => (prev ? { ...prev, user: data.user } : prev))
    }
    return { data, error }
  }, [])

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      setSession(null)
      setIsRecoveryMode(false)
    }
    return { error }
  }, [])

  return {
    session,
    user: session?.user ?? null,
    loading,
    isRecoveryMode,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendConfirmationEmail,
    resetPassword,
    updatePassword,
    updateDisplayName,
    updateQuickTemplates,
    updateSalaryConfig,
    updateAutoExpenses,
    signOut,
  }
}
