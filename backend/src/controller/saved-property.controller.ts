import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../errors/errors";

import {
  saveProperty,
  removeSavedProperty,
  getSavedProperties,
} from "../services/saved-property.service";

import { successResponse } from "../utils/apiResponce";

// Save a property
export const savePropertyController = asyncHandler(
  async (req: Request, res: Response) => {
    if (req.user?.role !== "TENANT") {
      throw new AppError("Only tenants can save properties.", 403);
    }

    const propertyId = Number(req.params.propertyId);

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      throw new AppError("Invalid property ID.", 400);
    }

    const savedProperty = await saveProperty(
      req.user.id,
      propertyId
    );

    return res.status(201).json(
      successResponse(savedProperty, "Property saved successfully.")
    );
  }
);

// Remove a saved property
export const removeSavedPropertyController = asyncHandler(
  async (req: Request, res: Response) => {
    if (req.user?.role !== "TENANT") {
      throw new AppError("Only tenants can manage saved properties.", 403);
    }

    const propertyId = Number(req.params.propertyId);

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      throw new AppError("Invalid property ID.", 400);
    }

    const removed = await removeSavedProperty(
      req.user.id,
      propertyId
    );

    if (!removed) {
      throw new AppError("Saved property not found.", 404);
    }

    return res.status(200).json(
      successResponse(null, "Saved property removed successfully.")
    );
  }
);

// Get all saved properties
export const getSavedPropertiesController = asyncHandler(
  async (req: Request, res: Response) => {
    if (req.user?.role !== "TENANT") {
      throw new AppError("Only tenants can view saved properties.", 403);
    }

    const savedProperties = await getSavedProperties(req.user.id);

    return res.status(200).json(
      successResponse(savedProperties, "Saved properties retrieved successfully.")
    );
  }
);