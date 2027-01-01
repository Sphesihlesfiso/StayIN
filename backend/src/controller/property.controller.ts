import type { Request, Response } from "express";
import type { PropertyType, GenderRestriction } from "@prisma/client";
import {
  addProperty,
  getAllProperties,
  getPropertyById,
  deletePropertyById,
  updateProperty,
  getAllbyId,
} from "../services/property.service";
import { notifyMatchingTenants } from "../services/property-matching.service";
import { asyncHandler } from "../utils/asyncHandler";
import {
  successResponse,
  validationError,
} from "../utils/apiResponce";

import { uploadImage } from "../services/cloudinary.service";
import cloudinary from "../config/cloudinary";
import { AppError } from "../errors/errors";

import {
  createPropertySchema,
  updatePropertySchema,
} from "@shared/schema/property.schema";
const propertyTypes: PropertyType[] = [
  "Single_room",
  "Sharing_room",
  "Student_accommodation",
  "Guesthouse",
  "Flat",
  "Apartment",
  "House",
  "Cottage",
];

const genderTypes: GenderRestriction[] = [
  "Male",
  "Female",
  "Mixed",
  "Non_binary",
];

const parseBoolean = (value: unknown): boolean | undefined => {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
};

export const fetchAllProperties = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 6));

    const search = String(req.query.search ?? "").trim();

    const selectedTypes = String(req.query.propertyTypes ?? "")
      .split(",")
      .filter((type): type is PropertyType =>
        propertyTypes.includes(type as PropertyType),
      );

    const rawGender = String(req.query.genderPreferences ?? "");

    const minPrice = req.query.minPrice
      ? Number(req.query.minPrice)
      : undefined;

    const maxPrice = req.query.maxPrice
      ? Number(req.query.maxPrice)
      : undefined;

    const result = await getAllProperties({
      page,
      limit,
      search: search || undefined,
      nsfasAccredited: parseBoolean(req.query.nsfasAccredited),
      propertyTypes: selectedTypes,
      minPrice,
      maxPrice,
      parking: parseBoolean(req.query.parking),
      genderPreferences: genderTypes.find(
        (gender) => gender === rawGender,
      ),
      province: req.query.province
        ? String(req.query.province)
        : undefined,
      town: req.query.town
        ? String(req.query.town)
        : undefined,
    });

    res.status(200).json(
      successResponse(result, "Properties fetched successfully"),
    );
  },
);

export const getUniqueProperty = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const property = await getPropertyById(id);
    res.status(200).json(successResponse(property, "Property found"));
  },
);
export const getAllpropertiesByLandlord = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    const properties = await getAllbyId(userId);

    return res.status(200).json(
      successResponse(properties, "Properties found."),
    );
  },
);




export const uploadProperty = asyncHandler(
  async (req: Request, res: Response) => {
    // 1. Parse property data
    let raw: unknown;

    try {
      raw = JSON.parse(req.body?.data);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing JSON in 'data' field",
      });
    }

    // 2. Validate property data
    const parsed = createPropertySchema.safeParse(raw);
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues),
      );
    }

    // 3. Get uploaded images
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one property image is required",
      });
    }

    // 4. Parse image captions
    let imageCaptions: unknown;

    try {
      imageCaptions = JSON.parse(req.body?.imageCaptions);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing imageCaptions",
      });
    }

    // 5. Validate captions
    if (
      !Array.isArray(imageCaptions) ||
      imageCaptions.length !== files.length ||
      !imageCaptions.every(
        (caption) =>
          typeof caption === "string" &&
          caption.trim().length > 0,
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every uploaded image must have a valid caption",
      });
    }

    // 6. Upload images to Cloudinary
    const uploadedImages = await Promise.all(
      files.map((file) => uploadImage(file.buffer)),
    );

    // 7. Combine image URLs, public IDs and captions
    const imageData = uploadedImages.map((image, index) => ({
      url: image.secure_url,
      publicId: image.public_id,
      caption: imageCaptions[index].trim(),
    }));

    try {
      // 8. Save property and associated images
     
      const newProperty = await addProperty(
      parsed.data,
      userId,
      imageData,
    );

    if (!newProperty) {
      throw new AppError("Property creation failed.", 500);
    }
      // 9. Find matching tenants and create notifications
      try {
        await notifyMatchingTenants({
          id: newProperty.id,
          title: newProperty.title,
          province: newProperty.province,
          town: newProperty.town,
          monthlyRent: newProperty.monthlyRent,
          nsfasAccredited: newProperty.nsfasAccredited,
          parking: newProperty.parking,
          propertyType: newProperty.propertyType,
          genderPreferences: newProperty.genderPreferences,
        });
      } catch (error) {
        console.error(
          "Property matching failed:",
          error,
        );
      }

      // 10. Return successful response
      return res.status(201).json(
        successResponse(
          newProperty,
          "Property created successfully.",
        ),
      );
    } catch (error) {
      // Remove uploaded images if database creation fails.
      await Promise.allSettled(
        uploadedImages.map((image) =>
          cloudinary.uploader.destroy(image.public_id),
        ),
      );

      throw error;
    }
  },
);

