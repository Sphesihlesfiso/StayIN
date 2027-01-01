import { api } from "@/lib/axios_instance"

import type {
  NotificationFilter,
  NotificationResponse,
} from "@/types/notification"

export const fetchNotifications = async (
  page = 1,
  limit = 10,
  type: NotificationFilter = "ALL"
): Promise<NotificationResponse> => {
  const response = await api.get("/api/notifications", {
    params: {
      page,
      limit,
      type,
    },
  })

  return response.data.data
}

export const markNotificationAsRead = async (notificationId: number) => {
  const response = await api.patch(`/api/notifications/${notificationId}/read`)

  return response.data.data
}

export const markAllNotificationsAsRead = async () => {
  const response = await api.patch("/api/notifications/read-all")

  return response.data.data
}

export const deleteNotification = async (notificationId: number) => {
  const response = await api.delete(`/api/notifications/${notificationId}`)

  return response.data.data
}
