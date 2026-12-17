import {z} from "zod"
import { createNearbyPlaceSchema } from './nearbyPlace.schema';

export const PROPERTY_TYPES = [
  "Single_room",
  "Sharing_room",
  "Student_accommodation",
  "Guesthouse",
  "Flat",
  "Apartment",
  "House",
  "Cottage",
] as const;

export const GENDER_TYPES = [
  "Male",
  "Female",
  "Mixed",
  "Non_binary",
] as const;

export const propertyTypeSchema = z.preprocess(
  (val) => (val === "" ? undefined : val),
  z.enum(PROPERTY_TYPES, {
    error: "Select a property type",
  })
);

export const genderPreferenceSchema = z.preprocess(
  (val) => (val === "" ? undefined : val),
  z.enum(GENDER_TYPES, {
    error: "Select a preferred gender",
  })
);
export const createPropertySchema =  z.object({
  title: z.string().min(5, "Title must contain at least 5 characters"),
  description: z
    .string()
    .min(30, "Description must contain at least 30 characters"),

  propertyType: z.enum([ "Single_room",
  "Sharing_room",
  "Student_accommodation",
  "Guesthouse",
  "Flat",
  "Apartment",
  "House",
  "Cottage"]),

  province: z.string().min(1, "Select a province"),
  town: z.string().min(1, "Enter a town"),
  suburb: z.string().min(1, "Enter a suburb"),
  address: z.string().min(1, "Enter the property address"),

  bedrooms: z.coerce.number().min(1, "At least 1 bedroom is required"),
  bathrooms: z.coerce.number().min(1, "At least 1 bathroom is required"),
  availableRooms: z.coerce
    .number()
    .min(1, "At least 1 available room is required"),

  monthlyRent: z.coerce.number().positive("Enter a valid rental amount"),
  deposit: z.coerce.number().min(0, "Deposit cannot be negative"),

  utilitiesIncluded: z.boolean(),

  // genderPreference: z.string().min(1, "Select a preference"),
  studentFriendly: z.boolean(),
  nsfasAccredited: z.boolean(),

  amenities: z.array(z.string()),
  rules: z.array(z.string()),

  parking: z.boolean(),
  furnished: z.boolean(),

  availableFrom: z.string().min(1, "Select an availability date"),
  genderPreferences :z.enum(["Male","Female","Mixed","Non_binary"]),
  nearbyPlaces: z.array(createNearbyPlaceSchema).default([]),
})
export const propertyImageSchema = z.object({
  id: z.number(),
  url: z.string().url(),
  publicId: z.string(),
  caption: z.string().nullable(),
  createdAt: z.string().optional(),
  propertyId: z.number().optional(),
});
export const propertySchema = createPropertySchema.extend({
  id: z.number(),
  images: z.array(propertyImageSchema),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});
export type Property = z.infer<typeof propertySchema>;
export const updatePropertySchema = createPropertySchema
  .partial()
  .extend({
    nearbyPlaces: z.array(
      createNearbyPlaceSchema.extend({
        id: z.number().int().positive().optional(),
      })
    ).optional(),
  })

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export const propertyFormSchema = createPropertySchema.extend({
  nearbyPlaces: z.array(
    createNearbyPlaceSchema.extend({
      id: z.number().int().positive().optional(),
    })
  ).default([]),
})
export type PropertyFormValues = z.infer<typeof propertyFormSchema>
