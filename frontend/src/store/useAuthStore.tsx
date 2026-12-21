import { create } from "zustand"
import { api } from "../lib/axios_instance"
import { type AuthState } from "./types/authTypes"
import type {
  CreateUserInput,
  LoginUserInput,
} from "../../../shared/schema/auth.schema"
import axios from "axios"

export const useAuthStore = create<AuthState>((set) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  setAuthUser: (user) => set({ authUser: user }),
  checkAuth: async () => {
    try {
      const res = await api.get("auth/check")
      if (res.data.data?.status == 404) {
        set({ authUser: null })
      }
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
      if (res.data.data.status != 404) {
        set({ authUser: res.data.data })
        return true
      }
      return false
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
  // updateUser: async (userData: updateUserInput) => {
  //   try {
  //     set({ isUpdatingProfile: true })
  //     const res = api.patch("user", userData)
  //     set({ authUser: (await res).data.data })
  //   } catch (error) {
  //     console.error("Failed to update user in the userStore", error)
  //   } finally {
  //     set({ isUpdatingProfile: false })
  //   }
  register: async (data: CreateUserInput) => {
    try {
      set({ isSigningUp: true })

      const response = await api.post("auth/sign-up", data)

      return {
        success: true,
        message: response.data.message || "Registration successful.",
      }
    } catch (error) {
      console.error("Signup error:", error)

      if (axios.isAxiosError(error)) {
        return {
          success: false,
          message:
            error.response?.data?.message ||
            "Registration failed. Please try again.",
        }
      }

      return {
        success: false,
        message: "Something went wrong. Please try again.",
      }
    } finally {
      set({ isSigningUp: false })
    }
  }, // },
}))
console.log("AUTH STORE FILE LOADED:", useAuthStore.getState())
