import { Component, type ErrorInfo, type ReactNode } from "react"
import { ServerCrash } from "lucide-react"
import ErrorPage from "./error-page"

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("StayIn application error:", error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          code="500"
          title="Something went wrong"
          description="An unexpected error occurred. Please try again."
          icon={ServerCrash}
          secondaryAction={{
            label: "Back to home",
            href: "/",
          }}
        />
      )
    }

    return this.props.children
  }
}
