import { useEffect, useState, type FormEvent } from "react"

import {
  PROPERTY_TYPES,
  GENDER_TYPES,
} from "../../../../shared/schema/property.schema"
import { provinces } from "@/assets/json-files"
import { useSearchPreferenceStore } from "@/store/useSearchPreferenceStore"

import type {
  SearchPreference,
  SearchPreferenceInput,
} from "@/types/property/search-preference"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface FormState {
  province: string
  town: string
  minPrice: string
  maxPrice: string
  nsfasAccredited: string
  parking: string
  propertyTypes: SearchPreferenceInput["propertyTypes"]
  genderPreferences: string
}

const initialForm: FormState = {
  province: "",
  town: "",
  minPrice: "",
  maxPrice: "",
  nsfasAccredited: "",
  parking: "",
  propertyTypes: [],
  genderPreferences: "",
}

const toNullableBoolean = (value: string): boolean | null => {
  if (value === "true") return true
  if (value === "false") return false
  return null
}

const createFormState = (preference: SearchPreference | null): FormState => {
  if (!preference) {
    return { ...initialForm }
  }

  return {
    province: preference.province ?? "",
    town: preference.town ?? "",
    minPrice: preference.minPrice?.toString() ?? "",
    maxPrice: preference.maxPrice?.toString() ?? "",
    nsfasAccredited:
      preference.nsfasAccredited === null
        ? ""
        : String(preference.nsfasAccredited),
    parking: preference.parking === null ? "" : String(preference.parking),
    propertyTypes: preference.propertyTypes ?? [],
    genderPreferences: preference.genderPreferences ?? "",
  }
}

export default function SearchPreferences() {
  const { preference, isLoading, fetchPreference } = useSearchPreferenceStore()

  const [error, setError] = useState("")

  useEffect(() => {
    fetchPreference().catch(() => {
      setError("Could not load your search preferences. Please try again.")
    })
  }, [fetchPreference])

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-5xl px-4 py-8">
        <p className="text-sm text-muted-foreground">
          Loading your preferences...
        </p>
      </div>
    )
  }

  return (
    <main className="container mx-auto max-w-5xl space-y-8 px-4 py-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Search preferences
        </h1>

        <p className="text-sm text-muted-foreground">
          Tell us what kind of accommodation you are looking for. We can use
          these preferences to notify you when matching properties are listed.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <SearchPreferencesForm
        key={preference?.id ?? "new"}
        preference={preference}
      />
    </main>
  )
}

interface SearchPreferencesFormProps {
  preference: SearchPreference | null
}

