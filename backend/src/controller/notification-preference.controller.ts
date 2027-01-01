import type { Request, Response } from "express";
import { AppError } from "../errors/errors";
import {
  getNotificationPreferences as getPreferences,
  updateNotificationPreferences as updatePreferences,
} from "../services/notification-preference.service";
import { notificationPreferenceSchema } from "@shared/schema/notification-preference.schema";
import { asyncHandler } from "../utils/asyncHandler";
import { successResponse } from "../utils/apiResponce";

const getAuthenticatedUserId = (req: Request): number => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  return userId;
};

// GET /api/notifications/preferences
export const getNotificationPreferences = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const preferences = await getPreferences(userId);

    return res.status(200).json(
      successResponse(
        preferences,
        "Notification preferences fetched successfully.",
      ),
    );
  },
);

// PATCH /api/notifications/preferences
export const updateNotificationPreferences = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedUserId(req);

    const validation = notificationPreferenceSchema.safeParse(
      req.body,
    );

    if (!validation.success) {
      throw new AppError("Invalid notification preferences.", 400);
    }

    const preferences = await updatePreferences(
      userId,
      validation.data,
    );

    return res.status(200).json(
      successResponse(
        preferences,
        "Notification preferences updated successfully.",
      ),
    );
  },
);