import prisma from "../config/db";
import { handlePrismaError } from "../utils/handlePrismaError";

import type {
  CreateNearbyPlaceInput,
  UpdateNearbyPlaceInput,
} from "../../../shared/schema/nearbyPlace.schema";

// CREATE
export const createNearbyPlace = async (
  propertyId: number,
  landlordId: number,
  data: CreateNearbyPlaceInput,
) => {
  try {
    // Verify that the property belongs to this landlord.
    const property = await prisma.property.findFirst({
      where: {
        id: propertyId,
        landlordId,
      },
      select: {
        id: true,
      },
    });

    if (!property) return null;

    return await prisma.nearbyPlace.create({
      data: {
        ...data,
        propertyId,
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
};

// GET ALL
export const getNearbyPlaces = async (propertyId: number) => {
  try {
    return await prisma.nearbyPlace.findMany({
      where: {
        propertyId,
      },
      orderBy: {
        name: "asc",
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
};

// UPDATE
export const updateNearbyPlace = async (
  nearbyPlaceId: number,
  landlordId: number,
  data: UpdateNearbyPlaceInput,
) => {
  try {
    // Verify ownership through the related property.
    const nearbyPlace = await prisma.nearbyPlace.findFirst({
      where: {
        id: nearbyPlaceId,
        property: {
          landlordId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!nearbyPlace) return null;

    return await prisma.nearbyPlace.update({
      where: {
        id: nearbyPlaceId,
      },
      data,
    });
  } catch (error) {
    handlePrismaError(error);
  }
};

// DELETE
export const deleteNearbyPlace = async (
  nearbyPlaceId: number,
  landlordId: number,
) => {
  try {
    // Verify ownership before deleting.
    const nearbyPlace = await prisma.nearbyPlace.findFirst({
      where: {
        id: nearbyPlaceId,
        property: {
          landlordId,
        },
      },
      select: {
        id: true,
      },
    });

    if (!nearbyPlace) return null;

    return await prisma.nearbyPlace.delete({
      where: {
        id: nearbyPlaceId,
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
};