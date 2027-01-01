import { useEffect, useState, type FormEvent } from "react"

import {
  PROPERTY_TYPES,
  GENDER_TYPES,
} from "../../../../shared/schema/property.schema"

import { useSearchPreferenceStore } from "@/store/useSearchPreferenceStore"

import type {
  SearchPreference,
  SearchPreferenceInput,
} from "@/types/property/search-preference"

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
      <div className="mx-auto max-w-3xl p-6">
        <p className="text-muted-foreground">Loading your preferences...</p>
      </div>
    )
  }

  return (
    <>
      {error && (
        <div
          role="alert"
          className="mx-auto max-w-3xl px-4 pt-4 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <SearchPreferencesForm
        key={preference?.id ?? "new"}
        preference={preference}
      />
    </>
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
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold">Search preferences</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Tell us what kind of accommodation you are looking for. We can use
          these preferences to notify you when matching properties are listed.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md bg-destructive/10 p-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-md bg-green-100 p-3 text-sm text-green-800"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 rounded-xl border p-6">
        {/* Preferred location */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Preferred location</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="province" className="text-sm font-medium">
                Province
              </label>

              <input
                id="province"
                value={form.province}
                onChange={(event) =>
                  updateField("province", event.target.value)
                }
                placeholder="e.g. Western Cape"
                maxLength={100}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="town" className="text-sm font-medium">
                Town or city
              </label>

              <input
                id="town"
                value={form.town}
                onChange={(event) => updateField("town", event.target.value)}
                placeholder="e.g. Stellenbosch"
                maxLength={100}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Monthly rent */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Monthly rent</h2>

          <p className="text-sm text-muted-foreground">
            Leave either field empty if you do not have a limit.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="minPrice" className="text-sm font-medium">
                Minimum rent (R)
              </label>

              <input
                id="minPrice"
                type="number"
                min="0"
                max="1000000"
                step="0.01"
                value={form.minPrice}
                onChange={(event) =>
                  updateField("minPrice", event.target.value)
                }
                placeholder="No minimum"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="maxPrice" className="text-sm font-medium">
                Maximum rent (R)
              </label>

              <input
                id="maxPrice"
                type="number"
                min="0"
                max="1000000"
                step="0.01"
                value={form.maxPrice}
                onChange={(event) =>
                  updateField("maxPrice", event.target.value)
                }
                placeholder="No maximum"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        {/* Property types */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Property type</h2>

          <p className="text-sm text-muted-foreground">
            Select all the types of accommodation you would consider.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {PROPERTY_TYPES.map((propertyType) => (
              <label
                key={propertyType}
                className="flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm"
              >
                <input
                  type="checkbox"
                  checked={form.propertyTypes.includes(propertyType)}
                  onChange={() => togglePropertyType(propertyType)}
                  className="size-4 accent-primary"
                />

                {propertyType.replaceAll("_", " ")}
              </label>
            ))}
          </div>
        </section>

        {/* Accommodation requirements */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Accommodation requirements</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="nsfasAccredited" className="text-sm font-medium">
                NSFAS accredited
              </label>

              <select
                id="nsfasAccredited"
                value={form.nsfasAccredited}
                onChange={(event) =>
                  updateField("nsfasAccredited", event.target.value)
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">No preference</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="parking" className="text-sm font-medium">
                Parking
              </label>

              <select
                id="parking"
                value={form.parking}
                onChange={(event) => updateField("parking", event.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">No preference</option>
                <option value="true">Parking required</option>
                <option value="false">Parking not required</option>
              </select>
            </div>
          </div>
        </section>

        {/* Tenant gender */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Your gender</h2>

          <p className="text-sm text-muted-foreground">
            This is used to check whether you are eligible for properties with
            gender restrictions. It is not a roommate gender preference.
          </p>

          <select
            id="genderPreferences"
            value={form.genderPreferences}
            onChange={(event) =>
              updateField("genderPreferences", event.target.value)
            }
            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="">Prefer not to specify</option>

            {GENDER_TYPES.filter((gender) => gender !== "Mixed").map(
              (gender) => (
                <option key={gender} value={gender}>
                  {gender.replaceAll("_", " ")}
                </option>
              )
            )}
          </select>
        </section>

        {/* Actions */}
        <div className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:justify-between">
          {preference && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isSaving}
              className="rounded-md border border-destructive px-4 py-2 text-sm text-destructive hover:bg-destructive/10 disabled:opacity-50"
            >
              Delete preferences
            </button>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:ml-auto"
          >
            {isSaving ? "Saving..." : "Save preferences"}
          </button>
        </div>
      </form>
    </main>
  )
}
