import {z} from "zod"


import { signUpUserSchema, forgotPasswordSchema,resetPasswordSchema } from './auth.schema';
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export const updateUserSchema=signUpUserSchema.partial()
export  type updateUserInput =z.infer<typeof updateUserSchema>