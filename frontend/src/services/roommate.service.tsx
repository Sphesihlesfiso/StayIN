import { api } from "@/lib/axios_instance"

import type {
  RoommateProfile,
  RoommateDiscovery,
  RoommateInterest,
  RoommateMatch,
  RoommateProfileInput,
  UpdateRoommateProfileInput,
  RoommateSearchStatus,
  SendRoommateInterestInput,
  RespondToRoommateInterestInput,
  RoommateInterestResponse,
} from "@/types/roomate"

const BASE_URL = "/api/roommates"

// --------------------------------------------------
// PROFILE
// --------------------------------------------------

export const fetchMyRoommateProfile = async (): Promise<RoommateProfile> => {
  const response = await api.get(`${BASE_URL}/profile`)
  return response.data.data
}

export const createRoommateProfile = async (
  data: RoommateProfileInput
): Promise<RoommateProfile> => {
  const response = await api.post(`${BASE_URL}/profile`, data)
  return response.data.data
}

export const updateRoommateProfile = async (
  data: UpdateRoommateProfileInput
): Promise<RoommateProfile> => {
  const response = await api.patch(`${BASE_URL}/profile`, data)
  return response.data.data
}

export const updateRoommateAvailability = async (
  searchStatus: RoommateSearchStatus
): Promise<RoommateProfile> => {
  const response = await api.patch(`${BASE_URL}/profile/availability`, {
    searchStatus,
  })

  return response.data.data
}

export const deleteRoommateProfile = async (): Promise<void> => {
  await api.delete(`${BASE_URL}/profile`)
}

// --------------------------------------------------
// DISCOVERY
// --------------------------------------------------

export const fetchDiscoverRoommates = async (): Promise<
  RoommateDiscovery[]
> => {
  const response = await api.get(`${BASE_URL}/discover`)
  return response.data.data
}

// --------------------------------------------------
// INTERESTS
// --------------------------------------------------

export const sendRoommateInterest = async (
  data: SendRoommateInterestInput
): Promise<RoommateInterest> => {
  const response = await api.post(`${BASE_URL}/interests`, data)
  return response.data.data
}

export const fetchReceivedRoommateInterests = async (): Promise<
  RoommateInterest[]
> => {
  const response = await api.get(`${BASE_URL}/interests/received`)
  return response.data.data
}

export const fetchSentRoommateInterests = async (): Promise<
  RoommateInterest[]
> => {
  const response = await api.get(`${BASE_URL}/interests/sent`)
  return response.data.data
}

export const respondToRoommateInterest = async (
  interestId: number,
  data: RespondToRoommateInterestInput
): Promise<RoommateInterestResponse> => {
  const response = await api.patch(
    `${BASE_URL}/interests/${interestId}/respond`,
    data
  )

  return response.data.data
}

export const cancelRoommateInterest = async (
  interestId: number
): Promise<void> => {
  await api.patch(`${BASE_URL}/interests/${interestId}/cancel`)
}

// --------------------------------------------------
// MATCHES
// --------------------------------------------------

export const fetchRoommateMatches = async (): Promise<RoommateMatch[]> => {
  const response = await api.get(`${BASE_URL}/matches`)
  return response.data.data
}
