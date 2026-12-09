import { LoginForm } from "@/components/auth/login-form"
import { type LoginUserInput } from "../../../shared/schema/auth.schema"
import { useAuthStore } from "@/store/useAuthStore"
import { Loader } from "lucide-react"
import { useNavigate } from "react-router"

export default function LoginPage() {
  const navigate = useNavigate()
  const { logIn, isLoggingIn } = useAuthStore()
  async function handleLogin(data: LoginUserInput) {
    console.log("data ", data)
    const res = await logIn(data)
    if (res) {
      navigate("/")
    }
  }
  if (isLoggingIn) return <Loader className="size-10 animate-spin" />
  return (
    <div className="flex flex-1 items-center justify-center">
      <div className="w-full max-w-xs">
        <LoginForm onSubmit={handleLogin} />
      </div>
    </div>
  )
}
