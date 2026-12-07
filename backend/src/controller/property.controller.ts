
import { Request, Response } from "express";
import {
  addProperty,
  getAllProperties,
  getPropertyById,
  deletePropertyById,
  updateProperty,
  getAllbyId,
} from "../services/property.service";
import { asyncHandler } from "../utils/asyncHandler";
import { successResponse, errorResponse, validationError } from "../utils/apiResponce";
import { uploadImage } from '../services/cloudinary.service';

import {

  createPropertySchema,
  updatePropertySchema,
} from "@shared/schema/property.schema";


export const fetchAllProperties = asyncHandler(
  async (req: Request, res: Response) => {
    const properties = await getAllProperties();
    res.status(200).json(successResponse(properties, "Properties fetched"));
  },
);

export const getUniqueProperty = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const property = await getPropertyById(id);
    res.status(200).json(successResponse(property, "Property found"));
  },
);
export const getAllpropertiesByLandlord=asyncHandler(async(req:Request,res:Response)=>{
  const id = Number(req.params.id);
  const properties=await getAllbyId(id)
  res.status(200).json(successResponse(properties, "Properties found"));
})




export const uploadProperty = asyncHandler(
  async (req: Request, res: Response) => {

    // 1. Parse JSON data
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

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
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

    // 4. Upload images to Cloudinary
    const uploadedImages = await Promise.all(
  files.map(file => uploadImage(file.buffer))
);

console.log("Uploaded images:", uploadedImages.length);

const imageData = uploadedImages.map(image => ({
  url: image.secure_url,
  publicId: image.public_id,
}));

console.log("Image data:", imageData);

    // 6. Get authenticated user ID
    const userId = 4;

    // 7. Save property and associated images
    const newProperty = await addProperty(
      parsed.data,
      userId,
      imageData
    );

    // 8. Return response
    res.status(201).json(
      successResponse(newProperty, "Property created")
    );
  }
);

export const deleteProperty = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    await deletePropertyById(id);
    res.status(204).send();
  },
);


export const updatePropertyById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    console.log(`id`,id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property id",
      });
    }

    // Parse property data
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

    // Validate property data
    console.log("Removed images:", req.body.removedImages);
console.log("Removed images type:", typeof req.body.removedImages);
    const parsed = updatePropertySchema.safeParse(raw);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      );
    }

    // Get new image files
    const newFiles = (req.files as Express.Multer.File[]) ?? [];
console.log('new files',newFiles)
    // Parse removed image public IDs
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

    // Get authenticated user ID
    const userId = 4;

    const updatedProperty = await updateProperty(
      id,
      userId,
      parsed.data,
      newFiles,
      removedImages
    );
    console.log(
  "Updated property:",
  JSON.stringify(updatedProperty, null, 2)
);
    return res.status(200).json(
      successResponse(updatedProperty, "Property updated successfully")
    );
  }
);