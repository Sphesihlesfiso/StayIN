import { z } from "zod"

import {
  propertyFormSchema,
  createPropertySchema,
  propertyImageSchema,
} from "../../../../shared/schema/property.schema"

import type { CreatePropertyInput } from "../../../../shared/schema/property.schema"
import type { NearbyPlace } from "../../../../shared/schema/nearbyPlace.schema"

export type PropertyFormValues = z.infer<typeof propertyFormSchema>

export type PropertyInput = z.infer<typeof createPropertySchema>

export type ImageInput = z.infer<typeof propertyImageSchema>

export interface PropertyImageUpload {
  file: File
  caption: string
}

export type NearbyPlaceType =
  | "EDUCATION"
  | "SHOPPING"
  | "TRANSPORT"
  | "HEALTHCARE"
  | "RECREATION"
  | "RESTAURANT"
  | "OTHER"

export type PropertyResponse = CreatePropertyInput & {
  id: number
  landlordId: number
  createdAt: string
  updatedAt: string

  images: {
    id: number
    url: string
    publicId: string
    caption: string | null
    propertyId: number
    createdAt: string
  }[]

  nearbyPlaces: NearbyPlace[]

  user: {
    number: string | null
    username: string
  }
}

export interface CardImageProps {
  input: PropertyResponse
}
