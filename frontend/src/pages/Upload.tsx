"use client"

import PropertyForm from "@/components/property/property-form"
import {
  type PropertyFormValues,
  type PropertyImageUpload,
} from "../types/property/property"
import { api } from "../lib/axios_instance"
import axios from "axios"

export default function Upload() {
  async function handleCreate(
    data: PropertyFormValues,
    images: PropertyImageUpload[],
    _removedImages: string[]
  ) {
    const formData = new FormData()

    formData.append("data", JSON.stringify(data))

    // Append the actual files
    images.forEach((image) => {
      formData.append("images", image.file)
    })

    // Append captions in the same order as the files
    formData.append(
      "imageCaptions",
      JSON.stringify(images.map((image) => image.caption))
    )

    try {
      const res = await api.post("/properties", formData)

      console.log("Property created:", res.data)
      return res.data.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error("Backend response:", error.response?.data)
      }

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
