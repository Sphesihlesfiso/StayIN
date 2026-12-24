import { useEffect } from "react"
import { Heart } from "lucide-react"
import { toast } from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { useSavedPropertyStore } from "@/store/useSavedPropertyStore"

interface SavePropertyButtonProps {
  propertyId: number
}

export default function SavePropertyButton({
  propertyId,
}: SavePropertyButtonProps) {
  const savedProperties = useSavedPropertyStore(
    (state) => state.savedProperties
  )

  const savingPropertyIds = useSavedPropertyStore(
    (state) => state.savingPropertyIds
  )

  const fetchSavedProperties = useSavedPropertyStore(
    (state) => state.fetchSavedProperties
  )

  const saveProperty = useSavedPropertyStore((state) => state.saveProperty)

  const removeSavedProperty = useSavedPropertyStore(
    (state) => state.removeSavedProperty
  )

  const isSaved = savedProperties.some((item) => item.propertyId === propertyId)

  const isSaving = savingPropertyIds.includes(propertyId)

  useEffect(() => {
    fetchSavedProperties().catch(() => {
      console.error("Unable to load saved properties.")
    })
  }, [fetchSavedProperties])

  const handleToggleSave = async () => {
    try {
      if (isSaved) {
        await removeSavedProperty(propertyId)
        toast.success("Property removed from saved properties.")
      } else {
        await saveProperty(propertyId)
        toast.success("Property saved successfully.")
      }
    } catch (error) {
      console.error("Failed to update saved property:", error)
      toast.error("Unable to update saved property. Please try again.")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleToggleSave}
      disabled={isSaving}
      aria-label={isSaved ? "Remove saved property" : "Save property"}
      title={isSaved ? "Remove from saved properties" : "Save property"}
    >
      <Heart
        className={`h-4 w-4 ${isSaved ? "fill-current text-red-500" : ""}`}
      />
    </Button>
  )
}
