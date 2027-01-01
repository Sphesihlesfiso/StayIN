import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router"
import { Loader } from "lucide-react"
import { Toaster } from "react-hot-toast"

import { ThemeProvider } from "@/components/layout/theme-provider"
import MainLayout from "@/components/layout/main-layout"
import Home from "./pages/Home"
import Property from "./pages/Property/Property"
import EditProperty from "./pages/Manange/Edit"
import Upload from "./pages/Manange/Upload"
import LoginPage from "./pages/Auth/Sign-in"
import SignupPage from "./pages/Auth/Sign-up"
import ManageProperty from "./pages/Manange/Manange"
import Profile from "@/pages/Profile/Profile"
import { useAuthStore } from "./store/useAuthStore"
import { CookieConsent } from "./components/legal/cookie-consent"
import PrivacyPolicy from "./components/legal/PrivacyPolicy"
import CookiePolicy from "./pages/Legal/CookiePolicy"
import Terms from "./pages/Legal/Terms"
import ForgotPassword from "./pages/Auth/Forgot-password"
import { VerifyEmail } from "./pages/Auth/VerifyEmail"
import NotFoundPage from "@/pages/Errors/not-found-page"
import UnauthorizedPage from "@/pages/Errors/unauthorized-page"
import ForbiddenPage from "@/pages/Errors/forbidden-page"
import ServerErrorPage from "@/pages/Errors/server-error-page"
import ErrorBoundary from "@/components/errors/error-boundary"
import SavedProperties from "@/pages/Property/SavedProperties"
import toast from "react-hot-toast"
import SearchPreferences from "@/pages/Tenant/SearchPreferences"
import Notifications from "@/pages/Notifications/Notifications"
import NotificationSettings from "@/pages/Settings/NotificationSettings"
import RoommateProfilePage from "@/pages/Tenant/RoommateProfile"
import DiscoverRoommatesPage from "./pages/Tenant/DiscoverRoommates"
import RoommateInterestsPage from "@/pages/Tenant/RoommateInterests"
type ProtectedRouteProps = {
  children: React.ReactNode
  allowedRoles?: ("LANDLORD" | "TENANT")[]
}

function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { authUser } = useAuthStore()

  if (!authUser) {
    return <Navigate to="/sign-in" replace />
  }

  if (allowedRoles && !allowedRoles.includes(authUser.role)) {
    return <Navigate to="/403" replace />
  }

  return children
}

function AppRoutes() {
  const { isCheckingAuth, checkAuth } = useAuthStore()
  useEffect(() => {
    checkAuth()
  }, [checkAuth])
  useEffect(() => {
    const handleSessionExpired = () => {
      useAuthStore.getState().setAuthUser(null)
    }

    window.addEventListener("auth:session-expired", handleSessionExpired)

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired)
    }
  }, [])

  useEffect(() => {
    const handleRateLimit = (event: Event) => {
      const customEvent = event as CustomEvent<{
        retryAfter: number | null
        message: string
      }>

      const { retryAfter, message } = customEvent.detail

      const waitMessage = retryAfter
        ? ` Please try again in ${retryAfter} seconds.`
        : ""

      toast.error(`${message}${waitMessage}`, {
        duration: 5000,
      })
    }

    window.addEventListener("api:rate-limited", handleRateLimit)

    return () => {
      window.removeEventListener("api:rate-limited", handleRateLimit)
    }
  }, [])
  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/sign-in" element={<LoginPage />} />
      <Route path="/sign-up" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/cookie-policy" element={<CookiePolicy />} />
      <Route element={<MainLayout />}>
        <Route path="/401" element={<UnauthorizedPage />} />
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/500" element={<ServerErrorPage />} />
        <Route path="/" element={<Home />} />
        <Route path="/properties/:id" element={<Property />} />

        <Route
          path="/landlord/properties/:id"
          element={
            <ProtectedRoute>
              <EditProperty />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/roommate-profile"
          element={
            <ProtectedRoute allowedRoles={["TENANT"]}>
              <RoommateProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/discover-roommates"
          element={
            <ProtectedRoute allowedRoles={["TENANT"]}>
              <DiscoverRoommatesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings/notifications"
          element={
            <ProtectedRoute>
              <NotificationSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/search-preferences"
          element={
            <ProtectedRoute allowedRoles={["TENANT"]}>
              <SearchPreferences />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/landlord/properties/create"
          element={
            <ProtectedRoute>
              <Upload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/manage/properties"
          element={
            <ProtectedRoute>
              <ManageProperty />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved-properties"
          element={
            <ProtectedRoute>
              <SavedProperties />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tenant/roommate-interests"
          element={
            <ProtectedRoute allowedRoles={["TENANT"]}>
              <RoommateInterestsPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ErrorBoundary>
          <Toaster position="top-center" />
          <AppRoutes />
          <CookieConsent />
        </ErrorBoundary>
      </ThemeProvider>
    </BrowserRouter>
  )
}

export default App
