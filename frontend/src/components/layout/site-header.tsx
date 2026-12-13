import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/mode-toggle"
import SearchFilter, { type PropertyFilters } from "@/components/search-filter"

import { MenuIcon } from "lucide-react"
import { useAuthStore } from "../../store/useAuthStore"
import { useNavigate } from "react-router"

function handleApplyFilters(filters: PropertyFilters) {
  console.log("Applied filters:", filters)

  // Connect this to your TanStack Query property search later.
}

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()
  const { authUser } = useAuthStore()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <button
          onClick={() => navigate("/")}
          className="shrink-0 text-2xl font-bold tracking-tight text-primary"
        >
          StayIn<span className="text-foreground">.</span>
        </button>

        {/* Search and actions */}
        <div className="flex min-w-0 items-center justify-end gap-3">
          <div className="hidden w-full max-w-md sm:block">
            <SearchFilter onApply={handleApplyFilters} />
          </div>

          <ModeToggle />

          {!authUser ? (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/sign-in")}
              >
                Login
              </Button>

              <Button size="sm" onClick={() => navigate("/sign-up")}>
                Register
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="icon"
              className="size-9"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
            >
              <MenuIcon className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Search on smaller screens */}
      <div className="border-t px-4 py-3 sm:hidden">
        <SearchFilter onApply={handleApplyFilters} />
      </div>
    </header>
  )
}
