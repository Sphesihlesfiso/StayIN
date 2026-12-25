import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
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

type Step = "email" | "reset"

export default function ForgotPassword() {
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>("email")

  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [cooldown])

  const getErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data

      if (typeof responseData?.message === "string") {
        return responseData.message
      }

      if (typeof responseData?.error === "string") {
        return responseData.error
      }
    }

    return fallback
  }

  // STEP 1: Request password reset OTP
  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      toast.error("Please enter your email address.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/forgot-password", {
        email: email.trim().toLowerCase(),
      })

      toast.success(
        response.data.message ||
          "If the account exists, a verification code has been sent."
      )

      setStep("reset")
      setCooldown(30)
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to process your request."))
    } finally {
      setIsLoading(false)
    }
  }

  // STEP 2: Submit OTP and new password together
  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!/^\d{5}$/.test(otp)) {
      toast.error("Please enter a valid five-digit OTP.")
      return
    }

    if (newPassword.length < 8) {
      toast.error("Your password must contain at least 8 characters.")
      return
    }

    if (newPassword !== confirmPassword) {
      toast.error("Your passwords do not match.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/reset-password", {
        email: email.trim().toLowerCase(),
        otp,
        newPassword,
        confirmPassword,
      })

      toast.success(response.data.message || "Your password has been updated.")

      navigate("/sign-in")
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to reset your password."))
    } finally {
      setIsLoading(false)
    }
  }

  // RESEND OTP
  const handleResendOtp = async () => {
    try {
      setIsLoading(true)

      const response = await api.post("auth/forgot-password", {
        email: email.trim().toLowerCase(),
      })

      toast.success(
        response.data.message ||
          "If the account exists, a new verification code has been sent."
      )

      setOtp("")
      setCooldown(30)
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Unable to resend your verification code.")
      )
    } finally {
      setIsLoading(false)
    }
  }

  const current = {
    email: {
      icon: <FiMail size={22} />,
      title: "Forgot your password?",
      description:
        "Enter the email address associated with your StayIn account. We'll send you a five-digit verification code.",
    },
    reset: {
      icon: <FiShield size={22} />,
      title: "Reset your password",
      description: `Enter the verification code sent to ${email} and choose a new password.`,
    },
  }[step]

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-5 text-center">
          <Link
            to="/sign-in"
            className="flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <FiArrowLeft />
            Back to login
          </Link>

          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            {current.icon}
          </div>

          <div className="space-y-2">
            <CardTitle className="text-2xl">{current.title}</CardTitle>

            <CardDescription>{current.description}</CardDescription>
          </div>

          <div className="flex justify-center gap-2 pt-2">
            <div
              className={`h-1.5 w-12 rounded-full ${
                step === "email" || step === "reset" ? "bg-primary" : "bg-muted"
              }`}
            />
            <div
              className={`h-1.5 w-12 rounded-full ${
                step === "reset" ? "bg-primary" : "bg-muted"
              }`}
            />
          </div>
        </CardHeader>

        <CardContent>
          {step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium">
                  Email address
                </label>

                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading ? "Sending..." : "Send verification code"}
                {!isLoading && <FiArrowRight className="ml-2" />}
              </Button>
            </form>
          )}

          {step === "reset" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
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
                  className="text-center text-xl tracking-[0.5em]"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="newPassword" className="text-sm font-medium">
                  New password
                </label>

                <Input
                  id="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium"
                >
                  Confirm new password
                </label>

                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  autoComplete="new-password"
                  required
                />
              </div>

              <Button
                className="w-full"
                type="submit"
                disabled={isLoading || otp.length !== 5}
              >
                {isLoading ? "Updating password..." : "Reset password"}
                {!isLoading && <FiArrowRight className="ml-2" />}
              </Button>

              <div className="text-center text-sm text-muted-foreground">
                Didn't receive the code?{" "}
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldown > 0 || isLoading}
                  className="font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep("email")
                  setOtp("")
                  setNewPassword("")
                  setConfirmPassword("")
                }}
                className="flex w-full items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <FiArrowLeft />
                Change email address
              </button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
