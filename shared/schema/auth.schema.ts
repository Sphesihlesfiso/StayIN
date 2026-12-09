import {z} from "zod"


export const signUpUserSchema = z.object({
  username: z.string().min(4, "Username must be at least 4 characters."),
  email: z.email("Invalid email address."),
  password: z.string().min(8, "Password must be at least 8 characters"),
  role: z.enum(["LANDLORD", "TENANT"]).default("TENANT"),
  number:z.string()
  .trim()
  .regex(/^[0-9]\d{1,10}$/, "Enter a valid international WhatsApp number.")
});

// for login — only email and password needed
export const loginUserSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});



// for forgot password — only email needed
export const forgotPasswordSchema = z.object({
  email: z.email("Invalid email address"),
});

// for reset password — only new password needed
export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
   
  })

export type CreateUserInput = z.infer<typeof signUpUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;