function SearchPreferencesForm({ preference }: SearchPreferencesFormProps) {
  const { isSaving, savePreference, removePreference } =
    useSearchPreferenceStore()

  const [form, setForm] = useState<FormState>(() => createFormState(preference))

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const updateField = <K extends keyof FormState>(
    field: K,
    value: FormState[K]
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const togglePropertyType = (
    propertyType: SearchPreferenceInput["propertyTypes"][number]
  ) => {
    setForm((current) => ({
      ...current,
      propertyTypes: current.propertyTypes.includes(propertyType)
        ? current.propertyTypes.filter((type) => type !== propertyType)
        : [...current.propertyTypes, propertyType],
    }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError("")
    setSuccess("")

    const minPrice = form.minPrice.trim() === "" ? null : Number(form.minPrice)

    const maxPrice = form.maxPrice.trim() === "" ? null : Number(form.maxPrice)

    if (
      (minPrice !== null && (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null && (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      setError("Please enter valid rent amounts.")
      return
    }

    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
      setError("Minimum rent cannot be greater than maximum rent.")
      return
    }

    const data: SearchPreferenceInput = {
      province: form.province.trim() || null,
      town: form.town.trim() || null,
      minPrice,
      maxPrice,
      nsfasAccredited: toNullableBoolean(form.nsfasAccredited),
      parking: toNullableBoolean(form.parking),
      propertyTypes: form.propertyTypes,
      genderPreferences:
        form.genderPreferences === ""
          ? null
          : (form.genderPreferences as SearchPreferenceInput["genderPreferences"]),
    }

    try {
      await savePreference(data)
      setSuccess("Your search preferences have been saved.")
    } catch {
      setError("Could not save your preferences. Please try again.")
    }
  }

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your search preferences?"
    )

    if (!confirmed) return

    setError("")
    setSuccess("")

    try {
      await removePreference()
      setSuccess("Your search preferences have been deleted.")
    } catch {
      setError("Could not delete your preferences. Please try again.")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-300"
        >
          {success}
        </div>
      )}

      {/* Preferred location */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Preferred location</CardTitle>
          <CardDescription>
            Choose where you would like to find accommodation.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="province" className="text-sm font-medium">
              Province
            </label>

            <Select
              value={form.province || "all"}
              onValueChange={(value) =>
                updateField(
                  "province",
                  value === null || value === "all" ? "" : value
                )
              }
            >
              <SelectTrigger id="province" className="w-full rounded-xl">
                <SelectValue placeholder="Select province" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All provinces</SelectItem>

                {provinces.map((province) => (
                  <SelectItem key={province} value={province}>
                    {province}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="town" className="text-sm font-medium">
              Town or city
            </label>

            <Input
              id="town"
              value={form.town}
              onChange={(event) => updateField("town", event.target.value)}
              placeholder="e.g. Stellenbosch"
              maxLength={100}
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {/* Monthly rent */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Monthly rent</CardTitle>
          <CardDescription>
            Set your preferred monthly rental range. Leave either field empty if
            you do not have a limit.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="minPrice" className="text-sm font-medium">
              Minimum rent (R)
            </label>

            <Input
              id="minPrice"
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              value={form.minPrice}
              onChange={(event) => updateField("minPrice", event.target.value)}
              placeholder="No minimum"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="maxPrice" className="text-sm font-medium">
              Maximum rent (R)
            </label>

            <Input
              id="maxPrice"
              type="number"
              min="0"
              max="1000000"
              step="0.01"
              value={form.maxPrice}
              onChange={(event) => updateField("maxPrice", event.target.value)}
              placeholder="No maximum"
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>

      {/* Property types */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Property type</CardTitle>
          <CardDescription>
            Select all the types of accommodation you would consider.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2">
            {PROPERTY_TYPES.map((propertyType) => {
              const selected = form.propertyTypes.includes(propertyType)

              return (
                <label
                  key={propertyType}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition-colors ${
                    selected
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => togglePropertyType(propertyType)}
                    className="size-4 accent-primary"
                  />

                  <span className="font-medium">
                    {propertyType.replaceAll("_", " ")}
                  </span>
                </label>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Accommodation requirements */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Accommodation requirements</CardTitle>
          <CardDescription>
            Specify any additional requirements for your accommodation.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="nsfasAccredited" className="text-sm font-medium">
              NSFAS accreditation
            </label>

            <Select
              value={form.nsfasAccredited || "any"}
              onValueChange={(value) =>
                updateField(
                  "nsfasAccredited",
                  value === null || value === "any" ? "" : value
                )
              }
            >
              <SelectTrigger id="nsfasAccredited" className="w-full rounded-xl">
                <SelectValue placeholder="Select preference" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="any">No preference</SelectItem>
                <SelectItem value="true">Yes</SelectItem>
                <SelectItem value="false">No</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label htmlFor="parking" className="text-sm font-medium">
              Parking
            </label>

            <Select
              value={form.parking || "any"}
              onValueChange={(value) =>
                updateField(
                  "parking",
                  value === null || value === "any" ? "" : value
                )
              }
            >
              <SelectTrigger id="parking" className="w-full rounded-xl">
                <SelectValue placeholder="Select preference" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="any">No preference</SelectItem>
                <SelectItem value="true">Parking required</SelectItem>
                <SelectItem value="false">Parking not required</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tenant gender */}
      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle>Your gender</CardTitle>
          <CardDescription>
            This helps us check whether you are eligible for properties with
            gender restrictions. It is not a roommate gender preference.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-2">
            <label htmlFor="genderPreferences" className="text-sm font-medium">
              Gender
            </label>

            <Select
              value={form.genderPreferences || "unspecified"}
              onValueChange={(value) =>
                updateField(
                  "genderPreferences",
                  value === null || value === "any" ? "" : value
                )
              }
            >
              <SelectTrigger
                id="genderPreferences"
                className="w-full rounded-xl sm:max-w-md"
              >
                <SelectValue placeholder="Select your gender" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="unspecified">
                  Prefer not to specify
                </SelectItem>

                {GENDER_TYPES.filter((gender) => gender !== "Mixed").map(
                  (gender) => (
                    <SelectItem key={gender} value={gender}>
                      {gender.replaceAll("_", " ")}
                    </SelectItem>
                  )
                )}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:justify-between">
        {preference && (
          <Button
            type="button"
            variant="outline"
            onClick={handleDelete}
            disabled={isSaving}
            className="w-full rounded-xl border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
          >
            Delete preferences
          </Button>
        )}

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-xl sm:ml-auto sm:w-auto"
        >
          {isSaving ? "Saving..." : "Save preferences"}
        </Button>
      </div>
    </form>
  )
}
