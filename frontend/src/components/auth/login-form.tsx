import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginUserSchema } from "../../../../shared/schema/auth.schema"

import { Link } from "react-router"
import { FiLock, FiMail, FiArrowRight } from "react-icons/fi"

type LoginFormValues = z.infer<typeof loginUserSchema>

interface LoginFormProps extends Omit<
  React.ComponentProps<"form">,
  "onSubmit"
> {
  onSubmit: (data: LoginFormValues) => void | Promise<void>
}

export function LoginForm({ className, onSubmit, ...props }: LoginFormProps) {
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginUserSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  return (
    <form
      className={cn("flex flex-col gap-5", className)}
      onSubmit={form.handleSubmit(onSubmit)}
      {...props}
    >
      <FieldGroup className="gap-4">
        {/* Heading */}
        <div className="mb-2 flex flex-col gap-1 text-center">
          <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FiLock className="h-5 w-5" />
          </div>

          <h1 className="text-2xl font-bold tracking-tight">Welcome back</h1>

          <p className="text-sm text-muted-foreground">
            Sign in to continue to StayIn.
          </p>
        </div>

        {/* Email */}
        <Field>
          <FieldLabel htmlFor="email">Email address</FieldLabel>

          <div className="relative">
            <FiMail className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              className="pl-10"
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

        {/* Password */}
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="password">Password</FieldLabel>

            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <div className="relative">
            <FiLock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              id="password"
              type="password"
              placeholder="Enter your password"
              className="pl-10"
              {...form.register("password")}
              aria-invalid={!!form.formState.errors.password}
            />
          </div>

          {form.formState.errors.password && (
            <FieldDescription className="text-destructive">
              {form.formState.errors.password.message}
            </FieldDescription>
          )}
        </Field>

        {/* Submit */}
        <Button
          type="submit"
          className="mt-2 w-full"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            "Signing in..."
          ) : (
            <>
              Sign in
              <FiArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>

        {/* Signup navigation */}
        <FieldDescription className="pt-2 text-center">
          Don't have an account?{" "}
          <Link
            to="/sign-up"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </FieldDescription>
      </FieldGroup>
    </form>
  )
}
