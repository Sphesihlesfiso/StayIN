import type { Request, Response } from "express";

import {
  createNearbyPlaceSchema,
  updateNearbyPlaceSchema,
} from "@shared/schema/nearbyPlace.schema";

import { asyncHandler } from "../utils/asyncHandler";
import {
  successResponse,
  errorResponse,
  validationError,
} from "../utils/apiResponce";

import {
  createNearbyPlace,
  getNearbyPlaces,
  updateNearbyPlace,
  deleteNearbyPlace,
} from "../services/nearbyPlace.service";

// CREATE
export const addNearbyPlace = asyncHandler(
  async (req: Request, res: Response) => {
    const propertyId = Number(req.params.id);
    const landlordId = req.user?.id;

    if (!landlordId) {
      return res
        .status(401)
        .json(errorResponse("Authentication required."));
    }

    const parsed = createNearbyPlaceSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues),
      );
    }

    const nearbyPlace = await createNearbyPlace(
      propertyId,
      landlordId,
      parsed.data,
    );

    if (!nearbyPlace) {
      return res
        .status(404)
        .json(errorResponse("Property not found."));
    }

    return res.status(201).json(
      successResponse(
        nearbyPlace,
        "Nearby place added successfully.",
      ),
    );
  },
);

// GET ALL
export const getPropertyNearbyPlaces = asyncHandler(
  async (req: Request, res: Response) => {
    const propertyId = Number(req.params.id);

    const nearbyPlaces = await getNearbyPlaces(propertyId);

    return res.status(200).json(
      successResponse(
        nearbyPlaces,
        "Nearby places retrieved successfully.",
      ),
    );
  },
);

// UPDATE
export const editNearbyPlace = asyncHandler(
  async (req: Request, res: Response) => {
    const nearbyPlaceId = Number(req.params.id);
    const landlordId = req.user?.id;

    if (!landlordId) {
      return res
        .status(401)
        .json(errorResponse("Authentication required."));
    }

    const parsed = updateNearbyPlaceSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues),
      );
    }

    const nearbyPlace = await updateNearbyPlace(
      nearbyPlaceId,
      landlordId,
      parsed.data,
    );

    if (!nearbyPlace) {
      return res
        .status(404)
        .json(errorResponse("Nearby place not found."));
    }

    return res.status(200).json(
      successResponse(
        nearbyPlace,
        "Nearby place updated successfully.",
      ),
    );
  },
);

// DELETE
export const removeNearbyPlace = asyncHandler(
  async (req: Request, res: Response) => {
    const nearbyPlaceId = Number(req.params.id);
    const landlordId = req.user?.id;

    if (!landlordId) {
      return res
        .status(401)
        .json(errorResponse("Authentication required."));
    }

    const deletedPlace = await deleteNearbyPlace(
      nearbyPlaceId,
      landlordId,
    );

    if (!deletedPlace) {
      return res
        .status(404)
        .json(errorResponse("Nearby place not found."));
    }

    return res.status(200).json(
      successResponse(
        null,
        "Nearby place deleted successfully.",
      ),
    );
  },
);