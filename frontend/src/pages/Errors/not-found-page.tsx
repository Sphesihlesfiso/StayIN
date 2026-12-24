import { SearchX } from "lucide-react"
import ErrorPage from "@/components/errors/error-page"

export default function NotFoundPage() {
  return (
    <ErrorPage
      code="404"
      title="Page not found"
      description="Sorry, we couldn't find the page you're looking for. It may have been moved or no longer exists."
      icon={SearchX}
    />
  )
}
