import { useEffect, useState, type FormEvent } from "react"
import axios from "axios"

import {
  roommateProfileSchema,
  type RoommateProfileInput,
} from "../../../../shared/schema/roommate.schema"

import {
  createRoommateProfile,
  fetchMyRoommateProfile,
  updateRoommateProfile,
  updateRoommateAvailability,
} from "@/services/roommate.service"

import type { RoommateProfile, RoommateSearchStatus } from "@/types/roomate"

const PROPERTY_TYPES = [
  "Single_room",
  "Sharing_room",
  "Student_accommodation",
  "Guesthouse",
  "Flat",
  "Apartment",
  "House",
  "Cottage",
] as const

const CLEANLINESS_OPTIONS = [
  { value: "VERY_TIDY", label: "Very tidy" },
  { value: "MODERATELY_TIDY", label: "Moderately tidy" },
  { value: "RELAXED", label: "Relaxed" },
  { value: "FLEXIBLE", label: "Flexible" },
] as const

const SLEEP_OPTIONS = [
  { value: "EARLY_BIRD", label: "Early bird" },
  { value: "NIGHT_OWL", label: "Night owl" },
  { value: "FLEXIBLE", label: "Flexible" },
] as const

const SOCIAL_OPTIONS = [
  { value: "QUIET", label: "Prefer a quiet environment" },
  { value: "MODERATELY_SOCIAL", label: "Moderately social" },
  { value: "VERY_SOCIAL", label: "Very social" },
  { value: "FLEXIBLE", label: "Flexible" },
] as const

const GUEST_OPTIONS = [
  { value: "RARELY", label: "Rarely" },
  { value: "SOMETIMES", label: "Sometimes" },
  { value: "FREQUENTLY", label: "Frequently" },
  { value: "FLEXIBLE", label: "Flexible" },
] as const

const INITIAL_FORM: RoommateProfileInput = {
  bio: "",
  province: "",
  town: "",
  budgetMin: 0,
  budgetMax: 0,
  preferredPropertyTypes: [],
  cleanliness: "FLEXIBLE",
  sleepSchedule: "FLEXIBLE",
  socialPreference: "FLEXIBLE",
  guestPreference: "FLEXIBLE",
}

const STATUS_OPTIONS: {
  value: RoommateSearchStatus
  label: string
  description: string
}[] = [
  {
    value: "LOOKING",
    label: "Looking",
    description: "I'm actively looking for a roommate.",
  },
  {
    value: "FOUND_ROOMMATE",
    label: "Found a roommate",
    description: "I've found someone and am no longer searching.",
  },
  {
    value: "NOT_LOOKING",
    label: "Not looking",
    description: "I'm temporarily not searching.",
  },
]

