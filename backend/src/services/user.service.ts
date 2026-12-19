import prisma from "../config/db"
import { handlePrismaError } from "../utils/handlePrismaError"
import type { updateUserInput } from "@shared/schema/user.schema"
import * as bcrypt from "bcrypt-ts"
import { AppError } from "../errors/errors"
import { randomInt } from "crypto"

import {
  sendPasswordResetEmail,
  sendPasswordResetSuccessEmail,
} from "../mailtrap/emails"
interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}
export const getUser = async (id: number) => {
  try {
    return await prisma.user.findUnique({ where: { id } });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const deleteUser = async (id: number) => {
  try {
    await prisma.user.delete({ where: { id } });
  } catch (error) {
    handlePrismaError(error);
  }
};
export const updateUser = async (
  id: number,
  data: updateUserInput
) => {
  try {
    return await prisma.user.update({
      where: { id },
      data: {
        ...data,
      },
      select: {
        id: true,
        username: true,
        email: true,
        number: true,
        role: true,
      },
    })
  } catch (error) {
    throw handlePrismaError(error)
  }
}
// export const forgotPassword =async(email:string,data:ForgotPasswordInput)=>{
//   try {
//     const user=await prisma.user.update({where:{email:email},data})
//     return user
//   } catch (error) {
//     handlePrismaError(error);
//   }
// }
// export const resertPassword =async(email:string,data:ResetPasswordInput)=>{
//   try {
//     const user=await prisma.user.update({where:{email:email},data})
//     return user
//   } catch (error) {
//     handlePrismaError(error);
//   }
// }
export const changeUserPassword = async (
  userId: number,
  data: ChangePasswordInput
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      password: true,
    },
  })

  if (!user) {
    throw new AppError("User account not found.", 404)
  }

  const isPasswordCorrect = await bcrypt.compare(
    data.currentPassword,
    user.password
  )

  if (!isPasswordCorrect) {
    throw new AppError("Your current password is incorrect.", 400)
  }

  const isSamePassword = await bcrypt.compare(
    data.newPassword,
    user.password
  )

  if (isSamePassword) {
    throw new AppError(
      "Your new password must be different from your current password.",
      400
    )
  }

  const hashedPassword = await bcrypt.hash(data.newPassword, 10)

  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword,
    },
  })

  return true
}
export const forgotPassword = async (email: string) => {
  const normalizedEmail = email.trim().toLowerCase()

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, email: true },
  })

  // Do not reveal whether an account exists.
  if (!user) return true

  // Generate a cryptographically secure 5-digit OTP.
  const otp = randomInt(10000, 100000).toString()

  // Hash the OTP before storing it.
  const otpHash = await bcrypt.hash(otp, 10)

  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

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
  })

  try {
    await sendPasswordResetEmail(normalizedEmail, otp)
  } catch (error) {
    // Invalidate the OTP if email delivery fails.
    await prisma.passwordReset.deleteMany({
      where: { email: normalizedEmail },
    })

    throw error
  }

  return true
}
interface ResetPasswordInput {
  email: string
  otp: string
  newPassword: string
}

interface ResetPasswordInput {
  email: string
  otp: string
  newPassword: string
}

export const resetPassword = async (data: ResetPasswordInput) => {
  const email = data.email.trim().toLowerCase()

  const resetRecord = await prisma.passwordReset.findUnique({
    where: { email },
  })

  if (!resetRecord) {
    throw new AppError("Invalid or expired verification code.", 400)
  }

  if (resetRecord.expiresAt <= new Date()) {
    await prisma.passwordReset.deleteMany({
      where: { id: resetRecord.id },
    })

    throw new AppError("Your verification code has expired.", 400)
  }

  if (resetRecord.attempts >= 5) {
    await prisma.passwordReset.deleteMany({
      where: { id: resetRecord.id },
    })

    throw new AppError(
      "Too many incorrect attempts. Please request a new code.",
      429
    )
  }

  const isValidOTP = await bcrypt.compare(
    data.otp,
    resetRecord.otpHash
  )

  if (!isValidOTP) {
    const updatedRecord = await prisma.passwordReset.updateMany({
      where: {
        id: resetRecord.id,
        attempts: { lt: 5 },
      },
      data: {
        attempts: { increment: 1 },
      },
    })

    if (updatedRecord.count === 0) {
      throw new AppError(
        "Too many incorrect attempts. Please request a new code.",
        429
      )
    }

    if (resetRecord.attempts + 1 >= 5) {
      await prisma.passwordReset.deleteMany({
        where: { id: resetRecord.id },
      })

      throw new AppError(
        "Too many incorrect attempts. Please request a new code.",
        429
      )
    }

    throw new AppError("Incorrect verification code.", 400)
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password: true,
    },
  })

  if (!user) {
    throw new AppError("User account not found.", 404)
  }

  const isSamePassword = await bcrypt.compare(
    data.newPassword,
    user.password
  )

  if (isSamePassword) {
    throw new AppError(
      "Your new password must be different from your old password.",
      400
    )
  }

  const hashedPassword = await bcrypt.hash(data.newPassword, 10)

  await prisma.$transaction(async (tx) => {
    const consumedOTP = await tx.passwordReset.deleteMany({
      where: {
        id: resetRecord.id,
        otpHash: resetRecord.otpHash,
        expiresAt: { gt: new Date() },
        attempts: { lt: 5 },
      },
    })

    if (consumedOTP.count !== 1) {
      throw new AppError(
        "Invalid or expired verification code.",
        400
      )
    }

    await tx.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
    })
  })

  // Email confirmation is sent after the database transaction commits.
  try {
  await sendPasswordResetSuccessEmail(email)
} catch (error) {
  console.error("Password reset confirmation email failed:", error)
}

  return true
}
