import type { Request, Response } from "express";
import { AppError } from "../errors/errors";
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../services/notification.service";
import { asyncHandler } from "../utils/asyncHandler";
import { successResponse } from "../utils/apiResponce";
import { NotificationType } from "@prisma/client"
import { notificationPreferenceSchema } from "@shared/schema/notification-preference.schema";
const getAuthenticatedUserId = (req: Request): number => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

// GET /api/notifications
export const fetchNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(req.query.limit) || 10),
    );
    const requestedType = req.query.type

    let type: NotificationType | undefined

    if (requestedType && requestedType !== "ALL") {
    const validTypes = Object.values(NotificationType)

    if (
        typeof requestedType !== "string" ||
        !validTypes.includes(requestedType as NotificationType)
    ) {
        throw new AppError("Invalid notification category.", 400)
    }

    type = requestedType as NotificationType
    }

    const result = await getUserNotifications(
      userId,
      page,
      limit,
      type,
    );

    return res.status(200).json(
      successResponse(
        result,
        "Notifications fetched successfully.",
      ),
    );
  },
);

// PATCH /api/notifications/read-all
export const readAllNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const result = await markAllNotificationsAsRead(userId);

    return res.status(200).json(
      successResponse(
        result,
        "All notifications marked as read.",
      ),
    );
  },
);

// PATCH /api/notifications/:id/read
export const readNotification = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const notificationId = Number(req.params.id);

    const notification = await markNotificationAsRead(
      notificationId,
      userId,
    );

    return res.status(200).json(
      successResponse(
        notification,
        "Notification marked as read.",
      ),
    );
  },
);

// DELETE /api/notifications/:id
export const removeNotification = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);
    const notificationId = Number(req.params.id);

    await deleteNotification(notificationId, userId);

    return res.status(200).json(
      successResponse(
        null,
        "Notification deleted successfully.",
      ),
    );
  },
);