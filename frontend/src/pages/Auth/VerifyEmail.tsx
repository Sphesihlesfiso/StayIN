import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { FiArrowLeft, FiArrowRight, FiMail, FiShield } from "react-icons/fi"
import axios from "axios"
import { toast } from "react-hot-toast"

import { api } from "@/lib/axios_instance"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useAuthStore } from "@/store/useAuthStore"
interface LocationState {
  email?: string
  fromProfileUpdate?: boolean
}
export function VerifyEmail() {
  const setAuthUser = useAuthStore((state) => state.setAuthUser)
  console.log(useAuthStore.getState())
  const navigate = useNavigate()
  const location = useLocation()

  const locationState = location.state as LocationState | null

  const isProfileUpdate = locationState?.fromProfileUpdate === true
  const [email, setEmail] = useState(locationState?.email ?? "")
  const [otp, setOtp] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [cooldown])

  const getErrorMessage = (error: unknown, fallback: string) => {
    if (axios.isAxiosError(error)) {
      return error.response?.data?.message || fallback
    }

    return fallback
  }
  const handleVerifyEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      toast.error("Please enter your email address.")
      return
    }

    if (!/^\d{5}$/.test(otp)) {
      toast.error("Please enter a valid 5-digit verification code.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/verify-email", {
        email: email.trim(),
        otp,
      })

      const isProfileUpdate = locationState?.fromProfileUpdate === true

      setAuthUser(response.data.data)

      toast.success("Your email has been verified successfully!")

      navigate(isProfileUpdate ? "/profile" : "/")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to verify your email."))
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }
  const handleResendCode = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email address.")
      return
    }

    try {
      setIsResending(true)

      const response = await api.post("auth/resend-verification", {
        email: email.trim(),
      })

      toast.success(
        response.data.message || "A new verification code has been sent."
      )

      setOtp("")
      setCooldown(30)
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to resend your verification code.")
      )
    } finally {
      setIsResending(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-5 text-center">
          <Link
            to={isProfileUpdate ? "/profile" : "/sign-up"}
            className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <FiArrowLeft />
            {isProfileUpdate ? "Back to profile" : "Back to registration"}
          </Link>

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FiShield size={25} />
          </div>

          <div className="space-y-2">
            <CardTitle className="text-2xl">Verify your email</CardTitle>

            <CardDescription>
              {isProfileUpdate
                ? "We've sent a verification code to your new email address. Enter it below to confirm your email change."
                : "We've sent a five-digit verification code to your email address. Enter it below to activate your StayIn account."}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleVerifyEmail} className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email address
              </label>

              <div className="relative">
                <FiMail className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="otp" className="text-sm font-medium">
                Five-digit verification code
              </label>

              <Input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={5}
                placeholder="00000"
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 5))
                }
                className="h-12 text-center text-xl tracking-[0.6em]"
                required
              />

              <p className="text-xs text-muted-foreground">
                Your verification code expires after 10 minutes.
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={isLoading || otp.length !== 5}
            >
              {isLoading ? "Verifying..." : "Verify email"}
              {!isLoading && <FiArrowRight className="ml-2" />}
            </Button>

            <div className="text-center text-sm text-muted-foreground">
              Didn't receive the code?{" "}
              <button
                type="button"
                onClick={handleResendCode}
                disabled={cooldown > 0 || isResending || isLoading}
                className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isResending
                  ? "Sending..."
                  : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : "Resend code"}
              </button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
