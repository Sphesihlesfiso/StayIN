import { ThemeProvider } from "@/components/layout/theme-provider"
import Home from "./pages/Home"
import { BrowserRouter, Routes, Route } from "react-router"
import { Toaster } from "react-hot-toast"
import MainLayout from "@/components/layout/main-layout"
import Property from "./pages/Property"
import EditProperty from "./pages/Edit"
import Upload from "./pages/Upload"
import LoginPage from "./pages/Sign-in"
// import SignupPage from "./pages/Sign-up"
import ManangeProperty from "./pages/Manange"
import { useAuthStore } from "./store/useAuthStore"
import { useEffect } from "react"
import { Loader } from "lucide-react"

export function App() {
  const { authUser, isCheckingAuth, checkAuth } = useAuthStore()
  console.log(authUser)
  useEffect(() => {
    checkAuth()
  }, [checkAuth])
  console.log({ authUser })
  if (isCheckingAuth) return <Loader className="size-10 animate-spin" />
  return (
    <ThemeProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          {/* <Route path="/sign-up" element={<SignupPage />} /> */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />

            <Route path="/properties/:id" element={<Property />} />
            <Route path="/properties/:id/edit" element={<EditProperty />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/manange/:landlordId" element={<ManangeProperty />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