export const deleteProperty = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const userId = req.user?.id;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  await deletePropertyById(id, userId);
    res.status(204).send();
  },
);


export const updatePropertyById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    console.log("id", id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property id",
      });
    }

    // 1. Parse property data
    let raw: unknown;

    try {
      console.log("Request body:", req.body);
      console.log("Data field:", req.body.data);
      console.log("Data type:", typeof req.body.data);

      raw = JSON.parse(req.body?.data);
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing JSON in 'data' field",
      });
    }

    // 2. Validate property data
    console.log("Removed images:", req.body.removedImages);
    console.log("Removed images type:", typeof req.body.removedImages);

    const parsed = updatePropertySchema.safeParse(raw);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      );
    }

    // 3. Get new image files
    const newFiles = (req.files as Express.Multer.File[]) ?? [];

    console.log("New files:", newFiles);

    // 4. Parse removed image public IDs
    let removedImages: string[];

    try {
      const parsedRemovedImages = JSON.parse(
        req.body.removedImages ?? "[]"
      );

      if (
        !Array.isArray(parsedRemovedImages) ||
        !parsedRemovedImages.every(
          (id) => typeof id === "string" && id.length > 0
        )
      ) {
        throw new Error("Invalid removedImages");
      }

      removedImages = parsedRemovedImages;
    } catch {
      return res.status(400).json({
        success: false,
        message: "'removedImages' must be an array of image public IDs",
      });
    }

    // 5. Parse captions for newly uploaded images
    let imageCaptions: string[];

    try {
      const parsedCaptions = JSON.parse(
        req.body.imageCaptions ?? "[]"
      );

      if (
        !Array.isArray(parsedCaptions) ||
        !parsedCaptions.every(
          (caption) =>
            typeof caption === "string" &&
            caption.trim().length > 0
        )
      ) {
        throw new Error("Invalid image captions");
      }

      imageCaptions = parsedCaptions.map(
        (caption: string) => caption.trim()
      );
    } catch {
      return res.status(400).json({
        success: false,
        message: "'imageCaptions' must be an array of non-empty captions",
      });
    }

    // 6. Ensure captions match uploaded files
    if (imageCaptions.length !== newFiles.length) {
      return res.status(400).json({
        success: false,
        message: "The number of captions must match the number of uploaded images",
      });
    }
    // 7. Parse captions for existing images
let updatedImageCaptions: {
  publicId: string;
  caption: string;
}[];

try {
  const parsedUpdatedCaptions = JSON.parse(
    req.body.updatedImageCaptions ?? "[]"
  );

  if (
    !Array.isArray(parsedUpdatedCaptions) ||
    !parsedUpdatedCaptions.every(
      (image) =>
        typeof image.publicId === "string" &&
        image.publicId.length > 0 &&
        typeof image.caption === "string" &&
        image.caption.trim().length > 0
    )
  ) {
    throw new Error("Invalid updated image captions");
  }

  updatedImageCaptions = parsedUpdatedCaptions.map((image) => ({
    publicId: image.publicId,
    caption: image.caption.trim(),
  }));
} catch {
  return res.status(400).json({
    success: false,
    message: "'updatedImageCaptions' must contain valid image captions",
  });
}

    // 7. Get authenticated user ID
    const userId = req.user?.id;

    if (!userId) return
    // 8. Update property
    
    const updatedProperty = await updateProperty(
  id,
  userId,
  parsed.data,
  newFiles,
  removedImages,
  imageCaptions,
  updatedImageCaptions
);

    console.log(
      "Updated property:",
      JSON.stringify(updatedProperty, null, 2)
    );

    return res.status(200).json(
      successResponse(
        updatedProperty,
        "Property updated successfully"
      )
    );
  }
);