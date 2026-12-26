import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { MapPin, ArrowUpRight } from "lucide-react"
import { useNavigate } from "react-router"

import SavePropertyButton from "@/components/property/save-property-button"
import { type CardImageProps } from "@/types/property/property"
import { useAuthStore } from "@/store/useAuthStore"

export function CardImage({ input }: CardImageProps) {
  const { authUser } = useAuthStore()
  const navigate = useNavigate()
  const mainImage = input.images[0]

  return (
    <Card
      className="group cursor-pointer gap-0 overflow-hidden border bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
      onClick={() => navigate(`/properties/${input.id}`)}
    >
      {/* Property Image */}
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <img
          src={mainImage?.url ?? "/placeholder-property.jpg"}
          alt={mainImage?.caption ?? input.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        {/* Save Property Button */}
        {authUser?.role == "TEENANT" && (
          <div
            className="absolute top-3 left-3 z-10"
            onClick={(event) => event.stopPropagation()}
          >
            <SavePropertyButton propertyId={input.id} />
          </div>
        )}

        {/* Rent */}
        <div className="absolute bottom-3 left-3">
          <div className="rounded-md bg-background/95 px-3 py-2 shadow-sm backdrop-blur-sm">
            <p className="text-lg font-semibold tracking-tight">
              R {input.monthlyRent.toLocaleString("en-ZA")}
              <span className="ml-1 text-xs font-normal text-muted-foreground">
                / month
              </span>
            </p>
          </div>
        </div>

        {/* Accreditation */}
        {input.nsfasAccredited && (
          <div className="absolute top-3 right-3">
            <Badge className="border-0 bg-background/95 text-foreground shadow-sm hover:bg-background/95">
              NSFAS Accredited
            </Badge>
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <h3 className="truncate text-base font-semibold tracking-tight">
              {input.title}
            </h3>

            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" />

              <span>
                {input.suburb}, {input.town}
              </span>
            </div>
          </div>

          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
        </div>

        <div className="flex items-center justify-between pt-3">
          <span className="text-xs font-medium text-muted-foreground capitalize">
            {input.propertyType.replaceAll("_", " ")}
          </span>

          {input.furnished && (
            <span className="text-xs text-muted-foreground">Furnished</span>
          )}
        </div>
      </div>
    </Card>
  )
}
