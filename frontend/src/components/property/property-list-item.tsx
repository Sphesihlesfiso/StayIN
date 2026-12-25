import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from "@/components/ui/item"

import { type PropertyResponse } from "@/types/property/property"
import { Link } from "react-router"
import { useAuthStore } from "@/store/useAuthStore"
import { ShareProperty } from "@/components/property/share-property"

interface PropertyListItemProps {
  property: PropertyResponse
  actions?: React.ReactNode
}

export default function PropertyListItem({
  property,
  actions,
}: PropertyListItemProps) {
  const { authUser } = useAuthStore()

  const isTenant = authUser?.role === "TENANT"
  return (
    <ItemGroup className="gap-4">
      <Item
        variant="outline"
        className="hover\:shadow-md p-4 transition-shadow"
      >
        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Clickable property information */}
          <Link
            to={`/properties/${property.id}`}
            className="flex min-w-0 flex-1 flex-col gap-4 sm:flex-row sm:items-center"
          >
            <div className="w-full shrink-0 sm:w-72 lg:w-80">
              <img
                src={property.images[0]?.url ?? "/placeholder-property.jpg"}
                alt={property.title}
                className="h-52 w-full rounded-xl object-cover"
              />
            </div>

            <ItemContent className="min-w-0 flex-1">
              <ItemTitle className="text-lg font-semibold">
                {property.title}
              </ItemTitle>

              <ItemDescription>{property.address}</ItemDescription>

              <ItemDescription>
                {property.propertyType.replaceAll("_", " ")}
              </ItemDescription>

              <p className="mt-2 font-semibold text-primary">
                R {Number(property.monthlyRent).toLocaleString("en-ZA")} / month
              </p>
            </ItemContent>
          </Link>

          {/* Card actions */}
          <div className="flex items-center justify-end gap-2 sm:flex-col">
            {isTenant && (
              <ShareProperty
                propertyId={String(property.id)}
                propertyTitle={property.title}
                propertyAddress={property.address}
                monthlyRent={Number(property.monthlyRent)}
              />
            )}

            {actions}
          </div>
        </div>
      </Item>
    </ItemGroup>
  )
}
