import { Link } from "react-router"
import { ArrowLeft } from "lucide-react"

interface LegalLayoutProps {
  title: string
  description: string
  lastUpdated: string
  children: React.ReactNode
}

export function LegalLayout({
  title,
  description,
  lastUpdated,
  children,
}: LegalLayoutProps) {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
        <Link
          to="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to StayIn
        </Link>

        <header className="mb-10 border-b pb-8">
          <p className="mb-3 text-sm font-medium text-primary">StayIn Legal</p>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>

          <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
            {description}
          </p>

          <p className="mt-5 text-xs text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </header>

        <article className="space-y-9 text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </article>

        <div className="mt-14 border-t pt-6 text-sm text-muted-foreground">
          <p>
            Questions about these documents? Contact the StayIn team at{" "}
            <a
              href="mailto:REPLACE_WITH_SUPPORT_EMAIL"
              className="text-primary underline"
            >
              REPLACE_WITH_SUPPORT_EMAIL
            </a>
            .
          </p>

          <div className="mt-4 flex flex-wrap gap-4">
            <Link to="/terms" className="hover:text-primary">
              Terms and Conditions
            </Link>
            <Link to="/privacy-policy" className="hover:text-primary">
              Privacy Policy
            </Link>
            <Link to="/cookie-policy" className="hover:text-primary">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
