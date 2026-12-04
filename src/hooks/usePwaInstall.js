import { useCallback, useEffect, useState } from 'react'

const DISMISS_KEY = 'finanzas-pwa-banner-dismissed'
const INSTALLED_KEY = 'finanzas-pwa-installed'

function detectStandalone() {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.navigator.standalone === true
  )
}

function readInstalledFlag() {
  try {
    return window.localStorage.getItem(INSTALLED_KEY) === 'true'
  } catch {
    return false
  }
}

function writeInstalledFlag(value) {
  try {
    if (value) {
      window.localStorage.setItem(INSTALLED_KEY, 'true')
    } else {
      window.localStorage.removeItem(INSTALLED_KEY)
    }
  } catch {
    // Ignorar
  }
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
  const [isInstalled, setIsInstalled] = useState(
    () => detectStandalone() || readInstalledFlag()
  )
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
    let active = true

    if (detectStandalone()) {
      writeInstalledFlag(true)
    }

    // Consultar al sistema operativo si la PWA ya está instalada (Chrome / Edge en Android y Escritorio)
    if (typeof navigator !== 'undefined' && 'getInstalledRelatedApps' in navigator) {
      navigator
        .getInstalledRelatedApps()
        .then((apps) => {
          if (!active) return
          if (Array.isArray(apps) && apps.length > 0) {
            writeInstalledFlag(true)
            setIsInstalled(true)
          }
        })
        .catch(() => {
          // Navegador sin soporte completo o contexto no elegible
        })
    }

    const syncEarlyPrompt = () => {
      if (window.__deferredPwaPrompt) {
        // Si el navegador ofrece instalar de nuevo, significa que fue desinstalada
        writeInstalledFlag(false)
        setIsInstalled(false)
        setDeferredPrompt(window.__deferredPwaPrompt)
      }
    }

    const handleBeforeInstall = (event) => {
      event.preventDefault()
      window.__deferredPwaPrompt = event
      writeInstalledFlag(false)
      setIsInstalled(false)
      setDeferredPrompt(event)
    }

    const handleInstalled = () => {
      window.__deferredPwaPrompt = null
      setDeferredPrompt(null)
      writeInstalledFlag(true)
      setIsInstalled(true)
      setGuideModalOpen(false)
    }

    const mq = window.matchMedia('(display-mode: standalone)')
    const handleDisplayMode = (e) => {
      if (e.matches) {
        writeInstalledFlag(true)
        setIsInstalled(true)
      }
    }

    syncEarlyPrompt()
    window.addEventListener('pwa-prompt-ready', syncEarlyPrompt)
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleInstalled)
    mq.addEventListener('change', handleDisplayMode)

    return () => {
      active = false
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
        writeInstalledFlag(true)
        setIsInstalled(true)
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
