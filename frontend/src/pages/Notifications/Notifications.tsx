import { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import {
  Bell,
  Check,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Home,
  Info,
  ShieldCheck,
  Trash2,
  Users,
  RefreshCw,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useNotificationStore } from "@/store/useNotificationStore"

import type {
  AppNotification,
  NotificationFilter,
  NotificationType,
} from "@/types/notification"

const PAGE_SIZE = 10

const filters: { label: string; value: NotificationFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Property matches", value: "PROPERTY_MATCH" },
  { label: "Roommate matches", value: "ROOMMATE_MATCH" },
  { label: "Verification", value: "VERIFICATION_UPDATE" },
  { label: "System", value: "SYSTEM" },
]

function getNotificationIcon(type: NotificationType) {
  switch (type) {
    case "PROPERTY_MATCH":
      return <Home className="h-5 w-5" />

    case "ROOMMATE_MATCH":
      return <Users className="h-5 w-5" />

    case "VERIFICATION_UPDATE":
      return <ShieldCheck className="h-5 w-5" />

    default:
      return <Info className="h-5 w-5" />
  }
}

function getNotificationDestination(notification: AppNotification) {
  switch (notification.type) {
    case "PROPERTY_MATCH": {
      const propertyId = notification.data?.propertyId

      return typeof propertyId === "number" ? `/properties/${propertyId}` : null
    }

    case "ROOMMATE_MATCH":
      return "/roommates"

    case "VERIFICATION_UPDATE":
      return "/profile"

    default:
      return null
  }
}

function formatNotificationDate(date: string) {
  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable"
  }

  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate)
}

export default function Notifications() {
  const navigate = useNavigate()

  const {
    notifications,
    unreadCount,
    pagination,
    currentFilter,
    isLoading,
    isUpdating,
    error,
    fetchNotifications,
    setFilter,
    clearError,
    markAsRead,
    markAllAsRead,
    removeNotification,
  } = useNotificationStore()

  const [currentPage, setCurrentPage] = useState(1)

  const totalPages = pagination?.totalPages ?? 0
  const totalNotifications = pagination?.totalNotifications ?? 0

  useEffect(() => {
    void fetchNotifications(currentPage, PAGE_SIZE, currentFilter).catch(
      () => undefined
    )
  }, [fetchNotifications, currentPage, currentFilter])

  // Synchronise the displayed page if the backend adjusts it after deletion.
  const handleDelete = async (id: number) => {
    try {
      await removeNotification(id)

      const updatedPage =
        useNotificationStore.getState().pagination?.currentPage ?? 1

      setCurrentPage(updatedPage)
    } catch {
      // The store exposes the error for the page to display.
    }
  }
  const handleFilterChange = (filter: NotificationFilter) => {
    if (filter === currentFilter) return

    setCurrentPage(1)
    setFilter(filter)
  }

  const handleOpenNotification = async (notification: AppNotification) => {
    try {
      if (!notification.readAt) {
        await markAsRead(notification.id)
      }

      const destination = getNotificationDestination(notification)

      if (destination) {
        navigate(destination)
      }
    } catch {
      // The store exposes the error for the page to display.
    }
  }

  const handleMarkAsRead = async (notification: AppNotification) => {
    try {
      await markAsRead(notification.id)
    } catch {
      // The store exposes the error for the page to display.
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead()
    } catch {
      // The store exposes the error for the page to display.
    }
  }

  const handleRetry = () => {
    void fetchNotifications(currentPage, PAGE_SIZE, currentFilter).catch(
      () => undefined
    )
  }

  const getPageNumbers = () => {
    const pages: number[] = []

    const start = Math.max(1, currentPage - 2)
    const end = Math.min(totalPages, currentPage + 2)

    for (let page = start; page <= end; page += 1) {
      pages.push(page)
    }

    return pages
  }

  const hasNotifications = notifications.length > 0

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Bell className="h-6 w-6" />

            <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          </div>

          <p className="text-sm text-muted-foreground">
            Stay updated on property matches, account updates and other
            activity.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => void handleMarkAllAsRead()}
          disabled={isUpdating || unreadCount === 0}
        >
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4"
        >
          <div>
            <p className="font-medium text-destructive">Something went wrong</p>

            <p className="mt-1 text-sm text-muted-foreground">{error}</p>

            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={handleRetry}
              disabled={isLoading}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Try again
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={clearError}
            aria-label="Dismiss error"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b px-5 py-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">Your activity</h2>

              <p className="text-sm text-muted-foreground">
                {totalNotifications}{" "}
                {totalNotifications === 1 ? "notification" : "notifications"}
              </p>
            </div>

            {unreadCount > 0 && (
              <span className="w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <Button
                key={filter.value}
                size="sm"
                variant={currentFilter === filter.value ? "default" : "outline"}
                onClick={() => handleFilterChange(filter.value)}
                className="shrink-0"
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-64 items-center justify-center">
            <p className="text-sm text-muted-foreground">
              Loading notifications...
            </p>
          </div>
        ) : !hasNotifications ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 rounded-full bg-muted p-4">
              <Bell className="h-7 w-7 text-muted-foreground" />
            </div>

            <h3 className="font-semibold">
              {currentFilter === "ALL"
                ? "You're all caught up"
                : "No notifications in this category"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              {currentFilter === "ALL"
                ? "You don't have any notifications yet. We'll let you know when there's something new."
                : "There are currently no notifications matching this category."}
            </p>

            {currentFilter !== "ALL" && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => handleFilterChange("ALL")}
              >
                View all notifications
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((notification) => {
              const destination = getNotificationDestination(notification)

              return (
                <article
                  key={notification.id}
                  className={`flex gap-4 px-5 py-5 transition-colors ${
                    notification.readAt ? "bg-card" : "bg-primary/[0.035]"
                  }`}
                >
                  <div
                    className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      notification.readAt
                        ? "bg-muted text-muted-foreground"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{notification.title}</h3>

                        {!notification.readAt && (
                          <span
                            className="h-2 w-2 shrink-0 rounded-full bg-primary"
                            aria-label="Unread"
                          />
                        )}
                      </div>

                      <time
                        className="text-xs text-muted-foreground"
                        dateTime={notification.createdAt}
                      >
                        {formatNotificationDate(notification.createdAt)}
                      </time>
                    </div>

                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {notification.message}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {destination && (
                        <Button
                          size="sm"
                          onClick={() =>
                            void handleOpenNotification(notification)
                          }
                          disabled={isUpdating}
                        >
                          View details
                        </Button>
                      )}

                      {!notification.readAt && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => void handleMarkAsRead(notification)}
                          disabled={isUpdating}
                        >
                          <Check className="mr-1.5 h-4 w-4" />
                          Mark as read
                        </Button>
                      )}

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void handleDelete(notification.id)}
                        disabled={isUpdating}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {!isLoading && totalPages > 0 && (
          <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage <= 1 || isUpdating}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {getPageNumbers().map((page) => (
                <Button
                  key={page}
                  size="sm"
                  variant={currentPage === page ? "default" : "outline"}
                  onClick={() => setCurrentPage(page)}
                  disabled={isUpdating}
                  aria-current={currentPage === page ? "page" : undefined}
                >
                  {page}
                </Button>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage >= totalPages || isUpdating}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </section>
    </main>
  )
}
