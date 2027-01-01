import { z } from "zod";

export const createSearchPreferenceSchema = z.object({
  province: z.string().trim().min(1).max(100).optional().nullable(),

  town: z.string().trim().min(1).max(100).optional().nullable(),

  minPrice: z.coerce.number().min(0).max(1000000).optional().nullable(),

  maxPrice: z.coerce.number().min(0).max(1000000).optional().nullable(),

  nsfasAccredited: z.boolean().optional().nullable(),

  parking: z.boolean().optional().nullable(),

  propertyTypes: z.array(
    z.enum([
      "Single_room",
      "Sharing_room",
      "Student_accommodation",
      "Guesthouse",
      "Flat",
      "Apartment",
      "House",
      "Cottage",
    ]),
  ).max(8).optional(),

  genderPreferences: z.enum([
    "Male",
    "Female",
    "Mixed",
    "Non_binary",
  ]).optional().nullable(),
}).strict().superRefine((data, ctx) => {
  if (
    data.minPrice !== undefined &&
    data.minPrice !== null &&
    data.maxPrice !== undefined &&
    data.maxPrice !== null &&
    data.minPrice > data.maxPrice
  ) {
    ctx.addIssue({
      code: "custom",
      message: "Minimum price cannot exceed maximum price.",
      path: ["minPrice"],
    });
  }
});

export type CreateSearchPreferenceInput = z.infer<
  typeof createSearchPreferenceSchema
>;