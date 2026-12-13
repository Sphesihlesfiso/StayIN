import { Link } from "react-router"
import { HeartIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface Footer2Props {
  className?: string
}

const year = new Date().getFullYear()

const Footer2 = ({ className }: Footer2Props) => {
  return (
    <footer className={cn("w-full border-t bg-background", className)}>
      <div className="mx-auto max-w-screen-2xl px-6 py-12 md:px-8">
        {/* Main footer */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-block">
              <h2 className="text-2xl font-bold tracking-tight text-primary">
                StayIn<span className="text-foreground">.</span>
              </h2>
            </Link>

            <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
              Finding accommodation should be simple. StayIn connects tenants
              with properties and helps landlords manage their listings.
            </p>

            <p className="mt-4 text-xs text-muted-foreground">
              Made with{" "}
              <HeartIcon className="inline size-3.5 fill-red-500 text-red-500" />{" "}
              in South Africa.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Explore</h3>

            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link to="/" className="transition-colors hover:text-primary">
                  Browse properties
                </Link>
              </li>

              <li>
                <Link
                  to="/sign-up"
                  className="transition-colors hover:text-primary"
                >
                  Join StayIn
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-4 text-sm font-semibold">Legal</h3>

            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <Link
                  to="/terms"
                  className="transition-colors hover:text-primary"
                >
                  Terms and Conditions
                </Link>
              </li>

              <li>
                <Link
                  to="/privacy-policy"
                  className="transition-colors hover:text-primary"
                >
                  Privacy Policy (POPIA)
                </Link>
              </li>

              <li>
                <Link
                  to="/cookie-policy"
                  className="transition-colors hover:text-primary"
                >
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="mt-12 flex flex-col gap-4 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} StayIn. All rights reserved.</p>

          <p>Accommodation made simpler.</p>
        </div>
      </div>
    </footer>
  )
}

export { Footer2 }
