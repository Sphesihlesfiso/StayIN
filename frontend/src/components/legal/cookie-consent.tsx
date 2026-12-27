import { useState } from "react"
import { Settings2, Cookie, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"

interface CookiePreferences {
  necessary: true
  analytics: boolean
  marketing: boolean
  updatedAt: string
}

const STORAGE_KEY = "stayIn-cookie-consent"

const defaultPreferences: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  updatedAt: "",
}

export function CookieConsent() {
  const [preferences, setPreferences] = useState<CookiePreferences>(() => {
    try {
      const savedPreferences = localStorage.getItem(STORAGE_KEY)

      if (!savedPreferences) {
        return defaultPreferences
      }

      const parsed = JSON.parse(savedPreferences)

      if (
        typeof parsed.analytics === "boolean" &&
        typeof parsed.marketing === "boolean"
      ) {
        return {
          necessary: true,
          analytics: parsed.analytics,
          marketing: parsed.marketing,
          updatedAt: parsed.updatedAt ?? "",
        }
      }

      localStorage.removeItem(STORAGE_KEY)
      return defaultPreferences
    } catch {
      localStorage.removeItem(STORAGE_KEY)
      return defaultPreferences
    }
  })

  const [visible, setVisible] = useState(
    () => localStorage.getItem(STORAGE_KEY) === null
  )

  const [showSettings, setShowSettings] = useState(false)
  const savedPreferences = localStorage.getItem(STORAGE_KEY)

  if (savedPreferences) {
    try {
      const parsed = JSON.parse(savedPreferences)

      if (
        typeof parsed.analytics === "boolean" &&
        typeof parsed.marketing === "boolean"
      ) {
        setPreferences({
          necessary: true,
          analytics: parsed.analytics,
          marketing: parsed.marketing,
          updatedAt: parsed.updatedAt ?? "",
        })

        return
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }

    setVisible(true)
  }

  const savePreferences = (updatedPreferences: CookiePreferences) => {
    const preferencesToSave = {
      ...updatedPreferences,
      necessary: true as const,
      updatedAt: new Date().toISOString(),
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferencesToSave))

    setPreferences(preferencesToSave)
    setVisible(false)
    setShowSettings(false)

    // Optional: notify other application components.
    window.dispatchEvent(
      new CustomEvent("stayIn-cookie-consent-changed", {
        detail: preferencesToSave,
      })
    )
  }

  const acceptAll = () => {
    savePreferences({
      necessary: true,
      analytics: true,
      marketing: true,
      updatedAt: "",
    })
  }

  const essentialOnly = () => {
    savePreferences({
      necessary: true,
      analytics: false,
      marketing: false,
      updatedAt: "",
    })
  }

  if (!visible && !showSettings) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="fixed bottom-4 left-4 z-50 shadow-md"
        onClick={() => {
          setVisible(true)
          setShowSettings(true)
        }}
      >
        <Settings2 className="mr-2 size-4" />
        Cookie settings
      </Button>
    )
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-[100] p-4 sm:p-6">
      <div className="mx-auto max-w-3xl rounded-xl border bg-card p-5 shadow-2xl sm:p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
              <Cookie className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-semibold">Your privacy matters</h2>

              <p className="text-xs text-muted-foreground">
                StayIn cookie preferences
              </p>
            </div>
          </div>

          {showSettings && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setShowSettings(false)
                setVisible(false)
              }}
              aria-label="Close cookie settings"
            >
              <X className="size-4" />
            </Button>
          )}
        </div>

        <Separator className="my-4" />

        {!showSettings ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">
              StayIn uses essential technologies to keep the platform working.
              With your permission, we may also use optional cookies for
              analytics and marketing. You can change your preferences at any
              time.
            </p>

            <p className="mt-3 text-xs text-muted-foreground">
              Read our{" "}
              <a
                href="/cookie-policy"
                className="text-primary underline underline-offset-4"
              >
                Cookie Policy
              </a>{" "}
              and{" "}
              <a
                href="/privacy-policy"
                className="text-primary underline underline-offset-4"
              >
                Privacy Policy
              </a>
              .
            </p>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={essentialOnly}>
                Essential only
              </Button>

              <Button variant="outline" onClick={() => setShowSettings(true)}>
                <Settings2 className="mr-2 size-4" />
                Preferences
              </Button>

              <Button onClick={acceptAll}>Accept all</Button>
            </div>
          </>
        ) : (
          <>
            <p className="mb-5 text-sm leading-6 text-muted-foreground">
              Choose which optional cookies StayIn may use. Essential cookies
              are always enabled because they support core platform
              functionality.
            </p>

            {/* Necessary */}
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <h3 className="text-sm font-medium">Essential cookies</h3>
                <p className="text-xs text-muted-foreground">
                  Required for authentication and core functionality.
                </p>
              </div>

              <Switch
                checked
                disabled
                aria-label="Essential cookies always enabled"
              />
            </div>

            <Separator />

            {/* Analytics */}
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <h3 className="text-sm font-medium">Analytics cookies</h3>
                <p className="text-xs text-muted-foreground">
                  Help us understand how visitors use StayIn.
                </p>
              </div>

              <Switch
                checked={preferences.analytics}
                onCheckedChange={(checked) =>
                  setPreferences((prev) => ({
                    ...prev,
                    analytics: checked,
                  }))
                }
                aria-label="Analytics cookies"
              />
            </div>

            <Separator />

            {/* Marketing */}
            <div className="flex items-center justify-between gap-4 py-3">
              <div>
                <h3 className="text-sm font-medium">Marketing cookies</h3>
                <p className="text-xs text-muted-foreground">
                  May be used for relevant advertising and campaigns.
                </p>
              </div>

              <Switch
                checked={preferences.marketing}
                onCheckedChange={(checked) =>
                  setPreferences((prev) => ({
                    ...prev,
                    marketing: checked,
                  }))
                }
                aria-label="Marketing cookies"
              />
            </div>

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={essentialOnly}>
                Essential only
              </Button>

              <Button onClick={() => savePreferences(preferences)}>
                Save preferences
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
