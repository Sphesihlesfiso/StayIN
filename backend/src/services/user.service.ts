import prisma from "../config/db";
import { handlePrismaError } from "../utils/handlePrismaError";
import type { updateUserInput } from "@shared/schema/user.schema";

import * as bcrypt from "bcrypt-ts";
import { randomInt } from "crypto";

import { AppError } from "../errors/errors";
import { createEmailVerification } from "./auth.service";
import {
  sendPasswordResetEmail,
  sendPasswordResetSuccessEmail,
} from "../mailtrap/emails";

interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

interface ResetPasswordInput {
  email: string;
  otp: string;
  newPassword: string;
}

export const getUser = async (id: number) => {
  try {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        email: true,
        number: true,
        role: true,
        emailVerified: true,
      },
    });
  } catch (error) {
    console.error("getUser failed:", error);
    handlePrismaError(error);
  }
};

// DELETE USER
export const deleteUser = async (id: number) => {
  try {
    await prisma.user.delete({
      where: { id },
    });

    return true;
  } catch (error) {
    handlePrismaError(error);
  }
};

// UPDATE USER PROFILE
export const updateUser = async (
  id: number,
  data: updateUserInput,
) => {
  try {
    const currentUser = await prisma.user.findUnique({
      where: { id },
      select: { email: true },
    });

    if (!currentUser) {
      throw new AppError("User account not found.", 404);
    }

    const oldEmail = currentUser.email.trim().toLowerCase();
    const newEmail = data.email?.trim().toLowerCase();

    const emailChanged =
      newEmail !== undefined && newEmail !== oldEmail;

    console.log("EMAIL COMPARISON:", {
      oldEmail,
      newEmail,
      emailChanged,
    });

    // Check whether another account owns the new email.
    if (emailChanged && newEmail) {
      const existingUser = await prisma.user.findUnique({
        where: { email: newEmail },
        select: { id: true },
      });

      if (existingUser && existingUser.id !== id) {
        throw new AppError(
          "This email address is already in use.",
          409,
        );
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...data,
        ...(newEmail !== undefined ? { email: newEmail } : {}),
        ...(emailChanged ? { emailVerified: false } : {}),
      },
      select: {
        id: true,
        username: true,
        email: true,
        number: true,
        role: true,
        emailVerified: true,
      },
    });

    // Send verification email if the email address changed.
    if (emailChanged) {
      try {
        await createEmailVerification(id, updatedUser.email);
        console.log("Verification email sent successfully.");
      } catch (error) {
        console.error("Verification email failed:", error);

        throw new AppError(
          "Your email was updated, but the verification email could not be sent. Please request a new verification code.",
          503,
        );
      }
    }

    return {
      ...updatedUser,
      emailVerificationRequired: emailChanged,
    };
  } catch (error) {
    handlePrismaError(error);
  }
};
// CHANGE PASSWORD
export const changeUserPassword = async (
  userId: number,
  data: ChangePasswordInput,
) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        password: true,
      },
    });

    if (!user) {
      throw new AppError("User account not found.", 404);
    }

    const isPasswordCorrect = await bcrypt.compare(
      data.currentPassword,
      user.password,
    );

    if (!isPasswordCorrect) {
      throw new AppError(
        "Your current password is incorrect.",
        400,
      );
    }

    const isSamePassword = await bcrypt.compare(
      data.newPassword,
      user.password,
    );

    if (isSamePassword) {
      throw new AppError(
        "Your new password must be different from your current password.",
        400,
      );
    }

    const hashedPassword = await bcrypt.hash(
      data.newPassword,
      10,
    );

    await prisma.user.update({
      where: { id: userId },
      data: {
        password: hashedPassword,
      },
    });

    return true;
  } catch (error) {
    handlePrismaError(error);
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (email: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      email: true,
    },
  });

  // Do not reveal whether an account exists.
  if (!user) return true;

  const otp = randomInt(10000, 100000).toString();
  const otpHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.passwordReset.upsert({
    where: { email: normalizedEmail },
    update: {
      otpHash,
      expiresAt,
      attempts: 0,
      createdAt: new Date(),
    },
    create: {
      email: normalizedEmail,
      otpHash,
      expiresAt,
      attempts: 0,
    },
  });

  try {
    await sendPasswordResetEmail(normalizedEmail, otp);
  } catch (error) {
    // Only invalidate the OTP created by this request.
    await prisma.passwordReset.deleteMany({
      where: {
        email: normalizedEmail,
        otpHash,
      },
    });

    // Keep the response generic to avoid revealing account existence.
    console.error("Password reset email delivery failed:", error);
  }

  return true;
};

// RESET PASSWORD
export const resetPassword = async (data: ResetPasswordInput) => {
  const email = data.email.trim().toLowerCase();

  const resetRecord = await prisma.passwordReset.findUnique({
    where: { email },
  });

  if (!resetRecord) {
    throw new AppError("Invalid or expired verification code.", 400);
  }

  if (resetRecord.expiresAt <= new Date()) {
    await prisma.passwordReset.deleteMany({
      where: { id: resetRecord.id },
    });

    throw new AppError("Your verification code has expired.", 400);
  }

  if (resetRecord.attempts >= 5) {
    await prisma.passwordReset.deleteMany({
      where: { id: resetRecord.id },
    });

    throw new AppError(
      "Too many incorrect attempts. Please request a new code.",
      429,
    );
  }

  const isValidOTP = await bcrypt.compare(
    data.otp,
    resetRecord.otpHash,
  );

  if (!isValidOTP) {
    const result = await prisma.passwordReset.updateMany({
      where: {
        id: resetRecord.id,
        attempts: { lt: 5 },
      },
      data: {
        attempts: { increment: 1 },
      },
    });

    if (result.count === 0) {
      throw new AppError(
        "Too many incorrect attempts. Please request a new code.",
        429,
      );
    }

    if (resetRecord.attempts + 1 >= 5) {
      await prisma.passwordReset.deleteMany({
        where: {
          id: resetRecord.id,
          otpHash: resetRecord.otpHash,
        },
      });

      throw new AppError(
        "Too many incorrect attempts. Please request a new code.",
        429,
      );
    }

    throw new AppError("Incorrect verification code.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password: true,
    },
  });

  if (!user) {
    throw new AppError("User account not found.", 404);
  }

  const isSamePassword = await bcrypt.compare(
    data.newPassword,
    user.password,
  );

  if (isSamePassword) {
    throw new AppError(
      "Your new password must be different from your old password.",
      400,
    );
  }

  const hashedPassword = await bcrypt.hash(data.newPassword, 10);

  // Consume the OTP and update the password atomically.
  await prisma.$transaction(async (tx) => {
    const consumedOTP = await tx.passwordReset.deleteMany({
      where: {
        id: resetRecord.id,
        otpHash: resetRecord.otpHash,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
    });

    if (consumedOTP.count !== 1) {
      throw new AppError(
        "Invalid or expired verification code.",
        400,
      );
    }

    await tx.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
      },
    });
  });

  // Send confirmation after the database transaction succeeds.
  try {
    await sendPasswordResetSuccessEmail(email);
  } catch (error) {
    console.error(
      "Password reset confirmation email failed:",
      error,
    );
  }

  return true;
};