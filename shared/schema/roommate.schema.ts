import { z } from "zod";

export const roommateCleanlinessSchema = z.enum([
  "VERY_TIDY",
  "MODERATELY_TIDY",
  "RELAXED",
  "FLEXIBLE",
]);

export const roommateSleepScheduleSchema = z.enum([
  "EARLY_BIRD",
  "NIGHT_OWL",
  "FLEXIBLE",
]);

export const roommateSocialPreferenceSchema = z.enum([
  "QUIET",
  "MODERATELY_SOCIAL",
  "VERY_SOCIAL",
  "FLEXIBLE",
]);

export const roommateGuestPreferenceSchema = z.enum([
  "RARELY",
  "SOMETIMES",
  "FREQUENTLY",
  "FLEXIBLE",
]);

export const roommateSearchStatusSchema = z.enum([
  "LOOKING",
  "FOUND_ROOMMATE",
  "NOT_LOOKING",
]);

export const roommateInterestStatusSchema = z.enum([
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "CANCELLED",
]);


const roommateProfileObjectSchema = z.object({
  bio: z.string().trim().max(500).nullable().optional(),
  province: z.string().trim().min(2).max(100),
  town: z.string().trim().min(2).max(100),
  budgetMin: z.coerce.number().min(0),
  budgetMax: z.coerce.number().positive(),
  preferredPropertyTypes: z.array(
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
  ).min(1, "Select at least one property type."),
  cleanliness: roommateCleanlinessSchema,
  sleepSchedule: roommateSleepScheduleSchema,
  socialPreference: roommateSocialPreferenceSchema,
  guestPreference: roommateGuestPreferenceSchema,
});

export const roommateProfileSchema =
  roommateProfileObjectSchema.refine(
    (data) => data.budgetMin <= data.budgetMax,
    {
      message: "Minimum budget cannot exceed maximum budget.",
      path: ["budgetMax"],
    },
  );

export const updateRoommateProfileSchema =
  roommateProfileObjectSchema.partial().refine(
    (data) =>
      data.budgetMin === undefined ||
      data.budgetMax === undefined ||
      data.budgetMin <= data.budgetMax,
    {
      message: "Minimum budget cannot exceed maximum budget.",
      path: ["budgetMax"],
    },
  );


export const roommateAvailabilitySchema = z.object({
  searchStatus: roommateSearchStatusSchema,
});

export const createRoommateInterestSchema = z.object({
  receiverId: z.coerce.number().int().positive(),
  message: z.string().trim().max(300).optional(),
});

export const roommateInterestIdSchema = z.object({
  interestId: z.coerce.number().int().positive(),
});

export type RoommateProfileInput =
  z.infer<typeof roommateProfileSchema>;

export type UpdateRoommateProfileInput =
  z.infer<typeof updateRoommateProfileSchema>;

export type RoommateAvailabilityInput =
  z.infer<typeof roommateAvailabilitySchema>;

export type CreateRoommateInterestInput =
  z.infer<typeof createRoommateInterestSchema>;