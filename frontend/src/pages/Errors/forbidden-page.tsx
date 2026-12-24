import { ShieldX } from "lucide-react"
import ErrorPage from "@/components/errors/error-page"

export default function ForbiddenPage() {
  return (
    <ErrorPage
      code="403"
      title="Access forbidden"
      description="You don't have permission to access this resource. If you believe this is a mistake, please contact support."
      icon={ShieldX}
    />
  )
}
