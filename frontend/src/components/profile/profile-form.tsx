import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { User } from "@/store/types/authTypes"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateUserProfile } from "@/services/user.service"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"
const profileSchema = z.object({
  username: z.string().min(4, "Username must be at least 4 characters"),
  email: z.email("Enter a valid email address"),
  number: z.string().min(10, "Enter a valid phone number"),
})

type ProfileFormValues = z.infer<typeof profileSchema>

interface ProfileFormProps {
  user: User
  onUserUpdated: (user: User) => void
}

export function ProfileForm({ user, onUserUpdated }: ProfileFormProps) {
  const navigate = useNavigate()
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user.username,
      email: user.email,
      number: String(user.number ?? ""),
    },
  })

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      const updatedUser = await updateUserProfile(data)

      onUserUpdated(updatedUser)

      form.reset({
        username: updatedUser.username,
        email: updatedUser.email,
        number: updatedUser.number ?? "",
      })

      if (updatedUser.emailVerificationRequired) {
        toast.success("Profile updated. Please verify your new email.")

        navigate("/verify-email", {
          state: {
            email: updatedUser.email,
            fromProfileUpdate: true,
          },
        })

        return
      }

      toast.success("Profile updated successfully.")
    } catch (error) {
      console.error("Profile update failed:", error)
      toast.error("Failed to update your profile.")
    }
  }
  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {/* Username */}
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            placeholder="Your username"
            {...form.register("username")}
          />
          {form.formState.errors.username && (
            <p className="text-sm text-destructive">
              {form.formState.errors.username.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="text-sm text-destructive">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="number">WhatsApp number</Label>
          <Input
            id="number"
            type="tel"
            placeholder="+27 12 345 6789"
            {...form.register("number")}
          />
          {form.formState.errors.number && (
            <p className="text-sm text-destructive">
              {form.formState.errors.number.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  )
}
