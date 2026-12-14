import { LoginForm } from "@/components/auth/login-form"
import { type LoginUserInput } from "../../../shared/schema/auth.schema"
import { useAuthStore } from "@/store/useAuthStore"
import { useNavigate } from "react-router"
import { toast } from "react-hot-toast"

export default function LoginPage() {
  const navigate = useNavigate()
  const { logIn } = useAuthStore()
  async function handleLogin(data: LoginUserInput) {
    console.log("data ", data)

    try {
      await logIn(data)
      navigate("/")
    } catch (err) {
      console.log(err)
      toast.error("Failed to log in")
    } finally {
      toast.success("Succsessfully loged in")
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
