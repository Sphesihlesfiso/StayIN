import { CardImage } from "../components/property/property-card"
import { PropertyPaging } from "../components/paging"
import { api } from "@/lib/axios_instance"
import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"
import { type PropertyResponse } from "../types/property/property"

interface PaginationData {
  currentPage: number
  totalPages: number
  totalProperties: number
  limit: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export const iframeHeight = "800px"
export const description = "A responsive property listing page."

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [loading, setLoading] = useState(true)
  const [properties, setProperties] = useState<PropertyResponse[]>([])
  const [pagination, setPagination] = useState<PaginationData | null>(null)

  const queryString = searchParams.toString()

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true)

        const params = Object.fromEntries(
          new URLSearchParams(queryString).entries()
        )

        const res = await api.get("/properties", { params })

        setProperties(res.data.data.properties)
        setPagination(res.data.data.pagination)
      } catch (error) {
        console.error("Error fetching properties:", error)
        setProperties([])
        setPagination(null)
      } finally {
        setLoading(false)
      }
    }

    fetchAll()
  }, [queryString])

  function handlePageChange(page: number) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      next.set("page", String(page))
      return next
    })

    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        {pagination && !loading && (
          <p className="text-sm text-muted-foreground">
            {pagination.totalProperties} properties found
          </p>
        )}

        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            <p>Loading properties...</p>
          ) : properties.length > 0 ? (
            properties.map((property) => (
              <CardImage key={property.id} input={property} />
            ))
          ) : (
            <p>No properties found. Try changing your search filters.</p>
          )}
        </section>

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-auto flex justify-center py-6">
            <PropertyPaging
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </main>
    </div>
  )
}
