import { z } from "zod"

export const NEARBY_PLACE_TYPES = [
  "EDUCATION",
  "SHOPPING",
  "TRANSPORT",
  "HEALTHCARE",
  "RECREATION",
  "RESTAURANT",
  "OTHER",
] as const

export const nearbyPlaceTypeSchema = z.enum(NEARBY_PLACE_TYPES)

export const createNearbyPlaceSchema = z.object({
  name: z.string().trim().min(2, "Place name must contain at least 2 characters"),

  type: nearbyPlaceTypeSchema,

  distance: z.number()
    .positive("Distance must be greater than zero")
    .nullable(),
})

export const updateNearbyPlaceSchema = createNearbyPlaceSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  )
export const nearbyPlaceSchema = createNearbyPlaceSchema.extend({
  id: z.number(),
  propertyId: z.number(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
})

export type NearbyPlace = z.infer<typeof nearbyPlaceSchema>

export type CreateNearbyPlaceInput = z.infer<
  typeof createNearbyPlaceSchema
>
export type NearbyPlaceType = z.infer<typeof nearbyPlaceTypeSchema>
export type UpdateNearbyPlaceInput = z.infer<
  typeof updateNearbyPlaceSchema
>