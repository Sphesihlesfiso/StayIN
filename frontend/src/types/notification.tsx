export type NotificationType =
  "PROPERTY_MATCH" | "ROOMMATE_MATCH" | "VERIFICATION_UPDATE" | "SYSTEM"

export type NotificationFilter = "ALL" | NotificationType

export interface AppNotification {
  id: number
  userId: number
  title: string
  message: string
  type: NotificationType
  data: Record<string, unknown> | null
  readAt: string | null
  createdAt: string
}

export interface NotificationPagination {
  currentPage: number
  totalPages: number
  totalNotifications: number
  limit: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface NotificationResponse {
  notifications: AppNotification[]
  unreadCount: number
  pagination: NotificationPagination
}
