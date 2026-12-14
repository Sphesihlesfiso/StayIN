import PropertyActions from "@/components/manange/propertyActions"
import { api } from "../lib/axios_instance"
import { useEffect, useState } from "react"
import { type PropertyFormValues } from "../types/property/property"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useNavigate } from "react-router"

type Property = PropertyFormValues & {
  id: string
}

export default function ManageProperty() {
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    async function fetchProperties() {
      try {
        setLoading(true)
        setError(null)

        const res = await api.get("properties/landlord")

        setProperties(res.data.data)
        console.log("properties", res.data.data)
      } catch (error) {
        console.error("Error fetching properties:", error)
        setError("Failed to load properties.")
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const handlePropertyDelete = (propertyId: string) => {
    setProperties((prevProperties) =>
      prevProperties.filter((property) => property.id !== propertyId)
    )
  }

  if (loading) {
    return <div className="container mx-auto p-8">Loading properties...</div>
  }

  if (error) {
    return <div className="container mx-auto p-8">{error}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Manage your properties</h1>

          <p className="text-muted-foreground">
            View and manage your property listings.
          </p>
        </div>

        {properties.length > 0 ? (
          <Button
            onClick={() => navigate("/landlord/properties/create")}
            className="w-full sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            Upload Property
          </Button>
        ) : (
          ""
        )}
      </div>

      {/* Property listings */}
      <div className="flex flex-col gap-4">
        {properties.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-10 text-center">
            <h2 className="text-lg font-semibold">No properties listed yet</h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Start by uploading your first property.
            </p>

            <Button
              className="mt-4"
              onClick={() => navigate("/landlord/properties/create")}
            >
              <Plus className="mr-2 h-4 w-4" />
              Upload your first property
            </Button>
          </div>
        ) : (
          properties.map((property) => (
            <PropertyActions
              key={property.id}
              property={property}
              onDelete={handlePropertyDelete}
            />
          ))
        )}
      </div>
    </div>
  )
}
