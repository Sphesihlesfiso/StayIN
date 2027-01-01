import prisma from "../config/db";
import { AppError } from "../errors/errors";
import type { NotificationPreferenceInput } from "@shared/schema/notification-preference.schema";

export const getNotificationPreferences = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      emailNotificationsEnabled: true,
      whatsappNotificationsEnabled: true,
      number: true,
    },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  return {
    emailNotificationsEnabled: user.emailNotificationsEnabled,
    whatsappNotificationsEnabled: user.whatsappNotificationsEnabled,
    hasPhoneNumber: Boolean(user.number?.trim()),
  };
};

export const updateNotificationPreferences = async (
  userId: number,
  preferences: NotificationPreferenceInput,
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      number: true,
    },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (
    preferences.whatsappNotificationsEnabled &&
    !user.number?.trim()
  ) {
    throw new AppError(
      "Add a phone number to your profile before enabling WhatsApp notifications.",
      400,
    );
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      emailNotificationsEnabled:
        preferences.emailNotificationsEnabled,
      whatsappNotificationsEnabled:
        preferences.whatsappNotificationsEnabled,
    },
    select: {
      emailNotificationsEnabled: true,
      whatsappNotificationsEnabled: true,
      number: true,
    },
  });

  return {
    emailNotificationsEnabled:
      updatedUser.emailNotificationsEnabled,
    whatsappNotificationsEnabled:
      updatedUser.whatsappNotificationsEnabled,
    hasPhoneNumber: Boolean(updatedUser.number?.trim()),
  };
};