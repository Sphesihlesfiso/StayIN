import {
  NotificationChannel,
  NotificationType,
  Prisma,
} from "@prisma/client";

import prisma from "../config/db";

import {
  deliverPropertyMatchNotifications,
  retryFailedPropertyMatchDelivery,
  recoverStalePropertyMatchDelivery,
  deliverRoommateInterestEmail,
  deliverRoommateMatchEmail,
} from "./notification-delivery.service";
const POLL_INTERVAL = 60_000;
const STALE_PENDING_MINUTES = 5;
const MAX_ATTEMPTS = 3;
const BATCH_SIZE = 50;

let recoveryTimer: ReturnType<typeof setInterval> | null = null;
let isRecovering = false;

type PropertyMatchData = {
  propertyId: number;
  matchScore: number;
};

const isValidPropertyMatchData = (
  data: Prisma.JsonValue | null,
): data is Prisma.JsonObject & PropertyMatchData => {
  return (
    data !== null &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    typeof data.propertyId === "number" &&
    typeof data.matchScore === "number"
  );
};

const recoverMissingDeliveryRecords = async (): Promise<void> => {
  const notifications = await prisma.notification.findMany({
    where: {
      type: NotificationType.PROPERTY_MATCH,
      OR: [
        {
          user: {
            is: {
              emailNotificationsEnabled: true,
            },
          },
          deliveries: {
            none: {
              channel: NotificationChannel.EMAIL,
            },
          },
        },
        {
          user: {
            is: {
              whatsappNotificationsEnabled: true,
              number: {
                not: null,
              },
            },
          },
          deliveries: {
            none: {
              channel: NotificationChannel.WHATSAPP,
            },
          },
        },
      ],
    },
    include: {
      user: {
        select: {
          email: true,
          username: true,
          number: true,
          emailNotificationsEnabled: true,
          whatsappNotificationsEnabled: true,
        },
      },
      deliveries: {
        select: {
          channel: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    take: BATCH_SIZE,
  });

  for (const notification of notifications) {
    try {
      if (!isValidPropertyMatchData(notification.data)) {
        console.error(
          `Invalid property-match data for notification ${notification.id}`,
        );
        continue;
      }

      const { propertyId, matchScore } = notification.data;
      const user = notification.user;

      const hasEmailDelivery = notification.deliveries.some(
        (delivery) => delivery.channel === NotificationChannel.EMAIL,
      );

      const hasWhatsAppDelivery = notification.deliveries.some(
        (delivery) => delivery.channel === NotificationChannel.WHATSAPP,
      );

      const property = await prisma.property.findUnique({
        where: {
          id: propertyId,
        },
        select: {
          id: true,
          title: true,
          province: true,
          town: true,
          monthlyRent: true,
        },
      });

      if (!property) {
        console.error(
          `Property ${propertyId} not found for notification ${notification.id}`,
        );
        continue;
      }

      await deliverPropertyMatchNotifications(
        {
          notificationId: notification.id,
          email: user.email,
          phone: user.number,
          username: user.username,
          propertyId: property.id,
          propertyTitle: property.title,
          province: property.province,
          town: property.town,
          monthlyRent: property.monthlyRent.toString(),
          matchScore,
        },
        {
          emailEnabled:
            user.emailNotificationsEnabled && !hasEmailDelivery,
          whatsappEnabled:
            user.whatsappNotificationsEnabled && !hasWhatsAppDelivery,
        },
      );
    } catch (error) {
      console.error(
        `Failed to recreate delivery records for notification ${notification.id}:`,
        error,
      );
    }
  }
};

const recoverMissingRoommateDeliveryRecords = async (): Promise<void> => {
  const notifications = await prisma.notification.findMany({
    where: {
      type: {
        in: [
          NotificationType.ROOMMATE_INTEREST,
          NotificationType.ROOMMATE_MATCH,
        ],
      },
      user: {
        is: {
          emailNotificationsEnabled: true,
        },
      },
      deliveries: {
        none: {
          channel: NotificationChannel.EMAIL,
        },
      },
    },
    include: {
      user: {
        select: {
          email: true,
          username: true,
          emailNotificationsEnabled: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc",
    },
    take: BATCH_SIZE,
  });

  for (const notification of notifications) {
    try {
      const { user, data } = notification;

      if (!user.email || !data || typeof data !== "object" || Array.isArray(data)) {
        continue;
      }

      if (notification.type === NotificationType.ROOMMATE_INTEREST) {
        if (
          !("interestId" in data) ||
          typeof data.interestId !== "number"
        ) {
          continue;
        }

        const interest = await prisma.roommateInterest.findUnique({
          where: { id: data.interestId },
          include: {
            sender: {
              select: { username: true },
            },
          },
        });

        if (!interest) continue;

        await deliverRoommateInterestEmail({
          notificationId: notification.id,
          email: user.email,
          username: user.username,
          senderUsername: interest.sender.username,
          message: interest.message,
        });
      }

      if (notification.type === NotificationType.ROOMMATE_MATCH) {
        if (
          !("matchId" in data) ||
          typeof data.matchId !== "number"
        ) {
          continue;
        }

        const match = await prisma.roommateMatch.findUnique({
          where: { id: data.matchId },
          include: {
            userOne: {
              select: { id: true, username: true },
            },
            userTwo: {
              select: { id: true, username: true },
            },
          },
        });

        if (!match) continue;

        const roommate =
          match.userOne.id === notification.userId
            ? match.userTwo
            : match.userOne;

        await deliverRoommateMatchEmail({
          notificationId: notification.id,
          email: user.email,
          username: user.username,
          roommateUsername: roommate.username,
        });
      }
    } catch (error) {
      console.error(
        `Failed to recreate roommate delivery for notification ${notification.id}:`,
        error,
      );
    }
  }
};

const recoverDeliveries = async (): Promise<void> => {
  if (isRecovering) return;

  isRecovering = true;

  try {
    await recoverMissingDeliveryRecords();
    await recoverMissingRoommateDeliveryRecords();
    const staleBefore = new Date(
      Date.now() - STALE_PENDING_MINUTES * 60_000,
    );

    await prisma.notificationDelivery.updateMany({
      where: {
        status: "PENDING",
        attempts: {
          gte: MAX_ATTEMPTS,
        },
        updatedAt: {
          lt: staleBefore,
        },
      },
      data: {
        status: "FAILED",
        lastError: "Maximum delivery attempts exhausted.",
      },
    });

    const deliveries = await prisma.notificationDelivery.findMany({
      where: {
        attempts: {
          lt: MAX_ATTEMPTS,
        },
        OR: [
          {
            status: "FAILED",
            attempts: 1,
            updatedAt: {
              lt: new Date(Date.now() - 60_000),
            },
          },
          {
            status: "FAILED",
            attempts: 2,
            updatedAt: {
              lt: new Date(Date.now() - 5 * 60_000),
            },
          },
          {
            status: "PENDING",
            updatedAt: {
              lt: staleBefore,
            },
          },
        ],
      },
      include: {
        notification: {
          include: {
            user: {
              select: {
                email: true,
                username: true,
                number: true,
                emailNotificationsEnabled: true,
                whatsappNotificationsEnabled: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      take: BATCH_SIZE,
    });

    for (const delivery of deliveries) {
      try {
        const { notification } = delivery;
        const user = notification.user;

        if (
  notification.type === NotificationType.ROOMMATE_INTEREST
) {
  if (
    delivery.channel !== NotificationChannel.EMAIL ||
    !user.emailNotificationsEnabled
  ) {
    continue;
  }

  const data = notification.data;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !("interestId" in data) ||
    typeof data.interestId !== "number"
  ) {
    continue;
  }

  const interest = await prisma.roommateInterest.findUnique({
    where: { id: data.interestId },
    include: {
      sender: {
        select: { username: true },
      },
    },
  });

  if (!interest || !user.email) {
    continue;
  }

  await deliverRoommateInterestEmail({
    notificationId: notification.id,
    email: user.email,
    username: user.username,
    senderUsername: interest.sender.username,
    message: interest.message,
  });

  continue;
}

if (
  notification.type === NotificationType.ROOMMATE_MATCH
) {
  if (
    delivery.channel !== NotificationChannel.EMAIL ||
    !user.emailNotificationsEnabled
  ) {
    continue;
  }

  const data = notification.data;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !("matchId" in data) ||
    typeof data.matchId !== "number"
  ) {
    continue;
  }

  const match = await prisma.roommateMatch.findUnique({
    where: { id: data.matchId },
    include: {
      userOne: {
        select: { id: true, username: true },
      },
      userTwo: {
        select: { id: true, username: true },
      },
    },
  });

  if (!match || !user.email) {
    continue;
  }

  const roommate =
    match.userOne.id === notification.userId
      ? match.userTwo
      : match.userOne;

  await deliverRoommateMatchEmail({
    notificationId: notification.id,
    email: user.email,
    username: user.username,
    roommateUsername: roommate.username,
  });

  continue;
}

if (notification.type !== NotificationType.PROPERTY_MATCH) {
  continue;
}

        if (!isValidPropertyMatchData(notification.data)) {
          console.error(
            `Invalid property-match data for notification ${notification.id}`,
          );
          continue;
        }

        const { propertyId, matchScore } = notification.data;
        const channel = delivery.channel;

        if (
          channel === NotificationChannel.EMAIL &&
          !user.emailNotificationsEnabled
        ) {
          continue;
        }

        if (
          channel === NotificationChannel.WHATSAPP &&
          (!user.whatsappNotificationsEnabled || !user.number)
        ) {
          continue;
        }

        const property = await prisma.property.findUnique({
          where: {
            id: propertyId,
          },
          select: {
            id: true,
            title: true,
            province: true,
            town: true,
            monthlyRent: true,
          },
        });

        if (!property) {
          console.error(
            `Property ${propertyId} no longer exists. Notification ${notification.id} cannot be delivered.`,
          );
          continue;
        }

        const input = {
          notificationId: notification.id,
          email: user.email,
          phone: user.number,
          username: user.username,
          propertyId: property.id,
          propertyTitle: property.title,
          province: property.province,
          town: property.town,
          monthlyRent: property.monthlyRent.toString(),
          matchScore,
        };

        if (delivery.status === "FAILED") {
          await retryFailedPropertyMatchDelivery(input, channel);
        } else {
          await recoverStalePropertyMatchDelivery(input, channel);
        }
      } catch (error) {
        console.error(
          `Failed to recover delivery ${delivery.id}:`,
          error,
        );
      }
    }
  } catch (error) {
    console.error("Notification recovery worker failed:", error);
  } finally {
    isRecovering = false;
  }
};

export const startNotificationRecoveryWorker = (): void => {
  if (recoveryTimer) return;

  console.log("Notification recovery worker started.");

  void recoverDeliveries();

  recoveryTimer = setInterval(() => {
    void recoverDeliveries();
  }, POLL_INTERVAL);
};

export const stopNotificationRecoveryWorker = (): void => {
  if (recoveryTimer) {
    clearInterval(recoveryTimer);
    recoveryTimer = null;
  }

  console.log("Notification recovery worker stopped.");
};