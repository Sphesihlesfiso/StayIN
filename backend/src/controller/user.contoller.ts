import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { deleteUser, getUser, changeUserPassword } from '../services/user.service';
import { updateUser } from "../services/user.service";
import { successResponse, validationError, errorResponse } from '../utils/apiResponce';
import { updateUserSchema } from "@shared/schema/user.schema";
import { json } from "zod";
import { generateWebTokens } from "../utils/generateTokens";
import { changePasswordSchema } from '../../../shared/schema/user.schema';


export const deleteUserAccount = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req?.user?.id
    if (!id) return
    try {
      await deleteUser(id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json(errorResponse("Failed to delete user account."));
    }
   
  },
);

export const updateUserInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.user?.id

    if (!id) {
      return res.status(401).json(
        errorResponse("Unauthorized. Please log in.")
      )
    }

    const parsed = updateUserSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const updatedUser = await updateUser(id, parsed.data)

    return res.status(200).json(
      successResponse(updatedUser, "Updated user information successfully.")
    )
  }
)
export const getUserInfo = asyncHandler(async (req: Request, res: Response) => {
  try {
    const id = req?.user?.id
    if (!id) return
    const user = await getUser(id);
    res.status(200).json(successResponse(user, "User details."));
  } catch (error) {
    res.status(400).json(errorResponse("User details."));
  }
 
});
export const changePassword = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = req.user?.id

    if (!userId) {
      return res.status(401).json(
        errorResponse("Unauthorized. Please log in.")
      )
    }

    const parsed = changePasswordSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const { currentPassword, newPassword } = parsed.data

    await changeUserPassword(userId, {
      currentPassword,
      newPassword,
    })

    return res.status(200).json(
      successResponse(null, "Password changed successfully.")
    )
  }
)


