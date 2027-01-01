import {
  Prisma,
  Role,

  type RoommateSearchStatus,
 
} from "@prisma/client";

import prisma from "../config/db";
import { AppError } from "../errors/errors";
import { createNotificationWithStatus } from "./notification.service";

import type {
  RoommateProfileInput,
  UpdateRoommateProfileInput,
} from "@shared/schema/roommate.schema";
import {
  deliverRoommateInterestEmail,
  deliverRoommateMatchEmail,
} from "./notification-delivery.service";
const MATCH_WEIGHTS = {
  location: 25,
  budget: 20,
  propertyType: 15,
  cleanliness: 15,
  sleepSchedule: 10,
  socialPreference: 10,
  guestPreference: 5,
} as const;

type RoommateProfile = Prisma.RoommateProfileGetPayload<object>;

type RoommateProfileWithUser =
  Prisma.RoommateProfileGetPayload<{
    include: {
      user: {
        select: {
          id: true;
          username: true;
        };
      };
    };
  }>;

const ensureTenant = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  if (user.role !== Role.TENANT) {
    throw new AppError("Only tenants can use roommate matching.", 403);
  }
};

const validateBudget = (min: number, max: number) => {
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min < 0 ||
    max <= 0 ||
    min > max
  ) {
    throw new AppError("Please provide a valid budget range.", 400);
  }
};

const serializeProfile = (profile: RoommateProfile) => ({
  ...profile,
  budgetMin: Number(profile.budgetMin),
  budgetMax: Number(profile.budgetMax),
});

// --------------------------------------------------
// PROFILE MANAGEMENT
// --------------------------------------------------

export const createRoommateProfile = async (
  userId: number,
  input: RoommateProfileInput,
) => {
  await ensureTenant(userId);

  const existing = await prisma.roommateProfile.findUnique({
    where: { userId },
  });

  if (existing) {
    throw new AppError("You already have a roommate profile.", 409);
  }

  validateBudget(input.budgetMin, input.budgetMax);

  const profile = await prisma.roommateProfile.create({
    data: {
      userId,
      ...input,
      budgetMin: new Prisma.Decimal(input.budgetMin),
      budgetMax: new Prisma.Decimal(input.budgetMax),
    },
  });

  return serializeProfile(profile);
};

export const getRoommateProfile = async (userId: number) => {
  await ensureTenant(userId);

  const profile = await prisma.roommateProfile.findUnique({
    where: { userId },
  });

  if (!profile) {
    throw new AppError("Roommate profile not found.", 404);
  }

  return serializeProfile(profile);
};

export const updateRoommateProfile = async (
  userId: number,
  input: UpdateRoommateProfileInput,
) => {
  await ensureTenant(userId);

  const existing = await prisma.roommateProfile.findUnique({
    where: { userId },
  });

  if (!existing) {
    throw new AppError("Roommate profile not found.", 404);
  }

  const min = input.budgetMin ?? Number(existing.budgetMin);
  const max = input.budgetMax ?? Number(existing.budgetMax);

  validateBudget(min, max);

  const profile = await prisma.roommateProfile.update({
    where: { userId },
    data: {
      ...input,
      ...(input.budgetMin !== undefined && {
        budgetMin: new Prisma.Decimal(input.budgetMin),
      }),
      ...(input.budgetMax !== undefined && {
        budgetMax: new Prisma.Decimal(input.budgetMax),
      }),
    },
  });

  return serializeProfile(profile);
};

export const updateRoommateAvailability = async (
  userId: number,
  searchStatus: RoommateSearchStatus,
) => {
  await ensureTenant(userId);

  const profile = await prisma.roommateProfile.findUnique({
    where: { userId },
  });

  if (!profile) {
    throw new AppError("Create your roommate profile first.", 404);
  }

  const updated = await prisma.roommateProfile.update({
    where: { userId },
    data: { searchStatus },
  });

  return serializeProfile(updated);
};

export const deleteRoommateProfile = async (userId: number) => {
  await ensureTenant(userId);

  const profile = await prisma.roommateProfile.findUnique({
    where: { userId },
    select: { id: true },
  });

  if (!profile) {
    throw new AppError("Roommate profile not found.", 404);
  }

  await prisma.$transaction([
    prisma.roommateInterest.deleteMany({
      where: {
        OR: [
          { senderId: userId },
          { receiverId: userId },
        ],
      },
    }),
    prisma.roommateMatch.deleteMany({
      where: {
        OR: [
          { userOneId: userId },
          { userTwoId: userId },
        ],
      },
    }),
    prisma.roommateProfile.delete({
      where: { userId },
    }),
  ]);

  return { message: "Roommate profile deleted successfully." };
};

