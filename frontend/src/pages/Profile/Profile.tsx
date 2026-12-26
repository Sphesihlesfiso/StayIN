import { useEffect, useState } from "react"
import { useAuthStore } from "@/store/useAuthStore"
import { getUserProfile } from "@/services/user.service"
import type { User } from "@/store/types/authTypes"
import toast from "react-hot-toast"

import { ProfileForm } from "@/components/profile/profile-form"
import { ChangePasswordForm } from "@/components/profile/change-password"
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialogue"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Link } from "react-router"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

import { User2, ShieldCheck, Trash2 } from "lucide-react"
import { FiArrowLeft } from "react-icons/fi"
export default function Profile() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const fetchProfile = async () => {
      try {
        const profile = await getUserProfile()

        if (active) {
          setUser(profile)
          useAuthStore.setState({ authUser: profile })
          setError(null)
        }
      } catch (error) {
        console.error("Failed to fetch profile:", error)

        if (active) {
          setError("We couldn't load your profile. Please try again.")
          toast.error("Failed to load your profile.")
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void fetchProfile()

    return () => {
      active = false
    }
  }, [])

  const handleUserUpdated = (updatedUser: User) => {
    setUser(updatedUser)
    useAuthStore.setState({ authUser: updatedUser })
  }

  if (isLoading) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Loading profile...
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="space-y-3 p-6 text-center">
        <p className="text-destructive">
          {error ?? "Unable to load your profile."}
        </p>
        <Button onClick={() => window.location.reload()}>Try again</Button>
      </div>
    )
  }

  const initials = user.username
    .split(" ")
    .map((name) => name[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <Link
        to="/"
        className="mb-2 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <FiArrowLeft />
        Back to home
      </Link>
      {/* Profile header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal information and account settings.
        </p>
      </div>

      {/* User summary */}
      <Card>
        <CardContent className="flex items-center gap-4 pt-6">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-xl">{initials}</AvatarFallback>
          </Avatar>

          <div>
            <h2 className="text-lg font-semibold">{user.username}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <span className="mt-1 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              {user.role}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Personal information */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User2 className="h-5 w-5" />
            <CardTitle>Personal Information</CardTitle>
          </div>
          <CardDescription>
            Update the information associated with your account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ProfileForm user={user} onUserUpdated={handleUserUpdated} />
        </CardContent>
      </Card>

      <Separator />

      {/* Change password */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <CardTitle>Change Password</CardTitle>
          </div>
          <CardDescription>
            Update your password to keep your account secure.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <ChangePasswordForm />
        </CardContent>
      </Card>

      {/* Delete account */}
      <Card className="border-destructive/50">
        <CardHeader>
          <div className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            <CardTitle>Delete Account</CardTitle>
          </div>
          <CardDescription>
            Permanently delete your StayIn account. This action cannot be
            undone.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <DeleteAccountDialog />
        </CardContent>
      </Card>
    </div>
  )
}
