"use client"

import PropertyForm from "@/components/property/property-form"
import {
  type PropertyFormValues,
  type PropertyImageUpload,
} from "../types/property/property"
import { api } from "../lib/axios_instance"

import { toast } from "react-hot-toast"
import { useNavigate } from "react-router"

export default function Upload() {
  const navigate = useNavigate()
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

      return res.data.data
    } catch (error) {
      toast.error("Failed to upload property!")
      console.error("Property creation failed:", error)
      throw error
    } finally {
      toast.success("Successfully uploaded property!")
      navigate("/manage/properties")
    }
  }

  return (
    <main className="container mx-auto px-4">
      <PropertyForm mode="create" onSave={handleCreate} />
    </main>
  )
}
