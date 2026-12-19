import { useEffect } from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router"
import { Loader } from "lucide-react"
import { Toaster } from "react-hot-toast"

import { ThemeProvider } from "@/components/layout/theme-provider"
import MainLayout from "@/components/layout/main-layout"
import Home from "./pages/Home"
import Property from "./pages/Property"
import EditProperty from "./pages/Edit"
import Upload from "./pages/Upload"
import LoginPage from "./pages/Sign-in"
import SignupPage from "./pages/Sign-up"
import ManageProperty from "./pages/Manange"
import Profile from "@/pages/Profile"
import { useAuthStore } from "./store/useAuthStore"
import { CookieConsent } from "./components/legal/cookie-consent"
import PrivacyPolicy from "./components/legal/PrivacyPolicy"
import CookiePolicy from "./pages/CookiePolicy"
import Terms from "./pages/Terms"
import ForgotPassword from "./pages/Forgot-password"
import { VerifyEmail } from "./pages/VerifyEmail"
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { authUser } = useAuthStore()

  if (!authUser) {
    return <Navigate to="/sign-in" replace />
  }

  return children
}

function AppRoutes() {
  const { isCheckingAuth, checkAuth } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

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
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <Toaster position="top-center" />
      <BrowserRouter>
        <AppRoutes />
        <CookieConsent />
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