// --------------------------------------------------
// COMPATIBILITY SCORING
// --------------------------------------------------

const calculateLocationScore = (
  first: RoommateProfile,
  second: RoommateProfile,
): number => {
  if (
    first.province.toLowerCase() !==
    second.province.toLowerCase()
  ) {
    return 0;
  }

  if (first.town.toLowerCase() === second.town.toLowerCase()) {
    return MATCH_WEIGHTS.location;
  }

  return MATCH_WEIGHTS.location / 2;
};

const calculateBudgetScore = (
  first: RoommateProfile,
  second: RoommateProfile,
): number => {
  const firstMin = Number(first.budgetMin);
  const firstMax = Number(first.budgetMax);
  const secondMin = Number(second.budgetMin);
  const secondMax = Number(second.budgetMax);

  const overlapMin = Math.max(firstMin, secondMin);
  const overlapMax = Math.min(firstMax, secondMax);

  if (overlapMin > overlapMax) return 0;

  const combinedMin = Math.min(firstMin, secondMin);
  const combinedMax = Math.max(firstMax, secondMax);
  const combinedRange = combinedMax - combinedMin;

  if (combinedRange === 0) return MATCH_WEIGHTS.budget;

  const overlap = overlapMax - overlapMin;

  return (overlap / combinedRange) * MATCH_WEIGHTS.budget;
};

const calculatePropertyTypeScore = (
  first: RoommateProfile,
  second: RoommateProfile,
): number => {
  if (
    first.preferredPropertyTypes.length === 0 ||
    second.preferredPropertyTypes.length === 0
  ) {
    return MATCH_WEIGHTS.propertyType * 0.5;
  }

  const secondTypes = new Set(second.preferredPropertyTypes);

  const commonTypes = first.preferredPropertyTypes.filter(
    (type) => secondTypes.has(type),
  );

  const union = new Set([
    ...first.preferredPropertyTypes,
    ...second.preferredPropertyTypes,
  ]);

  return (
    (commonTypes.length / union.size) *
    MATCH_WEIGHTS.propertyType
  );
};

const comparePreference = (
  first: string,
  second: string,
  weight: number,
): number => {
  if (first === second) return weight;

  if (first === "FLEXIBLE" || second === "FLEXIBLE") {
    return weight * 0.8;
  }

  return weight * 0.25;
};

export const calculateRoommateCompatibility = (
  first: RoommateProfile,
  second: RoommateProfile,
): number => {
  const score =
    calculateLocationScore(first, second) +
    calculateBudgetScore(first, second) +
    calculatePropertyTypeScore(first, second) +
    comparePreference(
      first.cleanliness,
      second.cleanliness,
      MATCH_WEIGHTS.cleanliness,
    ) +
    comparePreference(
      first.sleepSchedule,
      second.sleepSchedule,
      MATCH_WEIGHTS.sleepSchedule,
    ) +
    comparePreference(
      first.socialPreference,
      second.socialPreference,
      MATCH_WEIGHTS.socialPreference,
    ) +
    comparePreference(
      first.guestPreference,
      second.guestPreference,
      MATCH_WEIGHTS.guestPreference,
    );

  return Math.round(score);
};

// --------------------------------------------------
// DISCOVERY
// --------------------------------------------------

