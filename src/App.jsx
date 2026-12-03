import { useCallback, useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AuthScreen } from './components/auth/AuthScreen'
import { OnboardingName } from './components/auth/OnboardingName'
import { ResetPasswordScreen } from './components/auth/ResetPasswordScreen'
import { CategorySummary } from './components/dashboard/CategorySummary'
import { KpiCards } from './components/dashboard/KpiCards'
import { TransactionForm } from './components/dashboard/TransactionForm'
import { TransactionList } from './components/dashboard/TransactionList'
import { Header } from './components/layout/Header'
import { InstallPromptBanner } from './components/pwa/InstallPromptBanner'
import { InstallGuideModal } from './components/pwa/InstallGuideModal'
import { Toast } from './components/ui/Toast'
import { useAuth } from './hooks/useAuth'
import { usePwaInstall } from './hooks/usePwaInstall'
import { useTheme } from './hooks/useTheme'
import { useTransactions } from './hooks/useTransactions'

export default function App() {
  const { isDark, toggleTheme } = useTheme()
  const pwaInstall = usePwaInstall()
  const {
    user,
    loading: authLoading,
    isRecoveryMode,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    resendConfirmationEmail,
    resetPassword,
    updatePassword,
    updateDisplayName,
    signOut,
  } = useAuth()

  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth())
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const {
    monthlyTransactions,
    kpis,
    categorySummary,
    loading: txLoading,
    submitting,
    deletingId,
    addTransaction,
    deleteTransaction,
  } = useTransactions(user?.id, selectedMonth, selectedYear)

  const handleAddTransaction = async (payload, businessDateInfo) => {
    const res = await addTransaction(payload)
    if (res.error) {
      showToast(res.error.message || 'No se pudo guardar el movimiento.', 'error')
      return res
    }

    if (
      businessDateInfo &&
      (businessDateInfo.budgetMonthIndex !== selectedMonth ||
        businessDateInfo.budgetYear !== selectedYear)
    ) {
      setSelectedMonth(businessDateInfo.budgetMonthIndex)
      setSelectedYear(businessDateInfo.budgetYear)
      showToast(
        `Movimiento guardado en ${businessDateInfo.budgetMonthName} (${businessDateInfo.formattedDate}).`
      )
    } else {
      showToast('Movimiento agregado correctamente.')
    }

    return res
  }

  const handleDeleteTransaction = async (id) => {
    const res = await deleteTransaction(id)
    if (res.error) {
      showToast(res.error.message || 'No se pudo eliminar el movimiento.', 'error')
    } else {
      showToast('Movimiento eliminado.')
    }
  }

  const handleUpdateDisplayName = async (newName) => {
    const res = await updateDisplayName(newName)
    if (res.error) {
      showToast(res.error.message || 'No se pudo actualizar tu nombre.', 'error')
    } else {
      showToast('Nombre actualizado.')
    }
    return res
  }

  const handleSignOut = async () => {
    const { error } = await signOut()
    if (error) {
      showToast('No se pudo cerrar la sesión.', 'error')
    }
  }

  const handleInstallApp = async () => {
    const res = await pwaInstall.triggerInstall()
    if (res.outcome === 'accepted') {
      showToast('¡App instalada correctamente en tu dispositivo!')
    }
  }

  const handleUpdatePassword = async (newPassword) => {
    const res = await updatePassword(newPassword)
    if (!res.error) {
      showToast('Contraseña actualizada correctamente.')
    }
    return res
  }

  if (authLoading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Cargando tu portal financiero...
        </p>
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <AuthScreen
          onGoogleSignIn={signInWithGoogle}
          onEmailSignIn={signInWithEmail}
          onEmailSignUp={signUpWithEmail}
          onResendConfirmation={resendConfirmationEmail}
          onResetPassword={resetPassword}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          pwaInstall={pwaInstall}
        />
        <InstallGuideModal
          open={pwaInstall.guideModalOpen}
          platform={pwaInstall.platform}
          isIosSafari={pwaInstall.isIosSafari}
          onClose={pwaInstall.closeGuideModal}
        />
      </>
    )
  }

  if (isRecoveryMode) {
    return (
      <ResetPasswordScreen
        onUpdatePassword={handleUpdatePassword}
        onSignOut={handleSignOut}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    )
  }

  const displayName = user.user_metadata?.display_name?.trim()

  if (!displayName) {
    return (
      <OnboardingName
        user={user}
        onSaveName={updateDisplayName}
        onSignOut={handleSignOut}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />
    )
  }

  return (
    <div className="min-h-dvh pb-16">
      <Header
        user={user}
        displayName={displayName}
        onUpdateDisplayName={handleUpdateDisplayName}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        onChangeMonth={setSelectedMonth}
        onChangeYear={setSelectedYear}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onSignOut={handleSignOut}
        canShowInstall={pwaInstall.canShowInstallAction}
        canDirectInstall={pwaInstall.canDirectInstall}
        platform={pwaInstall.platform}
        onInstallApp={handleInstallApp}
      />

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-5 sm:px-6">
        {pwaInstall.showBanner && (
          <InstallPromptBanner
            platform={pwaInstall.platform}
            canDirectInstall={pwaInstall.canDirectInstall}
            onInstall={handleInstallApp}
            onDismiss={pwaInstall.dismissBanner}
          />
        )}

        <KpiCards kpis={kpis} selectedMonth={selectedMonth} loading={txLoading} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <TransactionForm
              onAddTransaction={handleAddTransaction}
              submitting={submitting}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <TransactionList
              transactions={monthlyTransactions}
              selectedMonth={selectedMonth}
              loading={txLoading}
              deletingId={deletingId}
              onDelete={handleDeleteTransaction}
            />

            <CategorySummary
              categorySummary={categorySummary}
              kpis={kpis}
              selectedMonth={selectedMonth}
            />
          </div>
        </div>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
      <InstallGuideModal
        open={pwaInstall.guideModalOpen}
        platform={pwaInstall.platform}
        isIosSafari={pwaInstall.isIosSafari}
        onClose={pwaInstall.closeGuideModal}
      />
    </div>
  )
}
