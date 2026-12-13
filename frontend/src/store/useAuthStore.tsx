import { create } from "zustand"
import { api } from "../lib/axios_instance"
import { type AuthState } from "./types/authTypes"
import type {
  CreateUserInput,
  LoginUserInput,
} from "../../../shared/schema/auth.schema"
import axios from "axios"
import type { updateUserInput } from "../../../shared/schema/user.schema"

export const useAuthStore = create<AuthState>((set) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,

  checkAuth: async () => {
    try {
      const res = await api.get("auth/check")
      set({ authUser: res.data.data })
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("Status:", error.response?.status)
        console.log("Backend error:", error.response?.data)
      } else {
        console.log("Unexpected error:", error)
      }
    } finally {
      set({ isCheckingAuth: false })
    }
  },
  logIn: async (loginData: LoginUserInput) => {
    try {
      set({ isLoggingIn: true })
      const res = await api.post("auth/sign-in", loginData)
      set({ authUser: res.data.data })
      return true
    } catch (error) {
      set({ isLoggingIn: false })
      console.log("Error in logIn", error)
      return false
    } finally {
      set({ isLoggingIn: false })
    }
  },
  logOut: async () => {
    set({ authUser: null })
  },
  updateUser: async (userData: updateUserInput) => {
    try {
      set({ isUpdatingProfile: true })
      const res = api.patch("user", userData)
      set({ authUser: (await res).data.data })
    } catch (error) {
      console.error("Failed to update user in the userStore", error)
    } finally {
      set({ isUpdatingProfile: false })
    }
  },
  register: async (data: CreateUserInput) => {
    try {
      set({ isSigningUp: true })
      const res = await api.post("auth/sign-up", data)
      set({ authUser: res.data.data })
    } catch (error) {
      set({ isSigningUp: true })
      console.log("error in the useAuth sign up store", error)
    } finally {
      set({ isSigningUp: false })
    }
  },
}))
