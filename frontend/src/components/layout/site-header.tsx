import { Button } from "@/components/ui/button"
import { useSidebar } from "@/components/ui/sidebar"
import { ModeToggle } from "@/components/mode-toggle"
import SearchFilter, { type PropertyFilters } from "@/components/search-filter"
import { NotificationBell } from "@/components/notifications/notification-bell"
import { MenuIcon } from "lucide-react"
import { useAuthStore } from "../../store/useAuthStore"
import { useNavigate, useSearchParams, useLocation } from "react-router"

export function SiteHeader() {
  const { toggleSidebar } = useSidebar()
  const { authUser } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [, setSearchParams] = useSearchParams()

  const isHomePage = location.pathname === "/"

  function handleApplyFilters(filters: PropertyFilters) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)

      next.delete("page")
      next.delete("search")
      next.delete("nsfasAccredited")
      next.delete("propertyTypes")
      next.delete("maxPrice")

      if (filters.search.trim()) {
        next.set("search", filters.search.trim())
      }

      if (filters.nsfasAccredited) {
        next.set("nsfasAccredited", "true")
      }

      if (filters.accommodationTypes.length > 0) {
        next.set("propertyTypes", filters.accommodationTypes.join(","))
      }

      if (filters.maxPrice < 20000) {
        next.set("maxPrice", String(filters.maxPrice))
      }

      return next
    })
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate("/")}
          className="shrink-0 text-2xl font-bold tracking-tight text-primary"
        >
          StayIn<span className="text-foreground">.</span>
        </button>

        <div className="flex min-w-0 items-center justify-end gap-3">
          {isHomePage && (
            <div className="hidden w-full max-w-md sm:block">
              <SearchFilter onApply={handleApplyFilters} />
            </div>
          )}

          <ModeToggle />

          {authUser && <NotificationBell />}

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

      {isHomePage && (
        <div className="border-t px-4 py-3 sm:hidden">
          <SearchFilter onApply={handleApplyFilters} />
        </div>
      )}
    </header>
  )
}
