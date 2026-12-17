import {
  GraduationCap,
  ShoppingBag,
  Bus,
  Hospital,
  Trees,
  Utensils,
  MapPin,
  Navigation,
  Store,
  Dumbbell,
  Plus,
} from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type NearbyPlaceType =
  | "EDUCATION"
  | "SHOPPING"
  | "TRANSPORT"
  | "HEALTHCARE"
  | "RECREATION"
  | "RESTAURANT"
  | "OTHER"

export interface NearbyPlace {
  id: number
  name: string
  type: NearbyPlaceType
  distance: number | null
}

interface NearbyPlacesCardProps {
  places: NearbyPlace[]
  editable?: boolean
  onAdd?: () => void
  onEdit?: (place: NearbyPlace) => void
  onDelete?: (id: number) => void
}

const categoryConfig: Record<
  NearbyPlaceType,
  { label: string; icon: React.ElementType }
> = {
  EDUCATION: { label: "Education", icon: GraduationCap },
  SHOPPING: { label: "Shopping", icon: ShoppingBag },
  TRANSPORT: { label: "Transport", icon: Bus },
  HEALTHCARE: { label: "Healthcare", icon: Hospital },
  RECREATION: { label: "Recreation", icon: Trees },
  RESTAURANT: { label: "Restaurant", icon: Utensils },
  OTHER: { label: "Other", icon: MapPin },
}

const formatDistance = (distance: number | null) => {
  if (distance === null) return "Distance not specified"

  if (distance < 1) {
    return `${Math.round(distance * 1000)} m away`
  }

  return `${distance.toFixed(1)} km away`
}

export function NearbyPlacesCard({
  places,
  editable = false,
  onAdd,
  onEdit,
  onDelete,
}: NearbyPlacesCardProps) {
  return (
    <Card className="rounded-2xl border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <MapPin className="h-5 w-5 text-primary" />
            Nearby Places
          </CardTitle>

          <p className="mt-1 text-sm text-muted-foreground">
            Places and amenities around this property
          </p>
        </div>

        {editable && (
          <Button size="sm" onClick={onAdd}>
            <Plus className="mr-1 h-4 w-4" />
            Add place
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {places.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-10 text-center">
            <div className="mb-3 rounded-full bg-muted p-3">
              <Navigation className="h-6 w-6 text-muted-foreground" />
            </div>

            <h3 className="font-medium">No nearby places added</h3>

            <p className="mt-1 max-w-xs text-sm text-muted-foreground">
              Nearby universities, shopping centres and other useful places will
              appear here.
            </p>

            {editable && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={onAdd}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add your first place
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {places.map((place) => {
              const config = categoryConfig[place.type]
              const Icon = config.icon

              return (
                <div
                  key={place.id}
                  className="group flex items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50"
                >
                  <div className="rounded-lg bg-primary/10 p-3">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="truncate font-medium">{place.name}</h4>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {config.label}
                      </Badge>

                      <span className="text-xs text-muted-foreground">
                        {formatDistance(place.distance)}
                      </span>
                    </div>
                  </div>

                  {editable && (
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onEdit?.(place)}
                        aria-label={`Edit ${place.name}`}
                      >
                        <Store className="h-4 w-4" />
                      </Button>

                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => onDelete?.(place.id)}
                        aria-label={`Delete ${place.name}`}
                      >
                        <Plus className="h-4 w-4 rotate-45" />
                      </Button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
