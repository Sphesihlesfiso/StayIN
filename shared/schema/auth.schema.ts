import { z } from "zod"

export const signUpUserSchema = z.object({
  username: z.string().min(4, "Username must be at least 4 characters."),
  email: z.email("Invalid email address."),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["LANDLORD", "TENANT"]).default("TENANT"),
  number: z.string()
    .trim()
    .regex(/^[0-9]\d{1,10}$/, "Enter a valid international WhatsApp number."),
})

export const loginUserSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const forgotPasswordSchema = z.object({
  email: z.email("Invalid email address"),
})

// Reset forgotten password using OTP
export const resetPasswordSchema = z.object({
  email: z.email("Invalid email address"),

  otp: z.string()
    .length(5, "OTP must contain exactly 5 digits")
    .regex(/^\d{5}$/, "OTP must contain only numbers"),

  newPassword: z.string()
    .min(8, "Password must contain at least 8 characters"),

  confirmPassword: z.string()
    .min(1, "Please confirm your password"),
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }
)
export const verifyEmailSchema = z.object({
  email: z.email("Invalid email address."),
  otp: z.string()
    .length(5, "Verification code must contain exactly 5 digits.")
    .regex(/^\d{5}$/, "Verification code must contain only digits."),
})
export const resendVerificationSchema = z.object({
  email: z.email("Invalid email address."),
})

export type ResendVerificationInput = z.infer<
  typeof resendVerificationSchema
>

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>
export type CreateUserInput = z.infer<typeof signUpUserSchema>
export type LoginUserInput = z.infer<typeof loginUserSchema>
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>