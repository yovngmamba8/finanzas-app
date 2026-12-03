import { useCallback, useEffect, useState } from 'react'

const DISMISS_KEY = 'finanzas-pwa-banner-dismissed'

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function detectIos() {
  if (typeof navigator === 'undefined') return { isIos: false, isSafari: false }
  const ua = navigator.userAgent || ''
  const isIosDevice =
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const isSafari =
    isIosDevice && /safari/i.test(ua) && !/crios|fxios|edgios|opios|fban|fbav|instagram/i.test(ua)
  return { isIos: isIosDevice, isSafari }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [isInstalled, setIsInstalled] = useState(() => detectStandalone())
  const [iosModalOpen, setIosModalOpen] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === 'true'
    } catch {
      return false
    }
  })

  const { isIos, isSafari } = detectIos()

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault()
      setDeferredPrompt(event)
    }

    const handleInstalled = () => {
      setIsInstalled(true)
      setDeferredPrompt(null)
    }

    const mq = window.matchMedia('(display-mode: standalone)')
    const handleDisplayMode = (e) => {
      if (e.matches) setIsInstalled(true)
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    mq.addEventListener('change', handleDisplayMode)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
      mq.removeEventListener('change', handleDisplayMode)
    }
  }, [])

  const canInstallAndroid = !isInstalled && Boolean(deferredPrompt)
  const isIosInstallable = !isInstalled && isIos
  const canShowInstallAction = canInstallAndroid || isIosInstallable
  const showBanner = canShowInstallAction && !bannerDismissed

  const triggerInstall = useCallback(async () => {
    if (canInstallAndroid && deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDeferredPrompt(null)
        return { outcome: 'accepted' }
      }
      return { outcome: 'dismissed' }
    }

    if (isIosInstallable) {
      setIosModalOpen(true)
      return { outcome: 'ios-guide' }
    }

    return { outcome: 'unavailable' }
  }, [canInstallAndroid, deferredPrompt, isIosInstallable])

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true)
    try {
      window.localStorage.setItem(DISMISS_KEY, 'true')
    } catch {
      // Ignorar
    }
  }, [])

  return {
    isInstalled,
    canInstallAndroid,
    isIosInstallable,
    isIosSafari: isSafari,
    canShowInstallAction,
    showBanner,
    iosModalOpen,
    openIosModal: () => setIosModalOpen(true),
    closeIosModal: () => setIosModalOpen(false),
    triggerInstall,
    dismissBanner,
  }
}
