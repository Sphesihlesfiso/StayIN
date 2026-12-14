import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import {
  FiArrowLeft,
  FiArrowRight,
  FiMail,
  FiLock,
  FiShield,
} from "react-icons/fi"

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

import { toast } from "react-hot-toast"

type Step = "email" | "otp" | "password"

export default function ForgotPassword() {
  const navigate = useNavigate()

  const [step, setStep] = useState<Step>("email")

  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  // Temporary token returned after successful OTP verification.
  const [resetToken, setResetToken] = useState("")

  const [isLoading, setIsLoading] = useState(false)
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return

    const timer = setTimeout(() => {
      setCooldown((previous) => previous - 1)
    }, 1000)

    return () => clearTimeout(timer)
  }, [cooldown])

  const handleRequestOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      toast.error("Please enter your email address.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/forgot-password", {
        email: email.trim(),
      })

      toast.success(
        response.data.message || "If the account exists, an OTP has been sent."
      )

      setStep("otp")
      setCooldown(30)
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to process your request."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleVerifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!/^\d{5}$/.test(otp)) {
      toast.error("Please enter a valid five-digit OTP.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/verify-reset-otp", {
        email: email.trim(),
        otp,
      })

      // Expected backend response: { data: { resetToken: "..." } }
      const token = response.data.data?.resetToken

      if (!token) {
        throw new Error("The server did not return a reset token.")
      }

      setResetToken(token)
      setStep("password")

      toast.success("OTP verified successfully.")
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Invalid or expired OTP."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleResetPassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (password.length < 8) {
      toast.error("Password must contain at least 8 characters.")
      return
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.")
      return
    }

    try {
      setIsLoading(true)

      const response = await api.post("auth/reset-password", {
        resetToken,
        password,
      })

      toast.success(response.data.message || "Password updated successfully.")

      navigate("/sign-in")
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Unable to reset your password."
      )
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    try {
      setIsLoading(true)

      const response = await api.post("auth/forgot-password", {
        email: email.trim(),
      })

      toast.success(
        response.data.message ||
          "If the account exists, a new OTP has been sent."
      )
      setOtp("")
      setCooldown(30)
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Unable to resend OTP.")
    } finally {
      setIsLoading(false)
    }
  }

  const stepContent = {
    email: {
      icon: <FiMail size={22} />,
      title: "Forgot your password?",
      description:
        "Enter the email address associated with your account. We'll send you a five-digit verification code.",
    },
    otp: {
      icon: <FiShield size={22} />,
      title: "Verify your email",
      description: `Enter the five-digit code sent to ${email}.`,
    },
    password: {
      icon: <FiLock size={22} />,
      title: "Create a new password",
      description: "Choose a new password for your StayIn account.",
    },
  }

  const current = stepContent[step]

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-10">
      <Card className="w-full max-w-md border shadow-sm">
        <CardHeader className="space-y-4 text-center">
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

          {/* Progress indicator */}
          <div className="flex justify-center gap-2 pt-2">
            {(["email", "otp", "password"] as Step[]).map((item, index) => {
              const steps: Step[] = ["email", "otp", "password"]
              const currentIndex = steps.indexOf(step)

              return (
                <div
                  key={item}
                  className={`h-1.5 w-12 rounded-full ${
                    index <= currentIndex ? "bg-primary" : "bg-muted"
                  }`}
                />
              )
            })}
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
                  required
                />
              </div>

              <Button className="w-full" type="submit" disabled={isLoading}>
                {isLoading ? "Sending..." : "Send verification code"}
                {!isLoading && <FiArrowRight className="ml-2" />}
              </Button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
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

              <Button
                className="w-full"
                type="submit"
                disabled={isLoading || otp.length !== 5}
              >
                {isLoading ? "Verifying..." : "Verify code"}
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
                }}
                className="flex w-full items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <FiArrowLeft />
                Change email address
              </button>
            </form>
          )}

          {step === "password" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium">
                  New password
                </label>

                <Input
                  id="password"
                  type="password"
                  placeholder="Enter new password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={8}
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
                  required
                />
              </div>

              <Button
                className="w-full"
                type="submit"
                disabled={isLoading || !resetToken}
              >
                {isLoading ? "Updating password..." : "Reset password"}
                {!isLoading && <FiArrowRight className="ml-2" />}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
