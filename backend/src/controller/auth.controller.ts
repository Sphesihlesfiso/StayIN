import {
  signIn,
  signUp,
  verifyEmail as verifyEmailService,
  resendVerificationEmail as resendVerificationEmailService,
} from "../services/auth.service"
import { asyncHandler } from "../utils/asyncHandler";
import { Request, Response } from "express";

import { errorResponse, successResponse, validationError } from '../utils/apiResponce';

import { loginUserSchema,verifyEmailSchema } from '@shared/schema/auth.schema';
import { signUpUserSchema} from '@shared/schema/auth.schema';
import { generateWebTokens } from "../utils/generateTokens";
import prisma from '../config/db';
import {
  forgotPasswordSchema,
  resetPasswordSchema,resendVerificationSchema
} from "@shared/schema/auth.schema"

import {
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
} from "../services/user.service"

export const registerUser = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = signUpUserSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const user = await signUp(parsed.data)

    return res.status(201).json(
      successResponse(
        user,
        "Registration successful. Please check your email for your verification code."
      )
    )
  }
)

export const loginUser = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = loginUserSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const user = await signIn(parsed.data)

    if (!user) {
      return res.status(401).json(
        errorResponse("Invalid email or password.")
      )
    }

    generateWebTokens(user.id, res)

    return res.status(200).json(
      successResponse(user, "Successfully logged in.")
    )
  }
)
export const logoutUser =asyncHandler(async(req:Request,res:Response)=> {
    try {
        res.cookie("jwt","",{maxAge:0});
        res.status(200).json(successResponse("","Succsessfully loged out."))

    } catch (error) {
        res.status(400).json(errorResponse("Failed to logout."))
    }
    }
)
export const checkAuth = asyncHandler(
  async (req: Request, res: Response) => {
    if (!req.user) {
      return res.status(401).json(
        errorResponse("Unauthorized. Please sign in.")
      )
    }

    return res.status(200).json(
      successResponse(req.user, "Authenticated user.")
    )
  }
)
export const forgotPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = forgotPasswordSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    await forgotPasswordService(parsed.data.email)

    return res.status(200).json(
      successResponse(
        null,
        "If an account exists with that email, a password reset code will be sent."
      )
    )
  }
)
export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = resetPasswordSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const { email, otp, newPassword } = parsed.data

    await resetPasswordService({
      email,
      otp,
      newPassword,
    })

    return res.status(200).json(
      successResponse(
        null,
        "Your password has been reset successfully."
      )
    )
  }
)
export const verifyUserEmail = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = verifyEmailSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    const { email, otp } = parsed.data

    await verifyEmailService(email, otp)

    const user = await prisma.user.findUnique({
      where: {
        email: email.trim().toLowerCase(),
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        number: true,
        emailVerified: true,
      },
    })

    if (!user) {
      return res.status(404).json(
        errorResponse("User account not found.")
      )
    }

    generateWebTokens(user.id, res)

    return res.status(200).json(
      successResponse(user, "Email verified successfully.")
    )
  }
)
export const resendVerification = asyncHandler(
  async (req: Request, res: Response) => {
    const parsed = resendVerificationSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json(
        validationError(parsed.error.issues)
      )
    }

    await resendVerificationEmailService(parsed.data.email)

    return res.status(200).json(
      successResponse(
        null,
        "If the account requires verification, a new code will be sent."
      )
    )
  }
)