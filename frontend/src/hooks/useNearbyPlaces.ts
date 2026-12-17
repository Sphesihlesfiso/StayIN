import { useCallback, useEffect, useState } from "react"

import {
  fetchNearbyPlaces,
  addNearbyPlace,
  updateNearbyPlace,
  deleteNearbyPlace,
} from "@/services/nearby-place.service"

import type {
  NearbyPlace,
  CreateNearbyPlaceInput,
  UpdateNearbyPlaceInput,
} from "../../../shared/schema/nearbyPlace.schema"

export const useNearbyPlaces = (propertyId: number) => {
  const [places, setPlaces] = useState<NearbyPlace[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch nearby places
  const loadPlaces = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const data = await fetchNearbyPlaces(propertyId)
      setPlaces(data)
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load nearby places."

      setError(message)
    } finally {
      setIsLoading(false)
    }
  }, [propertyId])

  useEffect(() => {
  let isActive = true

  const fetchPlaces = async () => {
    try {
      const data = await fetchNearbyPlaces(propertyId)

      if (isActive) {
        setPlaces(data)
        setError(null)
      }
    } catch (err: unknown) {
      if (isActive) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load nearby places."

        setError(message)
      }
    } finally {
      if (isActive) {
        setIsLoading(false)
      }
    }
  }

  void fetchPlaces()

  return () => {
    isActive = false
  }
}, [propertyId])

  // Create nearby place
  const createPlace = async (data: CreateNearbyPlaceInput) => {
    try {
      setIsSubmitting(true)
      setError(null)

      const newPlace = await addNearbyPlace(propertyId, data)

      setPlaces((current) =>
        [...current, newPlace].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      )

      return newPlace
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to add nearby place."

      setError(message)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  // Update nearby place
  const editPlace = async (
    nearbyPlaceId: number,
    data: UpdateNearbyPlaceInput
  ) => {
    try {
      setIsSubmitting(true)
      setError(null)

      const updatedPlace = await updateNearbyPlace(
        nearbyPlaceId,
        data
      )

      setPlaces((current) =>
        current
          .map((place) =>
            place.id === nearbyPlaceId ? updatedPlace : place
          )
          .sort((a, b) => a.name.localeCompare(b.name))
      )

      return updatedPlace
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to update nearby place."

      setError(message)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  // Delete nearby place
  const removePlace = async (nearbyPlaceId: number) => {
    try {
      setIsSubmitting(true)
      setError(null)

      await deleteNearbyPlace(nearbyPlaceId)

      setPlaces((current) =>
        current.filter((place) => place.id !== nearbyPlaceId)
      )
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to delete nearby place."

      setError(message)
      throw err
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    places,
    isLoading,
    isSubmitting,
    error,
    loadPlaces,
    createPlace,
    editPlace,
    removePlace,
  }
}