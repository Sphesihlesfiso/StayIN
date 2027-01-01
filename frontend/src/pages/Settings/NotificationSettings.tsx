import { useEffect, useState } from "react"
import { Link } from "react-router"
import { Bell, Mail, MessageCircle, Loader2, Save } from "lucide-react"
import { FiArrowLeft } from "react-icons/fi"
import toast from "react-hot-toast"

import {
  getNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreferences,
} from "@/services/notification-preference.service"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const initialPreferences: NotificationPreferences = {
  emailNotificationsEnabled: false,
  whatsappNotificationsEnabled: false,
  hasPhoneNumber: false,
}

export default function NotificationSettings() {
  const [preferences, setPreferences] =
    useState<NotificationPreferences>(initialPreferences)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    let active = true

    const fetchPreferences = async () => {
      try {
        const result = await getNotificationPreferences()

        if (active) {
          setPreferences(result)
          setHasChanges(false)
        }
      } catch (error) {
        console.error("Failed to fetch notification preferences:", error)
        if (active) {
          toast.error("Failed to load notification preferences.")
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    void fetchPreferences()

    return () => {
      active = false
    }
  }, [])

  const handlePreferenceChange = (
    key: "emailNotificationsEnabled" | "whatsappNotificationsEnabled",
    value: boolean
  ) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }))

    setHasChanges(true)
  }

  const handleSave = async () => {
    if (
      preferences.whatsappNotificationsEnabled &&
      !preferences.hasPhoneNumber
    ) {
      toast.error("Add a phone number to your profile first.")
      return
    }

    setIsSaving(true)

    try {
      const updated = await updateNotificationPreferences({
        emailNotificationsEnabled: preferences.emailNotificationsEnabled,
        whatsappNotificationsEnabled: preferences.whatsappNotificationsEnabled,
      })

      setPreferences(updated)
      setHasChanges(false)

      toast.success("Notification preferences saved.")
    } catch (error) {
      console.error("Failed to save notification preferences:", error)
      toast.error("Failed to save notification preferences.")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <Link
        to="/profile"
        className="mb-2 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <FiArrowLeft />
        Back to profile
      </Link>

      <div>
        <div className="flex items-center gap-2">
          <Bell className="h-6 w-6" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Notification Settings
          </h1>
        </div>

        <p className="mt-2 text-muted-foreground">
          Manage how StayIn contacts you about properties matching your search
          preferences.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Delivery Channels</CardTitle>
          <CardDescription>
            Choose where you want to receive property-match alerts. Your in-app
            notifications remain available regardless of these settings.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Email */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-primary" />

              <div className="space-y-1">
                <h3 className="font-medium">Email notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Receive property-match alerts at your registered email
                  address.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              checked={preferences.emailNotificationsEnabled}
              onChange={(event) =>
                handlePreferenceChange(
                  "emailNotificationsEnabled",
                  event.target.checked
                )
              }
              aria-label="Enable email notifications"
              className="mt-1 h-4 w-4 accent-primary"
            />
          </div>

          <Separator />

          {/* WhatsApp */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-primary" />

              <div className="space-y-1">
                <h3 className="font-medium">WhatsApp notifications</h3>

                <p className="text-sm text-muted-foreground">
                  Receive property-match alerts through WhatsApp.
                </p>

                {!preferences.hasPhoneNumber && (
                  <p className="text-xs text-amber-600">
                    Add a phone number to your profile before enabling WhatsApp
                    notifications.{" "}
                    <Link to="/profile" className="font-medium underline">
                      Update profile
                    </Link>
                  </p>
                )}
              </div>
            </div>

            <input
              type="checkbox"
              checked={preferences.whatsappNotificationsEnabled}
              disabled={!preferences.hasPhoneNumber}
              onChange={(event) =>
                handlePreferenceChange(
                  "whatsappNotificationsEnabled",
                  event.target.checked
                )
              }
              aria-label="Enable WhatsApp notifications"
              className="mt-1 h-4 w-4 accent-primary disabled:cursor-not-allowed"
            />
          </div>

          <Separator />

          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={isSaving || !hasChanges}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}

              {isSaving ? "Saving..." : "Save preferences"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
