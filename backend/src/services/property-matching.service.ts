import {
  GenderRestriction,
  NotificationType,
  PropertyType,
  Prisma,
} from "@prisma/client";

import prisma from "../config/db";
import { createNotificationWithStatus } from "./notification.service";
import { deliverPropertyMatchNotifications } from "./notification-delivery.service";

const MATCH_THRESHOLD = 70;

type SearchPreferenceWithUser = Prisma.SearchPreferenceGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        role: true;
        email: true;
        username: true;
        number: true;
        emailNotificationsEnabled: true;
        whatsappNotificationsEnabled: true;
      };
    };
  };
}>;

type PropertyForMatching = {
  id: number;
  title: string;
  province: string;
  town: string;
  monthlyRent: Prisma.Decimal;
  nsfasAccredited: boolean;
  parking: boolean;
  propertyType: PropertyType;
  genderPreferences: GenderRestriction;
};

const WEIGHTS = {
  province: 15,
  town: 20,
  budget: 25,
  propertyType: 15,
  nsfasAccredited: 15,
  parking: 10,
};

const normalise = (value: string) => value.trim().toLowerCase();

const isGenderEligible = (
  tenantGender: GenderRestriction | null,
  propertyGender: GenderRestriction,
): boolean => {
  if (propertyGender === GenderRestriction.Mixed) {
    return true;
  }

  if (!tenantGender) {
    return false;
  }

  return tenantGender === propertyGender;
};

const calculateMatchScore = (
  preference: SearchPreferenceWithUser,
  property: PropertyForMatching,
): number => {
  let earnedPoints = 0;
  let availablePoints = 0;

  const addCriterion = (weight: number, matches: boolean) => {
    availablePoints += weight;

    if (matches) {
      earnedPoints += weight;
    }
  };

  if (preference.province) {
    addCriterion(
      WEIGHTS.province,
      normalise(preference.province) === normalise(property.province),
    );
  }

  if (preference.town) {
    addCriterion(
      WEIGHTS.town,
      normalise(preference.town) === normalise(property.town),
    );
  }

  if (preference.minPrice !== null || preference.maxPrice !== null) {
    const rent = Number(property.monthlyRent);

    const meetsMinimum =
      preference.minPrice === null ||
      rent >= Number(preference.minPrice);

    const meetsMaximum =
      preference.maxPrice === null ||
      rent <= Number(preference.maxPrice);

    addCriterion(WEIGHTS.budget, meetsMinimum && meetsMaximum);
  }

  if (preference.propertyTypes.length > 0) {
    addCriterion(
      WEIGHTS.propertyType,
      preference.propertyTypes.includes(property.propertyType),
    );
  }

  if (preference.nsfasAccredited !== null) {
    addCriterion(
      WEIGHTS.nsfasAccredited,
      preference.nsfasAccredited === property.nsfasAccredited,
    );
  }

  if (preference.parking !== null) {
    addCriterion(
      WEIGHTS.parking,
      preference.parking === property.parking,
    );
  }

  if (availablePoints === 0) {
    return 0;
  }

  return Math.round((earnedPoints / availablePoints) * 100);
};

export const notifyMatchingTenants = async (
  property: PropertyForMatching,
): Promise<void> => {
  const preferences: SearchPreferenceWithUser[] =
    await prisma.searchPreference.findMany({
      where: {
        user: {
          role: "TENANT",
        },
      },
      include: {
        user: {
          select: {
            id: true,
            role: true,
            email: true,
            username: true,
            number: true,
            emailNotificationsEnabled: true,
            whatsappNotificationsEnabled: true,
          },
        },
      },
    });

  for (const preference of preferences) {
    try {
      const genderEligible = isGenderEligible(
        preference.genderPreferences,
        property.genderPreferences,
      );

      if (!genderEligible) {
        continue;
      }

      const matchScore = calculateMatchScore(preference, property);

      if (matchScore < MATCH_THRESHOLD) {
        continue;
      }

      const { notification } = await createNotificationWithStatus({
        userId: preference.userId,
        title: "New property match",
        message: `A property matching your preferences is available: ${property.title}`,
        type: NotificationType.PROPERTY_MATCH,
        dedupeKey: `property:${property.id}:user:${preference.userId}`,
        data: {
          propertyId: property.id,
          matchScore,
        },
      });

      // Run delivery processing even if the notification already exists.
      // This allows missing or failed delivery records to be recovered.
      await deliverPropertyMatchNotifications(
        {
          notificationId: notification.id,
          email: preference.user.email,
          phone: preference.user.number,
          username: preference.user.username,
          propertyId: property.id,
          propertyTitle: property.title,
          province: property.province,
          town: property.town,
          monthlyRent: property.monthlyRent.toString(),
          matchScore,
        },
        {
          emailEnabled: preference.user.emailNotificationsEnabled,
          whatsappEnabled: preference.user.whatsappNotificationsEnabled,
        },
      );
    } catch (error) {
      console.error(
        `Failed to notify tenant ${preference.userId}:`,
        error,
      );
    }
  }
};