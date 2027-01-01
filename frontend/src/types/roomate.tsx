import type {
  RoommateProfileInput,
  UpdateRoommateProfileInput,
} from "../../../shared/schema/roommate.schema"

export type { RoommateProfileInput, UpdateRoommateProfileInput }

export type RoommateSearchStatus = "LOOKING" | "FOUND_ROOMMATE" | "NOT_LOOKING"

export type RoommateInterestStatus =
  "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED"

export type CleanlinessPreference =
  "VERY_TIDY" | "MODERATELY_TIDY" | "RELAXED" | "FLEXIBLE"

export type SleepSchedule = "EARLY_BIRD" | "NIGHT_OWL" | "FLEXIBLE"

export type SocialPreference =
  "QUIET" | "MODERATELY_SOCIAL" | "VERY_SOCIAL" | "FLEXIBLE"

export type GuestPreference = "RARELY" | "SOMETIMES" | "FREQUENTLY" | "FLEXIBLE"

export interface RoommateProfile {
  id: number
  userId: number
  bio: string | null
  province: string
  town: string
  budgetMin: number
  budgetMax: number
  preferredPropertyTypes: string[]
  cleanliness: CleanlinessPreference
  sleepSchedule: SleepSchedule
  socialPreference: SocialPreference
  guestPreference: GuestPreference
  searchStatus: RoommateSearchStatus
  createdAt: string
  updatedAt: string
}

export interface RoommateDiscovery {
  id: number
  userId: number
  username: string
  bio: string | null
  province: string
  town: string
  budgetMin: number
  budgetMax: number
  preferredPropertyTypes: string[]
  cleanliness: CleanlinessPreference
  sleepSchedule: SleepSchedule
  socialPreference: SocialPreference
  guestPreference: GuestPreference
  compatibility: number
}

export interface RoommateInterest {
  id: number
  senderId: number
  receiverId: number
  message: string | null
  status: RoommateInterestStatus
  createdAt: string
  updatedAt: string
  sender?: {
    id: number
    username: string
  }
  receiver?: {
    id: number
    username: string
  }
}

export interface RoommateMatch {
  id: number
  createdAt: string
  roommate: {
    id: number
    username: string
    email: string
    number: string | null
  }
}

export interface SendRoommateInterestInput {
  receiverId: number
  message?: string
}

export interface RespondToRoommateInterestInput {
  decision: "ACCEPTED" | "DECLINED"
}

export interface RoommateInterestResponse {
  interestId: number
  status: "ACCEPTED" | "DECLINED"
  match: {
    id: number
    userOneId: number
    userTwoId: number
  } | null
}
