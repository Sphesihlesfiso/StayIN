import MorphSlider from "@/components/MorphSlider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { getAmenityIcon, getRuleIcon } from "@/lib/property-icons"
import { BsWhatsapp } from "react-icons/bs"
import { nearbyPlaces } from "../assets/json-files"
import { useState, useEffect } from "react"
import {
  createPropertySchema,
  propertyImageSchema,
} from "../../../shared/schema/property.schema"
import type { z } from "zod"
import { api } from "@/lib/axios_instance"
import { useParams } from "react-router"
import { ShieldCheck, Sparkles } from "lucide-react"
type propertyInput = z.infer<typeof createPropertySchema>
type imageInput = z.infer<typeof propertyImageSchema>
export default function Property() {
  const [loading, setLoading] = useState(false)
  const [property, setProperty] = useState<propertyInput>(null)
  const [images, setImages] = useState<imageInput[]>([])
  const { id } = useParams()

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true)
        const res = await api.get(`properties/${id}`)
        setProperty(res.data.data)
        setImages(res.data.data?.images)
        console.log(`This is the data res`, res)
      } catch (error) {
        console.error("Failed to fetch property ", error)
      } finally {
        setLoading(false)
      }
    }
    fetchProperty()
  }, [id])
  if (loading) {
    return <div className="p-8">Loading property...</div>
  }

  if (!property) {
    return <div className="p-8">Property not found.</div>
  }
  const formatPropertyType = (type: string) => type.replaceAll("_", " ")

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-ZA", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Main layout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-8">
            {/* Property images */}
            <section>
              <div className="h-[280px] overflow-hidden rounded-xl sm:h-[400px] lg:h-[500px]">
                <MorphSlider
                  items={images}
                  transition="melt"
                  intensity={0.55}
                  aberration={0.35}
                  drift={0.4}
                  autoplay={false}
                  overlayColor="#05060a"
                  duration={1.1}
                  ease="power2.inOut"
                  scale={2.4}
                  autoplayDelay={4}
                  loop
                  radius={16}
                  showCaptions
                  showControls
                  showIndicators
                />
              </div>

              {/* Property heading */}
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {formatPropertyType(property.propertyType)}
                  </Badge>

                  <Badge variant="outline">
                    Available from {formatDate(property.availableFrom)}
                  </Badge>

                  {property.nsfasAccredited && (
                    <Badge variant="outline">NSFAS Accredited</Badge>
                  )}

                  {property.studentFriendly && (
                    <Badge variant="outline">Student Friendly</Badge>
                  )}
                </div>

                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  {property.title}
                </h1>

                <p className="text-sm text-muted-foreground">
                  {property.address}, {property.suburb}, {property.town},{" "}
                  {property.province}
                </p>
              </div>
            </section>

            {/* Property details */}
            <Card>
              <CardHeader>
                <CardTitle>Property details</CardTitle>
                <CardDescription>
                  Information about this accommodation.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Bedrooms</p>
                    <p className="text-lg font-semibold">{property.bedrooms}</p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Bathrooms</p>
                    <p className="text-lg font-semibold">
                      {property.bathrooms}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">
                      Available rooms
                    </p>
                    <p className="text-lg font-semibold">
                      {property.availableRooms}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Furnished</p>
                    <p className="text-lg font-semibold">
                      {property.furnished ? "Yes" : "No"}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Parking</p>
                    <p className="text-lg font-semibold">
                      {property.parking ? "Available" : "Unavailable"}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm text-muted-foreground">Utilities</p>
                    <p className="text-lg font-semibold">
                      {property.utilitiesIncluded ? "Included" : "Excluded"}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="mb-2 text-sm text-muted-foreground">
                    Gender preference
                  </p>

                  <Badge variant="outline">
                    {property.genderPreferences.replaceAll("_", " ")}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* About */}
            <Card>
              <CardHeader>
                <CardTitle>About this property</CardTitle>
                <CardDescription>
                  Get to know more about this accommodation.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <p className="text-sm leading-7 whitespace-pre-wrap text-muted-foreground">
                  {property.description}
                </p>
              </CardContent>
            </Card>

            {/* Rules */}
            {/* House rules */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  House rules
                </CardTitle>

                <CardDescription>
                  Important guidelines to understand before moving in.
                </CardDescription>
              </CardHeader>

              <CardContent>
                {property.rules.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {property.rules.map((rule: string, index: number) => {
                      const Icon = getRuleIcon(rule)

                      return (
                        <div
                          key={`${rule}-${index}`}
                          className="flex items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <Icon className="h-5 w-5 text-muted-foreground" />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-medium capitalize">
                              {rule.replaceAll("_", " ")}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                              Property guideline
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl bg-muted/50 p-6 text-center">
                    <ShieldCheck className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

                    <p className="text-sm text-muted-foreground">
                      No house rules specified.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Amenities */}
            {/* Amenities */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Amenities
                </CardTitle>

                <CardDescription>
                  Facilities and features available at this property.
                </CardDescription>
              </CardHeader>

              <CardContent>
                {property.amenities.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {property.amenities.map(
                      (amenity: string, index: number) => {
                        const Icon = getAmenityIcon(amenity)

                        return (
                          <div
                            key={`${amenity}-${index}`}
                            className="flex items-center gap-3 rounded-xl border p-4 transition-all hover:border-primary/40 hover:bg-muted/50"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                              <Icon className="h-5 w-5 text-primary" />
                            </div>

                            <span className="text-sm font-medium capitalize">
                              {amenity.replaceAll("_", " ")}
                            </span>
                          </div>
                        )
                      }
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-muted/50 p-6 text-center">
                    <Sparkles className="mx-auto mb-2 h-7 w-7 text-muted-foreground" />

                    <p className="text-sm text-muted-foreground">
                      No amenities specified.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Nearby places */}
            <Card>
              <CardHeader>
                <CardTitle>Nearby places</CardTitle>
                <CardDescription>
                  Explore places around this property.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  {nearbyPlaces.map((place) => (
                    <div
                      key={place}
                      className="flex items-center justify-between border-b pb-3 last:border-0"
                    >
                      <span className="text-sm font-medium">{place}</span>

                      <span className="text-sm text-muted-foreground">
                        Nearby
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* RIGHT COLUMN: PRICING */}
          <aside className="relative lg:sticky lg:top-24">
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Pricing breakdown</CardTitle>
                <CardDescription>
                  Understand the costs before requesting a viewing.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5">
                {/* Pricing */}
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Monthly rent</span>

                    <span className="font-semibold">
                      R {property.monthlyRent.toLocaleString("en-ZA")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Deposit</span>

                    <span className="font-semibold">
                      R {property.deposit.toLocaleString("en-ZA")}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Utilities</span>

                    <span className="font-semibold">
                      {property.utilitiesIncluded
                        ? "Included in rent"
                        : "Not included"}
                    </span>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Monthly rent</span>

                    <span className="text-lg font-bold">
                      R {property.monthlyRent.toLocaleString("en-ZA")}
                    </span>
                  </div>
                </div>

                {/* Property information */}
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-sm font-medium">
                    Interested in this property?
                  </p>

                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Send a request to the landlord to arrange a viewing and find
                    out more about the accommodation.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="flex flex-col gap-3">
                <Button className="w-full">Request a viewing</Button>

                <Button variant="outline" className="w-full">
                  Contact landlord <BsWhatsapp />
                </Button>

                <p className="text-center text-xs text-muted-foreground">
                  No payment is required to request a viewing.
                </p>
              </CardFooter>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  )
}
