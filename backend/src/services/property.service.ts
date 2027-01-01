import type { CreatePropertyInput, UpdatePropertyInput } from "@shared/schema/property.schema";

import { AppError } from "../errors/errors";
import { handlePrismaError } from "../utils/handlePrismaError";
import prisma from "../config/db";
import cloudinary from "../config/cloudinary";
import { uploadImage } from "./cloudinary.service";
import { Prisma, PropertyType, GenderRestriction } from "@prisma/client";
type PropertyImage = {
  url: string;
  publicId: string;
  caption?: string;
};
interface GetAllPropertiesParams {
  page: number;
  limit: number;
  search?: string;
  nsfasAccredited?: boolean;
  propertyTypes?: string[];
  minPrice?: number;
  maxPrice?: number;
  parking?: boolean;
  genderPreferences?: string;
  province?: string;
  town?: string;
}

export const getAllProperties = async ({
  page,
  limit,
  search,
  nsfasAccredited,
  propertyTypes,
  minPrice,
  maxPrice,
  parking,
  genderPreferences,
  province,
  town,
}: GetAllPropertiesParams) => {
  try {
    const where: Prisma.PropertyWhereInput = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { town: { contains: search, mode: "insensitive" } },
          { suburb: { contains: search, mode: "insensitive" } },
          { address: { contains: search, mode: "insensitive" } },
        ],
      }),

      ...(nsfasAccredited !== undefined && { nsfasAccredited }),

      ...(propertyTypes?.length && {
        propertyType: { in: propertyTypes as any[] },
      }),

      ...((minPrice !== undefined || maxPrice !== undefined) && {
        monthlyRent: {
          ...(minPrice !== undefined && { gte: minPrice }),
          ...(maxPrice !== undefined && { lte: maxPrice }),
        },
      }),

      ...(parking !== undefined && { parking }),

      ...(genderPreferences && {
        genderPreferences: genderPreferences as any,
      }),

      ...(province && {
        province: { equals: province, mode: "insensitive" },
      }),

      ...(town && {
        town: { equals: town, mode: "insensitive" },
      }),
    };

    const skip = (page - 1) * limit;

    const [properties, totalProperties] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          images: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),

      prisma.property.count({ where }),
    ]);

    const totalPages = Math.ceil(totalProperties / limit);

    return {
      properties,
      pagination: {
        currentPage: page,
        totalPages,
        totalProperties,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  } catch (error) {
    handlePrismaError(error);
  }
};

