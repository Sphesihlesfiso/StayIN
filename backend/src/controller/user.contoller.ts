import type { Request, Response } from "express";

import { asyncHandler } from "../utils/asyncHandler";
import { AppError } from "../errors/errors";

import {
  deleteUser,
  getUser,
  updateUser,
  changeUserPassword,
} from "../services/user.service";

import {
  successResponse,
  validationError,
} from "../utils/apiResponce";

import {
  updateUserSchema,
  changePasswordSchema,
} from "@shared/schema/user.schema";

// DELETE ACCOUNT
export const deleteUserAccount = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    await deleteUser(userId);

    return res.status(204).send();
  }
);

// UPDATE USER INFORMATION
export const updateUserInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    const parsed = updateUserSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      );
    }

    const updatedUser = await updateUser(userId, parsed.data);
    const message = updatedUser!.emailVerificationRequired
      ? "Profile updated. Please verify your new email address."
      : "User information updated successfully.";

    return res.status(200).json(
      successResponse(updatedUser, message),
    );
  
  }
);

// GET USER INFORMATION
export const getUserInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    const user = await getUser(userId);

    if (!user) {
      throw new AppError("User not found.", 404);
    }

    return res.status(200).json(
      successResponse(user, "User details retrieved successfully.")
    );
  }
);

// CHANGE PASSWORD
export const changePassword = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id;

    if (!userId) {
      throw new AppError("Authentication required.", 401);
    }

    const parsed = changePasswordSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      );
    }

    await changeUserPassword(userId, {
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });

    return res.status(200).json(
      successResponse(null, "Password changed successfully.")
    );
  }
);