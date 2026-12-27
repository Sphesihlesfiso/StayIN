import axios from "axios"

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000",
  withCredentials: true,
})

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (!axios.isAxiosError(error)) {
      return Promise.reject(error)
    }

    if (!error.response) {
      console.error("Network error: Unable to reach the server.")
      return Promise.reject(error)
    }

    const status = error.response.status
    const requestUrl = error.config?.url || ""

    switch (status) {
      case 401: {
        const authEndpoints = [
          "/auth/sign-in",
          "/auth/sign-up",
          "/auth/forgot-password",
          "/auth/reset-password",
          "/auth/verify-email",
          "/auth/resend-verification",
        ]

        const isAuthEndpoint = authEndpoints.some((endpoint) =>
          requestUrl.includes(endpoint)
        )

        if (!isAuthEndpoint && requestUrl !== "/auth/check") {
          window.dispatchEvent(new Event("auth:session-expired"))
        }

        break
      }

      case 403:
        console.error("Forbidden: You don't have permission.")
        break

      case 404:
        console.error("Resource not found.")
        break
      case 429: {
        const retryAfter = error.response.headers["retry-after"];

        window.dispatchEvent(
          new CustomEvent("api:rate-limited", {
            detail: {
              retryAfter: retryAfter ? Number(retryAfter) : null,
              message:
                error.response.data?.message ||
                "Too many requests. Please try again later.",
            },
          })
        );

        break;
      }

      case 500:
      case 502:
      case 503:
        console.error("Server error. Please try again later.")
        break
    }

    return Promise.reject(error)
  }
)