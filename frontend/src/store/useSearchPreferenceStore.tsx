import { create } from "zustand"

import {
  fetchSearchPreference,
  saveSearchPreference,
  deleteSearchPreference,
} from "@/services/search-preference.service"

import type {
  SearchPreference,
  SearchPreferenceInput,
} from "@/types/property/search-preference"

interface SearchPreferenceState {
  preference: SearchPreference | null
  isLoading: boolean
  isSaving: boolean
  hasFetched: boolean

  fetchPreference: () => Promise<void>
  savePreference: (data: SearchPreferenceInput) => Promise<void>
  removePreference: () => Promise<void>
}

export const useSearchPreferenceStore = create<SearchPreferenceState>(
  (set, get) => ({
    preference: null,
    isLoading: false,
    isSaving: false,
    hasFetched: false,

    fetchPreference: async () => {
      if (get().hasFetched || get().isLoading) return

      try {
        set({ isLoading: true })

        const preference = await fetchSearchPreference()

        set({
          preference,
          hasFetched: true,
        })
      } catch (error) {
        console.error("Failed to fetch search preferences:", error)
        throw error
      } finally {
        set({ isLoading: false })
      }
    },

    savePreference: async (data) => {
      try {
        set({ isSaving: true })

        const preference = await saveSearchPreference(data)

        set({
          preference,
          hasFetched: true,
        })
      } catch (error) {
        console.error("Failed to save search preferences:", error)
        throw error
      } finally {
        set({ isSaving: false })
      }
    },

    removePreference: async () => {
      try {
        set({ isSaving: true })

        await deleteSearchPreference()

        set({
          preference: null,
          hasFetched: true,
        })
      } catch (error) {
        console.error("Failed to delete search preferences:", error)
        throw error
      } finally {
        set({ isSaving: false })
      }
    },
  })
)