export default function RoommateProfilePage() {
  const [profile, setProfile] = useState<RoommateProfile | null>(null)
  const [form, setForm] = useState<RoommateProfileInput>(INITIAL_FORM)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const existingProfile = await fetchMyRoommateProfile()

        setProfile(existingProfile)

        setForm({
          bio: existingProfile.bio ?? "",
          province: existingProfile.province,
          town: existingProfile.town,
          budgetMin: existingProfile.budgetMin,
          budgetMax: existingProfile.budgetMax,
          preferredPropertyTypes:
            existingProfile.preferredPropertyTypes as RoommateProfileInput["preferredPropertyTypes"],
          cleanliness: existingProfile.cleanliness,
          sleepSchedule: existingProfile.sleepSchedule,
          socialPreference: existingProfile.socialPreference,
          guestPreference: existingProfile.guestPreference,
        })
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          // A 404 means the tenant has not created a profile yet.
          setProfile(null)
        } else {
          setError("Could not load your roommate profile. Please try again.")
        }
      } finally {
        setLoading(false)
      }
    }

    void loadProfile()
  }, [])

  const updateField = <K extends keyof RoommateProfileInput>(
    field: K,
    value: RoommateProfileInput[K]
  ) => {
    setForm((previous: RoommateProfileInput) => ({
      ...previous,
      [field]: value,
    }))
  }

  const togglePropertyType = (
    propertyType: RoommateProfileInput["preferredPropertyTypes"][number]
  ) => {
    setForm((previous: RoommateProfileInput) => {
      const selected = previous.preferredPropertyTypes

      return {
        ...previous,
        preferredPropertyTypes: selected.includes(propertyType)
          ? selected.filter(
              (type: RoommateProfileInput["preferredPropertyTypes"][number]) =>
                type !== propertyType
            )
          : [...selected, propertyType],
      }
    })
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError("")
    setSuccess("")

    const result = roommateProfileSchema.safeParse(form)

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please check your details.")
      return
    }

    setSaving(true)

    try {
      const savedProfile = profile
        ? await updateRoommateProfile(result.data)
        : await createRoommateProfile(result.data)

      setProfile(savedProfile)

      setForm({
        bio: savedProfile.bio ?? "",
        province: savedProfile.province,
        town: savedProfile.town,
        budgetMin: savedProfile.budgetMin,
        budgetMax: savedProfile.budgetMax,
        preferredPropertyTypes:
          savedProfile.preferredPropertyTypes as RoommateProfileInput["preferredPropertyTypes"],
        cleanliness: savedProfile.cleanliness,
        sleepSchedule: savedProfile.sleepSchedule,
        socialPreference: savedProfile.socialPreference,
        guestPreference: savedProfile.guestPreference,
      })

      setSuccess(
        profile
          ? "Your roommate profile has been updated."
          : "Your roommate profile has been created."
      )
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            "Could not save your profile. Please try again."
        )
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setSaving(false)
    }
  }

  const handleAvailabilityChange = async (
    searchStatus: RoommateSearchStatus
  ) => {
    setError("")
    setSuccess("")
    setUpdatingStatus(true)

    try {
      const updatedProfile = await updateRoommateAvailability(searchStatus)

      setProfile(updatedProfile)

      setSuccess("Your roommate search availability has been updated.")
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ?? "Could not update your availability."
        )
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-muted-foreground">
          Loading your roommate profile...
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Roommate Profile</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Tell other students about your accommodation preferences and the kind
          of roommate you're looking for.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {profile && (
        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Search availability</h2>

            <p className="text-sm text-muted-foreground">
              You can change your availability whenever your situation changes.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {STATUS_OPTIONS.map((option) => {
              const selected = profile.searchStatus === option.value

              return (
                <button
                  key={option.value}
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleAvailabilityChange(option.value)}
                  aria-pressed={selected}
                  className={`rounded-lg border p-4 text-left transition ${
                    selected
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "hover:bg-muted"
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span className="block font-medium">{option.label}</span>

                  <span className="mt-2 block text-xs text-muted-foreground">
                    {option.description}
                  </span>

                  {selected && (
                    <span className="mt-3 block text-xs font-semibold text-primary">
                      Current status
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">About you</h2>

            <p className="text-sm text-muted-foreground">
              Introduce yourself to potential roommates.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="bio" className="text-sm font-medium">
              Short introduction
            </label>

            <textarea
              id="bio"
              value={form.bio ?? ""}
              onChange={(event) => updateField("bio", event.target.value)}
              maxLength={500}
              rows={4}
              placeholder="Tell potential roommates a little about yourself..."
              className="w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
            />

            <p className="text-right text-xs text-muted-foreground">
              {(form.bio ?? "").length}/500 characters
            </p>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Location preferences</h2>

            <p className="text-sm text-muted-foreground">
              Where would you prefer to find accommodation?
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="province" className="text-sm font-medium">
                Province
              </label>

              <input
                id="province"
                required
                value={form.province}
                onChange={(event) =>
                  updateField("province", event.target.value)
                }
                placeholder="e.g. Western Cape"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="town" className="text-sm font-medium">
                Town or city
              </label>

              <input
                id="town"
                required
                value={form.town}
                onChange={(event) => updateField("town", event.target.value)}
                placeholder="e.g. Stellenbosch"
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Budget</h2>

            <p className="text-sm text-muted-foreground">
              Enter your preferred monthly accommodation budget in rand.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="budgetMin" className="text-sm font-medium">
                Minimum monthly budget (R)
              </label>

              <input
                id="budgetMin"
                type="number"
                min="0"
                step="1"
                required
                value={form.budgetMin}
                onChange={(event) =>
                  updateField("budgetMin", Number(event.target.value))
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="budgetMax" className="text-sm font-medium">
                Maximum monthly budget (R)
              </label>

              <input
                id="budgetMax"
                type="number"
                min="1"
                step="1"
                required
                value={form.budgetMax}
                onChange={(event) =>
                  updateField("budgetMax", Number(event.target.value))
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Preferred accommodation</h2>

            <p className="text-sm text-muted-foreground">
              Select all accommodation types you would consider.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PROPERTY_TYPES.map((propertyType) => (
              <label
                key={propertyType}
                className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted"
              >
                <input
                  type="checkbox"
                  checked={form.preferredPropertyTypes.includes(propertyType)}
                  onChange={() => togglePropertyType(propertyType)}
                  className="h-4 w-4 accent-primary"
                />

                {propertyType.replaceAll("_", " ")}
              </label>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-xl border p-5">
          <div>
            <h2 className="text-lg font-semibold">Living preferences</h2>

            <p className="text-sm text-muted-foreground">
              These preferences help us identify compatible roommates.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="cleanliness" className="text-sm font-medium">
                Cleanliness
              </label>

              <select
                id="cleanliness"
                value={form.cleanliness}
                onChange={(event) =>
                  updateField(
                    "cleanliness",
                    event.target.value as RoommateProfileInput["cleanliness"]
                  )
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {CLEANLINESS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="sleepSchedule" className="text-sm font-medium">
                Sleep schedule
              </label>

              <select
                id="sleepSchedule"
                value={form.sleepSchedule}
                onChange={(event) =>
                  updateField(
                    "sleepSchedule",
                    event.target.value as RoommateProfileInput["sleepSchedule"]
                  )
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {SLEEP_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="socialPreference" className="text-sm font-medium">
                Social preference
              </label>

              <select
                id="socialPreference"
                value={form.socialPreference}
                onChange={(event) =>
                  updateField(
                    "socialPreference",
                    event.target
                      .value as RoommateProfileInput["socialPreference"]
                  )
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {SOCIAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label htmlFor="guestPreference" className="text-sm font-medium">
                Having guests over
              </label>

              <select
                id="guestPreference"
                value={form.guestPreference}
                onChange={(event) =>
                  updateField(
                    "guestPreference",
                    event.target
                      .value as RoommateProfileInput["guestPreference"]
                  )
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {GUEST_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? "Saving..."
              : profile
                ? "Update roommate profile"
                : "Create roommate profile"}
          </button>
        </div>
      </form>
    </div>
  )
}
