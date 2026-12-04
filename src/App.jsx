import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Loader2, Repeat, Wallet } from 'lucide-react'
import { AuthScreen } from './components/auth/AuthScreen'
import { OnboardingName } from './components/auth/OnboardingName'
import { ResetPasswordScreen } from './components/auth/ResetPasswordScreen'
import { AutoExpensesModal } from './components/dashboard/AutoExpensesModal'
import { FinanceCarousel } from './components/dashboard/FinanceCarousel'
import { QuickTemplates } from './components/dashboard/QuickTemplates'
import { SalaryConfigModal } from './components/dashboard/SalaryConfigModal'
import { TransactionForm } from './components/dashboard/TransactionForm'
import { TransactionList } from './components/dashboard/TransactionList'
import { Header } from './components/layout/Header'
import { InstallPromptBanner } from './components/pwa/InstallPromptBanner'
import { InstallGuideModal } from './components/pwa/InstallGuideModal'
import { Toast } from './components/ui/Toast'
import { TRANSACTION_TYPES } from './constants/finance'
import { useAuth } from './hooks/useAuth'
import { usePwaInstall } from './hooks/usePwaInstall'
import { useTheme } from './hooks/useTheme'
import { useTransactions } from './hooks/useTransactions'
import {
  getBudgetPeriodForDate,
  getLastChileBusinessDayOfMonth,
} from './lib/chileBusinessDays'
import {
  formatCLP,
  formatDateToDMY,
  getTodayStart,
  isPastMonth,
  parseDMY,
} from './lib/formatters'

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
    updateQuickTemplates,
    updateSalaryConfig,
    updateAutoExpenses,
    signOut,
  } = useAuth()

  const now = new Date()
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth())
  const [selectedYear, setSelectedYear] = useState(now.getFullYear())
  const [toast, setToast] = useState(null)
  const [salaryModalOpen, setSalaryModalOpen] = useState(false)
  const [autoExpensesModalOpen, setAutoExpensesModalOpen] = useState(false)
  const autoSalaryAttemptRef = useRef(null)
  const autoExpensesAttemptRef = useRef(new Set())

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  const {
    transactions,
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

    const carryoverNote = res.carryover
      ? ` + Sobrante Mes Anterior (${formatCLP(res.carryover.amount)}) traspasado.`
      : ''

    if (
      businessDateInfo &&
      (businessDateInfo.budgetMonthIndex !== selectedMonth ||
        businessDateInfo.budgetYear !== selectedYear)
    ) {
      setSelectedMonth(businessDateInfo.budgetMonthIndex)
      setSelectedYear(businessDateInfo.budgetYear)
      showToast(
        `Movimiento guardado en ${businessDateInfo.budgetMonthName} (${businessDateInfo.formattedDate})${carryoverNote}`
      )
    } else {
      showToast(`Movimiento agregado correctamente.${carryoverNote}`)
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

  const handleSaveQuickTemplates = async (nextTemplates) => {
    const res = await updateQuickTemplates(nextTemplates)
    if (res.error) {
      showToast(
        res.error.message || 'No se pudieron guardar los accesos rápidos.',
        'error'
      )
    } else {
      showToast('Accesos rápidos actualizados.')
    }
    return res
  }

  const handleSaveSalaryConfig = async (nextConfig) => {
    const res = await updateSalaryConfig(nextConfig)
    if (res.error) {
      showToast(
        res.error.message || 'No se pudo guardar la configuración de sueldo.',
        'error'
      )
    } else {
      autoSalaryAttemptRef.current = null
      showToast(
        nextConfig.enabled
          ? 'Sueldo automático configurado correctamente.'
          : 'Sueldo automático desactivado.'
      )
    }
    return res
  }

  const handleDeleteSalaryConfig = async () => {
    const res = await updateSalaryConfig(null)
    if (res.error) {
      showToast(
        res.error.message || 'No se pudo eliminar el sueldo automático.',
        'error'
      )
    } else {
      autoSalaryAttemptRef.current = null
      showToast('Sueldo automático eliminado.')
    }
    return res
  }

  const handleSaveAutoExpenses = async (nextExpenses) => {
    const res = await updateAutoExpenses(nextExpenses)
    if (res.error) {
      showToast(
        res.error.message || 'No se pudieron guardar los pagos fijos.',
        'error'
      )
    } else {
      showToast('Pagos fijos actualizados.')
    }
    return res
  }

  // Registro automático de sueldo en el día de pago configurado (y traspaso de Sobrante Mes Anterior)
  const salaryConfig = user?.user_metadata?.salary_config ?? null
  const rawAutoExpenses = user?.user_metadata?.auto_expenses
  const autoExpenses = useMemo(
    () => (Array.isArray(rawAutoExpenses) ? rawAutoExpenses : []),
    [rawAutoExpenses]
  )

  useEffect(() => {
    if (!user?.id || txLoading || !salaryConfig?.enabled) return
    const salaryAmount = Number(salaryConfig.amount) || 0
    if (salaryAmount <= 0) return

    const today = getTodayStart()
    const year = today.getFullYear()
    const month = today.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const payDate =
      salaryConfig.payDayMode === 'last_business_day'
        ? getLastChileBusinessDayOfMonth(year, month)
        : new Date(year, month, Math.min(Number(salaryConfig.payDay) || 1, daysInMonth))

    if (today.getTime() < payDate.getTime()) return

    const payDateDMY = formatDateToDMY(payDate)
    const runKey = `${user.id}-${payDateDMY}`
    if (autoSalaryAttemptRef.current === runKey) return

    const payPeriod = getBudgetPeriodForDate(payDate)
    const alreadyRegistered = transactions.some((tx) => {
      if (tx.type !== TRANSACTION_TYPES.INGRESO) return false
      if ((tx.category ?? '').trim().toLowerCase() !== 'sueldo') return false
      const parsed = parseDMY(tx.date)
      if (!parsed?.date) return false
      const per = getBudgetPeriodForDate(parsed.date)
      return (
        per.budgetMonthIndex === payPeriod.budgetMonthIndex &&
        per.budgetYear === payPeriod.budgetYear
      )
    })

    autoSalaryAttemptRef.current = runKey
    if (alreadyRegistered) return

    addTransaction({
      date: payDateDMY,
      description: salaryConfig.description || 'Sueldo Mensual',
      amount: salaryAmount,
      type: TRANSACTION_TYPES.INGRESO,
      category: 'Sueldo',
      allowPastDate: true,
    }).then((res) => {
      if (!res?.error) {
        const extra = res.carryover
          ? ` + Sobrante Mes Anterior (${formatCLP(res.carryover.amount)})`
          : ''
        showToast(
          `Sueldo automático abonado (${formatCLP(salaryAmount)})${extra}.`
        )
      }
    })
  }, [user?.id, txLoading, salaryConfig, transactions, addTransaction, showToast])

  // Registro automático mensual de suscripciones / pagos fijos en su día de cobro
  useEffect(() => {
    if (!user?.id || txLoading || autoExpenses.length === 0) return

    const today = getTodayStart()
    const year = today.getFullYear()
    const month = today.getMonth()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    autoExpenses.forEach((item) => {
      if (!item?.enabled) return
      const amt = Number(item.amount) || 0
      if (amt <= 0 || !item.description?.trim()) return

      const payDate = new Date(
        year,
        month,
        Math.min(Number(item.payDay) || 1, daysInMonth)
      )
      if (today.getTime() < payDate.getTime()) return

      const payDateDMY = formatDateToDMY(payDate)
      const runKey = `${user.id}-${item.id}-${payDateDMY}`
      if (autoExpensesAttemptRef.current.has(runKey)) return

      const payPeriod = getBudgetPeriodForDate(payDate)
      const descLower = item.description.trim().toLowerCase()

      const alreadyRegistered = transactions.some((tx) => {
        if (tx.type !== TRANSACTION_TYPES.EGRESO) return false
        if ((tx.description ?? '').trim().toLowerCase() !== descLower) return false
        const parsed = parseDMY(tx.date)
        if (!parsed?.date) return false
        const per = getBudgetPeriodForDate(parsed.date)
        return (
          per.budgetMonthIndex === payPeriod.budgetMonthIndex &&
          per.budgetYear === payPeriod.budgetYear
        )
      })

      autoExpensesAttemptRef.current.add(runKey)
      if (alreadyRegistered) return

      addTransaction({
        date: payDateDMY,
        description: item.description.trim(),
        amount: amt,
        type: TRANSACTION_TYPES.EGRESO,
        category: item.category || 'Servicios',
        allowPastDate: true,
      }).then((res) => {
        if (!res?.error) {
          showToast(
            `Pago fijo registrado: ${item.description.trim()} (-${formatCLP(amt)}).`
          )
        }
      })
    })
  }, [user?.id, txLoading, autoExpenses, transactions, addTransaction, showToast])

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

  const handleGoToCurrentMonth = () => {
    const current = new Date()
    setSelectedMonth(current.getMonth())
    setSelectedYear(current.getFullYear())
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

  const viewingPastMonth = isPastMonth(selectedMonth, selectedYear)
  const quickTemplates = Array.isArray(user.user_metadata?.quick_templates)
    ? user.user_metadata.quick_templates
    : []

  const activeAutoExpenses = autoExpenses.filter((item) => item.enabled)
  const activeAutoExpensesTotal = activeAutoExpenses.reduce(
    (acc, item) => acc + (Number(item.amount) || 0),
    0
  )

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

        <FinanceCarousel
          kpis={kpis}
          categorySummary={categorySummary}
          monthlyTransactions={monthlyTransactions}
          selectedMonth={selectedMonth}
          loading={txLoading}
        />

        {/* Fila dividida 50/50: Sueldo Automático y Pagos Fijos (indicadores clicables claros) */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setSalaryModalOpen(true)}
            className="surface-card group flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border-emerald-500/35 p-3.5 text-left shadow-xs transition hover:border-emerald-500/70 hover:bg-emerald-500/5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500 sm:px-4"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Wallet className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Sueldo Auto
                  </p>
                  <p className="tabular-nums truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {salaryConfig?.enabled && salaryConfig?.amount > 0
                      ? formatCLP(salaryConfig.amount)
                      : 'Sin definir'}
                  </p>
                </div>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-emerald-600/80 transition-transform group-hover:translate-x-0.5 dark:text-emerald-400" />
            </div>

            <div className="flex w-full items-center justify-between gap-1.5 border-t border-slate-200/70 pt-2 dark:border-[#1d2b24]">
              <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {salaryConfig?.enabled && salaryConfig?.amount > 0
                  ? salaryConfig.payDayMode === 'last_business_day'
                    ? 'Últ. día hábil'
                    : `Día ${salaryConfig.payDay}`
                  : 'Automático'}
              </span>
              <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                {salaryConfig?.enabled ? 'Editar' : 'Configurar'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAutoExpensesModalOpen(true)}
            className="surface-card group flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border-amber-500/35 p-3.5 text-left shadow-xs transition hover:border-amber-500/70 hover:bg-amber-500/5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-emerald-500 sm:px-4"
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  <Repeat className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Pagos Fijos
                  </p>
                  <p className="tabular-nums truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                    {activeAutoExpenses.length > 0
                      ? `-${formatCLP(activeAutoExpensesTotal)}`
                      : 'Sin cargos'}
                  </p>
                </div>
              </div>
              <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-amber-600/80 transition-transform group-hover:translate-x-0.5 dark:text-amber-400" />
            </div>

            <div className="flex w-full items-center justify-between gap-1.5 border-t border-slate-200/70 pt-2 dark:border-[#1d2b24]">
              <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {activeAutoExpenses.length > 0
                  ? `${activeAutoExpenses.length} ${activeAutoExpenses.length === 1 ? 'activo' : 'activos'}`
                  : 'Suscripciones'}
              </span>
              <span className="shrink-0 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                {activeAutoExpenses.length > 0 ? 'Gestionar' : 'Agregar'}
              </span>
            </div>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <TransactionForm
              onAddTransaction={handleAddTransaction}
              submitting={submitting}
              isPastSelectedMonth={viewingPastMonth}
              onGoToCurrentMonth={handleGoToCurrentMonth}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <TransactionList
              transactions={monthlyTransactions}
              selectedMonth={selectedMonth}
              loading={txLoading}
              deletingId={deletingId}
              isPastSelectedMonth={viewingPastMonth}
              onDelete={handleDeleteTransaction}
            />

            <QuickTemplates
              templates={quickTemplates}
              transactions={transactions}
              onSaveTemplates={handleSaveQuickTemplates}
              onQuickAdd={handleAddTransaction}
            />
          </div>
        </div>
      </main>

      <Toast toast={toast} onClose={() => setToast(null)} />
      <SalaryConfigModal
        key={salaryModalOpen ? 'salary-open' : 'salary-closed'}
        open={salaryModalOpen}
        initialConfig={salaryConfig}
        onSave={handleSaveSalaryConfig}
        onDelete={handleDeleteSalaryConfig}
        onClose={() => setSalaryModalOpen(false)}
      />
      <AutoExpensesModal
        open={autoExpensesModalOpen}
        expenses={autoExpenses}
        onSave={handleSaveAutoExpenses}
        onClose={() => setAutoExpensesModalOpen(false)}
      />
      <InstallGuideModal
        open={pwaInstall.guideModalOpen}
        platform={pwaInstall.platform}
        isIosSafari={pwaInstall.isIosSafari}
        onClose={pwaInstall.closeGuideModal}
      />
    </div>
  )
}
