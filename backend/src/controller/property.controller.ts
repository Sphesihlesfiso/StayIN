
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
import { success } from "zod";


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
  const id = req.user?.id
  console.log(req.user)
     if (!id) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      })
    }

  const properties=await getAllbyId(id)
  res.status(200).json(successResponse(properties, "Properties found"));
})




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
          typeof caption === "string" && caption.trim().length > 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Every uploaded image must have a valid caption",
      });
    }

    // 6. Upload images to Cloudinary
    const uploadedImages = await Promise.all(
      files.map((file) => uploadImage(file.buffer))
    );

    // 7. Combine image URLs, public IDs and captions
    const imageData = uploadedImages.map((image, index) => ({
      url: image.secure_url,
      publicId: image.public_id,
      caption: imageCaptions[index].trim(),
    }));

    // 8. Get authenticated user ID
    const userId = req.user?.id; // Replace with authenticated user ID
    if (!userId){
      return res.status(401).json({success:false,message:"Not authorised"})
    }
    // 9. Save property and associated images
    const newProperty = await addProperty(
      parsed.data,
      userId,
      imageData
    );

    // 10. Return response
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