import { Prisma } from "@prisma/client";
import { AppError } from "../errors/errors";
import { handlePrismaError } from "../utils/handlePrismaError";
import prisma from "../config/db";
import { CreatePropertyInput,UpdatePropertyInput } from "@shared/schema/property.schema";
import {GenderRestriction} from "@prisma/client"
import cloudinary from "../config/cloudinary";
import { uploadImage } from "./cloudinary.service";

/*
 TODO
 Change property schema 
 Change property type to accomodate new schema
 Fix all services + controllers for property

*/
export const getAllProperties = async () => {
  try {
    return await prisma.property.findMany({include:{images:true}});
  } catch (error) {
    //when console login the error it works but not when handling it.
    throw handlePrismaError(error);
  }
};
export const getAllbyId =async(id:number)=>{
  try {
    return await prisma.property.findMany({where:{landlordId:id},include:{images:true}})
  } catch (error) {
    throw handlePrismaError(error);
  }
}
export const getPropertyById = async (id: number) => {
  const property = await prisma.property.findUnique({ where: { id } ,include:{images:true}});
  if (!property) throw new AppError("Property not found", 404);
  return property;
};

type PropertyImage = {
  url: string;
  publicId: string;
};

export const addProperty = async (
  data: CreatePropertyInput,
  userId: number,
  images: PropertyImage[]
) => {
  try {
    const { availableFrom, ...rest } = data;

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
      },
      include: {
        images: true,
      },
    });
  } catch (error) {
    throw handlePrismaError(error);
  }
};
export const deletePropertyById = async (id: number) => {
  try {
    // Find property and its images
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
      throw new AppError("Property not found", 404);
    }

    // Delete property from database
    await prisma.property.delete({
      where: { id },
    });

    // Delete images from Cloudinary
    const deletionResults = await Promise.allSettled(
      property.images.map((image) =>
        cloudinary.uploader.destroy(image.publicId)
      )
    );

    console.log("Cloudinary deletion results:", deletionResults);

    return { success: true };
  } catch (error) {
    throw handlePrismaError(error);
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
    publicId: string;
    caption: string;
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
  });

  if (!property) {
    throw new AppError("Property not found", 404);
  }

  if (property.landlordId !== userId) {
    throw new AppError("You are not authorized to update this property", 403);
  }

  // 2. Make sure requested image removals belong to this property
  const existingPublicIds = property.images.map((image) => image.publicId);

  const invalidImages = removedImages.filter(
    (publicId) => !existingPublicIds.includes(publicId)
  );

  if (invalidImages.length > 0) {
    throw new AppError("One or more images do not belong to this property", 400);
  }
const invalidCaptionImages = updatedImageCaptions.filter(
  (image) =>
    !existingPublicIds.includes(image.publicId) ||
    removedImages.includes(image.publicId)
);

if (invalidCaptionImages.length > 0) {
  throw new AppError(
    "One or more images do not belong to this property or have been removed",
    400
  );
}
  // 3. Upload new images
  const uploadedImages = await Promise.all(
    newFiles.map(async (file,index) => {
      const result = await uploadImage(file.buffer);

      return {
        url: result.secure_url,
        publicId: result.public_id,
        caption: imageCaptions[index],
      };
    })
  );

  // 4. Update property and image records
   // 4. Update existing image captions and property records
try {
  const { availableFrom, ...rest } = data;

  const updatedProperty = await prisma.$transaction(async (tx) => {

    // Update captions of existing images
    for (const image of updatedImageCaptions) {
      await tx.image.update({
        where: {
          publicId: image.publicId,
        },
        data: {
          caption: image.caption,
        },
      });
    }

    // Update property, create new images and remove selected images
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
      },
    });
  });

  // 5. Delete removed images from Cloudinary
  await Promise.allSettled(
    removedImages.map((publicId) =>
      cloudinary.uploader.destroy(publicId)
    )
  );

  return updatedProperty;

} catch (error) {
  // Clean up newly uploaded Cloudinary assets if database update fails
  await Promise.allSettled(
    uploadedImages.map((image) =>
      cloudinary.uploader.destroy(image.publicId)
    )
  );

  throw handlePrismaError(error);
}
};