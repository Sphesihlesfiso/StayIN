import prisma from "../config/db";
import { sendPropertyMatchEmail } from "./email.service";
import { sendPropertyMatchWhatsApp } from "./whatsapp.service";
import { getPropertyShareUrl } from "../utils/propertyShareUrl";
import {
  sendRoommateInterestEmail,
  sendRoommateMatchEmail,
} from "./email.service";

type DeliveryChannel = "EMAIL" | "WHATSAPP";

interface PropertyMatchDeliveryInput {
  notificationId: number;
  email?: string | null;
  phone?: string | null;
  username: string;
  propertyId: number;
  propertyTitle: string;
  province: string;
  town: string;
  monthlyRent: number | string;
  matchScore: number;
}

const MAX_ATTEMPTS = 3;
const STALE_PENDING_MINUTES = 5;

const isUniqueConstraintError = (error: unknown): boolean => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
};

const createDelivery = async (
  notificationId: number,
  channel: DeliveryChannel,
): Promise<boolean> => {
  try {
    await prisma.notificationDelivery.create({
      data: {
        notificationId,
        channel,
        status: "PENDING",
      },
    });

    return true;
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return false;
    }

    throw error;
  }
};

const sendDelivery = async (
  input: PropertyMatchDeliveryInput,
  channel: DeliveryChannel,
): Promise<void> => {
  if (channel === "EMAIL") {
    if (!input.email) {
      throw new Error("User has no email address.");
    }

    await sendPropertyMatchEmail({
      email: input.email,
      username: input.username,
      propertyId: input.propertyId,
      propertyTitle: input.propertyTitle,
      province: input.province,
      town: input.town,
      monthlyRent: input.monthlyRent,
      matchScore: input.matchScore,
    });

    return;
  }

  if (!input.phone) {
    throw new Error("User has no WhatsApp phone number.");
  }

  await sendPropertyMatchWhatsApp({
    phone: input.phone,
    username: input.username,
    propertyTitle: input.propertyTitle,
    monthlyRent: input.monthlyRent,
    propertyUrl: getPropertyShareUrl(input.propertyId),
  });
};

const claimDelivery = async (
  deliveryId: number,
  channel: DeliveryChannel,
  isNew: boolean,
): Promise<boolean> => {
  const baseWhere = {
    id: deliveryId,
    channel,
    attempts: {
      lt: MAX_ATTEMPTS,
    },
  };

  // Newly created delivery records can be processed immediately.
  if (isNew) {
    const claimed = await prisma.notificationDelivery.updateMany({
      where: {
        ...baseWhere,
        status: "PENDING",
      },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    return claimed.count === 1;
  }

  // Failed records are eligible for another attempt.
  const failedClaim = await prisma.notificationDelivery.updateMany({
    where: {
      ...baseWhere,
      status: "FAILED",
    },
    data: {
      status: "PENDING",
      attempts: {
        increment: 1,
      },
      lastError: null,
    },
  });

  if (failedClaim.count === 1) {
    return true;
  }

  // Recover PENDING records that have been stuck for over five minutes.
  const staleBefore = new Date(
    Date.now() - STALE_PENDING_MINUTES * 60 * 1000,
  );

  const staleClaim = await prisma.notificationDelivery.updateMany({
    where: {
      ...baseWhere,
      status: "PENDING",
      updatedAt: {
        lt: staleBefore,
      },
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });

  return staleClaim.count === 1;
};

const processDelivery = async (
  input: PropertyMatchDeliveryInput,
  channel: DeliveryChannel,
): Promise<void> => {
  const isNew = await createDelivery(input.notificationId, channel);

  const delivery = await prisma.notificationDelivery.findUnique({
    where: {
      notificationId_channel: {
        notificationId: input.notificationId,
        channel,
      },
    },
  });

  if (!delivery) {
    throw new Error(`Could not find ${channel} delivery record.`);
  }

  if (delivery.status === "SENT") {
    return;
  }

  const claimed = await claimDelivery(delivery.id, channel, isNew);

  if (!claimed) {
    return;
  }

  try {
    await sendDelivery(input, channel);

    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "SENT",
        sentAt: new Date(),
        lastError: null,
      },
    });
  } catch (error) {
    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "FAILED",
        lastError:
          error instanceof Error
            ? error.message
            : `${channel} delivery failed.`,
      },
    });

    console.error(`${channel} delivery failed:`, error);
  }
};

export const deliverPropertyMatchNotifications = async (
  input: PropertyMatchDeliveryInput,
  preferences: {
    emailEnabled: boolean;
    whatsappEnabled: boolean;
  },
): Promise<void> => {
  if (preferences.emailEnabled && input.email) {
    await processDelivery(input, "EMAIL");
  }

  if (preferences.whatsappEnabled && input.phone) {
    await processDelivery(input, "WHATSAPP");
  }
};

