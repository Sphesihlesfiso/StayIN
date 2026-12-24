import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { type PropertyResponse } from "@/types/property/property"

interface PropertyListItemProps {
  property: PropertyResponse
  actions?: React.ReactNode
}
export default function PropertyListItem({
  property,
  actions,
}: PropertyListItemProps) {
  return (
    <ItemGroup className="gap-4">
      <Item variant="outline" className="p-4">
        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center">
          <ItemMedia variant="image" className="w-full shrink-0 sm:w-56">
            <img
              src={property.images[0]?.url ?? "/placeholder-property.jpg"}
              alt={property.title}
              className="h-48 w-full rounded-lg object-cover sm:h-40"
            />
          </ItemMedia>

          <ItemContent className="flex-1">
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

          {actions && <div className="flex gap-2 sm:flex-col">{actions}</div>}
        </div>
      </Item>
    </ItemGroup>
  )
}
