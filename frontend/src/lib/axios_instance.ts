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

    switch (status) {
      case 401:
        // Authentication errors are handled by the relevant auth flow.
        break

      case 403:
        console.error("Forbidden: You don't have permission.")
        break

      case 404:
        console.error("Resource not found.")
        break

      case 500:
      case 502:
      case 503:
        console.error("Server error. Please try again later.")
        break
    }

    return Promise.reject(error)
  }
)