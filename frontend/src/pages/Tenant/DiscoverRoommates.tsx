import { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router"

import {
  fetchDiscoverRoommates,
  sendRoommateInterest,
  fetchSentRoommateInterests,
} from "@/services/roommate.service"

import type { RoommateDiscovery, RoommateInterest } from "@/types/roomate"

const formatPreference = (value: string) =>
  value.replaceAll("_", " ").toLowerCase()

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(amount)

export default function DiscoverRoommatesPage() {
  const [roommates, setRoommates] = useState<RoommateDiscovery[]>([])
  const [sentInterests, setSentInterests] = useState<RoommateInterest[]>([])
  const [messages, setMessages] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [sendingTo, setSendingTo] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    let active = true

    const loadRoommates = async () => {
      try {
        const [candidates, interests] = await Promise.all([
          fetchDiscoverRoommates(),
          fetchSentRoommateInterests(),
        ])

        if (!active) return

        setRoommates(candidates)
        setSentInterests(interests)
      } catch (err) {
        if (!active) return

        if (axios.isAxiosError(err)) {
          setError(
            err.response?.data?.message ??
              "Could not load roommate suggestions. Please try again."
          )
        } else {
          setError("An unexpected error occurred.")
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadRoommates()

    return () => {
      active = false
    }
  }, [])

  const hasPendingInterest = (receiverId: number) =>
    sentInterests.some(
      (interest) =>
        interest.receiverId === receiverId && interest.status === "PENDING"
    )

  const handleSendInterest = async (roommate: RoommateDiscovery) => {
    setError("")
    setSuccess("")

    setSendingTo(roommate.userId)

    try {
      const message = messages[roommate.userId]?.trim()

      const newInterest = await sendRoommateInterest({
        receiverId: roommate.userId,
        ...(message ? { message } : {}),
      })

      setSentInterests((previous: RoommateInterest[]) => [
        newInterest,
        ...previous,
      ])

      setMessages((previous: Record<number, string>) => ({
        ...previous,
        [roommate.userId]: "",
      }))

      setSuccess(`Interest request sent to ${roommate.username}.`)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ?? "Could not send your interest request."
        )
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setSendingTo(null)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-muted-foreground">Finding compatible roommates...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Discover Roommates
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Find students whose accommodation and living preferences are
            compatible with yours.
          </p>
        </div>

        <Link
          to="/tenant/roommate-profile"
          className="inline-flex w-fit items-center rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
        >
          Edit my profile
        </Link>
      </header>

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

      {roommates.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <h2 className="text-lg font-semibold">No roommate suggestions yet</h2>

          <p className="mt-2 text-sm text-muted-foreground">
            There are currently no compatible students available. Check back
            later or update your preferences.
          </p>

          <Link
            to="/tenant/roommate-profile"
            className="mt-5 inline-flex rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            Update preferences
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {roommates.map((roommate) => {
            const alreadyRequested = hasPendingInterest(roommate.userId)
            const isSending = sendingTo === roommate.userId

            return (
              <article
                key={roommate.id}
                className="flex flex-col rounded-xl border p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {roommate.username}
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {roommate.town}, {roommate.province}
                    </p>
                  </div>

                  <div className="shrink-0 rounded-lg bg-primary/10 px-3 py-2 text-center">
                    <span className="block text-xl font-bold text-primary">
                      {roommate.compatibility}%
                    </span>

                    <span className="text-xs text-muted-foreground">
                      Compatibility
                    </span>
                  </div>
                </div>

                {roommate.bio && (
                  <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                    {roommate.bio}
                  </p>
                )}

                <div className="mt-5 space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold">Monthly budget</h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatCurrency(roommate.budgetMin)} –{" "}
                      {formatCurrency(roommate.budgetMax)}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Preferred accommodation
                    </h3>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {roommate.preferredPropertyTypes.map((type) => (
                        <span
                          key={type}
                          className="rounded-full bg-muted px-3 py-1 text-xs"
                        >
                          {formatPreference(type)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Preference
                      label="Cleanliness"
                      value={roommate.cleanliness}
                    />

                    <Preference
                      label="Sleep schedule"
                      value={roommate.sleepSchedule}
                    />

                    <Preference
                      label="Social preference"
                      value={roommate.socialPreference}
                    />

                    <Preference
                      label="Guests"
                      value={roommate.guestPreference}
                    />
                  </div>
                </div>

                <div className="mt-6 border-t pt-4">
                  {alreadyRequested ? (
                    <div className="rounded-md bg-muted p-3 text-center text-sm">
                      Interest request already sent
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <label
                        htmlFor={`message-${roommate.userId}`}
                        className="text-sm font-medium"
                      >
                        Introduce yourself (optional)
                      </label>

                      <textarea
                        id={`message-${roommate.userId}`}
                        rows={3}
                        maxLength={300}
                        value={messages[roommate.userId] ?? ""}
                        onChange={(event) =>
                          setMessages((previous: Record<number, string>) => ({
                            ...previous,
                            [roommate.userId]: event.target.value,
                          }))
                        }
                        placeholder="Hi! I'm also looking for accommodation in..."
                        className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                      />

                      <button
                        type="button"
                        disabled={sendingTo !== null}
                        onClick={() => void handleSendInterest(roommate)}
                        className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isSending
                          ? "Sending request..."
                          : "Send interest request"}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Preference({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/60 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-medium">{formatPreference(value)}</p>
    </div>
  )
}
