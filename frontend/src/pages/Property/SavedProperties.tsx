import { useEffect } from "react"
import { Link } from "react-router"
import { Bookmark, Loader2 } from "lucide-react"
import { toast } from "react-hot-toast"

import { Button } from "@/components/ui/button"
import PropertyListItem from "@/components/property/property-list-item"
import SavePropertyButton from "@/components/property/save-property-button"
import { useSavedPropertyStore } from "@/store/useSavedPropertyStore"

export default function SavedProperties() {
  const savedProperties = useSavedPropertyStore(
    (state) => state.savedProperties
  )

  const isLoading = useSavedPropertyStore((state) => state.isLoading)

  const fetchSavedProperties = useSavedPropertyStore(
    (state) => state.fetchSavedProperties
  )

  useEffect(() => {
    fetchSavedProperties().catch(() => {
      toast.error("Failed to load saved properties.")
    })
  }, [fetchSavedProperties])

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Saved Properties</h1>
        <p className="mt-1 text-muted-foreground">
          Keep track of properties you're interested in.
        </p>
      </div>

      {savedProperties.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center">
          <Bookmark className="mb-4 h-12 w-12 text-muted-foreground" />

          <h2 className="text-lg font-semibold">No saved properties yet</h2>

          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            When you find a property you're interested in, save it and you'll be
            able to find it here.
          </p>

          <Button className="mt-6" render={<Link to="/" />}>
            Explore properties
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {savedProperties.map((saved) => (
            <PropertyListItem
              key={saved.id}
              property={saved.property}
              actions={<SavePropertyButton propertyId={saved.propertyId} />}
            />
          ))}
        </div>
      )}
    </main>
  )
}
