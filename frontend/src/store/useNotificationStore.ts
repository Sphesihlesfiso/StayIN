import { create } from "zustand"

import {
  fetchNotifications as fetchNotificationsApi,
  markNotificationAsRead as markNotificationAsReadApi,
  markAllNotificationsAsRead as markAllNotificationsAsReadApi,
  deleteNotification as deleteNotificationApi,
} from "@/services/notification.service"

import type {
  AppNotification,
  NotificationFilter,
  NotificationPagination,
} from "@/types/notification"

interface NotificationState {
  notifications: AppNotification[]
  unreadCount: number
  pagination: NotificationPagination | null

  currentFilter: NotificationFilter
  pageSize: number

  isLoading: boolean
  isUpdating: boolean
  error: string | null

  fetchNotifications: (
    page?: number,
    limit?: number,
    type?: NotificationFilter,
  ) => Promise<void>

  setFilter: (type: NotificationFilter) => void
  clearError: () => void

  markAsRead: (notificationId: number) => Promise<void>
  markAllAsRead: () => Promise<void>
  removeNotification: (notificationId: number) => Promise<void>
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response

    if (
      typeof response === "object" &&
      response !== null &&
      "data" in response
    ) {
      const data = response.data

      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        return data.message
      }
    }
  }

  if (error instanceof Error) {
    return error.message
  }

  return fallback
}

export const useNotificationStore = create<NotificationState>(
  (set, get) => ({
    notifications: [],
    unreadCount: 0,
    pagination: null,

    currentFilter: "ALL",
    pageSize: 10,

    isLoading: false,
    isUpdating: false,
    error: null,

    fetchNotifications: async (
      page = 1,
      limit = get().pageSize,
      type = get().currentFilter,
    ) => {
      try {
        set({
          isLoading: true,
          error: null,
        })

        const result = await fetchNotificationsApi(
          page,
          limit,
          type,
        )

        set({
          notifications: result.notifications,
          unreadCount: result.unreadCount,
          pagination: result.pagination,
          currentFilter: type,
          pageSize: limit,
          error: null,
        })
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to load notifications.",
        )

        set({ error: message })
        throw error
      } finally {
        set({ isLoading: false })
      }
    },

    setFilter: (type) => {
      set({
        currentFilter: type,
        error: null,
      })
    },

    clearError: () => {
      set({ error: null })
    },

    markAsRead: async (notificationId) => {
      const notification = get().notifications.find(
        (item) => item.id === notificationId,
      )

      if (!notification || notification.readAt) return

      try {
        set({
          isUpdating: true,
          error: null,
        })

        await markNotificationAsReadApi(notificationId)

        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.id === notificationId
              ? {
                  ...item,
                  readAt: new Date().toISOString(),
                }
              : item,
          ),
          unreadCount: Math.max(0, state.unreadCount - 1),
        }))
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to mark notification as read.",
        )

        set({ error: message })
        throw error
      } finally {
        set({ isUpdating: false })
      }
    },

    markAllAsRead: async () => {
      if (get().unreadCount === 0) return

      try {
        set({
          isUpdating: true,
          error: null,
        })

        await markAllNotificationsAsReadApi()

        const now = new Date().toISOString()

        set((state) => ({
          notifications: state.notifications.map((item) => ({
            ...item,
            readAt: item.readAt ?? now,
          })),
          unreadCount: 0,
        }))
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to mark all notifications as read.",
        )

        set({ error: message })
        throw error
      } finally {
        set({ isUpdating: false })
      }
    },

    removeNotification: async (notificationId) => {
      const notification = get().notifications.find(
        (item) => item.id === notificationId,
      )

      if (!notification) return

      try {
        set({
          isUpdating: true,
          error: null,
        })

        await deleteNotificationApi(notificationId)

        const {
          pagination,
          currentFilter,
          pageSize,
        } = get()

        const totalNotifications = Math.max(
          0,
          (pagination?.totalNotifications ?? 1) - 1,
        )

        const totalPages = Math.ceil(
          totalNotifications / pageSize,
        )

        const currentPage = pagination?.currentPage ?? 1

        const nextPage =
          totalPages === 0
            ? 1
            : Math.min(currentPage, totalPages)

        set((state) => ({
          notifications: state.notifications.filter(
            (item) => item.id !== notificationId,
          ),
          unreadCount: notification.readAt
            ? state.unreadCount
            : Math.max(0, state.unreadCount - 1),
        }))

        await get().fetchNotifications(
          nextPage,
          pageSize,
          currentFilter,
        )
      } catch (error) {
        const message = getErrorMessage(
          error,
          "Unable to delete notification.",
        )

        set({ error: message })
        throw error
      } finally {
        set({ isUpdating: false })
      }
    },
  }),
)