export const retryFailedPropertyMatchDelivery = async (
  input: PropertyMatchDeliveryInput,
  channel: DeliveryChannel,
): Promise<boolean> => {
  const claimed = await prisma.notificationDelivery.updateMany({
    where: {
      notificationId: input.notificationId,
      channel,
      status: "FAILED",
      attempts: {
        lt: MAX_ATTEMPTS,
      },
    },
    data: {
      status: "PENDING",
      attempts: {
        increment: 1,
      },
      lastError: null,
    },
  });

  if (claimed.count === 0) {
    return false;
  }

  const delivery = await prisma.notificationDelivery.findUnique({
    where: {
      notificationId_channel: {
        notificationId: input.notificationId,
        channel,
      },
    },
  });

  if (!delivery) {
    return false;
  }

  try {
    await sendDelivery(input, channel);

    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "SENT",
        sentAt: new Date(),
        lastError: null,
      },
    });

    return true;
  } catch (error) {
    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "FAILED",
        lastError:
          error instanceof Error
            ? error.message
            : `${channel} retry failed.`,
      },
    });

    console.error(`${channel} retry failed:`, error);
    return false;
  }
};
export const recoverStalePropertyMatchDelivery = async (
  input: PropertyMatchDeliveryInput,
  channel: DeliveryChannel,
): Promise<boolean> => {
  const staleBefore = new Date(Date.now() - STALE_PENDING_MINUTES * 60 * 1000);

  // Claim only a stale PENDING delivery.
  // Increment attempts when claiming, not after sending.
  const claimed = await prisma.notificationDelivery.updateMany({
    where: {
      notificationId: input.notificationId,
      channel,
      status: "PENDING",
      attempts: {
        lt: MAX_ATTEMPTS,
      },
      updatedAt: {
        lt: staleBefore,
      },
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });

  if (claimed.count === 0) {
    return false;
  }

  const delivery = await prisma.notificationDelivery.findUnique({
    where: {
      notificationId_channel: {
        notificationId: input.notificationId,
        channel,
      },
    },
  });

  if (!delivery) {
    return false;
  }

  try {
    await sendDelivery(input, channel);

    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "SENT",
        sentAt: new Date(),
        lastError: null,
      },
    });

    return true;
  } catch (error) {
    await prisma.notificationDelivery.update({
      where: {
        id: delivery.id,
      },
      data: {
        status: "FAILED",
        lastError:
          error instanceof Error
            ? error.message
            : `${channel} recovery failed.`,
      },
    });

    console.error(`${channel} recovery failed:`, error);
    return false;
  }
};
interface RoommateInterestEmailInput {
  notificationId: number;
  email: string;
  username: string;
  senderUsername: string;
  message?: string | null;
}

interface RoommateMatchEmailInput {
  notificationId: number;
  email: string;
  username: string;
  roommateUsername: string;
}

const processRoommateEmailDelivery = async (
  notificationId: number,
  sendEmail: () => Promise<void>,
): Promise<void> => {
  const isNew = await createDelivery(notificationId, "EMAIL");

  const delivery = await prisma.notificationDelivery.findUnique({
    where: {
      notificationId_channel: {
        notificationId,
        channel: "EMAIL",
      },
    },
  });

  if (!delivery || delivery.status === "SENT") {
    return;
  }

  const claimed = await claimDelivery(
    delivery.id,
    "EMAIL",
    isNew,
  );

  if (!claimed) {
    return;
  }

  try {
    await sendEmail();

    await prisma.notificationDelivery.update({
      where: { id: delivery.id },
      data: {
        status: "SENT",
        sentAt: new Date(),
        lastError: null,
      },
    });
  } catch (error) {
    await prisma.notificationDelivery.update({
      where: { id: delivery.id },
      data: {
        status: "FAILED",
        lastError:
          error instanceof Error
            ? error.message
            : "Roommate email delivery failed.",
      },
    });

    console.error("Roommate email delivery failed:", error);
  }
};

export const deliverRoommateInterestEmail = async (
  input: RoommateInterestEmailInput,
): Promise<void> => {
  await processRoommateEmailDelivery(
    input.notificationId,
    () =>
      sendRoommateInterestEmail({
        email: input.email,
        username: input.username,
        senderUsername: input.senderUsername,
        message: input.message,
      }),
  );
};

export const deliverRoommateMatchEmail = async (
  input: RoommateMatchEmailInput,
): Promise<void> => {
  await processRoommateEmailDelivery(
    input.notificationId,
    () =>
      sendRoommateMatchEmail({
        email: input.email,
        username: input.username,
        roommateUsername: input.roommateUsername,
      }),
  );
};