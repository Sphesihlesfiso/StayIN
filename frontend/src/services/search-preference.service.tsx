import { api } from "@/lib/axios_instance"

import type {
  SearchPreference,
  SearchPreferenceInput,
} from "@/types/property/search-preference"

export const fetchSearchPreference =
  async (): Promise<SearchPreference | null> => {
    const response = await api.get("/api/search-preferences")
    return response.data.data
  }

export const saveSearchPreference = async (
  data: SearchPreferenceInput
): Promise<SearchPreference> => {
  const response = await api.post("/api/search-preferences", data)
  return response.data.data
}

export const deleteSearchPreference = async (): Promise<void> => {
  await api.delete("/api/search-preferences")
}
