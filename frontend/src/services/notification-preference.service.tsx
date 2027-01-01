import { api } from "@/lib/axios_instance"

export interface NotificationPreferences {
  emailNotificationsEnabled: boolean
  whatsappNotificationsEnabled: boolean
  hasPhoneNumber: boolean
}

export type UpdateNotificationPreferencesInput = Pick<
  NotificationPreferences,
  "emailNotificationsEnabled" | "whatsappNotificationsEnabled"
>

export const getNotificationPreferences =
  async (): Promise<NotificationPreferences> => {
    const response = await api.get("/api/notifications/preferences")
    return response.data.data
  }

export const updateNotificationPreferences = async (
  preferences: UpdateNotificationPreferencesInput
): Promise<NotificationPreferences> => {
  const response = await api.patch(
    "/api/notifications/preferences",
    preferences
  )

  return response.data.data
}
