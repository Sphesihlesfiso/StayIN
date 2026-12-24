import { Button } from "@/components/ui/button"
import { Link } from "react-router"
import type { LucideIcon } from "lucide-react"
import { ArrowLeft, Home } from "lucide-react"

interface ErrorPageProps {
  code: string
  title: string
  description: string
  icon: LucideIcon
  primaryAction?: {
    label: string
    href: string
  }
  secondaryAction?: {
    label: string
    href: string
  }
}

export default function ErrorPage({
  code,
  title,
  description,
  icon: Icon,
  primaryAction = {
    label: "Back to Home",
    href: "/",
  },
  secondaryAction,
}: ErrorPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <Icon className="h-10 w-10 text-primary" />
        </div>

        <p className="mb-3 text-sm font-semibold tracking-widest text-primary">
          ERROR {code}
        </p>

        <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>

        <p className="mx-auto mb-8 max-w-md text-muted-foreground">
          {description}
        </p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button render={<Link to={primaryAction.href} />}>
            <Home className="h-4 w-4" />
            {primaryAction.label}
          </Button>

          {secondaryAction && (
            <Button
              variant="outline"
              render={<Link to={secondaryAction.href} />}
            >
              <ArrowLeft className="h-4 w-4" />
              {secondaryAction.label}
            </Button>
          )}
        </div>
      </div>
    </main>
  )
}
