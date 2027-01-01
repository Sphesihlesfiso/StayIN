import { useEffect, useState } from "react"
import { Bell, Mail, MessageCircle, Loader2, Save } from "lucide-react"
import toast from "react-hot-toast"

import { api } from "@/lib/axios_instance"
import { Button } from "@/components/ui/button"

interface NotificationPreferences {
  emailNotificationsEnabled: boolean
  whatsappNotificationsEnabled: boolean
  hasPhoneNumber: boolean
}

const NotificationPreferences = () => {
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    emailNotificationsEnabled: false,
    whatsappNotificationsEnabled: false,
    hasPhoneNumber: false,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        const response = await api.get("/api/notifications/preferences")

        setPreferences(response.data.data)
      } catch (error) {
        console.error("Failed to fetch notification preferences:", error)
        toast.error("Unable to load notification preferences.")
      } finally {
        setLoading(false)
      }
    }

    void fetchPreferences()
  }, [])

  const handleSave = async () => {
    if (
      preferences.whatsappNotificationsEnabled &&
      !preferences.hasPhoneNumber
    ) {
      toast.error("Add a phone number to your profile first.")
      return
    }

    setSaving(true)

    try {
      const response = await api.patch("/api/notifications/preferences", {
        emailNotificationsEnabled: preferences.emailNotificationsEnabled,
        whatsappNotificationsEnabled: preferences.whatsappNotificationsEnabled,
      })

      setPreferences(response.data.data)
      toast.success("Notification preferences updated.")
    } catch (error) {
      console.error("Failed to update notification preferences:", error)
      toast.error("Unable to update notification preferences.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Notification Preferences</h2>
        </div>

        <p className="mt-2 text-sm text-muted-foreground">
          Choose how StayIn should notify you about properties that match your
          search preferences.
        </p>
      </div>

      <div className="space-y-4">
        {/* Email notifications */}
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border p-4">
          <div className="flex gap-3">
            <Mail className="mt-1 h-5 w-5 shrink-0" />

            <div>
              <p className="font-medium">Email notifications</p>
              <p className="text-sm text-muted-foreground">
                Receive property-match notifications through your registered
                email address.
              </p>
            </div>
          </div>

          <input
            type="checkbox"
            checked={preferences.emailNotificationsEnabled}
            onChange={(event) =>
              setPreferences((previous) => ({
                ...previous,
                emailNotificationsEnabled: event.target.checked,
              }))
            }
            className="mt-1 h-4 w-4 accent-primary"
          />
        </label>

        {/* WhatsApp notifications */}
        <label
          className={`flex items-start justify-between gap-4 rounded-lg border p-4 ${
            !preferences.hasPhoneNumber
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer"
          }`}
        >
          <div className="flex gap-3">
            <MessageCircle className="mt-1 h-5 w-5 shrink-0" />

            <div>
              <p className="font-medium">WhatsApp notifications</p>

              <p className="text-sm text-muted-foreground">
                Receive property-match notifications through WhatsApp.
              </p>

              {!preferences.hasPhoneNumber && (
                <p className="mt-2 text-xs text-amber-600">
                  Add a phone number to your profile before enabling this
                  option.
                </p>
              )}
            </div>
          </div>

          <input
            type="checkbox"
            checked={preferences.whatsappNotificationsEnabled}
            disabled={!preferences.hasPhoneNumber}
            onChange={(event) =>
              setPreferences((previous) => ({
                ...previous,
                whatsappNotificationsEnabled: event.target.checked,
              }))
            }
            className="mt-1 h-4 w-4 accent-primary"
          />
        </label>
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}

          {saving ? "Saving..." : "Save preferences"}
        </Button>
      </div>
    </section>
  )
}

export default NotificationPreferences
