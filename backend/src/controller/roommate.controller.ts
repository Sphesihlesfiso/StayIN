import type { Request, Response } from "express";
import { z } from "zod";

import { AppError } from "../errors/errors";
import { asyncHandler } from "../utils/asyncHandler";
import { successResponse } from "../utils/apiResponce";

import {
  roommateProfileSchema,
  updateRoommateProfileSchema,
  roommateAvailabilitySchema,
  createRoommateInterestSchema,
  roommateInterestIdSchema,
} from "@shared/schema/roommate.schema";

import {
  createRoommateProfile,
  getRoommateProfile,
  updateRoommateProfile,
  updateRoommateAvailability,
  deleteRoommateProfile,
  discoverRoommates,
  sendRoommateInterest,
  getReceivedRoommateInterests,
  getSentRoommateInterests,
  respondToRoommateInterest,
  cancelRoommateInterest,
  getRoommateMatches,
} from "../services/roommate.service";

const decisionSchema = z.object({
  decision: z.enum(["ACCEPTED", "DECLINED"]),
});

const getAuthenticatedTenantId = (req: Request): number => {
  if (!req.user) {
    throw new AppError("Authentication required.", 401);
  }

  if (req.user.role !== "TENANT") {
    throw new AppError(
      "Only tenants can use roommate matching.",
      403,
    );
  }

  return req.user.id;
};

const getInterestId = (req: Request): number => {
  const parsed = roommateInterestIdSchema.safeParse({
    interestId: req.params.interestId,
  });

  if (!parsed.success) {
    throw new AppError("Invalid interest request ID.", 400);
  }

  return parsed.data.interestId;
};

// --------------------------------------------------
// PROFILE
// --------------------------------------------------

export const createProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const parsed = roommateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid roommate profile information.",
        errors: parsed.error.flatten(),
      });
    }

    const profile = await createRoommateProfile(
      userId,
      parsed.data,
    );

    return res.status(201).json(
      successResponse(
        profile,
        "Roommate profile created successfully.",
      ),
    );
  },
);

export const fetchMyProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const profile = await getRoommateProfile(userId);

    return res.status(200).json(
      successResponse(
        profile,
        "Roommate profile retrieved successfully.",
      ),
    );
  },
);

export const editProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const parsed = updateRoommateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid roommate profile information.",
        errors: parsed.error.flatten(),
      });
    }

    if (Object.keys(parsed.data).length === 0) {
      throw new AppError(
        "Provide at least one field to update.",
        400,
      );
    }

    const profile = await updateRoommateProfile(
      userId,
      parsed.data,
    );

    return res.status(200).json(
      successResponse(
        profile,
        "Roommate profile updated successfully.",
      ),
    );
  },
);

export const changeAvailability = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const parsed = roommateAvailabilitySchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid availability value.",
        errors: parsed.error.flatten(),
      });
    }

    const profile = await updateRoommateAvailability(
      userId,
      parsed.data.searchStatus,
    );

    return res.status(200).json(
      successResponse(
        profile,
        "Roommate search status updated successfully.",
      ),
    );
  },
);

export const removeProfile = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const result = await deleteRoommateProfile(userId);

    return res.status(200).json(
      successResponse(null, result.message),
    );
  },
);

// --------------------------------------------------
// DISCOVERY
// --------------------------------------------------

export const fetchDiscoverRoommates = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const roommates = await discoverRoommates(userId);

    return res.status(200).json(
      successResponse(
        roommates,
        "Compatible roommates retrieved successfully.",
      ),
    );
  },
);

// --------------------------------------------------
// INTERESTS
// --------------------------------------------------

export const createInterest = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const parsed = createRoommateInterestSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid roommate interest information.",
        errors: parsed.error.flatten(),
      });
    }

    const interest = await sendRoommateInterest(
      userId,
      parsed.data.receiverId,
      parsed.data.message,
    );

    return res.status(201).json(
      successResponse(
        interest,
        "Roommate interest sent successfully.",
      ),
    );
  },
);

export const fetchReceivedInterests = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const interests = await getReceivedRoommateInterests(userId);

    return res.status(200).json(
      successResponse(
        interests,
        "Received roommate interests retrieved successfully.",
      ),
    );
  },
);

export const fetchSentInterests = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const interests = await getSentRoommateInterests(userId);

    return res.status(200).json(
      successResponse(
        interests,
        "Sent roommate interests retrieved successfully.",
      ),
    );
  },
);

export const respondToInterest = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const interestId = getInterestId(req);
    const parsed = decisionSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Choose ACCEPTED or DECLINED.",
        errors: parsed.error.flatten(),
      });
    }

    const result = await respondToRoommateInterest(
      userId,
      interestId,
      parsed.data.decision,
    );

    return res.status(200).json(
      successResponse(
        result,
        parsed.data.decision === "ACCEPTED"
          ? "Roommate request accepted. You are now matched."
          : "Roommate request declined.",
      ),
    );
  },
);

export const cancelInterest = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const interestId = getInterestId(req);

    const result = await cancelRoommateInterest(
      userId,
      interestId,
    );

    return res.status(200).json(
      successResponse(null, result.message),
    );
  },
);

// --------------------------------------------------
// MATCHES
// --------------------------------------------------

export const fetchMatches = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getAuthenticatedTenantId(req);
    const matches = await getRoommateMatches(userId);

    return res.status(200).json(
      successResponse(
        matches,
        "Roommate matches retrieved successfully.",
      ),
    );
  },
);