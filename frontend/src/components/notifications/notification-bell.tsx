import { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router"
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  Home,
  Users,
  ShieldCheck,
  Info,
  Loader2,
  X,
} from "lucide-react"
import toast from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { useNotificationStore } from "@/store/useNotificationStore"
import type { AppNotification, NotificationType } from "@/types/notification"

const notificationIcons: Record<NotificationType, typeof Bell> = {
  PROPERTY_MATCH: Home,
  ROOMMATE_MATCH: Users,
  VERIFICATION_UPDATE: ShieldCheck,
  SYSTEM: Info,
}

const formatDate = (date: string) => {
  const notificationDate = new Date(date)

  if (Number.isNaN(notificationDate.getTime())) {
    return "Recently"
  }

  const difference = Date.now() - notificationDate.getTime()
  const minutes = Math.floor(difference / 60000)
  const hours = Math.floor(difference / 3600000)
  const days = Math.floor(difference / 86400000)

  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7) return `${days}d ago`

  return notificationDate.toLocaleDateString()
}

export function NotificationBell() {
  const navigate = useNavigate()

  const {
    notifications,
    unreadCount,
    isLoading,
    isUpdating,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotificationStore()

  const [isOpen, setIsOpen] = useState(false)
  const [loadError, setLoadError] = useState(false)

  const loadNotifications = useCallback(async () => {
    try {
      setLoadError(false)
      await fetchNotifications()
    } catch {
      setLoadError(true)
      toast.error("Could not load notifications.")
    }
  }, [fetchNotifications])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadNotifications()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [loadNotifications])
  // Close the dropdown when Escape is pressed.
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  const handleToggle = () => {
    setIsOpen((current) => !current)
  }

  const handleMarkRead = async (id: number) => {
    try {
      await markAsRead(id)
    } catch {
      toast.error("Could not mark notification as read.")
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllAsRead()
      toast.success("All notifications marked as read.")
    } catch {
      toast.error("Could not update notifications.")
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await removeNotification(id)
      toast.success("Notification deleted.")
    } catch {
      toast.error("Could not delete notification.")
    }
  }

  const handleNotificationClick = async (notification: AppNotification) => {
    try {
      if (!notification.readAt) {
        await markAsRead(notification.id)
      }

      setIsOpen(false)

      switch (notification.type) {
        case "PROPERTY_MATCH": {
          const propertyId = notification.data?.propertyId

          if (typeof propertyId === "number" && propertyId > 0) {
            navigate(`/properties/${propertyId}`)
          }
          break
        }

        case "ROOMMATE_MATCH":
          navigate("/roommates")
          break

        case "VERIFICATION_UPDATE":
          navigate("/profile")
          break

        case "SYSTEM":
          break
      }
    } catch {
      toast.error("Could not open notification.")
    }
  }

  const handleViewAll = () => {
    setIsOpen(false)
    navigate("/notifications")
  }

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="relative size-9"
        onClick={handleToggle}
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-controls="notification-dropdown"
      >
        <Bell className="size-5" />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div
            id="notification-dropdown"
            role="dialog"
            aria-label="Notifications"
            className="absolute right-0 z-50 mt-3 w-[min(92vw,400px)] overflow-hidden rounded-xl border bg-background shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b p-4">
              <div>
                <h2 className="font-semibold">Notifications</h2>
                <p className="text-xs text-muted-foreground">
                  {unreadCount} unread
                </p>
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleMarkAllRead}
                    disabled={isUpdating}
                    className="text-xs"
                  >
                    <CheckCheck className="mr-1 size-4" />
                    Mark all read
                  </Button>
                )}

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close"
                >
                  <X className="size-4" />
                </Button>
              </div>
            </div>

            {/* Notification list */}
            <div className="max-h-[420px] overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Loading notifications...
                </div>
              ) : loadError ? (
                <div className="flex flex-col items-center gap-3 p-10 text-center">
                  <p className="text-sm text-muted-foreground">
                    We couldn't load your notifications.
                  </p>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void loadNotifications()}
                  >
                    Try again
                  </Button>
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
                  <div className="rounded-full bg-muted p-4">
                    <Bell className="size-7 text-muted-foreground" />
                  </div>

                  <div>
                    <p className="font-medium">No notifications yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      We'll let you know when something important happens.
                    </p>
                  </div>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClick={handleNotificationClick}
                    onMarkRead={handleMarkRead}
                    onDelete={handleDelete}
                    isUpdating={isUpdating}
                  />
                ))
              )}
            </div>

            {/* Footer */}
            <div className="border-t p-3">
              <Button
                type="button"
                variant="ghost"
                className="w-full text-sm"
                onClick={handleViewAll}
              >
                View all notifications
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

interface NotificationItemProps {
  notification: AppNotification
  onClick: (notification: AppNotification) => void
  onMarkRead: (id: number) => void
  onDelete: (id: number) => void
  isUpdating: boolean
}

function NotificationItem({
  notification,
  onClick,
  onMarkRead,
  onDelete,
  isUpdating,
}: NotificationItemProps) {
  const Icon = notificationIcons[notification.type] ?? Bell

  return (
    <div
      className={`group flex gap-3 border-b p-4 transition-colors hover:bg-muted/50 ${
        !notification.readAt ? "bg-primary/5" : ""
      }`}
    >
      <button
        type="button"
        onClick={() => onClick(notification)}
        className="flex min-w-0 flex-1 gap-3 text-left"
      >
        <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-muted">
          <Icon className="size-4" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold">{notification.title}</p>

            {!notification.readAt && (
              <span
                className="mt-1 size-2 shrink-0 rounded-full bg-primary"
                aria-label="Unread"
              />
            )}
          </div>

          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {notification.message}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            {formatDate(notification.createdAt)}
          </p>
        </div>
      </button>

      <div className="flex shrink-0 flex-col gap-1">
        {!notification.readAt && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            disabled={isUpdating}
            onClick={() => onMarkRead(notification.id)}
            aria-label="Mark as read"
          >
            <Check className="size-4" />
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 text-destructive"
          disabled={isUpdating}
          onClick={() => onDelete(notification.id)}
          aria-label="Delete notification"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  )
}
