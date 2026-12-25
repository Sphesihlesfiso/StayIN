import prisma from "../config/db";
import { AppError } from "../errors/errors";
import { handlePrismaError } from "../utils/handlePrismaError";

// SAVE PROPERTY
export const saveProperty = async (
  userId: number,
  propertyId: number
) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });

    if (!property) {
      throw new AppError("Property not found.", 404);
    }

    // The composite unique constraint prevents duplicate saves.
    return await prisma.savedProperty.upsert({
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
  } catch (error) {
    handlePrismaError(error);
  }
};

// REMOVE SAVED PROPERTY
export const removeSavedProperty = async (
  userId: number,
  propertyId: number
) => {
  try {
    const result = await prisma.savedProperty.deleteMany({
      where: {
        userId,
        propertyId,
      },
    });

    return result.count > 0;
  } catch (error) {
    handlePrismaError(error);
  }
};

// GET SAVED PROPERTIES
export const getSavedProperties = async (userId: number) => {
  try {
    return await prisma.savedProperty.findMany({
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
  } catch (error) {
    handlePrismaError(error);
  }
};