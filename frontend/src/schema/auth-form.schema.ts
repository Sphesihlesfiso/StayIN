import { z } from "zod"
import { signUpUserSchema } from "../../../shared/schema/auth.schema"

export const signUpFormSchema = signUpUserSchema.extend({
  agreeToPolicies: z.boolean().refine(
    (value) => value === true,
    "You must accept the terms and conditions."
  ),
})

export type SignUpFormValues = z.input<typeof signUpFormSchema>
export type SignUpFormOutput = z.output<typeof signUpFormSchema>