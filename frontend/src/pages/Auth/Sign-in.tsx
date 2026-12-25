import { LoginForm } from "@/components/auth/login-form"
import { type LoginUserInput } from "../../../../shared/schema/auth.schema"
import { useAuthStore } from "@/store/useAuthStore"
import { useNavigate } from "react-router"
import { toast } from "react-hot-toast"
import axios from "axios"
export default function LoginPage() {
  const navigate = useNavigate()
  const { logIn } = useAuthStore()
  async function handleLogin(data: LoginUserInput) {
    try {
      const allowed = await logIn(data)

      if (allowed === true) {
        toast.success("Successfully logged in")
        navigate("/")
      } else {
        toast.error("Unable to log in. Please try again.")
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        console.log("HTTP status:", err.response?.status)
        console.log("Backend response:", err.response?.data)

        const message = err.response?.data?.message

        toast.error(
          typeof message === "string"
            ? message
            : "Failed to log in. Please try again."
        )
      } else {
        console.error("Unexpected login error:", err)
        toast.error("Something went wrong. Please try again.")
      }
    }
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl sm:p-8">
        <LoginForm onSubmit={handleLogin} />
      </div>
    </main>
  )
}
