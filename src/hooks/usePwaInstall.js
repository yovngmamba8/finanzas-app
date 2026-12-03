import { useCallback, useEffect, useState } from 'react'

const DISMISS_KEY = 'finanzas-pwa-banner-dismissed'

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  )
}

function detectPlatform() {
  if (typeof navigator === 'undefined') {
    return { platform: 'desktop', isIosSafari: false }
  }
  const ua = navigator.userAgent || ''
  const isIos =
    /iphone|ipad|ipod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  if (isIos) {
    const isIosSafari =
      /safari/i.test(ua) &&
      !/crios|fxios|edgios|opios|fban|fbav|instagram/i.test(ua)
    return { platform: 'ios', isIosSafari }
  }

  if (/android/i.test(ua)) {
    return { platform: 'android', isIosSafari: false }
  }

  return { platform: 'desktop', isIosSafari: false }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState(() =>
    typeof window !== 'undefined' ? window.__deferredPwaPrompt ?? null : null
  )
  const [isInstalled, setIsInstalled] = useState(() => detectStandalone())
  const [guideModalOpen, setGuideModalOpen] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return window.localStorage.getItem(DISMISS_KEY) === 'true'
    } catch {
      return false
    }
  })

  const { platform, isIosSafari } = detectPlatform()

  useEffect(() => {
    const syncEarlyPrompt = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt)
      }
    }

    const handleBeforeInstall = (event) => {
      event.preventDefault()
      window.__deferredPwaPrompt = event
      setDeferredPrompt(event)
    }

    const handleInstalled = () => {
      window.__deferredPwaPrompt = null
      setDeferredPrompt(null)
      setIsInstalled(true)
      setGuideModalOpen(false)
    }

    const mq = window.matchMedia('(display-mode: standalone)')
    const handleDisplayMode = (e) => {
      if (e.matches) setIsInstalled(true)
    }

    syncEarlyPrompt()
    window.addEventListener('pwa-prompt-ready', syncEarlyPrompt)
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    mq.addEventListener('change', handleDisplayMode)

    return () => {
      window.removeEventListener('pwa-prompt-ready', syncEarlyPrompt)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleInstalled)
      mq.removeEventListener('change', handleDisplayMode)
    }
  }, [])

  const canDirectInstall = !isInstalled && Boolean(deferredPrompt)
  const canShowInstallAction = !isInstalled
  const showBanner = canShowInstallAction && !bannerDismissed

  const triggerInstall = useCallback(async () => {
    const promptEvent = deferredPrompt || window.__deferredPwaPrompt
    if (!isInstalled && promptEvent) {
      promptEvent.prompt()
      const { outcome } = await promptEvent.userChoice
      if (outcome === 'accepted') {
        window.__deferredPwaPrompt = null
        setDeferredPrompt(null)
        return { outcome: 'accepted' }
      }
      return { outcome: 'dismissed' }
    }

    if (!isInstalled) {
      setGuideModalOpen(true)
      return { outcome: 'guide' }
    }

    return { outcome: 'installed' }
  }, [deferredPrompt, isInstalled])

  const dismissBanner = useCallback(() => {
    setBannerDismissed(true)
    try {
      window.localStorage.setItem(DISMISS_KEY, 'true')
    } catch {
      // Ignorar
    }
  }, [])

  return {
    platform,
    isIosSafari,
    isInstalled,
    canDirectInstall,
    canShowInstallAction,
    showBanner,
    guideModalOpen,
    openGuideModal: () => setGuideModalOpen(true),
    closeGuideModal: () => setGuideModalOpen(false),
    triggerInstall,
    dismissBanner,
  }
}
