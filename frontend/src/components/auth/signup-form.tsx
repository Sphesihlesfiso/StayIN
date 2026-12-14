import { useState } from "react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { signUpUserSchema } from "../../../../shared/schema/auth.schema"

import { Link } from "react-router"

import {
  FiUser,
  FiHome,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
} from "react-icons/fi"

// Extend the existing schema with policy acknowledgement
const signUpFormSchema = signUpUserSchema.extend({
  agreeToPolicies: z
    .boolean()
    .refine(
      (value) => value === true,
      "You must agree to the Terms and Conditions."
    ),
})

type SignUpFormValues = z.infer<typeof signUpFormSchema>
type AccountValues = z.infer<typeof signUpUserSchema>

interface SignUpFormProps extends Omit<
  React.ComponentProps<"form">,
  "onSubmit"
> {
  onSubmit: (data: AccountValues) => void | Promise<void>
}

export function SignUpForm({ className, onSubmit, ...props }: SignUpFormProps) {
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      number: "",
      role: "TENANT",
      agreeToPolicies: false,
    },
  })

  const handleFormSubmit = async (values: SignUpFormValues) => {
    const { agreeToPolicies, ...accountData } = values

    // Only send account fields to your backend
    await onSubmit(accountData)
  }

  return (
    <form
      className={cn("flex flex-col gap-4", className)}
      onSubmit={form.handleSubmit(handleFormSubmit)}
      {...props}
    >
      <FieldGroup className="gap-3">
        {/* Heading */}
        <div className="mb-1 flex flex-col items-center gap-1 text-center">
          <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiUser className="h-5 w-5" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Join StayIn</h1>

          <p className="text-sm text-muted-foreground">
            Find your next home or list your property.
          </p>
        </div>

        {/* Role selection */}
        <Field>
          <FieldLabel>How would you like to use StayIn?</FieldLabel>

          <Controller
            name="role"
            control={form.control}
            render={({ field }) => (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => field.onChange("TENANT")}
                  aria-pressed={field.value === "TENANT"}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                    field.value === "TENANT"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-input hover:bg-muted"
                  )}
                >
                  <FiUser className="h-5 w-5 shrink-0 text-primary" />

                  <div>
                    <p className="text-sm font-semibold">Tenant</p>
                    <p className="text-xs text-muted-foreground">
                      Find accommodation
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => field.onChange("LANDLORD")}
                  aria-pressed={field.value === "LANDLORD"}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors",
                    field.value === "LANDLORD"
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-input hover:bg-muted"
                  )}
                >
                  <FiHome className="h-5 w-5 shrink-0 text-primary" />

                  <div>
                    <p className="text-sm font-semibold">Landlord</p>
                    <p className="text-xs text-muted-foreground">
                      List your property
                    </p>
                  </div>
                </button>
              </div>
            )}
          />

          {form.formState.errors.role && (
            <FieldDescription className="text-destructive">
              {form.formState.errors.role.message}
            </FieldDescription>
          )}
        </Field>

        {/* Name and email */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="username">Full name</FieldLabel>

            <div className="relative">
              <FiUser className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="username"
                placeholder="Your full name"
                className="h-10 pl-9"
                {...form.register("username")}
                aria-invalid={!!form.formState.errors.username}
              />
            </div>

            {form.formState.errors.username && (
              <FieldDescription className="text-destructive">
                {form.formState.errors.username.message}
              </FieldDescription>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="email">Email address</FieldLabel>

            <div className="relative">
              <FiMail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="h-10 pl-9"
                {...form.register("email")}
                aria-invalid={!!form.formState.errors.email}
              />
            </div>

            {form.formState.errors.email && (
              <FieldDescription className="text-destructive">
                {form.formState.errors.email.message}
              </FieldDescription>
            )}
          </Field>
        </div>

        {/* WhatsApp and password */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="number">WhatsApp number</FieldLabel>

            <div className="relative">
              <FiPhone className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="number"
                type="tel"
                placeholder="27821234567"
                className="h-10 pl-9"
                {...form.register("number")}
                aria-invalid={!!form.formState.errors.number}
              />
            </div>

            {form.formState.errors.number && (
              <FieldDescription className="text-destructive">
                {form.formState.errors.number.message}
              </FieldDescription>
            )}
          </Field>

          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>

            <div className="relative">
              <FiLock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                className="h-10 pr-10 pl-9"
                {...form.register("password")}
                aria-invalid={!!form.formState.errors.password}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <FiEyeOff className="h-4 w-4" />
                ) : (
                  <FiEye className="h-4 w-4" />
                )}
              </button>
            </div>

            {form.formState.errors.password && (
              <FieldDescription className="text-destructive">
                {form.formState.errors.password.message}
              </FieldDescription>
            )}
          </Field>
        </div>

        {/* Terms and policies */}
        <Field>
          <div className="flex items-start gap-2">
            <input
              id="agreeToPolicies"
              type="checkbox"
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-primary"
              {...form.register("agreeToPolicies")}
              aria-invalid={!!form.formState.errors.agreeToPolicies}
            />

            <label
              htmlFor="agreeToPolicies"
              className="text-xs leading-relaxed text-muted-foreground"
            >
              I agree to the{" "}
              <Link
                to="/terms"
                target="_blank"
                className="font-medium text-primary underline underline-offset-2"
              >
                Terms and Conditions
              </Link>{" "}
              and acknowledge the{" "}
              <Link
                to="/privacy-policy"
                target="_blank"
                className="font-medium text-primary underline underline-offset-2"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                to="/cookie-policy"
                target="_blank"
                className="font-medium text-primary underline underline-offset-2"
              >
                Cookie Policy
              </Link>
              .
            </label>
          </div>

          {form.formState.errors.agreeToPolicies && (
            <FieldDescription className="text-destructive">
              {form.formState.errors.agreeToPolicies.message}
            </FieldDescription>
          )}
        </Field>

        {/* Submit */}
        <Button
          type="submit"
          className="mt-1 h-10 w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            "Creating your account..."
          ) : (
            <>
              Create account
              <FiArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>

        {/* Login navigation */}
        <FieldDescription className="text-center">
          Already have an account?{" "}
          <Link
            to="/sign-in"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  )
}
