import { z } from "zod"

export const updateUserSchema = z.object({
  username: z.string()
    .min(4, "Username must be at least 4 characters.")
    .optional(),

  email: z.email("Invalid email address").optional(),

  number: z.string()
    .trim()
    .regex(/^[0-9]\d{1,10}$/, "Enter a valid WhatsApp number.")
    .nullable()
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided.",
  }
)

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password"),

  newPassword: z.string()
    .min(8, "Password must contain at least 8 characters"),

  confirmPassword: z.string()
    .min(1, "Please confirm your new password"),
}).refine(
  (data) => data.newPassword === data.confirmPassword,
  {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }
)

export type updateUserInput = z.infer<typeof updateUserSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>