import prisma from "../config/db"

import type {
  CreateNearbyPlaceInput,
  UpdateNearbyPlaceInput,
} from "../../../shared/schema/nearbyPlace.schema"
// CREATE
export const createNearbyPlace = async (
  propertyId: number,
  landlordId: number,
  data: CreateNearbyPlaceInput
) => {
  // Check that the property belongs to this landlord
  const property = await prisma.property.findFirst({
    where: {
      id: propertyId,
      landlordId,
    },
  })

  if (!property) return null

  return prisma.nearbyPlace.create({
    data: {
      ...data,
      propertyId,
    },
  })
}

// GET ALL
export const getNearbyPlaces = async (propertyId: number) => {
  return prisma.nearbyPlace.findMany({
    where: {
      propertyId,
    },
    orderBy: {
      name: "asc",
    },
  })
}

// UPDATE
export const updateNearbyPlace = async (
  nearbyPlaceId: number,
  landlordId: number,
  data: UpdateNearbyPlaceInput
) => {
  // Make sure this nearby place belongs to a property owned by the landlord
  const nearbyPlace = await prisma.nearbyPlace.findFirst({
    where: {
      id: nearbyPlaceId,
      property: {
        landlordId,
      },
    },
  })

  if (!nearbyPlace) return null

  return prisma.nearbyPlace.update({
    where: {
      id: nearbyPlaceId,
    },
    data,
  })
}

// DELETE
export const deleteNearbyPlace = async (
  nearbyPlaceId: number,
  landlordId: number
) => {
  const nearbyPlace = await prisma.nearbyPlace.findFirst({
    where: {
      id: nearbyPlaceId,
      property: {
        landlordId,
      },
    },
  })

  if (!nearbyPlace) return null

  return prisma.nearbyPlace.delete({
    where: {
      id: nearbyPlaceId,
    },
  })
}