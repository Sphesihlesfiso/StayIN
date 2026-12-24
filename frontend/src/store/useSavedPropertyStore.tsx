import { create } from "zustand"
import { api } from "@/lib/axios_instance"
import type { PropertyResponse } from "@/types/property/property"

export interface SavedProperty {
  id: number
  userId: number
  propertyId: number
  createdAt: string
  property: PropertyResponse
}

interface SavedPropertyState {
  savedProperties: SavedProperty[]
  isLoading: boolean
  savingPropertyIds: number[]
  hasFetched: boolean

  fetchSavedProperties: () => Promise<void>
  saveProperty: (propertyId: number) => Promise<void>
  removeSavedProperty: (propertyId: number) => Promise<void>
}

export const useSavedPropertyStore = create<SavedPropertyState>((set, get) => ({
  savedProperties: [],
  isLoading: false,
  savingPropertyIds: [],
  hasFetched: false,

  fetchSavedProperties: async () => {
    if (get().hasFetched || get().isLoading) return

    try {
      set({ isLoading: true })

      const response = await api.get("/saved-properties")

      set({
        savedProperties: response.data.data,
        hasFetched: true,
      })
    } catch (error) {
      console.error("Failed to fetch saved properties:", error)
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  saveProperty: async (propertyId) => {
    set((state) => ({
      savingPropertyIds: [...state.savingPropertyIds, propertyId],
    }))

    try {
      const response = await api.post(`/saved-properties/${propertyId}`)

      const savedProperty: SavedProperty = response.data.data

      set((state) => ({
        savedProperties: [
          savedProperty,
          ...state.savedProperties.filter(
            (item) => item.propertyId !== propertyId
          ),
        ],
      }))
    } finally {
      set((state) => ({
        savingPropertyIds: state.savingPropertyIds.filter(
          (id) => id !== propertyId
        ),
      }))
    }
  },

  removeSavedProperty: async (propertyId) => {
    set((state) => ({
      savingPropertyIds: [...state.savingPropertyIds, propertyId],
    }))

    try {
      await api.delete(`/saved-properties/${propertyId}`)

      set((state) => ({
        savedProperties: state.savedProperties.filter(
          (item) => item.propertyId !== propertyId
        ),
      }))
    } finally {
      set((state) => ({
        savingPropertyIds: state.savingPropertyIds.filter(
          (id) => id !== propertyId
        ),
      }))
    }
  },
}))
