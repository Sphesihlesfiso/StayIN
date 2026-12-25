import { api } from "@/lib/axios_instance"
import type { User } from "@/store/types/authTypes"

export interface UpdateUserInput {
  username: string
  email: string
  number: string
}
export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

export const getUserProfile = async (): Promise<User> => {
  const response = await api.get("/users/me")
  return response.data.data
}

export interface UpdateUserProfileResponse extends User {
  emailVerificationRequired: boolean
}

export const updateUserProfile = async (
  data: UpdateUserInput
): Promise<UpdateUserProfileResponse> => {
  const response = await api.patch("/users/me", data)
  return response.data.data
}
export const changePassword = async (data: ChangePasswordInput) => {
  const response = await api.patch("/users/me/password", data)

  return response.data
}
