import { Prisma } from "@prisma/client";
import * as bcrypt from "bcrypt-ts";
import { randomInt } from "crypto";

import prisma from "../config/db";
import { AppError } from "../errors/errors";
import {
  sendVerificationEmail,
} from "../mailtrap/emails";

import type {
  CreateUserInput,
  LoginUserInput,
} from "@shared/schema/auth.schema";

// REGISTER
export const signUp = async (data: CreateUserInput) => {
  const email = data.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    throw new AppError(
      "Email already registered. Please sign in or reset your password.",
      409,
    );
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  let newUser;

  try {
    newUser = await prisma.user.create({
      data: {
        username: data.username,
        email,
        password: hashedPassword,
        number: data.number,
        role: data.role,
        emailVerified: false,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        number: true,
        emailVerified: true,
      },
    });
  } catch (error) {
    // Handles duplicate emails if two requests register simultaneously.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new AppError(
        "Email already registered. Please sign in or reset your password.",
        409,
      );
    }

    throw error;
  }

  let emailSent = true;

  try {
    await createEmailVerification(newUser.id, newUser.email);
  } catch (error) {
    emailSent = false;
    console.error("Verification email delivery failed:", error);
  }

  return {
    user: newUser,
    emailSent,
  };
};

// LOGIN
export const signIn = async (data: LoginUserInput) => {
  const email = data.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new AppError("Invalid credentials.", 401);
  }

  const isPasswordCorrect = await bcrypt.compare(
    data.password,
    user.password,
  );

  if (!isPasswordCorrect) {
    throw new AppError("Invalid credentials.", 401);
  }

  if (!user.emailVerified) {
    throw new AppError(
      "Please verify your email address before logging in.",
      403,
    );
  }

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
    number: user.number,
  };
};

// CREATE EMAIL VERIFICATION
export const createEmailVerification = async (
  userId: number,
  email: string,
) => {
  const otp = randomInt(10000, 100000).toString();
  const otpHash = await bcrypt.hash(otp, 10);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  const verification = await prisma.emailVerification.upsert({
    where: { userId },
    update: {
      otpHash,
      expiresAt,
      attempts: 0,
      createdAt: new Date(),
    },
    create: {
      userId,
      otpHash,
      expiresAt,
      attempts: 0,
    },
  });

  try {
    await sendVerificationEmail(email, otp);
  } catch (error) {
    // Only delete the OTP created by this request.
    await prisma.emailVerification.deleteMany({
      where: {
        id: verification.id,
        otpHash,
      },
    });

    throw error;
  }

  return true;
};

// VERIFY EMAIL
export const verifyEmail = async (email: string, otp: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: {
      emailVerification: true,
    },
  });

  if (!user) {
    throw new AppError("Invalid verification request.", 400);
  }

  if (user.emailVerified) {
    throw new AppError("Your email address is already verified.", 400);
  }

  const verification = user.emailVerification;

  if (!verification) {
    throw new AppError(
      "No verification code found. Please request a new one.",
      400,
    );
  }

  if (verification.expiresAt <= new Date()) {
    await prisma.emailVerification.deleteMany({
      where: { id: verification.id },
    });

    throw new AppError("Your verification code has expired.", 400);
  }

  if (verification.attempts >= 5) {
    await prisma.emailVerification.deleteMany({
      where: { id: verification.id },
    });

    throw new AppError(
      "Too many incorrect attempts. Please request a new code.",
      429,
    );
  }

  const isValidOTP = await bcrypt.compare(
    otp,
    verification.otpHash,
  );

  if (!isValidOTP) {
    const result = await prisma.emailVerification.updateMany({
      where: {
        id: verification.id,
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

    if (verification.attempts + 1 >= 5) {
      await prisma.emailVerification.deleteMany({
        where: { id: verification.id },
      });

      throw new AppError(
        "Too many incorrect attempts. Please request a new code.",
        429,
      );
    }

    throw new AppError("Incorrect verification code.", 400);
  }

  await prisma.$transaction(async (tx) => {
    const deleted = await tx.emailVerification.deleteMany({
      where: {
        id: verification.id,
        otpHash: verification.otpHash,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
    });

    if (deleted.count !== 1) {
      throw new AppError(
        "Invalid or expired verification code.",
        400,
      );
    }

    await tx.user.update({
      where: { id: user.id },
      data: { emailVerified: true },
    });
  });

  return true;
};

// RESEND VERIFICATION EMAIL
export const resendVerificationEmail = async (email: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      email: true,
      emailVerified: true,
    },
  });

  // Return the same result for unknown and already-verified accounts.
  if (!user || user.emailVerified) {
    return true;
  }

  return createEmailVerification(user.id, user.email);
};