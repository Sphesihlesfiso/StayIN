import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import {
  createNearbyPlaceSchema,
  type NearbyPlace,
} from "../../../../shared/schema/nearbyPlace.schema"
import type { NearbyPlaceType } from "@/types/property/property"
type NearbyPlaceFormData = z.infer<typeof createNearbyPlaceSchema>

interface NearbyPlaceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  place?: NearbyPlace | null
  onSubmit: (data: NearbyPlaceFormData) => void
  isSubmitting?: boolean
}

const categories: { value: NearbyPlaceType; label: string }[] = [
  { value: "EDUCATION", label: "Education" },
  { value: "SHOPPING", label: "Shopping" },
  { value: "TRANSPORT", label: "Transport" },
  { value: "HEALTHCARE", label: "Healthcare" },
  { value: "RECREATION", label: "Recreation" },
  { value: "RESTAURANT", label: "Restaurant" },
  { value: "OTHER", label: "Other" },
]

export function NearbyPlaceDialog({
  open,
  onOpenChange,
  place,
  onSubmit,
  isSubmitting = false,
}: NearbyPlaceDialogProps) {
  const isEditing = Boolean(place)

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,

    formState: { errors },
  } = useForm<NearbyPlaceFormData>({
    resolver: zodResolver(createNearbyPlaceSchema),
    defaultValues: {
      name: "",
      type: "OTHER",
      distance: null,
    },
  })

  const selectedType = useWatch({
    control,
    name: "type",
  })
  const distance = useWatch({
    control,
    name: "distance",
  })

  useEffect(() => {
    if (open) {
      reset({
        name: place?.name ?? "",
        type: place?.type ?? "OTHER",
        distance: place?.distance ?? null,
      })
    }
  }, [open, place, reset])

  const submitForm = (data: NearbyPlaceFormData) => {
    onSubmit(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-450px">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit nearby place" : "Add nearby place"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Update the details of this nearby place."
              : "Add a useful place located near your property."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
          {/* Place name */}
          <div className="space-y-2">
            <Label htmlFor="name">Place name</Label>

            <Input
              id="name"
              placeholder="e.g. Stellenbosch University"
              {...register("name")}
            />

            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>

            <Select
              value={selectedType}
              onValueChange={(value) =>
                setValue("type", value as NearbyPlaceType, {
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>

              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {errors.type && (
              <p className="text-sm text-destructive">{errors.type.message}</p>
            )}
          </div>

          {/* Distance */}
          <div className="space-y-2">
            <Label htmlFor="distance">Distance (km)</Label>

            <Input
              id="distance"
              type="number"
              step="0.1"
              min="0.1"
              placeholder="e.g. 1.5"
              value={distance ?? ""}
              onChange={(event) => {
                const value = event.target.value

                setValue("distance", value === "" ? null : Number(value), {
                  shouldValidate: true,
                })
              }}
            />

            <p className="text-xs text-muted-foreground">
              Enter the approximate distance from the property in kilometres.
            </p>

            {errors.distance && (
              <p className="text-sm text-destructive">
                {errors.distance.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Add place"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
