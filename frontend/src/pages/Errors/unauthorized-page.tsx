import { LockKeyhole } from "lucide-react"
import ErrorPage from "@/components/errors/error-page"

export default function UnauthorizedPage() {
  return (
    <ErrorPage
      code="401"
      title="Authentication required"
      description="You need to sign in to access this page. Please log in to your StayIn account to continue."
      icon={LockKeyhole}
      primaryAction={{
        label: "Sign in",
        href: "/sign-in",
      }}
      secondaryAction={{
        label: "Back to home",
        href: "/",
      }}
    />
  )
}
