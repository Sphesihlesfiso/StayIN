import {
  PROPERTY_TYPES,
  GENDER_TYPES,
} from "../../../../shared/schema/property.schema"

export type PropertyType = (typeof PROPERTY_TYPES)[number]
export type GenderType = (typeof GENDER_TYPES)[number]

export interface SearchPreference {
  id: number
  province: string | null
  town: string | null
  minPrice: number | string | null
  maxPrice: number | string | null
  nsfasAccredited: boolean | null
  parking: boolean | null
  propertyTypes: PropertyType[]
  genderPreferences: GenderType | null
  userId: number
  createdAt: string
  updatedAt: string
}

export interface SearchPreferenceInput {
  province: string | null
  town: string | null
  minPrice: number | null
  maxPrice: number | null
  nsfasAccredited: boolean | null
  parking: boolean | null
  propertyTypes: PropertyType[]
  genderPreferences: GenderType | null
}
