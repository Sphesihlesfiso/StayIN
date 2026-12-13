import { SignUpForm } from "@/components/auth/signup-form"
import { useAuthStore } from "@/store/useAuthStore"
import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"
import type { CreateUserInput } from "../../../shared/schema/auth.schema"

export default function SignupPage() {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const handleSignUp = async (data: CreateUserInput) => {
    try {
      await register(data)

      toast.success("Successfully signed up!")
      navigate("/")
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      )
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl sm:p-8">
        <SignUpForm onSubmit={handleSignUp} />
      </div>
    </main>
  )
}