export const getAllbyId = async (id: number) => {
  try {
    return await prisma.property.findMany({
      where: { landlordId: id },
      include: {
        images: true,
        nearbyPlaces: true,
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
};




export const getPropertyById = async (id: number) => {
  const property = await prisma.property.findUnique({
    where: { id },
      include: {
        images: {
          orderBy: {
            createdAt: "asc",
          },
        },
        nearbyPlaces: true,
        user: {
          select: {
            id: true,
            username: true,
            number: true,
          },
        },
  },
  });

  if (!property) {
    throw new AppError("Property not found.", 404);
  }

  return property;
};
export const addProperty = async (
  data: CreatePropertyInput,
  userId: number,
  images: PropertyImage[],
) => {
  try {
    const {
      availableFrom,
      nearbyPlaces = [],
      ...rest
    } = data;

    return await prisma.property.create({
      data: {
        ...rest,
        availableFrom: new Date(availableFrom),

        user: {
          connect: { id: userId },
        },

        images: {
          create: images,
        },

        nearbyPlaces: {
          create: nearbyPlaces,
        },
      },
      include: {
        images: true,
        nearbyPlaces: true,
      },
    });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const deletePropertyById = async (
  id: number,
  userId: number,
) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        images: {
          select: {
            publicId: true,
          },
        },
      },
    });

    if (!property) {
      throw new AppError("Property not found.", 404);
    }

    // Verify ownership before deletion.
    if (property.landlordId !== userId) {
      throw new AppError(
        "You are not authorized to delete this property.",
        403,
      );
    }

    await prisma.property.delete({
      where: { id },
    });

    // Delete Cloudinary images after the database deletion.
    const results = await Promise.allSettled(
      property.images.map((image) =>
        cloudinary.uploader.destroy(image.publicId),
      ),
    );

    const failedDeletions = results.filter(
      (result) => result.status === "rejected",
    );

    if (failedDeletions.length > 0) {
      console.error(
        `${failedDeletions.length} Cloudinary image(s) could not be deleted.`,
      );
    }

    return { success: true };
  } catch (error) {
    handlePrismaError(error);
  }
};




export const updateProperty = async (
  id: number,
  userId: number,
  data: UpdatePropertyInput,
  newFiles: Express.Multer.File[],
  removedImages: string[],
  imageCaptions: string[],
  updatedImageCaptions: {
    publicId: string
    caption: string
  }[]
) => {
  // 1. Find property and check ownership
  const property = await prisma.property.findUnique({
    where: { id },
    include: {
      images: {
        select: { publicId: true },
      },
    },
  })

  if (!property) {
    throw new AppError("Property not found", 404)
  }

  if (property.landlordId !== userId) {
    throw new AppError("You are not authorized to update this property", 403)
  }

  // 2. Validate image removals
  const existingPublicIds = property.images.map(
    (image) => image.publicId
  )

  const invalidImages = removedImages.filter(
    (publicId) => !existingPublicIds.includes(publicId)
  )

  if (invalidImages.length > 0) {
    throw new AppError(
      "One or more images do not belong to this property",
      400
    )
  }

  // 3. Validate image caption updates
  const invalidCaptionImages = updatedImageCaptions.filter(
    (image) =>
      !existingPublicIds.includes(image.publicId) ||
      removedImages.includes(image.publicId)
  )

  if (invalidCaptionImages.length > 0) {
    throw new AppError(
      "One or more images do not belong to this property or have been removed",
      400
    )
  }

  // 4. Upload new images to Cloudinary
  const uploadedImages: PropertyImage[] = []

  try {
    const results = await Promise.all(
      newFiles.map(async (file, index) => {
        const result = await uploadImage(file.buffer)

        return {
          url: result.secure_url,
          publicId: result.public_id,
          caption: imageCaptions[index],
        }
      })
    )

    uploadedImages.push(...results)

    // 5. Update property, images and nearby places in one transaction
    const { availableFrom, nearbyPlaces, ...rest } = data

    const updatedProperty = await prisma.$transaction(async (tx) => {

      // Update existing image captions
      for (const image of updatedImageCaptions) {
        await tx.image.update({
          where: {
            publicId: image.publicId,
          },
          data: {
            caption: image.caption,
          },
        })
      }

      // Synchronise nearby places only when provided
      if (nearbyPlaces !== undefined) {
        const existingPlaces = await tx.nearbyPlace.findMany({
          where: { propertyId: id },
        })

        const submittedIds = nearbyPlaces
          .filter((place) => place.id !== undefined)
          .map((place) => place.id!)

        // Prevent duplicate IDs in the submitted array
        if (new Set(submittedIds).size !== submittedIds.length) {
          throw new AppError(
            "Duplicate nearby place IDs were submitted",
            400
          )
        }

        // Verify that all submitted IDs belong to this property
        const existingIds = existingPlaces.map((place) => place.id)

        const invalidPlaceIds = submittedIds.filter(
          (placeId) => !existingIds.includes(placeId)
        )

        if (invalidPlaceIds.length > 0) {
          throw new AppError(
            "One or more nearby places do not belong to this property",
            400
          )
        }

        // Delete places omitted from the submitted array
        const placesToDelete = existingPlaces
          .filter((place) => !submittedIds.includes(place.id))
          .map((place) => place.id)

        if (placesToDelete.length > 0) {
          await tx.nearbyPlace.deleteMany({
            where: {
              id: { in: placesToDelete },
              propertyId: id,
            },
          })
        }

        // Update existing places and create new ones
        for (const place of nearbyPlaces) {
          const { id: placeId, ...placeData } = place

          if (placeId !== undefined) {
            await tx.nearbyPlace.update({
              where: {
                id: placeId,
              },
              data: placeData,
            })
          } else {
            await tx.nearbyPlace.create({
              data: {
                ...placeData,
                propertyId: id,
              },
            })
          }
        }
      }

      // Update property and images
      return await tx.property.update({
        where: { id },
        data: {
          ...rest,

          ...(availableFrom !== undefined && {
            availableFrom: new Date(availableFrom),
          }),

          images: {
            create: uploadedImages,
            deleteMany: {
              publicId: { in: removedImages },
            },
          },
        },
        include: {
          images: true,
          nearbyPlaces: true,
        },
      })
    })

    // 6. Delete removed images from Cloudinary after DB transaction succeeds
    await Promise.allSettled(
      removedImages.map((publicId) =>
        cloudinary.uploader.destroy(publicId)
      )
    )

    return updatedProperty

  } catch (error) {
    // Clean up newly uploaded Cloudinary assets if DB update fails
    await Promise.allSettled(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    )

    handlePrismaError(error)
  }
}