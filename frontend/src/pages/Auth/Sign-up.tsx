import { SignUpForm } from "@/components/auth/signup-form"
import { useAuthStore } from "@/store/useAuthStore"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"
import type { CreateUserInput } from "../../../../shared/schema/auth.schema"

export default function SignupPage() {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const handleSignUp = async (data: CreateUserInput) => {
    const result = await register(data)

    if (!result.success) {
      if (
        result.message ===
        "Email already registered, please sign in or resert your password."
      ) {
        navigate("/sign-in")
      }

      toast.error(result.message)
      return
    }

    toast.success(
      "Account created! Check your email for your verification code."
    )

    navigate("/verify-email", {
      state: { email: data.email },
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl sm:p-8">
        <SignUpForm onSubmit={handleSignUp} />
      </div>
    </main>
  )
}
