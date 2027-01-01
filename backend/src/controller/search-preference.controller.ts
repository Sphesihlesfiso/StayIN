import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";

import prisma from "../config/db";
import { AppError } from "../errors/errors";
import { asyncHandler } from "../utils/asyncHandler";
import {
  successResponse,
  validationError,
} from "../utils/apiResponce";
import { createSearchPreferenceSchema } from "@shared/schema/search-preference.schema";

const getTenantId = async (req: Request): Promise<number> => {
  const userId = req.user?.id;

  if (!userId) {
    throw new AppError("Authentication required.", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "TENANT") {
    throw new AppError(
      "Only tenants can manage search preferences.",
      403,
    );
  }

  return userId;
};

// Create or update the authenticated tenant's preferences.
export const saveSearchPreference = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = await getTenantId(req);

    const parsed = createSearchPreferenceSchema.safeParse(
      req.body,
    );

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues),
      );
    }

    const {
      minPrice,
      maxPrice,
      propertyTypes,
      ...rest
    } = parsed.data;

    const preferenceData = {
      ...rest,
      minPrice:
        minPrice === undefined || minPrice === null
          ? null
          : new Prisma.Decimal(minPrice),

      maxPrice:
        maxPrice === undefined || maxPrice === null
          ? null
          : new Prisma.Decimal(maxPrice),

      propertyTypes: propertyTypes ?? [],
    };

    const preference = await prisma.searchPreference.upsert({
      where: { userId },
      create: {
        ...preferenceData,
        userId,
      },
      update: preferenceData,
    });

    return res.status(200).json(
      successResponse(
        preference,
        "Search preferences saved successfully.",
      ),
    );
  },
);

// Retrieve the authenticated tenant's preferences.
export const getSearchPreference = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = await getTenantId(req);

    const preference = await prisma.searchPreference.findUnique({
      where: { userId },
    });

    return res.status(200).json(
      successResponse(
        preference,
        "Search preferences fetched successfully.",
      ),
    );
  },
);

// Delete the authenticated tenant's preferences.
export const deleteSearchPreference = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = await getTenantId(req);

    await prisma.searchPreference.deleteMany({
      where: { userId },
    });

    return res.status(200).json(
      successResponse(
        null,
        "Search preferences deleted successfully.",
      ),
    );
  },
);