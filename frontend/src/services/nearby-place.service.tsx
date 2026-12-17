import { api } from "@/lib/axios_instance"

import type {
  NearbyPlace,
  CreateNearbyPlaceInput,
  UpdateNearbyPlaceInput,
} from "../../../shared/schema/nearbyPlace.schema"

export const fetchNearbyPlaces = async (
  propertyId: number
): Promise<NearbyPlace[]> => {
  const response = await api.get(`/properties/${propertyId}/nearby-places`)

  return response.data.data
}

export const addNearbyPlace = async (
  propertyId: number,
  data: CreateNearbyPlaceInput
): Promise<NearbyPlace> => {
  const response = await api.post(
    `/properties/${propertyId}/nearby-places`,
    data
  )

  return response.data.data
}

export const updateNearbyPlace = async (
  nearbyPlaceId: number,
  data: UpdateNearbyPlaceInput
): Promise<NearbyPlace> => {
  const response = await api.patch(`/nearby-places/${nearbyPlaceId}`, data)

  return response.data.data
}

export const deleteNearbyPlace = async (nearbyPlaceId: number) => {
  const response = await api.delete(`/nearby-places/${nearbyPlaceId}`)

  return response.data
}
