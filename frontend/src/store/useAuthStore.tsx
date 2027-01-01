import { create } from "zustand"
import { api } from "../lib/axios_instance"
import { type AuthState } from "./types/authTypes"
import type {
  CreateUserInput,
  LoginUserInput,
} from "../../../shared/schema/auth.schema"
import axios from "axios"
import { useSearchPreferenceStore } from "./useSearchPreferenceStore"
export const useAuthStore = create<AuthState>((set) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  setAuthUser: (user) => set({ authUser: user }),
  checkAuth: async () => {
    try {
      const res = await api.get("/auth/check")
      set({ authUser: res.data.data })
    } catch (error) {
      set({ authUser: null })

      if (axios.isAxiosError(error) && error.response?.status !== 401) {
        console.error(
          "Authentication check failed:",
          error.response?.data || error.message
        )
      }
    } finally {
      set({ isCheckingAuth: false })
    }
  },
  logIn: async (loginData: LoginUserInput) => {
    try {
      set({ isLoggingIn: true })

      const res = await api.post("/auth/sign-in", loginData)
      useSearchPreferenceStore.setState({
        preference: null,
        hasFetched: false,
        isLoading: false,
        isSaving: false,
      })
      set({ authUser: res.data.data })

      return true
    } catch (error) {
      console.error("Login failed:", error)
      throw error
    } finally {
      set({ isLoggingIn: false })
    }
  },
  logOut: async () => {
    try {
      await api.post("/auth/sign-out")
    } catch (error) {
      console.error("Logout request failed:", error)
    } finally {
      // Clear authentication state.
      set({ authUser: null })

      // Clear cached search preferences.
      useSearchPreferenceStore.setState({
        preference: null,
        hasFetched: false,
        isLoading: false,
        isSaving: false,
      })
    }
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
