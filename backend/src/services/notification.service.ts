import { Notification, NotificationType, Prisma } from "@prisma/client";
import prisma from "../config/db";
import { AppError } from "../errors/errors";
import { handlePrismaError } from "../utils/handlePrismaError";

interface CreateNotificationInput {
  userId: number;
  title: string;
  message: string;
  type?: NotificationType;
  data?: Prisma.InputJsonValue;
  dedupeKey?: string;
}

// Create a notification for a specific user.
// A dedupeKey prevents the same event from creating duplicates.
export const createNotificationWithStatus = async ({
  userId,
  title,
  message,
  type = NotificationType.SYSTEM,
  data,
  dedupeKey,
}: CreateNotificationInput): Promise<{
  notification: Notification;
  created: boolean;
}> => {
  const notificationData = {
    userId,
    title,
    message,
    type,
    ...(data !== undefined && { data }),
    ...(dedupeKey !== undefined && { dedupeKey }),
  };

  try {
    const notification = await prisma.notification.create({
      data: notificationData,
    });

    return {
      notification,
      created: true,
    };
  } catch (error) {
    const prismaError = error as { code?: string };

    // Another request may have created this notification first.
    if (dedupeKey && prismaError.code === "P2002") {
      const existingNotification =
        await prisma.notification.findUnique({
          where: { dedupeKey },
        });

      if (existingNotification) {
        return {
          notification: existingNotification,
          created: false,
        };
      }
    }

    handlePrismaError(error);
    throw error;
  }
};

export const createNotification = async (
  input: CreateNotificationInput,
): Promise<Notification> => {
  const result = await createNotificationWithStatus(input);

  return result.notification;
};

// Retrieve notifications belonging to one user.
export const getUserNotifications = async (
  userId: number,
  page: number,
  limit: number,
  type?: NotificationType,
) => {
  try {
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(type && { type }),
    }

    const [totalNotifications, unreadCount] = await Promise.all([
      prisma.notification.count({ where }),

      // Keep this count global so the bell shows all unread notifications.
      prisma.notification.count({
        where: {
          userId,
          readAt: null,
        },
      }),
    ])

    const totalPages = Math.ceil(totalNotifications / limit)
    const currentPage =
      totalPages === 0 ? 1 : Math.min(page, totalPages)

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: [
        { createdAt: "desc" },
        { id: "desc" },
      ],
      skip: (currentPage - 1) * limit,
      take: limit,
    })

    return {
      notifications,
      unreadCount,
      pagination: {
        currentPage,
        totalPages,
        totalNotifications,
        limit,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1,
      },
    }
  } catch (error) {
    handlePrismaError(error)
  }
}

// Mark one of the authenticated user's notifications as read.
export const markNotificationAsRead = async (
  notificationId: number,
  userId: number,
) => {
  try {
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!notification) {
      throw new AppError("Notification not found.", 404);
    }

    if (notification.readAt === null) {
      return await prisma.notification.update({
        where: {
          id: notification.id,
        },
        data: {
          readAt: new Date(),
        },
      });
    }

    return notification;
  } catch (error) {
    if (error instanceof AppError) throw error;
    handlePrismaError(error);
  }
};

// Mark all of one user's notifications as read.
export const markAllNotificationsAsRead = async (
  userId: number,
) => {
  try {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return {
      updatedCount: result.count,
    };
  } catch (error) {
    handlePrismaError(error);
  }
};

// Delete one of the authenticated user's notifications.
export const deleteNotification = async (
  notificationId: number,
  userId: number,
) => {
  try {
    const result = await prisma.notification.deleteMany({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (result.count === 0) {
      throw new AppError("Notification not found.", 404);
    }

    return {
      success: true,
    };
  } catch (error) {
    if (error instanceof AppError) throw error;
    handlePrismaError(error);
  }
};