import prisma from "../config/db";

export const saveProperty = async (
  userId: number,
  propertyId: number
) => {
  // Check whether the property exists
  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { id: true },
  });

  if (!property) {
    throw new Error("Property not found.");
  }

  // Create the saved property.
  // The composite unique constraint prevents duplicates.
  const savedProperty = await prisma.savedProperty.upsert({
    where: {
      userId_propertyId: {
        userId,
        propertyId,
      },
    },
    update: {},
    create: {
      userId,
      propertyId,
    },
  });

  return savedProperty;
};

export const removeSavedProperty = async (
  userId: number,
  propertyId: number
) => {
  const result = await prisma.savedProperty.deleteMany({
    where: {
      userId,
      propertyId,
    },
  });

  return result.count > 0;
};

export const getSavedProperties = async (userId: number) => {
  const savedProperties = await prisma.savedProperty.findMany({
    where: { userId },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      property: {
        include: {
          images: true,
          nearbyPlaces: true,
          user: {
            select: {
              username: true,
              number: true,
            },
          },
        },
      },
    },
  });

  return savedProperties;
};