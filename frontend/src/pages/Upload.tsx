"use client"

import PropertyForm from "@/components/property/property-form"
import { type PropertyFormValues } from "../types/property/property"
import { api } from "../lib/axios_instance"

export default function Upload() {
  async function handleCreate(
    data: PropertyFormValues,
    images: File[],
    removedImages: string[]
  ) {
    console.log("Creating property:", data)
    console.log("Images:", images)

    const formData = new FormData()

    // Property information
    formData.append("data", JSON.stringify(data))

    // Property images
    images.forEach((image) => {
      formData.append("images", image)
    })

    try {
      const res = await api.post("/properties", formData)

      console.log("Property created:", res.data)

      return res.data.data
    } catch (error) {
      console.error("Property creation failed:", error)
      throw error
    }
  }

  return (
    <main className="container mx-auto px-4">
      <PropertyForm mode="create" onSave={handleCreate} />
    </main>
  )
}
