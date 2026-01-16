"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Download, Smartphone } from "lucide-react"

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed"
    platform: string
  }>
  prompt(): Promise<void>
}

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isIOS, setIsIOS] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)
  const [deviceType, setDeviceType] = useState<"mobile" | "tablet" | "desktop">("desktop")

  useEffect(() => {
    const isStandaloneMode = window.matchMedia("(display-mode: standalone)").matches
    setIsStandalone(isStandaloneMode)

    const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    setIsIOS(iOS)

    const detectDeviceType = () => {
      const userAgent = navigator.userAgent.toLowerCase()
      const isMobile = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent)
      const isTablet =
        /ipad|android(?!.*mobile)|tablet/i.test(userAgent) || (window.innerWidth >= 768 && window.innerWidth <= 1024)

      if (isMobile) return "mobile"
      if (isTablet) return "tablet"
      return "desktop"
    }

    setDeviceType(detectDeviceType())

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log("[v0] beforeinstallprompt event fired")
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)

    const checkShouldShowPrompt = () => {
      console.log("[v0] Checking if should show PWA prompt...")
      console.log("[v0] isStandaloneMode:", isStandaloneMode)
      console.log("[v0] deviceType:", detectDeviceType())

      // Don't show if already installed
      if (isStandaloneMode) {
        console.log("[v0] Not showing PWA prompt - already installed")
        return
      }

      // Check if user is authorized (you can modify this check based on your auth system)
      const isAuthorized = localStorage.getItem("isAuthorized") === "true"
      const firstLoginTime = localStorage.getItem("firstLoginTime")
      const lastPromptTime = localStorage.getItem("lastPWAPromptTime")

      console.log("[v0] isAuthorized:", isAuthorized)
      console.log("[v0] firstLoginTime:", firstLoginTime)
      console.log("[v0] lastPromptTime:", lastPromptTime)

      if (!isAuthorized) {
        console.log("[v0] User not authorized - not showing PWA prompt")
        return
      }

      const now = Date.now()

      // If this is the first login, show prompt and record the time
      if (!firstLoginTime) {
        console.log("[v0] First login detected - showing PWA prompt")
        localStorage.setItem("firstLoginTime", now.toString())
        localStorage.setItem("lastPWAPromptTime", now.toString())
        setShowPrompt(true)
        return
      }

      // If we've shown the prompt before, check if 12 hours have passed
      if (lastPromptTime) {
        const twelveHours = 12 * 60 * 60 * 1000 // 12 hours in milliseconds
        const timeSinceLastPrompt = now - Number.parseInt(lastPromptTime)

        if (timeSinceLastPrompt >= twelveHours) {
          console.log("[v0] 12 hours passed since last prompt - showing PWA prompt")
          localStorage.setItem("lastPWAPromptTime", now.toString())
          setShowPrompt(true)
        } else {
          console.log("[v0] Less than 12 hours since last prompt - not showing")
        }
      }
    }

    // Check immediately and also listen for auth changes
    checkShouldShowPrompt()

    // Listen for auth changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "isAuthorized" && e.newValue === "true") {
        checkShouldShowPrompt()
      }
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [])

  const handleInstallClick = async () => {
    console.log("[v0] Install button clicked")
    console.log("[v0] deferredPrompt available:", !!deferredPrompt)

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt()
        const { outcome } = await deferredPrompt.userChoice
        console.log("[v0] PWA installation outcome:", outcome)

        if (outcome === "accepted") {
          console.log("[v0] PWA installation accepted")
          setShowPrompt(false)
          localStorage.removeItem("lastPWAPromptTime")
        } else {
          console.log("[v0] PWA installation dismissed by user")
        }

        setDeferredPrompt(null)
      } catch (error) {
        console.log("[v0] Error during PWA installation:", error)
        showManualInstructions()
      }
    } else {
      console.log("[v0] No native prompt available, showing manual instructions")
      showManualInstructions()
    }
  }

  const showManualInstructions = () => {
    if (isIOS) {
      alert("To install Vela:\n1. Tap the Share button\n2. Select 'Add to Home Screen'\n3. Tap 'Add'")
    } else {
      alert(
        "To install Vela:\n1. Open browser menu (⋮)\n2. Select 'Add to Home screen' or 'Install app'\n3. Tap 'Add' or 'Install'",
      )
    }
    setShowPrompt(false)
  }

  const handleClosePrompt = () => {
    setShowPrompt(false)
    localStorage.setItem("lastPWAPromptTime", Date.now().toString())
  }

  const getDeviceSpecificContent = () => {
    if (isIOS) {
      return {
        title: `Install Vela App${deviceType === "tablet" ? " on iPad" : ""}`,
        description: "Add Vela to your home screen for quick access to price comparisons",
        instructions: (
          <div className="space-y-3">
            <Button onClick={handleInstallClick} className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Install App
            </Button>
          </div>
        ),
      }
    }

    return {
      title: `Install Vela App${deviceType === "tablet" ? " on Tablet" : deviceType === "mobile" ? " on Phone" : ""}`,
      description: "Install Vela app for faster access and offline features",
      instructions: (
        <div className="space-y-2">
          <Button onClick={handleInstallClick} className="w-full">
            <Download className="h-4 w-4 mr-2" />
            Install App
          </Button>
        </div>
      ),
    }
  }

  const content = getDeviceSpecificContent()

  return (
    <>
      {showPrompt && (
        <div
          className={`fixed z-50 ${
            deviceType === "mobile"
              ? "bottom-4 left-4 right-4"
              : deviceType === "tablet"
                ? "bottom-6 left-6 right-6 max-w-md mx-auto"
                : "bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm"
          }`}
        >
          <Card className="shadow-lg border-2 border-primary/20 backdrop-blur-sm bg-background/95">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5 text-primary" />
                  <CardTitle className={`${deviceType === "mobile" ? "text-base" : "text-lg"}`}>
                    {content.title}
                  </CardTitle>
                </div>
                <Button variant="ghost" size="sm" onClick={handleClosePrompt} className="h-6 w-6 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <CardDescription className={deviceType === "mobile" ? "text-sm" : ""}>
                {content.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">{content.instructions}</CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