export const discoverRoommates = async (userId: number) => {
  await ensureTenant(userId);

  const ownProfile = await prisma.roommateProfile.findUnique({
    where: { userId },
  });

  if (!ownProfile) {
    throw new AppError(
      "Create your roommate profile before discovering roommates.",
      404,
    );
  }

  if (ownProfile.searchStatus !== "LOOKING") {
    throw new AppError(
      "You must be actively looking for a roommate to discover others.",
      400,
    );
  }

  const existingMatches = await prisma.roommateMatch.findMany({
    where: {
      OR: [
        { userOneId: userId },
        { userTwoId: userId },
      ],
    },
    select: {
      userOneId: true,
      userTwoId: true,
    },
  });

  const matchedUserIds = existingMatches.map((match) =>
    match.userOneId === userId
      ? match.userTwoId
      : match.userOneId,
  );

  const candidates = await prisma.roommateProfile.findMany({
    where: {
      searchStatus: "LOOKING",
      userId: {
        not: userId,
        notIn: matchedUserIds,
      },
      user: {
        role: Role.TENANT,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });

  return candidates
    .map((candidate: RoommateProfileWithUser) => ({
      profile: candidate,
      compatibility: calculateRoommateCompatibility(
        ownProfile,
        candidate,
      ),
    }))
    .filter((candidate) => candidate.compatibility > 0)
    .sort((a, b) => b.compatibility - a.compatibility)
    .map(({ profile, compatibility }) => ({
      id: profile.id,
      userId: profile.userId,
      username: profile.user.username,
      bio: profile.bio,
      province: profile.province,
      town: profile.town,
      budgetMin: Number(profile.budgetMin),
      budgetMax: Number(profile.budgetMax),
      preferredPropertyTypes: profile.preferredPropertyTypes,
      cleanliness: profile.cleanliness,
      sleepSchedule: profile.sleepSchedule,
      socialPreference: profile.socialPreference,
      guestPreference: profile.guestPreference,
      compatibility,
    }));
};

// --------------------------------------------------
// INTEREST REQUESTS
// --------------------------------------------------

export const sendRoommateInterest = async (
  senderId: number,
  receiverId: number,
  message?: string,
) => {
  await ensureTenant(senderId);

  if (senderId === receiverId) {
    throw new AppError("You cannot send interest to yourself.", 400);
  }

  const [senderProfile, receiverProfile, receiver] =
    await Promise.all([
      prisma.roommateProfile.findUnique({
        where: { userId: senderId },
      }),
      prisma.roommateProfile.findUnique({
        where: { userId: receiverId },
      }),
      prisma.user.findUnique({
        where: { id: receiverId },
        select: {
            id: true,
            role: true,
            email: true,
            username: true,
            emailNotificationsEnabled: true,
        },
}),
    ]);

  if (!senderProfile || senderProfile.searchStatus !== "LOOKING") {
    throw new AppError(
      "You must have an active roommate profile to send interest.",
      400,
    );
  }

  if (
    !receiver ||
    receiver.role !== Role.TENANT ||
    !receiverProfile ||
    receiverProfile.searchStatus !== "LOOKING"
  ) {
    throw new AppError(
      "This tenant is not currently looking for a roommate.",
      404,
    );
  }

  const existingMatch = await prisma.roommateMatch.findFirst({
    where: {
      OR: [
        { userOneId: senderId, userTwoId: receiverId },
        { userOneId: receiverId, userTwoId: senderId },
      ],
    },
  });

  if (existingMatch) {
    throw new AppError("You are already matched with this tenant.", 409);
  }

  try {
    const interest = await prisma.roommateInterest.create({
      data: {
        senderId,
        receiverId,
        message: message || null,
      },
      include: {
        sender: {
          select: { username: true },
        },
      },
    });
    try {
      const { notification } = await createNotificationWithStatus({
        userId: receiverId,
        title: "New roommate interest",
        message: `${interest.sender.username} is interested in becoming your roommate.`,
        type: "ROOMMATE_INTEREST",
        data: {
          interestId: interest.id,
          senderId,
        },
        dedupeKey: `roommate-interest-${interest.id}`,
      });

      if (
        receiver.emailNotificationsEnabled &&
        receiver.email
      ) {
        await deliverRoommateInterestEmail({
          notificationId: notification.id,
          email: receiver.email,
          username: receiver.username,
          senderUsername: interest.sender.username,
          message: interest.message,
        });
      }
    } catch (notificationError) {
      console.error(
        "Failed to process roommate-interest notification:",
        notificationError,
      );
    }

    return interest;
    
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "You have already sent this tenant an interest request.",
        409,
      );
    }

    throw error;
  }
};

