import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"

import { Button } from "@/components/ui/button"
import { useNavigate } from "react-router"
import { Pencil, Trash2 } from "lucide-react"
import { api } from "@/lib/axios_instance"
import { createPropertySchema } from "../../../../shared/schema/property.schema"
import type { z } from "zod"
import { toast } from "react-hot-toast"
import { useState } from "react"

type Property = z.infer<typeof createPropertySchema>

interface PropertyActionProps {
  property: Property
  onDelete: (propertyId: string) => void
}

export default function PropertyActions({
  property,
  onDelete,
}: PropertyActionProps) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState<boolean>(false)
  const handleDelete = async () => {
    try {
      setLoading(true)
      await api.delete(`properties/${property.id}`)
      onDelete(property.id)
      toast.success("Successfully deleted property")
    } catch (error) {
      toast.error("Failed to delete property:")
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">
      <ItemGroup className="gap-4">
        <Item
          key={property.id}
          variant="outline"
          className="p-4"
          render={
            <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center">
              {/* Property image */}
              <ItemMedia variant="image" className="w-full shrink-0 sm:w-56">
                <img
                  src={property.images[0]?.url}
                  alt={property.title}
                  className="h-48 w-full rounded-lg object-cover sm:h-40"
                />
              </ItemMedia>

              {/* Property information */}
              <ItemContent className="flex-1">
                <ItemTitle className="text-lg font-semibold">
                  {property.title}
                </ItemTitle>

                <ItemDescription>{property.address}</ItemDescription>

                <ItemDescription>{property.propertyType}</ItemDescription>

                <p className="mt-2 font-semibold text-primary">
                  R {property.monthlyRent.toLocaleString("en-ZA")} / month
                </p>
              </ItemContent>

              {/* Actions */}
              <div className="flex gap-2 sm:flex-col">
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate(`/landlord/properties/${property.id}`)
                  }
                >
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Button>

                <Button variant="destructive" onClick={handleDelete}>
                  <Trash2 className="mr-2 h-4 w-4" />
                  {loading ? "Deleting" : "Delete"}
                </Button>
              </div>
            </div>
          }
        />
      </ItemGroup>
    </div>
  )
}
