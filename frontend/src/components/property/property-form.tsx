"use client"

import { useState, useEffect, useRef } from "react"
import { Controller, useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
// import { z } from "zod"
import { Plus, Trash2 } from "lucide-react"

import {
  Upload,
  X,
  ImagePlus,
  MapPin,
  Home,
  Banknote,
  Wifi,
  ShieldCheck,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { provinces, ruleOptions, amenityOptions } from "../../assets/json-files"
import { NEARBY_PLACE_TYPES } from "../../../../shared/schema/nearbyPlace.schema"

import {
  type PropertyFormValues,
  type PropertyImageUpload,
} from "../../types/property/property"
import {
  createPropertySchema,
  PROPERTY_TYPES,
  GENDER_TYPES,
  propertyFormSchema,
} from "../../../../shared/schema/property.schema"

// -----------------------------
// VALIDATION
// -----------------------------

const MAX_IMAGES = 5
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]

interface ExistingPropertyImage {
  id: number
  url: string
  publicId: string
  caption: string
}
interface PropertyFormProps {
  initialData?: Partial<PropertyFormValues>
  existingImages?: ExistingPropertyImage[]
  mode: "create" | "edit"
  onSave: (
    data: PropertyFormValues,
    images: PropertyImageUpload[],
    removedImages: string[],
    updatedImageCaptions: {
      publicId: string
      caption: string
    }[]
  ) => Promise<void>
}

// -----------------------------
// OPTIONS
// -----------------------------

const defaultFormValues: PropertyFormValues = {
  title: "",
  description: "",
  propertyType: undefined as unknown as PropertyFormValues["propertyType"],
  province: "",
  town: "",
  suburb: "",
  address: "",
  bedrooms: 1,
  bathrooms: 1,
  availableRooms: 1,
  monthlyRent: 0,
  deposit: 0,
  utilitiesIncluded: false,
  genderPreferences: "Mixed", // must match an entry in GENDER_TYPES
  studentFriendly: true,
  nsfasAccredited: false,
  amenities: [],
  rules: [],
  nearbyPlaces: [],
  parking: false,
  furnished: false,
  availableFrom: "",
}

// -----------------------------
// COMPONENT
// -----------------------------

export default function PropertyForm({
  initialData,
  existingImages = [],
  mode,

  onSave,
}: PropertyFormProps) {
  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertyFormSchema) as never,
    defaultValues: {
      ...defaultFormValues,
      ...initialData,
    },
  })
  const {
    fields: nearbyPlaceFields,
    append: appendNearbyPlace,
    remove: removeNearbyPlace,
  } = useFieldArray({
    control: form.control,
    name: "nearbyPlaces",
  })
  const [existingImageCaptionEdits, setExistingImageCaptionEdits] = useState<
    Record<string, string>
  >({})
  const [newImages, setNewImages] = useState<
    (PropertyImageUpload & { preview: string })[]
  >([])
  const [removedImages, setRemovedImages] = useState<string[]>([])
  const previewsRef = useRef<string[]>([])

  useEffect(() => {
    if (initialData) {
      form.reset({
        ...defaultFormValues,
        ...initialData,
      })
    }
  }, [initialData, form])

  // -----------------------------
  // IMAGE HANDLING
  // -----------------------------

  const activeExistingImages = existingImages.filter(
    (image) => !removedImages.includes(image.publicId)
  )

  const totalImageCount = activeExistingImages.length + newImages.length

  function handleImageUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || [])
    const remaining = Math.max(0, MAX_IMAGES - totalImageCount)

    const validFiles = files
      .filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type))
      .slice(0, remaining)

    const newItems = validFiles.map((file) => ({
      file,
      caption: "",
      preview: URL.createObjectURL(file),
    }))

    setNewImages((prev) => [...prev, ...newItems])

    event.target.value = ""
  }

  useEffect(() => {
    previewsRef.current = newImages.map((image) => image.preview)
  }, [newImages])

  useEffect(() => {
    return () => {
      previewsRef.current.forEach(URL.revokeObjectURL)
    }
  }, [])
  function updateExistingImageCaption(publicId: string, caption: string) {
    setExistingImageCaptionEdits((prev) => ({
      ...prev,
      [publicId]: caption,
    }))
  }
  function removeNewImage(index: number) {
    setNewImages((prev) => {
      const image = prev[index]

      if (image) {
        URL.revokeObjectURL(image.preview)
      }

      return prev.filter((_, i) => i !== index)
    })
  }

  function handleResetForm() {
    newImages.forEach((image) => URL.revokeObjectURL(image.preview))

    setNewImages([])
    setRemovedImages([])
    setExistingImageCaptionEdits({})

    form.reset({
      ...defaultFormValues,
      ...initialData,
    })
  }

  // -----------------------------
  // SUBMISSION
  // -----------------------------
  // -----------------------------
  // SUBMISSION
  // -----------------------------

  function updateImageCaption(index: number, caption: string) {
    setNewImages((prev) =>
      prev.map((image, i) => (i === index ? { ...image, caption } : image))
    )
  }

  async function handleSubmit(data: PropertyFormValues) {
    if (newImages.some((image) => !image.caption.trim())) {
      alert("Please provide a caption for every uploaded image.")
      return
    }

    const imagesToSave: PropertyImageUpload[] = newImages.map(
      ({ file, caption }) => ({
        file,
        caption: caption.trim(),
      })
    )

    const captionsToUpdate = activeExistingImages
      .filter((image) => {
        const editedCaption = existingImageCaptionEdits[image.publicId]

        return (
          editedCaption !== undefined && editedCaption.trim() !== image.caption
        )
      })
      .map((image) => ({
        publicId: image.publicId,
        caption: existingImageCaptionEdits[image.publicId].trim(),
      }))

    if (captionsToUpdate.some((image) => !image.caption)) {
      alert("Existing images must have captions.")
      return
    }

    await onSave(data, imagesToSave, removedImages, captionsToUpdate)

    console.log("Property form submitted successfully")
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 py-8">
      {/* HEADER */}

      <div className="space-y-2">
        <Badge variant="secondary">Landlord dashboard</Badge>

        <h1 className="text-3xl font-bold tracking-tight">
          {mode === "edit" ? "Edit property listing" : "List your property"}
        </h1>

        <p className="text-muted-foreground">
          {mode === "edit"
            ? "Update your accommodation details, pricing, or photos."
            : "Provide details about your accommodation to help tenants find their next home."}
        </p>
      </div>

      <form
        className="space-y-8"
        onSubmit={form.handleSubmit(handleSubmit, (errors) =>
          console.error("Validation errors:", errors)
        )}
      >
        {/* BASIC INFORMATION */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Home className="h-5 w-5" />
              <CardTitle>Basic information</CardTitle>
            </div>

            <CardDescription>
              Tell prospective tenants about your property.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="gap-5">
              <Controller
                control={form.control}
                name="title"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="title">Property title</FieldLabel>

                    <Input
                      id="title"
                      placeholder="e.g. Modern 2 Bedroom House in Stellenbosch"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />

                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="description"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="description">Description</FieldLabel>

                    <Textarea
                      id="description"
                      placeholder="Describe your property, rooms, surroundings and what makes it special..."
                      className="min-h-32 resize-none"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />

                    <FieldDescription>Minimum 30 characters.</FieldDescription>

                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="propertyType"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Property type</FieldLabel>

                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select property type" />
                      </SelectTrigger>

                      <SelectContent>
                        {PROPERTY_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type.replaceAll("_", " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />
            </FieldGroup>
          </CardContent>
        </Card>

        {/* LOCATION */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <CardTitle>Location</CardTitle>
            </div>

            <CardDescription>Where is your property located?</CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="grid gap-5 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="province"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Province</FieldLabel>

                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger aria-invalid={fieldState.invalid}>
                        <SelectValue placeholder="Select province" />
                      </SelectTrigger>

                      <SelectContent>
                        {provinces.map((province) => (
                          <SelectItem key={province} value={province}>
                            {province}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <FieldError errors={[fieldState.error]} />
                  </Field>
                )}
              />

              {(
                [
                  ["town", "Town", "e.g. Stellenbosch"],
                  ["suburb", "Suburb", "e.g. Idas Valley"],
                  ["address", "Street address", "Street and house number"],
                ] as const
              ).map(([name, label, placeholder]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={name}>{label}</FieldLabel>

                      <Input
                        id={name}
                        placeholder={placeholder}
                        {...field}
                        aria-invalid={fieldState.invalid}
                      />

                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              ))}
            </FieldGroup>
          </CardContent>
        </Card>

        {/* NEARBY PLACES */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              <CardTitle>Nearby places</CardTitle>
            </div>

            <CardDescription>
              Help prospective tenants discover important places around your
              accommodation.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {nearbyPlaceFields.map((place, index) => (
              <div key={place.id} className="space-y-4 rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">Nearby place {index + 1}</p>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeNearbyPlace(index)}
                    aria-label={`Remove nearby place ${index + 1}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <FieldGroup className="grid gap-4 sm:grid-cols-2">
                  {/* Place name */}
                  <Controller
                    control={form.control}
                    name={`nearbyPlaces.${index}.name`}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Place name</FieldLabel>

                        <Input
                          {...field}
                          placeholder="e.g. Stellenbosch University"
                          aria-invalid={fieldState.invalid}
                        />

                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    )}
                  />

                  {/* Category */}
                  <Controller
                    control={form.control}
                    name={`nearbyPlaces.${index}.type`}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Category</FieldLabel>

                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger aria-invalid={fieldState.invalid}>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>

                          <SelectContent>
                            {NEARBY_PLACE_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type.replaceAll("_", " ")}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    )}
                  />

                  {/* Distance */}
                  <Controller
                    control={form.control}
                    name={`nearbyPlaces.${index}.distance`}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel>Distance (km)</FieldLabel>

                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="e.g. 1.5"
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const value = event.target.value

                            field.onChange(value === "" ? null : Number(value))
                          }}
                          aria-invalid={fieldState.invalid}
                        />

                        <FieldDescription>
                          Leave blank if you don't know the distance.
                        </FieldDescription>

                        <FieldError errors={[fieldState.error]} />
                      </Field>
                    )}
                  />
                </FieldGroup>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() =>
                appendNearbyPlace({
                  name: "",
                  type: "OTHER",
                  distance: null,
                })
              }
            >
              <Plus className="mr-2 h-4 w-4" />
              Add nearby place
            </Button>
          </CardContent>
        </Card>

        {/* PROPERTY DETAILS */}

        <Card>
          <CardHeader>
            <CardTitle>Property details</CardTitle>

            <CardDescription>
              Provide information about the accommodation.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <FieldGroup className="grid gap-5 sm:grid-cols-3">
              {(
                [
                  ["bedrooms", "Bedrooms"],
                  ["bathrooms", "Bathrooms"],
                  ["availableRooms", "Available rooms"],
                ] as const
              ).map(([name, label]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={name}>{label}</FieldLabel>

                      <Input
                        id={name}
                        type="number"
                        min={1}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(e) => {
                          const val = e.target.value
                          field.onChange(val === "" ? "" : Number(val))
                        }}
                        aria-invalid={fieldState.invalid}
                      />

                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              ))}
            </FieldGroup>

            <Separator />

            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  ["furnished", "Furnished", "Is the property furnished?"],
                  ["parking", "Parking available", "Is parking available?"],
                ] as const
              ).map(([name, label, description]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field }) => (
                    <Field
                      orientation="horizontal"
                      className="rounded-lg border p-4"
                    >
                      <FieldContent>
                        <FieldLabel>{label}</FieldLabel>
                        <FieldDescription>{description}</FieldDescription>
                      </FieldContent>

                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </Field>
                  )}
                />
              ))}
            </FieldGroup>
          </CardContent>
        </Card>

        {/* PRICING */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Banknote className="h-5 w-5" />
              <CardTitle>Pricing</CardTitle>
            </div>

            <CardDescription>
              Set your rental price and deposit.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <FieldGroup className="grid gap-5 sm:grid-cols-2">
              {(
                [
                  ["monthlyRent", "Monthly rent (R)"],
                  ["deposit", "Deposit (R)"],
                ] as const
              ).map(([name, label]) => (
                <Controller
                  key={name}
                  control={form.control}
                  name={name}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={name}>{label}</FieldLabel>

                      <Input
                        id={name}
                        type="number"
                        min={0}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        value={Number.isNaN(field.value) ? "" : field.value}
                        onChange={(e) => {
                          const val = e.target.value
                          field.onChange(val === "" ? "" : Number(val))
                        }}
                        aria-invalid={fieldState.invalid}
                      />

                      <FieldError errors={[fieldState.error]} />
                    </Field>
                  )}
                />
              ))}
            </FieldGroup>

            <Controller
              control={form.control}
              name="utilitiesIncluded"
              render={({ field }) => (
                <Field
                  orientation="horizontal"
                  className="rounded-lg border p-4"
                >
                  <FieldContent>
                    <FieldLabel>Utilities included</FieldLabel>

                    <FieldDescription>
                      Are electricity and water included in the rent?
                    </FieldDescription>
                  </FieldContent>

                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </Field>
              )}
            />
          </CardContent>
        </Card>

        {/* ACCOMMODATION PREFERENCES */}

        <Card>
          <CardHeader>
            <CardTitle>Accommodation preferences</CardTitle>

            <CardDescription>
              Specify who your accommodation is suitable for.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <Controller
              control={form.control}
              name="genderPreferences"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Gender preference</FieldLabel>

                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-invalid={fieldState.invalid}>
                      <SelectValue placeholder="Select preference" />
                    </SelectTrigger>

                    <SelectContent>
                      {GENDER_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type.replaceAll("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            {(
              [
                [
                  "studentFriendly",
                  "Student friendly",
                  "Is this accommodation suitable for students?",
                ],
                [
                  "nsfasAccredited",
                  "NSFAS accommodation",
                  "Is this property approved for NSFAS-funded students?",
                ],
              ] as const
            ).map(([name, label, description]) => (
              <Controller
                key={name}
                control={form.control}
                name={name}
                render={({ field }) => (
                  <Field
                    orientation="horizontal"
                    className="rounded-lg border p-4"
                  >
                    <FieldContent>
                      <FieldLabel>{label}</FieldLabel>
                      <FieldDescription>{description}</FieldDescription>
                    </FieldContent>

                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </Field>
                )}
              />
            ))}
          </CardContent>
        </Card>

        {/* AMENITIES */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Wifi className="h-5 w-5" />
              <CardTitle>Amenities</CardTitle>
            </div>

            <CardDescription>
              Select all facilities available at the property.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {amenityOptions.map((amenity) => {
                const id = `amenity-${amenity}`

                return (
                  <Controller
                    key={amenity}
                    control={form.control}
                    name="amenities"
                    render={({ field }) => {
                      const selected = field.value ?? []

                      return (
                        <Field orientation="horizontal" className="gap-2">
                          <Checkbox
                            id={id}
                            checked={selected.includes(amenity)}
                            onCheckedChange={(checked) => {
                              const isChecked = checked === true
                              field.onChange(
                                isChecked
                                  ? [...selected, amenity]
                                  : selected.filter(
                                      (value: string) => value !== amenity
                                    )
                              )
                            }}
                          />
                          <FieldLabel htmlFor={id} className="font-normal">
                            {amenity}
                          </FieldLabel>
                        </Field>
                      )
                    }}
                  />
                )
              })}
            </FieldGroup>
          </CardContent>
        </Card>

        {/* HOUSE RULES */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" />
              <CardTitle>House rules</CardTitle>
            </div>

            <CardDescription>
              Select the rules tenants are expected to follow.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <FieldGroup className="grid grid-cols-2 gap-4">
              {ruleOptions.map((rule) => {
                const id = `rule-${rule}`

                return (
                  <Controller
                    key={rule}
                    control={form.control}
                    name="rules"
                    render={({ field }) => {
                      const selected = field.value ?? []

                      return (
                        <Field orientation="horizontal" className="gap-2">
                          <Checkbox
                            id={id}
                            checked={selected.includes(rule)}
                            onCheckedChange={(checked) => {
                              const isChecked = checked === true
                              field.onChange(
                                isChecked
                                  ? [...selected, rule]
                                  : selected.filter(
                                      (value: string) => value !== rule
                                    )
                              )
                            }}
                          />

                          <FieldLabel htmlFor={id} className="font-normal">
                            {rule}
                          </FieldLabel>
                        </Field>
                      )
                    }}
                  />
                )
              })}
            </FieldGroup>
          </CardContent>
        </Card>

        {/* AVAILABILITY */}

        <Card>
          <CardHeader>
            <CardTitle>Availability</CardTitle>

            <CardDescription>When can tenants move in?</CardDescription>
          </CardHeader>

          <CardContent>
            <Controller
              control={form.control}
              name="availableFrom"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="availableFrom">
                    Available from
                  </FieldLabel>

                  <Input
                    id="availableFrom"
                    type="date"
                    {...field}
                    aria-invalid={fieldState.invalid}
                  />

                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
          </CardContent>
        </Card>

        {/* PROPERTY IMAGES */}

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5" />
              <CardTitle>Property images</CardTitle>
            </div>

            <CardDescription>
              Upload up to {MAX_IMAGES} images of your accommodation. JPG, PNG
              and WEBP supported.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <label
              htmlFor="property-images"
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 text-center transition hover:bg-muted/50"
            >
              <Upload className="mb-3 h-8 w-8 text-muted-foreground" />

              <p className="font-medium">Click to upload images</p>

              <p className="mt-1 text-sm text-muted-foreground">
                Add photos of bedrooms, bathrooms and shared spaces.
              </p>

              <Input
                id="property-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
            </label>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {activeExistingImages.map((image, index) => (
                <div key={image.id} className="space-y-3 rounded-xl border p-3">
                  <div className="relative aspect-square overflow-hidden rounded-lg">
                    <img
                      src={image.url}
                      alt={
                        existingImageCaptionEdits[image.publicId] ??
                        image.caption ??
                        "Property image"
                      }
                      className="h-full w-full object-cover"
                    />

                    {index === 0 && (
                      <Badge className="absolute top-2 left-2">
                        Main image
                      </Badge>
                    )}

                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8"
                      onClick={() => {
                        setRemovedImages((prev) => {
                          if (prev.includes(image.publicId)) return prev
                          return [...prev, image.publicId]
                        })
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium">Image caption</label>

                    <Input
                      value={
                        existingImageCaptionEdits[image.publicId] ??
                        image.caption
                      }
                      onChange={(e) =>
                        updateExistingImageCaption(
                          image.publicId,
                          e.target.value
                        )
                      }
                      placeholder="Enter image caption"
                    />
                  </div>
                </div>
              ))}
              {newImages.map((image, index) => (
                <div
                  key={image.preview}
                  className="space-y-3 rounded-xl border p-3"
                >
                  <div className="relative aspect-square overflow-hidden rounded-lg">
                    <img
                      src={image.preview}
                      alt={image.caption || "Property image"}
                      className="h-full w-full object-cover"
                    />

                    {index === 0 && activeExistingImages.length === 0 && (
                      <Badge className="absolute top-2 left-2">
                        Main image
                      </Badge>
                    )}

                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2 h-8 w-8"
                      onClick={() => removeNewImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-sm font-medium">Image caption</label>

                    <Input
                      placeholder="e.g. Main bedroom, Kitchen, Bathroom..."
                      value={image.caption}
                      onChange={(event) =>
                        updateImageCaption(index, event.target.value)
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              {totalImageCount}/{MAX_IMAGES} images selected ({newImages.length}{" "}
              new).
            </p>
          </CardContent>
        </Card>

        {/* SUBMIT */}

        <div className="flex flex-col-reverse justify-between gap-4 sm:flex-row sm:items-center">
          <Button type="button" variant="outline" onClick={handleResetForm}>
            Reset form
          </Button>
          {form.formState.isSubmitting}
          <Button
            type="submit"
            size="lg"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting
              ? "Saving..."
              : mode === "edit"
                ? "Save changes"
                : "Publish property"}
          </Button>
        </div>
      </form>
    </div>
  )
}