export const getReceivedRoommateInterests = async (
  userId: number,
) => {
  await ensureTenant(userId);

  return prisma.roommateInterest.findMany({
    where: { receiverId: userId },
    include: {
      sender: {
        select: {
          id: true,
          username: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getSentRoommateInterests = async (
  userId: number,
) => {
  await ensureTenant(userId);

  return prisma.roommateInterest.findMany({
    where: { senderId: userId },
    include: {
      receiver: {
        select: {
          id: true,
          username: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const respondToRoommateInterest = async (
  userId: number,
  interestId: number,
  decision: "ACCEPTED" | "DECLINED",
) => {
  await ensureTenant(userId);

  const result = await prisma.$transaction(async (tx) => {
    const interest = await tx.roommateInterest.findUnique({
      where: { id: interestId },
            include: {
        sender: {
          select: {
            id: true,
            username: true,
            email: true,
            emailNotificationsEnabled: true,
          },
        },
        receiver: {
          select: {
            id: true,
            username: true,
            email: true,
            emailNotificationsEnabled: true,
          },
        },
      },
    });

    if (!interest || interest.receiverId !== userId) {
      throw new AppError("Interest request not found.", 404);
    }

    if (interest.status !== "PENDING") {
      throw new AppError(
        "This interest request has already been answered.",
        409,
      );
    }

    const updated = await tx.roommateInterest.updateMany({
      where: {
        id: interestId,
        receiverId: userId,
        status: "PENDING",
      },
      data: { status: decision },
    });

    if (updated.count !== 1) {
      throw new AppError(
        "This interest request has already been answered.",
        409,
      );
    }

    if (decision === "DECLINED") {
      return {
        interest,
        match: null,
      };
    }

    const userOneId = Math.min(
      interest.senderId,
      interest.receiverId,
    );
    const userTwoId = Math.max(
      interest.senderId,
      interest.receiverId,
    );

    const match = await tx.roommateMatch.upsert({
      where: {
        userOneId_userTwoId: {
          userOneId,
          userTwoId,
        },
      },
      create: {
        userOneId,
        userTwoId,
      },
      update: {},
    });

    return {
      interest,
      match,
    };
  });

  if (decision === "ACCEPTED" && result.match) {
  const { interest, match } = result;

  const notifications = [
    {
      userId: interest.senderId,
      username: interest.sender.username,
      email: interest.sender.email,
      emailEnabled: interest.sender.emailNotificationsEnabled,
      roommateUsername: interest.receiver.username,
      message: `${interest.receiver.username} accepted your roommate request.`,
    },
    {
      userId: interest.receiverId,
      username: interest.receiver.username,
      email: interest.receiver.email,
      emailEnabled: interest.receiver.emailNotificationsEnabled,
      roommateUsername: interest.sender.username,
      message: `You matched with ${interest.sender.username}.`,
    },
  ];

  await Promise.all(
    notifications.map(async (recipient) => {
      try {
        const { notification } = await createNotificationWithStatus({
          userId: recipient.userId,
          title: "It's a roommate match!",
          message: recipient.message,
          type: "ROOMMATE_MATCH",
          data: {
            matchId: match.id,
          },
          dedupeKey: `roommate-match-${match.id}-user-${recipient.userId}`,
        });

        if (recipient.emailEnabled && recipient.email) {
          await deliverRoommateMatchEmail({
            notificationId: notification.id,
            email: recipient.email,
            username: recipient.username,
            roommateUsername: recipient.roommateUsername,
          });
        }
      } catch (notificationError) {
        console.error(
          `Failed to process roommate-match notification for user ${recipient.userId}:`,
          notificationError,
        );
      }
    }),
  );
}
  return {
    interestId,
    status: decision,
    match: result.match,
  };
};

export const cancelRoommateInterest = async (
  userId: number,
  interestId: number,
) => {
  await ensureTenant(userId);

  const updated = await prisma.roommateInterest.updateMany({
    where: {
      id: interestId,
      senderId: userId,
      status: "PENDING",
    },
    data: { status: "CANCELLED" },
  });

  if (updated.count === 0) {
    throw new AppError(
      "Pending interest request not found.",
      404,
    );
  }

  return { message: "Interest request cancelled successfully." };
};

// --------------------------------------------------
// MATCHES
// --------------------------------------------------

export const getRoommateMatches = async (userId: number) => {
  await ensureTenant(userId);

  const matches = await prisma.roommateMatch.findMany({
    where: {
      OR: [
        { userOneId: userId },
        { userTwoId: userId },
      ],
    },
    include: {
      userOne: {
        select: {
          id: true,
          username: true,
          email: true,
          number: true,
        },
      },
      userTwo: {
        select: {
          id: true,
          username: true,
          email: true,
          number: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return matches.map((match) => ({
    id: match.id,
    createdAt: match.createdAt,
    roommate:
      match.userOneId === userId
        ? match.userTwo
        : match.userOne,
  }));
};