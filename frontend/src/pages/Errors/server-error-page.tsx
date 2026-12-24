import { ServerCrash } from "lucide-react"
import ErrorPage from "@/components/errors/error-page"

export default function ServerErrorPage() {
  return (
    <ErrorPage
      code="500"
      title="Something went wrong"
      description="We're experiencing an unexpected problem. Please try again later."
      icon={ServerCrash}
      secondaryAction={{
        label: "Try again",
        href: "/",
      }}
    />
  )
}
