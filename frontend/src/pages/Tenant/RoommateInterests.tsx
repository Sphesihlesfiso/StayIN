import { useEffect, useState } from "react"
import axios from "axios"

import {
  fetchReceivedRoommateInterests,
  fetchSentRoommateInterests,
  respondToRoommateInterest,
  cancelRoommateInterest,
} from "@/services/roommate.service"

import type { RoommateInterest } from "@/types/roomate"

type ActiveTab = "received" | "sent"

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

const statusStyles: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-green-100 text-green-800",
  DECLINED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-700",
}

export default function RoommateInterestsPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("received")

  const [received, setReceived] = useState<RoommateInterest[]>([])
  const [sent, setSent] = useState<RoommateInterest[]>([])

  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    let active = true

    const loadInterests = async () => {
      try {
        const [receivedRequests, sentRequests] = await Promise.all([
          fetchReceivedRoommateInterests(),
          fetchSentRoommateInterests(),
        ])

        if (!active) return

        setReceived(receivedRequests)
        setSent(sentRequests)
      } catch (err) {
        if (!active) return

        if (axios.isAxiosError(err)) {
          setError(
            err.response?.data?.message ?? "Could not load roommate requests."
          )
        } else {
          setError("An unexpected error occurred.")
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadInterests()

    return () => {
      active = false
    }
  }, [])

  const handleRespond = async (
    interestId: number,
    decision: "ACCEPTED" | "DECLINED"
  ) => {
    setError("")
    setSuccess("")
    setProcessingId(interestId)

    try {
      await respondToRoommateInterest(interestId, { decision })

      setReceived((previous: RoommateInterest[]) =>
        previous.map((interest) =>
          interest.id === interestId
            ? { ...interest, status: decision }
            : interest
        )
      )

      setSuccess(
        decision === "ACCEPTED"
          ? "Request accepted. If the other student also accepts, you'll become matched."
          : "Request declined."
      )
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ?? "Could not update this request."
        )
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setProcessingId(null)
    }
  }

  const handleCancel = async (interestId: number) => {
    setError("")
    setSuccess("")
    setProcessingId(interestId)

    try {
      await cancelRoommateInterest(interestId)

      setSent((previous: RoommateInterest[]) =>
        previous.map((interest) =>
          interest.id === interestId
            ? { ...interest, status: "CANCELLED" }
            : interest
        )
      )

      setSuccess("Your interest request has been cancelled.")
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ?? "Could not cancel this request."
        )
      } else {
        setError("An unexpected error occurred.")
      }
    } finally {
      setProcessingId(null)
    }
  }

  const requests = activeTab === "received" ? received : sent

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-muted-foreground">Loading roommate requests...</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">
          Roommate Interests
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Manage roommate requests you've received and sent.
        </p>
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

      <div className="flex gap-3 border-b">
        <button
          type="button"
          onClick={() => setActiveTab("received")}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            activeTab === "received"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground"
          }`}
        >
          Received ({received.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sent")}
          className={`border-b-2 px-4 py-3 text-sm font-medium ${
            activeTab === "sent"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground"
          }`}
        >
          Sent ({sent.length})
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="rounded-xl border p-8 text-center">
          <h2 className="text-lg font-semibold">
            {activeTab === "received"
              ? "No incoming requests"
              : "No sent requests"}
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            {activeTab === "received"
              ? "When another student sends you a roommate request, it will appear here."
              : "Requests you send to potential roommates will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((interest) => {
            const person =
              activeTab === "received" ? interest.sender : interest.receiver

            const isPending = interest.status === "PENDING"
            const isProcessing = processingId === interest.id

            return (
              <article
                key={interest.id}
                className="space-y-4 rounded-xl border p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">
                      {person?.username ?? "Student"}
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {activeTab === "received"
                        ? "Sent you a roommate request"
                        : "You sent a roommate request"}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(interest.createdAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      statusStyles[interest.status] ??
                      "bg-muted text-muted-foreground"
                    }`}
                  >
                    {interest.status}
                  </span>
                </div>

                {interest.message && (
                  <div className="rounded-lg bg-muted/60 p-4">
                    <p className="mb-1 text-xs font-semibold text-muted-foreground">
                      Introduction message
                    </p>

                    <p className="text-sm leading-relaxed">
                      {interest.message}
                    </p>
                  </div>
                )}

                {isPending && activeTab === "received" && (
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() =>
                        void handleRespond(interest.id, "ACCEPTED")
                      }
                      className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                    >
                      {isProcessing ? "Processing..." : "Accept"}
                    </button>

                    <button
                      type="button"
                      disabled={processingId !== null}
                      onClick={() =>
                        void handleRespond(interest.id, "DECLINED")
                      }
                      className="rounded-md border px-5 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </div>
                )}

                {isPending && activeTab === "sent" && (
                  <button
                    type="button"
                    disabled={processingId !== null}
                    onClick={() => void handleCancel(interest.id)}
                    className="rounded-md border border-red-300 px-5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isProcessing ? "Cancelling..." : "Cancel request"}
                  </button>
                )}

                {interest.status === "ACCEPTED" && (
                  <p className="text-sm text-green-700">
                    This request was accepted.
                  </p>
                )}

                {interest.status === "DECLINED" && (
                  <p className="text-sm text-muted-foreground">
                    This request was declined.
                  </p>
                )}

                {interest.status === "CANCELLED" && (
                  <p className="text-sm text-muted-foreground">
                    This request was cancelled.
                  </p>
                )}
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
