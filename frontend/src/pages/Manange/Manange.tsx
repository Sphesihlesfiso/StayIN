import PropertyListItem from "@/components/property/property-list-item"
import { api } from "../../lib/axios_instance"
import { useEffect, useState } from "react"
import type { PropertyResponse } from "../../types/property/property"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useNavigate, Link } from "react-router"
import { Pencil, Trash2 } from "lucide-react"
import { ShareProperty } from "@/components/property/share-property"
import { toast } from "react-hot-toast"
import { FiArrowLeft } from "react-icons/fi"
export default function ManageProperty() {
  const [properties, setProperties] = useState<PropertyResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const navigate = useNavigate()

  useEffect(() => {
    async function fetchProperties() {
      try {
        setLoading(true)
        setError(null)

        const res = await api.get("/properties/landlord")

        setProperties(res.data.data)
      } catch (error) {
        console.error("Error fetching properties:", error)
        setError("Failed to load properties.")
      } finally {
        setLoading(false)
      }
    }

    fetchProperties()
  }, [])

  const handlePropertyDelete = async (propertyId: number) => {
    try {
      await api.delete(`/properties/${propertyId}`)

      setProperties((prev) =>
        prev.filter((property) => property.id !== propertyId)
      )

      toast.success("Successfully deleted property")
    } catch (error) {
      console.error("Error deleting property:", error)
      toast.error("Failed to delete property")
    }
  }

  if (loading) {
    return <div className="container mx-auto p-8">Loading properties...</div>
  }

  if (error) {
    return <div className="container mx-auto p-8">{error}</div>
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to="/"
            className="mb-2 flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <FiArrowLeft />
            Back to home
          </Link>
          <h1 className="text-2xl font-bold">Manage your properties</h1>
          <p className="text-muted-foreground">
            View and manage your property listings.
          </p>
        </div>

        <Button
          onClick={() => navigate("/landlord/properties/create")}
          className="w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Upload Property
        </Button>
      </div>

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
            <PropertyListItem
              key={property.id}
              property={property}
              actions={
                <>
                  <Button
                    variant="outline"
                    onClick={() =>
                      navigate(`/landlord/properties/${property.id}`)
                    }
                  >
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </Button>

                  <Button
                    variant="destructive"
                    onClick={() => handlePropertyDelete(property.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>

                  <ShareProperty
                    propertyId={String(property.id)}
                    propertyTitle={property.title}
                    propertyAddress={`${property.address}, ${property.suburb}, ${property.town}`}
                    monthlyRent={Number(property.monthlyRent)}
                  />
                </>
              }
            />
          ))
        )}
      </div>
    </div>
  )
}
